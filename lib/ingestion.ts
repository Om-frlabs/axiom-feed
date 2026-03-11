import prisma from './prisma';
import { parseFeed, scrapeArticle, hashUrl, countWords } from './rss';
import { generateEmbedding, buildEmbeddingText, vectorToSql, computeCentroid } from './embeddings';

interface IngestionResult {
  sourceId: string;
  sourceName: string;
  newArticles: number;
  errors: number;
  totalProcessed: number;
}

/**
 * Ingest articles from all active sources
 */
export async function ingestAllSources(): Promise<IngestionResult[]> {
  const sources = await prisma.source.findMany({
    where: { isActive: true },
  });

  const results: IngestionResult[] = [];
  const concurrencyLimit = 3;

  // Process sources in batches of 3
  for (let i = 0; i < sources.length; i += concurrencyLimit) {
    const batch = sources.slice(i, i + concurrencyLimit);
    const batchResults = await Promise.allSettled(
      batch.map((source: { id: string; url: string; name: string }) => ingestSource(source.id, source.url, source.name))
    );

    for (const result of batchResults) {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      }
    }

    // Rate limiting: 500ms delay between batches
    if (i + concurrencyLimit < sources.length) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  return results;
}

/**
 * Ingest articles from a single source
 */
export async function ingestSource(
  sourceId: string,
  feedUrl: string,
  sourceName: string
): Promise<IngestionResult> {
  const result: IngestionResult = {
    sourceId,
    sourceName,
    newArticles: 0,
    errors: 0,
    totalProcessed: 0,
  };

  try {
    const feed = await parseFeed(feedUrl);
    result.totalProcessed = feed.items.length;

    for (const item of feed.items) {
      try {
        if (!item.url) continue;

        const urlHash = hashUrl(item.url);

        // Check for duplicate
        const existing = await prisma.article.findUnique({
          where: { urlHash },
          select: { id: true },
        });

        if (existing) continue;

        // Try to scrape full content if only a summary was provided
        let fullContent = item.content;
        let imageUrl = item.imageUrl;

        if (!fullContent || fullContent.length < 200) {
          try {
            const scraped = await scrapeArticle(item.url);
            if (scraped.content && scraped.content.length > (fullContent?.length || 0)) {
              fullContent = scraped.content;
            }
            if (!imageUrl && scraped.imageUrl) {
              imageUrl = scraped.imageUrl;
            }
          } catch {
            // Scraping failed, use feed content
          }
        }

        // Generate embedding
        const embeddingText = buildEmbeddingText(
          item.title,
          item.description,
          fullContent
        );

        let embedding: number[] | null = null;
        try {
          embedding = await generateEmbedding(embeddingText);
        } catch {
          // Embedding generation failed; store article without embedding
        }

        const wordCount = countWords(fullContent || item.description || '');

        // Insert article
        if (embedding) {
          await prisma.$executeRawUnsafe(
            `INSERT INTO articles (id, source_id, url, url_hash, title, description, content, author, image_url, tags, published_at, embedding, word_count, engagement_score, created_at)
             VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::vector, $12, 0, NOW())
             ON CONFLICT (url_hash) DO NOTHING`,
            sourceId,
            item.url,
            urlHash,
            item.title,
            item.description,
            fullContent,
            item.author,
            imageUrl,
            item.tags,
            item.publishedAt,
            vectorToSql(embedding),
            wordCount
          );
        } else {
          await prisma.article.create({
            data: {
              sourceId,
              url: item.url,
              urlHash,
              title: item.title,
              description: item.description,
              content: fullContent,
              author: item.author,
              imageUrl,
              tags: item.tags,
              publishedAt: item.publishedAt,
              wordCount,
            },
          });
        }

        result.newArticles++;

        // Rate limiting between items
        await new Promise((resolve) => setTimeout(resolve, 100));
      } catch {
        result.errors++;
      }
    }

    // Update source stats
    await prisma.source.update({
      where: { id: sourceId },
      data: {
        lastFetched: new Date(),
        fetchError: null,
        articleCount: {
          increment: result.newArticles,
        },
      },
    });

    // Update source avg_embedding from last 50 articles
    await updateSourceAvgEmbedding(sourceId);
  } catch (err) {
    // Update source error
    await prisma.source.update({
      where: { id: sourceId },
      data: {
        fetchError: err instanceof Error ? err.message : 'Unknown error',
        lastFetched: new Date(),
      },
    });
  }

  return result;
}

/**
 * Update the average embedding for a source based on its last 50 articles
 */
async function updateSourceAvgEmbedding(sourceId: string): Promise<void> {
  try {
    const articles = await prisma.$queryRawUnsafe<Array<{ embedding: string }>>(
      `SELECT embedding::text FROM articles WHERE source_id = $1 AND embedding IS NOT NULL ORDER BY created_at DESC LIMIT 50`,
      sourceId
    );

    if (articles.length === 0) return;

    const vectors = articles.map((a: { embedding: string }) => {
      const raw = a.embedding.replace(/[\[\]]/g, '');
      return raw.split(',').map(Number);
    });

    const centroid = computeCentroid(vectors);

    await prisma.$executeRawUnsafe(
      `UPDATE sources SET avg_embedding = $1::vector WHERE id = $2`,
      vectorToSql(centroid),
      sourceId
    );
  } catch {
    // Non-critical error, skip
  }
}

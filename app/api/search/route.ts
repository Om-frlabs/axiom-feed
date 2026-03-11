import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { generateEmbedding, vectorToSql } from '@/lib/embeddings';
import { hybridSearch } from '@/lib/ranking';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);

    // Check if requesting history
    if (searchParams.get('history') === 'true') {
      const history = await prisma.searchHistory.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { query: true },
      });
      return NextResponse.json({ history: history.map((h) => h.query) });
    }

    const query = searchParams.get('q');
    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);
    const offset = parseInt(searchParams.get('offset') || '0');
    const sourceId = searchParams.get('sourceId') || undefined;
    const dateFrom = searchParams.get('dateFrom') || undefined;
    const dateTo = searchParams.get('dateTo') || undefined;

    // Generate embedding for the query
    const queryEmbedding = await generateEmbedding(query);

    // Save to search history
    await prisma.$executeRawUnsafe(
      `INSERT INTO search_history (id, user_id, query, embedding, created_at) VALUES (gen_random_uuid(), $1, $2, $3::vector, NOW())`,
      session.user.id,
      query,
      vectorToSql(queryEmbedding)
    );

    // Perform hybrid search
    const rawResults = await hybridSearch(
      queryEmbedding,
      query,
      session.user.id,
      limit,
      offset,
      { sourceId, dateFrom, dateTo }
    );

    // Get bookmarks
    const bookmarks = await prisma.bookmark.findMany({
      where: {
        userId: session.user.id,
        articleId: { in: rawResults.map((a) => a.id) },
      },
      select: { articleId: true },
    });
    const bookmarkedIds = new Set(bookmarks.map((b) => b.articleId));

    const results = rawResults.map((a) => ({
      id: a.id,
      sourceId: a.source_id,
      url: a.url,
      title: a.title,
      description: a.description,
      content: null,
      author: a.author,
      imageUrl: a.image_url,
      tags: a.tags || [],
      publishedAt: a.published_at,
      wordCount: a.word_count,
      engagementScore: a.engagement_score,
      createdAt: a.created_at,
      sourceName: a.source_name,
      sourceFaviconUrl: a.favicon_url,
      sourceCategory: a.category,
      semanticScore: Number(a.similarity) || 0,
      textScore: Number(a.recency_score) || 0,
      combinedScore: Number(a.final_score) || 0,
      matchScore: Math.round((Number(a.similarity) || 0) * 100),
      isBookmarked: bookmarkedIds.has(a.id),
      readTime: Math.ceil((a.word_count || 200) / 200),
    }));

    return NextResponse.json({
      results,
      total: results.length,
      query,
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

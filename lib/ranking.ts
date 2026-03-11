import prisma from './prisma';
import { vectorToSql } from './embeddings';

export interface RankedArticle {
  id: string;
  source_id: string;
  url: string;
  title: string;
  description: string | null;
  content: string | null;
  author: string | null;
  image_url: string | null;
  tags: string[];
  published_at: Date | null;
  word_count: number | null;
  engagement_score: number;
  created_at: Date;
  source_name: string;
  favicon_url: string | null;
  category: string | null;
  similarity: number;
  recency_score: number;
  final_score: number;
}

/**
 * Get personalized feed ranked by user interest vector
 */
export async function getPersonalizedFeed(
  userId: string,
  userVector: number[],
  limit: number = 20,
  offset: number = 0
): Promise<RankedArticle[]> {
  const vectorStr = vectorToSql(userVector);

  const articles = await prisma.$queryRawUnsafe<RankedArticle[]>(
    `SELECT 
      a.id, a.source_id, a.url, a.title, a.description, a.content,
      a.author, a.image_url, a.tags, a.published_at, a.word_count,
      a.engagement_score, a.created_at,
      s.name as source_name, s.favicon_url, s.category,
      COALESCE(1 - (a.embedding <=> $1::vector), 0) as similarity,
      EXP(-EXTRACT(EPOCH FROM (NOW() - a.published_at)) / 259200) as recency_score,
      (
        COALESCE(1 - (a.embedding <=> $1::vector), 0) * 0.6 +
        EXP(-EXTRACT(EPOCH FROM (NOW() - a.published_at)) / 259200) * 0.3 +
        COALESCE(LOG(2 + (SELECT COUNT(DISTINCT source_id) FROM articles a2 WHERE a2.source_id = a.source_id AND a2.published_at > NOW() - INTERVAL '7 days')) / 5.0, 0.1) * 0.1
      ) as final_score
    FROM articles a
    JOIN sources s ON s.id = a.source_id
    JOIN user_sources us ON us.source_id = a.source_id AND us.user_id = $2::uuid
    WHERE us.is_active = true
      AND a.embedding IS NOT NULL
      AND a.id NOT IN (
        SELECT article_id FROM interactions WHERE user_id = $2::uuid AND type = 'open'
      )
      AND a.published_at > NOW() - INTERVAL '7 days'
    ORDER BY final_score DESC
    LIMIT $3 OFFSET $4`,
    vectorStr,
    userId,
    limit,
    offset
  );

  return articles;
}

/**
 * Get chronological feed (latest articles)
 */
export async function getLatestFeed(
  userId: string,
  limit: number = 20,
  offset: number = 0
): Promise<RankedArticle[]> {
  const articles = await prisma.$queryRawUnsafe<RankedArticle[]>(
    `SELECT 
      a.id, a.source_id, a.url, a.title, a.description, a.content,
      a.author, a.image_url, a.tags, a.published_at, a.word_count,
      a.engagement_score, a.created_at,
      s.name as source_name, s.favicon_url, s.category,
      0.0 as similarity,
      1.0 as recency_score,
      0.0 as final_score
    FROM articles a
    JOIN sources s ON s.id = a.source_id
    JOIN user_sources us ON us.source_id = a.source_id AND us.user_id = $1::uuid
    WHERE us.is_active = true
    ORDER BY a.published_at DESC NULLS LAST
    LIMIT $2 OFFSET $3`,
    userId,
    limit,
    offset
  );

  return articles;
}

/**
 * Get trending articles (high engagement velocity in last 6 hours)
 */
export async function getTrendingFeed(
  limit: number = 20,
  offset: number = 0
): Promise<RankedArticle[]> {
  const articles = await prisma.$queryRawUnsafe<RankedArticle[]>(
    `SELECT 
      a.id, a.source_id, a.url, a.title, a.description, a.content,
      a.author, a.image_url, a.tags, a.published_at, a.word_count,
      a.engagement_score, a.created_at,
      s.name as source_name, s.favicon_url, s.category,
      0.0 as similarity,
      EXP(-EXTRACT(EPOCH FROM (NOW() - a.published_at)) / 259200) as recency_score,
      (
        COALESCE((
          SELECT COUNT(*)::float FROM interactions i
          WHERE i.article_id = a.id
            AND i.type IN ('bookmark', 'share', 'upvote')
            AND i.created_at > NOW() - INTERVAL '6 hours'
        ), 0) * 0.7 +
        EXP(-EXTRACT(EPOCH FROM (NOW() - a.published_at)) / 259200) * 0.3
      ) as final_score
    FROM articles a
    JOIN sources s ON s.id = a.source_id
    WHERE a.published_at > NOW() - INTERVAL '3 days'
    ORDER BY final_score DESC
    LIMIT $1 OFFSET $2`,
    limit,
    offset
  );

  return articles;
}

/**
 * Get related articles by cosine similarity to a given article
 */
export async function getRelatedArticles(
  articleId: string,
  limit: number = 5
): Promise<RankedArticle[]> {
  const articles = await prisma.$queryRawUnsafe<RankedArticle[]>(
    `SELECT 
      a.id, a.source_id, a.url, a.title, a.description, a.content,
      a.author, a.image_url, a.tags, a.published_at, a.word_count,
      a.engagement_score, a.created_at,
      s.name as source_name, s.favicon_url, s.category,
      COALESCE(1 - (a.embedding <=> (SELECT embedding FROM articles WHERE id = $1::uuid)), 0) as similarity,
      1.0 as recency_score,
      COALESCE(1 - (a.embedding <=> (SELECT embedding FROM articles WHERE id = $1::uuid)), 0) as final_score
    FROM articles a
    JOIN sources s ON s.id = a.source_id
    WHERE a.id != $1::uuid
      AND a.embedding IS NOT NULL
    ORDER BY final_score DESC
    LIMIT $2`,
    articleId,
    limit
  );

  return articles;
}

/**
 * Semantic + full-text hybrid search
 */
export async function hybridSearch(
  queryEmbedding: number[],
  queryText: string,
  userId: string,
  limit: number = 20,
  offset: number = 0,
  filters?: {
    sourceId?: string;
    dateFrom?: string;
    dateTo?: string;
    topic?: string;
  }
): Promise<RankedArticle[]> {
  const vectorStr = vectorToSql(queryEmbedding);

  let whereClause = 'WHERE a.embedding IS NOT NULL';
  const params: unknown[] = [vectorStr, queryText, limit, offset];
  let paramIdx = 5;

  if (filters?.sourceId) {
    whereClause += ` AND a.source_id = $${paramIdx}::uuid`;
    params.push(filters.sourceId);
    paramIdx++;
  }
  if (filters?.dateFrom) {
    whereClause += ` AND a.published_at >= $${paramIdx}::timestamptz`;
    params.push(filters.dateFrom);
    paramIdx++;
  }
  if (filters?.dateTo) {
    whereClause += ` AND a.published_at <= $${paramIdx}::timestamptz`;
    params.push(filters.dateTo);
    paramIdx++;
  }

  const articles = await prisma.$queryRawUnsafe<RankedArticle[]>(
    `SELECT 
      a.id, a.source_id, a.url, a.title, a.description, a.content,
      a.author, a.image_url, a.tags, a.published_at, a.word_count,
      a.engagement_score, a.created_at,
      s.name as source_name, s.favicon_url, s.category,
      COALESCE(1 - (a.embedding <=> $1::vector), 0) as similarity,
      ts_rank(to_tsvector('english', COALESCE(a.title, '') || ' ' || COALESCE(a.description, '')), plainto_tsquery('english', $2)) as recency_score,
      (
        COALESCE(1 - (a.embedding <=> $1::vector), 0) * 0.7 +
        ts_rank(to_tsvector('english', COALESCE(a.title, '') || ' ' || COALESCE(a.description, '')), plainto_tsquery('english', $2)) * 0.3
      ) as final_score
    FROM articles a
    JOIN sources s ON s.id = a.source_id
    ${whereClause}
    ORDER BY final_score DESC
    LIMIT $3 OFFSET $4`,
    ...params
  );

  return articles;
}

/**
 * Get discover/serendipity articles (high engagement, low similarity to user)
 */
export async function getDiscoverFeed(
  userVector: number[],
  limit: number = 20,
  offset: number = 0
): Promise<RankedArticle[]> {
  const vectorStr = vectorToSql(userVector);

  const articles = await prisma.$queryRawUnsafe<RankedArticle[]>(
    `SELECT 
      a.id, a.source_id, a.url, a.title, a.description, a.content,
      a.author, a.image_url, a.tags, a.published_at, a.word_count,
      a.engagement_score, a.created_at,
      s.name as source_name, s.favicon_url, s.category,
      COALESCE(1 - (a.embedding <=> $1::vector), 0) as similarity,
      EXP(-EXTRACT(EPOCH FROM (NOW() - a.published_at)) / 259200) as recency_score,
      (
        a.engagement_score * 0.5 +
        (1 - COALESCE(1 - (a.embedding <=> $1::vector), 0)) * 0.3 +
        EXP(-EXTRACT(EPOCH FROM (NOW() - a.published_at)) / 259200) * 0.2
      ) as final_score
    FROM articles a
    JOIN sources s ON s.id = a.source_id
    WHERE a.embedding IS NOT NULL
      AND a.published_at > NOW() - INTERVAL '7 days'
      AND COALESCE(1 - (a.embedding <=> $1::vector), 0) < 0.5
    ORDER BY final_score DESC
    LIMIT $2 OFFSET $3`,
    vectorStr,
    limit,
    offset
  );

  return articles;
}

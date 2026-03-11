import { NextResponse } from 'next/server';
import { getTrendingFeed } from '@/lib/ranking';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);
    const offset = parseInt(searchParams.get('cursor') || '0');

    const rawArticles = await getTrendingFeed(limit, offset);

    const articles = rawArticles.map((a) => ({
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
      similarity: 0,
      recencyScore: Number(a.recency_score) || 0,
      finalScore: Number(a.final_score) || 0,
      isBookmarked: false,
      readTime: Math.ceil((a.word_count || 200) / 200),
      matchScore: Math.round(Number(a.final_score || 0) * 100),
    }));

    return NextResponse.json({
      articles,
      nextCursor: articles.length === limit ? String(offset + limit) : null,
      total: articles.length,
    });
  } catch (error) {
    console.error('Trending feed error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

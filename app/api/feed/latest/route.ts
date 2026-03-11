import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getLatestFeed } from '@/lib/ranking';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);
    const offset = parseInt(searchParams.get('cursor') || '0');

    const rawArticles = await getLatestFeed(session.user.id, limit, offset);

    const bookmarks = await prisma.bookmark.findMany({
      where: {
        userId: session.user.id,
        articleId: { in: rawArticles.map((a) => a.id) },
      },
      select: { articleId: true },
    });
    const bookmarkedIds = new Set(bookmarks.map((b) => b.articleId));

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
      recencyScore: 1,
      finalScore: 0,
      isBookmarked: bookmarkedIds.has(a.id),
      readTime: Math.ceil((a.word_count || 200) / 200),
      matchScore: 0,
    }));

    return NextResponse.json({
      articles,
      nextCursor: articles.length === limit ? String(offset + limit) : null,
      total: articles.length,
    });
  } catch (error) {
    console.error('Latest feed error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

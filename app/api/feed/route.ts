import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getPersonalizedFeed, getLatestFeed } from '@/lib/ranking';
import { getUserInterestVector } from '@/lib/interests';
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

    const userVector = await getUserInterestVector(session.user.id);

    if (!userVector) {
      // Cold start: check if user completed onboarding
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { onboarded: true },
      });

      if (!user?.onboarded) {
        return NextResponse.json({
          articles: [],
          nextCursor: null,
          total: 0,
          needsOnboarding: true,
        });
      }

      // Onboarded but no vector yet — fall back to latest feed
      const latestArticles = await getLatestFeed(session.user.id, limit, offset);
      const fallbackBookmarks = await prisma.bookmark.findMany({
        where: {
          userId: session.user.id,
          articleId: { in: latestArticles.map((a) => a.id) },
        },
        select: { articleId: true },
      });
      const fallbackBookmarkedIds = new Set(fallbackBookmarks.map((b) => b.articleId));

      const fallbackArticles = latestArticles.map((a) => ({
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
        isBookmarked: fallbackBookmarkedIds.has(a.id),
        readTime: Math.ceil((a.word_count || 200) / 200),
        matchScore: 0,
      }));

      return NextResponse.json({
        articles: fallbackArticles,
        nextCursor: fallbackArticles.length === limit ? String(offset + limit) : null,
        total: fallbackArticles.length,
        needsOnboarding: false,
      });
    }

    const rawArticles = await getPersonalizedFeed(session.user.id, userVector, limit, offset);

    // Get bookmarked status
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
      content: null, // Don't send full content in feed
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
      similarity: Number(a.similarity) || 0,
      recencyScore: Number(a.recency_score) || 0,
      finalScore: Number(a.final_score) || 0,
      isBookmarked: bookmarkedIds.has(a.id),
      readTime: Math.ceil((a.word_count || 200) / 200),
      matchScore: Math.round((Number(a.similarity) || 0) * 100),
    }));

    return NextResponse.json({
      articles,
      nextCursor: articles.length === limit ? String(offset + limit) : null,
      total: articles.length,
    });
  } catch (error) {
    console.error('Feed error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

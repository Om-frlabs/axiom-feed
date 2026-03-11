import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getRelatedArticles } from '@/lib/ranking';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        source: {
          select: { name: true, faviconUrl: true, category: true },
        },
      },
    });

    if (!article) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    // Get related articles
    const relatedRaw = await getRelatedArticles(id, 5);
    const relatedArticles = relatedRaw.map((a) => ({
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
      similarity: Number(a.similarity) || 0,
      recencyScore: 0,
      finalScore: Number(a.final_score) || 0,
      isBookmarked: false,
      readTime: Math.ceil((a.word_count || 200) / 200),
      matchScore: Math.round((Number(a.similarity) || 0) * 100),
    }));

    // Check bookmark
    const bookmark = await prisma.bookmark.findUnique({
      where: {
        userId_articleId: {
          userId: session.user.id,
          articleId: id,
        },
      },
    });

    return NextResponse.json({
      id: article.id,
      sourceId: article.sourceId,
      url: article.url,
      title: article.title,
      description: article.description,
      content: article.content,
      author: article.author,
      imageUrl: article.imageUrl,
      tags: article.tags,
      publishedAt: article.publishedAt,
      wordCount: article.wordCount,
      engagementScore: article.engagementScore,
      createdAt: article.createdAt,
      sourceName: article.source.name,
      sourceFaviconUrl: article.source.faviconUrl,
      sourceCategory: article.source.category,
      relatedArticles,
      isBookmarked: !!bookmark,
      readTime: Math.ceil((article.wordCount || 200) / 200),
      matchScore: 0,
    });
  } catch (error) {
    console.error('Article error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

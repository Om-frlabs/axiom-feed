import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: session.user.id },
      include: {
        article: {
          include: {
            source: {
              select: { name: true, faviconUrl: true, category: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const articles = bookmarks.map((b) => ({
      id: b.article.id,
      sourceId: b.article.sourceId,
      url: b.article.url,
      title: b.article.title,
      description: b.article.description,
      content: null,
      author: b.article.author,
      imageUrl: b.article.imageUrl,
      tags: b.article.tags,
      publishedAt: b.article.publishedAt,
      wordCount: b.article.wordCount,
      engagementScore: b.article.engagementScore,
      createdAt: b.article.createdAt,
      sourceName: b.article.source.name,
      sourceFaviconUrl: b.article.source.faviconUrl,
      sourceCategory: b.article.source.category,
      similarity: 0,
      recencyScore: 0,
      finalScore: 0,
      isBookmarked: true,
      readTime: Math.ceil((b.article.wordCount || 200) / 200),
      matchScore: 0,
      bookmarkedAt: b.createdAt,
    }));

    return NextResponse.json({ articles });
  } catch (error) {
    console.error('Bookmarks error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { articleId } = await request.json();
    if (!articleId) {
      return NextResponse.json({ error: 'Missing articleId' }, { status: 400 });
    }

    await prisma.bookmark.create({
      data: {
        userId: session.user.id,
        articleId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Bookmark create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

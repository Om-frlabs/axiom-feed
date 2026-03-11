import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userSources = await prisma.userSource.findMany({
      where: { userId: session.user.id },
      include: {
        source: true,
      },
      orderBy: { addedAt: 'desc' },
    });

    const sources = userSources.map((us) => ({
      id: us.source.id,
      url: us.source.url,
      name: us.source.name,
      faviconUrl: us.source.faviconUrl,
      category: us.source.category,
      description: us.source.description,
      articleCount: us.source.articleCount,
      lastFetched: us.source.lastFetched,
      fetchError: us.source.fetchError,
      isActive: us.isActive,
      createdAt: us.source.createdAt,
      isSubscribed: true,
    }));

    return NextResponse.json({ sources });
  } catch (error) {
    console.error('Sources error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { url, name, category } = await request.json();
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Create or find the source
    let source = await prisma.source.findUnique({ where: { url } });

    if (!source) {
      source = await prisma.source.create({
        data: {
          url,
          name: name || 'Unknown Source',
          category: category || null,
        },
      });
    }

    // Create subscription
    await prisma.userSource.upsert({
      where: {
        userId_sourceId: {
          userId: session.user.id,
          sourceId: source.id,
        },
      },
      create: {
        userId: session.user.id,
        sourceId: source.id,
        isActive: true,
      },
      update: {
        isActive: true,
      },
    });

    return NextResponse.json({ source });
  } catch (error) {
    console.error('Source create error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getUserInterestVector } from '@/lib/interests';
import prisma from '@/lib/prisma';
import { vectorToSql } from '@/lib/embeddings';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userVector = await getUserInterestVector(session.user.id);

    let sources: Array<{
      id: string;
      url: string;
      name: string;
      favicon_url: string | null;
      category: string | null;
      description: string | null;
      article_count: number;
      similarity: number;
    }>;
    if (userVector) {
      const vectorStr = vectorToSql(userVector);
      sources = await prisma.$queryRawUnsafe<Array<{
        id: string;
        url: string;
        name: string;
        favicon_url: string | null;
        category: string | null;
        description: string | null;
        article_count: number;
        similarity: number;
      }>>(
        `SELECT s.id, s.url, s.name, s.favicon_url, s.category, s.description, s.article_count,
          COALESCE(1 - (s.avg_embedding <=> $1::vector), 0) as similarity
        FROM sources s
        WHERE s.avg_embedding IS NOT NULL
          AND s.id NOT IN (SELECT source_id FROM user_sources WHERE user_id = $2::uuid)
          AND s.is_active = true
        ORDER BY similarity DESC
        LIMIT 20`,
        vectorStr,
        session.user.id
      );
    } else {
      const rawSources = await prisma.source.findMany({
        where: {
          isActive: true,
          NOT: {
            userSources: { some: { userId: session.user.id } },
          },
        },
        orderBy: { articleCount: 'desc' },
        take: 20,
      });
      sources = rawSources.map((s) => ({
        id: s.id,
        url: s.url,
        name: s.name,
        favicon_url: s.faviconUrl,
        category: s.category,
        description: s.description,
        article_count: s.articleCount,
        similarity: 0,
      }));
    }

    return NextResponse.json({
      sources: sources.map((s) => ({
        id: s.id,
        url: s.url,
        name: s.name,
        faviconUrl: s.favicon_url,
        category: s.category,
        description: s.description,
        articleCount: s.article_count,
        similarity: Number(s.similarity) || 0,
      })),
    });
  } catch (error) {
    console.error('Source suggest error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

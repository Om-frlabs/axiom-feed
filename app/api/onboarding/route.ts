import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { seedFromTopics } from '@/lib/interests';
import prisma from '@/lib/prisma';
import { STARTER_SOURCES } from '@/types';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { topics } = await request.json();

    if (!topics || !Array.isArray(topics) || topics.length < 3 || topics.length > 8) {
      return NextResponse.json(
        { error: 'Please select 3 to 8 topics' },
        { status: 400 }
      );
    }

    // Seed interest vector
    await seedFromTopics(session.user.id, topics);

    // Auto-subscribe to starter sources for selected topics
    for (const topic of topics) {
      const sourceUrls = STARTER_SOURCES[topic] || [];
      for (const url of sourceUrls.slice(0, 3)) {
        try {
          // Upsert source
          let source = await prisma.source.findUnique({ where: { url } });
          if (!source) {
            source = await prisma.source.create({
              data: {
                url,
                name: `${topic} Source`,
                category: topic,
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
            update: { isActive: true },
          });
        } catch {
          // Skip on error (source may be duplicate)
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Onboarding error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

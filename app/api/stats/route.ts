import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Articles read this week
    const weeklyReads = await prisma.interaction.count({
      where: {
        userId,
        type: 'open',
        createdAt: { gte: weekAgo },
      },
    });

    // Total articles read
    const totalReads = await prisma.interaction.count({
      where: { userId, type: 'open' },
    });

    // Avg read time (from read_pct interactions with value > 50)
    const readTimes = await prisma.interaction.findMany({
      where: { userId, type: 'read_pct', value: { gte: 50 } },
      include: { article: { select: { wordCount: true } } },
    });
    const avgReadTime =
      readTimes.length > 0
        ? readTimes.reduce((sum, r) => sum + Math.ceil((r.article.wordCount || 200) / 200), 0) / readTimes.length
        : 0;

    // Top topics from read articles
    const readArticles = await prisma.interaction.findMany({
      where: { userId, type: 'open', createdAt: { gte: monthAgo } },
      include: { article: { select: { tags: true } } },
      take: 200,
    });

    const topicCounts: Record<string, number> = {};
    readArticles.forEach((i) => {
      (i.article.tags || []).forEach((tag) => {
        topicCounts[tag] = (topicCounts[tag] || 0) + 1;
      });
    });

    const totalTopicCount = Object.values(topicCounts).reduce((s, c) => s + c, 0) || 1;
    const topTopics = Object.entries(topicCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([topic, count]) => ({
        topic,
        count,
        percentage: Math.round((count / totalTopicCount) * 100),
      }));

    // Top sources
    const sourceInteractions = await prisma.interaction.findMany({
      where: { userId, type: 'open', createdAt: { gte: monthAgo } },
      include: { article: { include: { source: { select: { id: true, name: true, faviconUrl: true } } } } },
      take: 200,
    });

    const sourceCounts: Record<string, { name: string; faviconUrl: string | null; count: number }> = {};
    sourceInteractions.forEach((i) => {
      const src = i.article.source;
      if (!sourceCounts[src.id]) {
        sourceCounts[src.id] = { name: src.name, faviconUrl: src.faviconUrl, count: 0 };
      }
      sourceCounts[src.id].count++;
    });

    const topSources = Object.entries(sourceCounts)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 5)
      .map(([sourceId, data]) => ({
        sourceId,
        sourceName: data.name,
        faviconUrl: data.faviconUrl,
        count: data.count,
      }));

    // Weekly activity (last 7 days)
    const weeklyActivity = [];
    for (let d = 6; d >= 0; d--) {
      const dayStart = new Date(now);
      dayStart.setDate(dayStart.getDate() - d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const count = await prisma.interaction.count({
        where: {
          userId,
          type: 'open',
          createdAt: { gte: dayStart, lte: dayEnd },
        },
      });
      weeklyActivity.push({ date: dayStart.toISOString(), count });
    }

    // Reading streak
    let streak = 0;
    for (let d = 0; d < 30; d++) {
      const dayStart = new Date(now);
      dayStart.setDate(dayStart.getDate() - d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const count = await prisma.interaction.count({
        where: {
          userId,
          type: 'open',
          createdAt: { gte: dayStart, lte: dayEnd },
        },
      });
      if (count > 0) {
        streak++;
      } else if (d > 0) {
        break;
      }
    }

    return NextResponse.json({
      articlesReadThisWeek: weeklyReads,
      totalArticlesRead: totalReads,
      avgReadTimeMinutes: Math.round(avgReadTime),
      topTopics,
      readingStreak: streak,
      topSources,
      weeklyActivity,
      interestDrift: [],
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

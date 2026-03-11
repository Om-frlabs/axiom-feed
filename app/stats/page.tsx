'use client';

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { MobileNav } from '@/components/layout/MobileNav';
import { StatCard } from '@/components/stats/StatCard';
import { ReadingChart } from '@/components/stats/ReadingChart';
import { TopicsRadar } from '@/components/stats/TopicsRadar';
import type { ReadingStats } from '@/types';

export default function StatsPage() {
  const [stats, setStats] = useState<ReadingStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        setStats(data);
      } catch {
        // Handle error
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg-primary)' }}>
      <Sidebar />
      <MobileNav />

      <main className="md:ml-64 pb-20 md:pb-0">
        <TopBar />

        <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Reading Stats</h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Your reading habits and knowledge growth
            </p>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="skeleton h-28 rounded-xl" />
                ))}
              </div>
              <div className="skeleton h-52 rounded-xl" />
              <div className="skeleton h-64 rounded-xl" />
            </div>
          ) : stats ? (
            <div className="space-y-6">
              {/* Stat cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                  title="This Week"
                  value={stats.articlesReadThisWeek}
                  subtitle="articles read"
                  color="var(--color-accent)"
                />
                <StatCard
                  title="Total Read"
                  value={stats.totalArticlesRead}
                  subtitle="all time"
                  color="var(--color-accent-secondary)"
                />
                <StatCard
                  title="Avg Read Time"
                  value={`${stats.avgReadTimeMinutes}m`}
                  subtitle="per article"
                  color="#10b981"
                />
                <StatCard
                  title="Reading Streak"
                  value={`${stats.readingStreak}d`}
                  subtitle="consecutive days"
                  color="#f59e0b"
                />
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ReadingChart data={stats.weeklyActivity} />
                <TopicsRadar topics={stats.topTopics} />
              </div>

              {/* Top sources */}
              {stats.topSources.length > 0 && (
                <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-[var(--color-text-primary)] mb-4">
                    Most Read Sources
                  </h3>
                  <div className="space-y-3">
                    {stats.topSources.map((source, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="text-xs font-mono text-[var(--color-text-muted)] w-6">
                          #{i + 1}
                        </span>
                        {source.faviconUrl ? (
                          <img src={source.faviconUrl} alt="" className="w-5 h-5 rounded" />
                        ) : (
                          <div className="w-5 h-5 rounded bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-secondary)]" />
                        )}
                        <span className="text-sm text-[var(--color-text-primary)] flex-1">
                          {source.sourceName}
                        </span>
                        <span className="text-xs font-mono text-[var(--color-text-muted)]">
                          {source.count} articles
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-[var(--color-text-secondary)]">
                No reading data yet. Start reading articles to see your stats.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

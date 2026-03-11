'use client';

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { MobileNav } from '@/components/layout/MobileNav';
import { ArticleCard } from '@/components/feed/ArticleCard';
import { ArticleCardSkeleton } from '@/components/feed/ArticleCardSkeleton';
import { useInteraction } from '@/hooks/useInteraction';
import type { FeedArticle } from '@/types';

export default function DiscoverPage() {
  const [articles, setArticles] = useState<FeedArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { handleBookmark, handleVote, handleShare } = useInteraction();

  useEffect(() => {
    const fetchDiscover = async () => {
      try {
        const res = await fetch('/api/discover?limit=20');
        const data = await res.json();
        setArticles(data.articles || []);
      } catch {
        // Handle error
      } finally {
        setIsLoading(false);
      }
    };
    fetchDiscover();
  }, []);

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg-primary)' }}>
      <Sidebar />
      <MobileNav />

      <main className="md:ml-64 pb-20 md:pb-0">
        <TopBar />

        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-accent-secondary)]/10 border border-[var(--color-accent-secondary)]/20 text-[var(--color-accent-secondary)] text-xs font-medium mb-3">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12h8M12 8v8" />
              </svg>
              Serendipity Engine
            </div>
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Discover</h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Explore content outside your usual interests. Expand your knowledge bubble.
            </p>
          </div>

          {isLoading ? (
            <div className="grid gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <ArticleCardSkeleton key={i} />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[var(--color-text-secondary)]">
                No discoveries yet. Read more articles to help our AI find surprises for you.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {articles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  onBookmark={handleBookmark}
                  onVote={handleVote}
                  onShare={handleShare}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

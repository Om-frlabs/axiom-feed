'use client';

import React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { MobileNav } from '@/components/layout/MobileNav';
import { FeedTabs } from '@/components/feed/FeedTabs';
import { ArticleCard } from '@/components/feed/ArticleCard';
import { ArticleCardSkeleton } from '@/components/feed/ArticleCardSkeleton';
import { FeedEmpty } from '@/components/feed/FeedEmpty';
import { useFeed } from '@/hooks/useFeed';
import { useInteraction } from '@/hooks/useInteraction';

export default function FeedPage() {
  const { articles, feedMode, isLoading, isLoadingMore, error, hasMore, switchMode, lastArticleRef } = useFeed();
  const { handleBookmark, handleVote, handleShare } = useInteraction();

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg-primary)' }}>
      <Sidebar />
      <MobileNav />

      <main className="md:ml-64 pb-20 md:pb-0">
        <TopBar />

        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
          {/* Feed Tabs */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
              {feedMode === 'foryou' ? 'For You' : feedMode === 'latest' ? 'Latest' : 'Trending'}
            </h1>
            <FeedTabs activeMode={feedMode} onModeChange={switchMode} />
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Loading */}
          {isLoading && (
            <div className="grid gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <ArticleCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && articles.length === 0 && !error && (
            <FeedEmpty mode={feedMode} />
          )}

          {/* Articles */}
          {!isLoading && articles.length > 0 && (
            <div className="grid gap-4">
              {articles.map((article, index) => (
                <div
                  key={article.id}
                  ref={index === articles.length - 1 ? lastArticleRef : null}
                >
                  <ArticleCard
                    article={article}
                    onBookmark={handleBookmark}
                    onVote={handleVote}
                    onShare={handleShare}
                  />
                </div>
              ))}

              {/* Loading more */}
              {isLoadingMore && (
                <div className="grid gap-4">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <ArticleCardSkeleton key={`more-${i}`} />
                  ))}
                </div>
              )}

              {/* End of feed */}
              {!hasMore && articles.length > 0 && (
                <div className="text-center py-8 text-sm text-[var(--color-text-muted)]">
                  You&apos;ve reached the end. Check back later for more.
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

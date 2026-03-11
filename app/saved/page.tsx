'use client';

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { MobileNav } from '@/components/layout/MobileNav';
import { ArticleCard } from '@/components/feed/ArticleCard';
import { ArticleCardSkeleton } from '@/components/feed/ArticleCardSkeleton';
import { useInteraction } from '@/hooks/useInteraction';
import type { FeedArticle } from '@/types';

export default function SavedPage() {
  const [articles, setArticles] = useState<FeedArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { handleBookmark, handleVote, handleShare } = useInteraction();

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        const res = await fetch('/api/bookmarks');
        const data = await res.json();
        setArticles(data.articles || []);
      } catch {
        // Handle error
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookmarks();
  }, []);

  const onBookmark = async (articleId: string, isBookmarked: boolean) => {
    handleBookmark(articleId, isBookmarked);
    if (isBookmarked) {
      setArticles((prev) => prev.filter((a) => a.id !== articleId));
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg-primary)' }}>
      <Sidebar />
      <MobileNav />

      <main className="md:ml-64 pb-20 md:pb-0">
        <TopBar />

        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Reading List</h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              {articles.length} saved article{articles.length !== 1 ? 's' : ''}
            </p>
          </div>

          {isLoading ? (
            <div className="grid gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ArticleCardSkeleton key={i} />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)]/10 flex items-center justify-center mx-auto mb-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="1.5">
                  <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </div>
              <p className="text-[var(--color-text-secondary)]">No saved articles yet</p>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                Bookmark articles from your feed to save them here
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {articles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  onBookmark={onBookmark}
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

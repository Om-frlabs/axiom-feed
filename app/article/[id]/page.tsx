'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { ArticleReader } from '@/components/article/ArticleReader';
import { RelatedArticles } from '@/components/article/RelatedArticles';
import type { ArticleDetail } from '@/types';
import Link from 'next/link';

export default function ArticlePage() {
  const params = useParams();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchArticle = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/articles/${params.id}`);
        if (!res.ok) throw new Error('Article not found');
        const data = await res.json();
        setArticle(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load article');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.id) fetchArticle();
  }, [params.id]);

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg-primary)' }}>
      <Sidebar />
      <MobileNav />

      <main className="md:ml-64 pb-20 md:pb-0">
        {/* Back button */}
        <div className="sticky top-0 z-30 bg-[var(--color-bg-primary)]/80 backdrop-blur-xl border-b border-[var(--color-border)]">
          <div className="px-6 py-3 flex items-center gap-3">
            <Link
              href="/feed"
              className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Back to feed
            </Link>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="max-w-3xl mx-auto px-6 py-12">
            <div className="space-y-4">
              <div className="skeleton h-4 w-32 rounded" />
              <div className="skeleton h-10 w-full rounded" />
              <div className="skeleton h-10 w-3/4 rounded" />
              <div className="skeleton h-6 w-full rounded mt-4" />
              <div className="skeleton h-64 w-full rounded mt-6" />
              <div className="space-y-3 mt-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="skeleton h-4 w-full rounded" />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="max-w-3xl mx-auto px-6 py-12 text-center">
            <p className="text-red-400 mb-4">{error}</p>
            <Link href="/feed" className="text-[var(--color-accent)] hover:text-blue-400 text-sm">
              Return to feed
            </Link>
          </div>
        )}

        {/* Article */}
        {article && (
          <div className="flex gap-8 max-w-6xl mx-auto">
            <div className="flex-1 min-w-0">
              <ArticleReader article={article} />
            </div>

            {/* Related articles sidebar */}
            <div className="hidden lg:block w-80 flex-shrink-0 py-8">
              <div className="sticky top-20">
                <RelatedArticles articles={article.relatedArticles} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

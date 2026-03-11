'use client';

import React from 'react';
import Link from 'next/link';
import { MatchScore } from '@/components/ui/MatchScore';
import type { FeedArticle } from '@/types';

interface RelatedArticlesProps {
  articles: FeedArticle[];
}

export function RelatedArticles({ articles }: RelatedArticlesProps) {
  if (!articles.length) return null;

  return (
    <div className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] rounded-xl p-5">
      <h3 className="text-sm font-semibold text-[var(--color-text-primary)] mb-4 uppercase tracking-wider">
        Related Articles
      </h3>
      <div className="space-y-4">
        {articles.map((article) => (
          <Link
            key={article.id}
            href={`/article/${article.id}`}
            className="block group"
          >
            <div className="flex gap-3">
              {article.imageUrl ? (
                <img
                  src={article.imageUrl}
                  alt=""
                  className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  loading="lazy"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-secondary)]/20 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-[var(--color-text-primary)] line-clamp-2 group-hover:text-[var(--color-accent)] transition-colors">
                  {article.title}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {article.sourceName}
                  </span>
                  <MatchScore score={article.matchScore} size={24} showLabel={false} />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

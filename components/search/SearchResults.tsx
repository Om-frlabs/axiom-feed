'use client';

import React from 'react';
import Link from 'next/link';
import type { SearchResult } from '@/types';
import { MatchScore } from '@/components/ui/MatchScore';

interface SearchResultsProps {
  results: SearchResult[];
  query: string;
}

export function SearchResults({ results, query }: SearchResultsProps) {
  if (query && results.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[var(--color-text-secondary)]">
          No results found for &ldquo;{query}&rdquo;
        </p>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Try different keywords or broader search terms
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {results.map((result) => (
        <Link
          key={result.id}
          href={`/article/${result.id}`}
          className="block bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl p-5 card-hover"
        >
          <div className="flex gap-4">
            {result.imageUrl && (
              <img
                src={result.imageUrl}
                alt=""
                className="w-24 h-24 rounded-lg object-cover flex-shrink-0 hidden sm:block"
                loading="lazy"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-[var(--color-text-muted)]">
                  {result.sourceName}
                </span>
                {result.sourceCategory && (
                  <span className="text-xs px-1.5 py-0.5 bg-[var(--color-bg-panel)] rounded text-[var(--color-text-muted)]">
                    {result.sourceCategory}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-semibold text-[var(--color-text-primary)] line-clamp-2 mb-1">
                {result.title}
              </h3>
              {result.description && (
                <p className="text-xs text-[var(--color-text-secondary)] line-clamp-2 mb-2">
                  {result.description}
                </p>
              )}
              <div className="flex items-center gap-3">
                <MatchScore score={result.matchScore} size={28} showLabel={false} />
                <span className="text-xs text-[var(--color-text-muted)] font-mono">
                  {result.readTime} min read
                </span>
                <span className="text-xs text-[var(--color-text-muted)] font-mono">
                  Score: {(result.combinedScore * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

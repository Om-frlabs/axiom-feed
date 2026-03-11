'use client';

import React from 'react';

export function ArticleCardSkeleton() {
  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl overflow-hidden">
      {/* Image skeleton */}
      <div className="skeleton h-40 w-full" />

      <div className="p-5">
        {/* Source row */}
        <div className="flex items-center gap-2 mb-3">
          <div className="skeleton w-4 h-4 rounded" />
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton h-3 w-12 rounded-full ml-auto" />
        </div>

        {/* Title */}
        <div className="skeleton h-5 w-full rounded mb-2" />
        <div className="skeleton h-5 w-3/4 rounded mb-3" />

        {/* Description */}
        <div className="skeleton h-3 w-full rounded mb-1.5" />
        <div className="skeleton h-3 w-full rounded mb-1.5" />
        <div className="skeleton h-3 w-2/3 rounded mb-4" />

        {/* Meta */}
        <div className="flex items-center gap-3 mb-4">
          <div className="skeleton h-3 w-20 rounded" />
          <div className="skeleton h-3 w-16 rounded" />
        </div>

        {/* Bottom bar */}
        <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
          <div className="skeleton w-10 h-10 rounded-full" />
          <div className="flex gap-1">
            <div className="skeleton w-8 h-8 rounded-lg" />
            <div className="skeleton w-8 h-8 rounded-lg" />
            <div className="skeleton w-8 h-8 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

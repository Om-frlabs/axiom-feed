'use client';

import React from 'react';
import type { FeedMode } from '@/types';

interface FeedTabsProps {
  activeMode: FeedMode;
  onModeChange: (mode: FeedMode) => void;
}

export function FeedTabs({ activeMode, onModeChange }: FeedTabsProps) {
  const tabs: Array<{ mode: FeedMode; label: string; icon: string }> = [
    {
      mode: 'foryou',
      label: 'For You',
      icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
    },
    {
      mode: 'latest',
      label: 'Latest',
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      mode: 'trending',
      label: 'Trending',
      icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
    },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-[var(--color-bg-panel)] border border-[var(--color-border)] rounded-xl">
      {tabs.map((tab) => (
        <button
          key={tab.mode}
          onClick={() => onModeChange(tab.mode)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            activeMode === tab.mode
              ? 'bg-[var(--color-accent)] text-white shadow-lg shadow-[var(--color-accent)]/20'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-card)]'
          }`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={tab.icon} />
          </svg>
          {tab.label}
        </button>
      ))}
    </div>
  );
}

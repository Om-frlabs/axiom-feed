'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

interface FeedEmptyProps {
  mode: string;
}

export function FeedEmpty({ mode }: FeedEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-secondary)]/20 flex items-center justify-center mb-6">
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2" />
        </svg>
      </div>

      <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">
        {mode === 'foryou'
          ? 'Your personalized feed is empty'
          : mode === 'latest'
            ? 'No recent articles'
            : 'Nothing trending yet'}
      </h3>

      <p className="text-sm text-[var(--color-text-secondary)] max-w-md mb-6">
        {mode === 'foryou'
          ? 'Subscribe to some sources to start building your personalized feed. The more you read, the smarter your feed becomes.'
          : 'Check back later or add more sources to see content here.'}
      </p>

      <div className="flex gap-3">
        <Link href="/sources">
          <Button variant="primary">Add Sources</Button>
        </Link>
        <Link href="/discover">
          <Button variant="secondary">Discover Content</Button>
        </Link>
      </div>
    </div>
  );
}

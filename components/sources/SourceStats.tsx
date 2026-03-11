'use client';

import React from 'react';

interface SourceStatsProps {
  totalSources: number;
  activeSources: number;
  totalArticles: number;
}

export function SourceStats({ totalSources, activeSources, totalArticles }: SourceStatsProps) {
  return (
    <div className="grid grid-cols-3 gap-4">
      {[
        { label: 'Total Sources', value: totalSources, color: 'var(--color-accent)' },
        { label: 'Active', value: activeSources, color: '#10b981' },
        { label: 'Total Articles', value: totalArticles, color: 'var(--color-accent-secondary)' },
      ].map((stat) => (
        <div
          key={stat.label}
          className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl p-4 text-center"
        >
          <p
            className="text-2xl font-bold font-mono"
            style={{ color: stat.color }}
          >
            {stat.value.toLocaleString()}
          </p>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}

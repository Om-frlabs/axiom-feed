'use client';

import React from 'react';
import type { TopicStat } from '@/types';

interface TopicsRadarProps {
  topics: TopicStat[];
}

export function TopicsRadar({ topics }: TopicsRadarProps) {
  const maxCount = Math.max(...topics.map((t) => t.count), 1);

  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl p-5">
      <h3 className="text-sm font-semibold text-[var(--color-text-primary)] mb-4">
        Knowledge Map
      </h3>
      <div className="space-y-3">
        {topics.slice(0, 8).map((topic, i) => {
          const width = (topic.count / maxCount) * 100;
          return (
            <div key={i}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-[var(--color-text-secondary)]">
                  {topic.topic}
                </span>
                <span className="text-xs font-mono text-[var(--color-text-muted)]">
                  {topic.percentage}%
                </span>
              </div>
              <div className="h-2 bg-[var(--color-bg-panel)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${width}%`,
                    background: `linear-gradient(90deg, var(--color-accent), var(--color-accent-secondary))`,
                    opacity: 0.7 + (width / 100) * 0.3,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

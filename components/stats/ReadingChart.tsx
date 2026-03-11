'use client';

import React from 'react';
import type { DayActivity } from '@/types';

interface ReadingChartProps {
  data: DayActivity[];
}

export function ReadingChart({ data }: ReadingChartProps) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl p-5">
      <h3 className="text-sm font-semibold text-[var(--color-text-primary)] mb-4">
        Reading Activity
      </h3>
      <div className="flex items-end gap-2 h-40">
        {data.map((day, i) => {
          const height = (day.count / maxCount) * 100;
          const date = new Date(day.date);
          const label = date.toLocaleDateString('en-US', { weekday: 'short' });

          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs font-mono text-[var(--color-text-muted)]">
                {day.count}
              </span>
              <div className="w-full relative" style={{ height: '100%' }}>
                <div
                  className="absolute bottom-0 w-full rounded-t-md transition-all duration-500"
                  style={{
                    height: `${Math.max(height, 4)}%`,
                    background: 'linear-gradient(to top, var(--color-accent), var(--color-accent-secondary))',
                    opacity: height > 0 ? 1 : 0.3,
                  }}
                />
              </div>
              <span className="text-[10px] text-[var(--color-text-muted)]">
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

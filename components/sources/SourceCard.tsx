'use client';

import React from 'react';
import type { Source } from '@/types';
import { Badge } from '@/components/ui/Badge';

interface SourceCardProps {
  source: Source & { isSubscribed?: boolean };
  onToggle?: (sourceId: string, isActive: boolean) => void;
  onRemove?: (sourceId: string) => void;
}

export function SourceCard({ source, onToggle, onRemove }: SourceCardProps) {
  const getHealthColor = () => {
    if (!source.lastFetched) return 'default';
    if (source.fetchError) return 'danger';
    const hoursSince = (Date.now() - new Date(source.lastFetched).getTime()) / (1000 * 60 * 60);
    if (hoursSince < 1) return 'success';
    if (hoursSince < 24) return 'warning';
    return 'danger';
  };

  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl p-5 card-hover">
      <div className="flex items-start gap-4">
        {/* Favicon */}
        {source.faviconUrl ? (
          <img src={source.faviconUrl} alt="" className="w-10 h-10 rounded-lg" />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-secondary)] flex items-center justify-center text-white font-bold text-sm">
            {source.name.charAt(0)}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
              {source.name}
            </h3>
            <Badge variant={getHealthColor() as 'default' | 'success' | 'warning' | 'danger'} size="sm">
              {source.fetchError ? 'Error' : source.isActive ? 'Active' : 'Paused'}
            </Badge>
          </div>

          {source.description && (
            <p className="text-xs text-[var(--color-text-muted)] line-clamp-2 mb-2">
              {source.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs text-[var(--color-text-muted)] font-mono">
            <span>{source.articleCount} articles</span>
            {source.lastFetched && (
              <span>
                Last fetched:{' '}
                {new Date(source.lastFetched).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {onToggle && (
            <button
              onClick={() => onToggle(source.id, source.isActive)}
              className={`p-2 rounded-lg text-sm transition-colors ${
                source.isActive
                  ? 'text-emerald-400 hover:bg-emerald-500/10'
                  : 'text-[var(--color-text-muted)] hover:bg-[var(--color-bg-panel)]'
              }`}
              title={source.isActive ? 'Pause' : 'Resume'}
            >
              {source.isActive ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              )}
            </button>
          )}
          {onRemove && (
            <button
              onClick={() => onRemove(source.id)}
              className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="Remove"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import type { FeedArticle } from '@/types';
import { MatchScore } from '@/components/ui/MatchScore';
import { Badge } from '@/components/ui/Badge';
import { Tooltip } from '@/components/ui/Tooltip';

interface ArticleCardProps {
  article: FeedArticle;
  onBookmark: (articleId: string, isBookmarked: boolean) => void;
  onVote: (articleId: string, vote: 'upvote' | 'downvote') => void;
  onShare: (articleId: string, url: string, title: string) => void;
}

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function ArticleCard({ article, onBookmark, onVote, onShare }: ArticleCardProps) {
  const readTime = article.readTime || Math.ceil((article.wordCount || 200) / 200);

  return (
    <article className="group bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl overflow-hidden card-hover fade-in">
      {/* Hero Image */}
      {article.imageUrl && (
        <Link href={`/article/${article.id}`} className="block relative overflow-hidden aspect-[2/1]">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-card)] via-transparent to-transparent" />
        </Link>
      )}

      {!article.imageUrl && (
        <Link
          href={`/article/${article.id}`}
          className="block h-2 w-full"
          style={{
            background: `linear-gradient(90deg, var(--color-accent), var(--color-accent-secondary))`,
          }}
        />
      )}

      <div className="p-5">
        {/* Source info + time */}
        <div className="flex items-center gap-2 mb-3">
          {article.sourceFaviconUrl ? (
            <img
              src={article.sourceFaviconUrl}
              alt={article.sourceName}
              className="w-4 h-4 rounded"
              loading="lazy"
            />
          ) : (
            <div className="w-4 h-4 rounded bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-secondary)]" />
          )}
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            {article.sourceName}
          </span>
          {article.sourceCategory && (
            <Badge variant="default" size="sm">
              {article.sourceCategory}
            </Badge>
          )}
          <span className="text-xs text-[var(--color-text-muted)] ml-auto">
            {timeAgo(article.publishedAt)}
          </span>
        </div>

        {/* Title */}
        <Link href={`/article/${article.id}`}>
          <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-2 line-clamp-2 group-hover:text-[var(--color-accent)] transition-colors">
            {article.title}
          </h3>
        </Link>

        {/* Description */}
        {article.description && (
          <p className="text-sm text-[var(--color-text-secondary)] mb-4 line-clamp-3">
            {article.description}
          </p>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-3 mb-4">
          {article.author && (
            <span className="text-xs text-[var(--color-text-muted)]">
              by {article.author}
            </span>
          )}
          <span className="text-xs text-[var(--color-text-muted)] font-mono">
            {readTime} min read
          </span>
        </div>

        {/* Bottom bar: match score + actions */}
        <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
          {/* Match Score */}
          <Tooltip content="AI-powered relevance score based on your interests">
            <MatchScore score={article.matchScore} size={36} />
          </Tooltip>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Bookmark */}
            <button
              onClick={(e) => {
                e.preventDefault();
                onBookmark(article.id, article.isBookmarked);
              }}
              className={`p-2 rounded-lg transition-colors ${
                article.isBookmarked
                  ? 'text-[var(--color-accent)] bg-[var(--color-accent)]/10'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-panel)]'
              }`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={article.isBookmarked ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </button>

            {/* Upvote */}
            <button
              onClick={(e) => {
                e.preventDefault();
                onVote(article.id, 'upvote');
              }}
              className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14z" />
                <path d="M7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3" />
              </svg>
            </button>

            {/* Downvote */}
            <button
              onClick={(e) => {
                e.preventDefault();
                onVote(article.id, 'downvote');
              }}
              className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10 15v4a3 3 0 003 3l4-9V2H5.72a2 2 0 00-2 1.7l-1.38 9a2 2 0 002 2.3H10z" />
                <path d="M17 2h2.67A2.31 2.31 0 0122 4v7a2.31 2.31 0 01-2.33 2H17" />
              </svg>
            </button>

            {/* Share */}
            <button
              onClick={(e) => {
                e.preventDefault();
                onShare(article.id, article.url, article.title);
              }}
              className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-panel)] transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8" />
                <polyline points="16 6 12 2 8 6" />
                <line x1="12" y1="2" x2="12" y2="15" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

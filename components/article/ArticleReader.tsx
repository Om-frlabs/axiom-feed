'use client';

import React, { useEffect, useRef } from 'react';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { useInteraction } from '@/hooks/useInteraction';
import { ReadingProgress } from './ReadingProgress';
import type { ArticleDetail } from '@/types';

interface ArticleReaderProps {
  article: ArticleDetail;
}

export function ArticleReader({ article }: ArticleReaderProps) {
  const { progress, milestones, setArticleElement } = useReadingProgress();
  const { trackOpen, trackReadProgress } = useInteraction();
  const hasTrackedOpen = useRef(false);

  useEffect(() => {
    if (!hasTrackedOpen.current) {
      trackOpen(article.id);
      hasTrackedOpen.current = true;
    }
  }, [article.id, trackOpen]);

  // Track reading milestones
  useEffect(() => {
    const lastMilestone = milestones[milestones.length - 1];
    if (lastMilestone) {
      trackReadProgress(article.id, lastMilestone);
    }
  }, [milestones, article.id, trackReadProgress]);

  const readTime = article.readTime || Math.ceil((article.wordCount || 200) / 200);

  return (
    <>
      <ReadingProgress progress={progress} />

      <article
        ref={(el) => setArticleElement(el)}
        className="max-w-3xl mx-auto px-6 py-8"
      >
        {/* Header */}
        <header className="mb-8">
          {/* Source + category */}
          <div className="flex items-center gap-2 mb-4">
            {article.sourceFaviconUrl ? (
              <img src={article.sourceFaviconUrl} alt="" className="w-5 h-5 rounded" />
            ) : (
              <div className="w-5 h-5 rounded bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-secondary)]" />
            )}
            <span className="text-sm font-medium text-[var(--color-text-secondary)]">
              {article.sourceName}
            </span>
            {article.sourceCategory && (
              <span className="text-xs px-2 py-0.5 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-full text-[var(--color-text-muted)]">
                {article.sourceCategory}
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] leading-tight mb-4">
            {article.title}
          </h1>

          {/* Description */}
          {article.description && (
            <p className="text-lg text-[var(--color-text-secondary)] mb-6">
              {article.description}
            </p>
          )}

          {/* Meta */}
          <div className="flex items-center gap-4 text-sm text-[var(--color-text-muted)] pb-6 border-b border-[var(--color-border)]">
            {article.author && <span>By {article.author}</span>}
            {article.publishedAt && (
              <span>
                {new Date(article.publishedAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            )}
            <span className="font-mono">{readTime} min read</span>
          </div>
        </header>

        {/* Hero image */}
        {article.imageUrl && (
          <div className="mb-8 rounded-xl overflow-hidden">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full object-cover"
            />
          </div>
        )}

        {/* Content */}
        <div
          className="article-content"
          dangerouslySetInnerHTML={{
            __html: article.content || '<p>Content not available. Visit the original article.</p>',
          }}
        />

        {/* Footer - original link */}
        <div className="mt-12 pt-6 border-t border-[var(--color-border)]">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-accent)] hover:text-blue-400 transition-colors"
          >
            Read original article
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
        </div>
      </article>
    </>
  );
}

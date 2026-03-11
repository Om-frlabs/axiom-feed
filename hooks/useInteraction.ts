'use client';

import { useCallback, useRef } from 'react';
import { useFeedStore } from '@/store/feedStore';
import type { InteractionType } from '@/types';

export function useInteraction() {
  const { toggleBookmark, setArticleVote, addInteraction } = useFeedStore();
  const debounceTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Send interaction to API
  const sendInteraction = useCallback(
    async (articleId: string, type: InteractionType, value?: number) => {
      try {
        await fetch('/api/interactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ articleId, type, value }),
        });
      } catch (err) {
        console.error('Failed to send interaction:', err);
      }
    },
    []
  );

  // Track article open
  const trackOpen = useCallback(
    (articleId: string) => {
      addInteraction(articleId, 'open');
      sendInteraction(articleId, 'open');
    },
    [addInteraction, sendInteraction]
  );

  // Track reading progress (debounced)
  const trackReadProgress = useCallback(
    (articleId: string, percentage: number) => {
      const key = `read_${articleId}`;
      const existing = debounceTimers.current.get(key);
      if (existing) clearTimeout(existing);

      debounceTimers.current.set(
        key,
        setTimeout(() => {
          addInteraction(articleId, 'read_pct', percentage);
          sendInteraction(articleId, 'read_pct', percentage);
          debounceTimers.current.delete(key);
        }, 2000)
      );
    },
    [addInteraction, sendInteraction]
  );

  // Toggle bookmark (optimistic)
  const handleBookmark = useCallback(
    async (articleId: string, isCurrentlyBookmarked: boolean) => {
      toggleBookmark(articleId);

      try {
        if (isCurrentlyBookmarked) {
          await fetch(`/api/bookmarks/${articleId}`, { method: 'DELETE' });
        } else {
          await fetch('/api/bookmarks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ articleId }),
          });
          sendInteraction(articleId, 'bookmark');
        }
      } catch {
        // Revert optimistic update
        toggleBookmark(articleId);
      }
    },
    [toggleBookmark, sendInteraction]
  );

  // Vote (optimistic)
  const handleVote = useCallback(
    (articleId: string, vote: 'upvote' | 'downvote') => {
      setArticleVote(articleId, vote);
      addInteraction(articleId, vote);
      sendInteraction(articleId, vote);
    },
    [setArticleVote, addInteraction, sendInteraction]
  );

  // Share
  const handleShare = useCallback(
    async (articleId: string, url: string, title: string) => {
      try {
        if (navigator.share) {
          await navigator.share({ title, url });
        } else {
          await navigator.clipboard.writeText(url);
        }
        addInteraction(articleId, 'share');
        sendInteraction(articleId, 'share');
      } catch {
        // User cancelled share
      }
    },
    [addInteraction, sendInteraction]
  );

  return {
    trackOpen,
    trackReadProgress,
    handleBookmark,
    handleVote,
    handleShare,
  };
}

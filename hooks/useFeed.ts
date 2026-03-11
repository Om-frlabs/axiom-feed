'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFeedStore } from '@/store/feedStore';
import type { FeedMode } from '@/types';

export function useFeed() {
  const router = useRouter();
  const {
    articles,
    feedMode,
    cursor,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    setFeedMode,
    setArticles,
    appendArticles,
    setLoading,
    setLoadingMore,
    setError,
  } = useFeedStore();

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Fetch initial feed
  const fetchFeed = useCallback(
    async (mode: FeedMode) => {
      setLoading(true);
      try {
        const endpoint =
          mode === 'foryou'
            ? '/api/feed'
            : mode === 'latest'
              ? '/api/feed/latest'
              : '/api/feed/trending';

        const res = await fetch(`${endpoint}?limit=20`);
        if (!res.ok) throw new Error('Failed to fetch feed');

        const data = await res.json();

        // Redirect to onboarding if user hasn't completed it
        if (data.needsOnboarding) {
          router.push('/onboarding');
          return;
        }

        setArticles(data.articles);
        if (data.nextCursor) {
          useFeedStore.setState({ cursor: data.nextCursor, hasMore: true });
        } else {
          useFeedStore.setState({ cursor: null, hasMore: false });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    },
    [setArticles, setError, setLoading, router]
  );

  // Load more articles (infinite scroll)
  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;
    setLoadingMore(true);

    try {
      const endpoint =
        feedMode === 'foryou'
          ? '/api/feed'
          : feedMode === 'latest'
            ? '/api/feed/latest'
            : '/api/feed/trending';

      const params = new URLSearchParams({ limit: '20' });
      if (cursor) params.set('cursor', cursor);

      const res = await fetch(`${endpoint}?${params}`);
      if (!res.ok) throw new Error('Failed to load more');

      const data = await res.json();
      appendArticles(data.articles, data.nextCursor || null);
    } catch {
      setLoadingMore(false);
    }
  }, [feedMode, cursor, hasMore, isLoadingMore, appendArticles, setLoadingMore]);

  // Switch feed mode
  const switchMode = useCallback(
    (mode: FeedMode) => {
      setFeedMode(mode);
      fetchFeed(mode);
    },
    [setFeedMode, fetchFeed]
  );

  // Infinite scroll intersection observer
  const lastArticleRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoadingMore) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) {
            loadMore();
          }
        },
        { threshold: 0.1 }
      );

      if (node) observerRef.current.observe(node);
      loadMoreRef.current = node;
    },
    [isLoadingMore, hasMore, loadMore]
  );

  // Fetch on mode change
  useEffect(() => {
    fetchFeed(feedMode);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    articles,
    feedMode,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    switchMode,
    lastArticleRef,
    refresh: () => fetchFeed(feedMode),
  };
}

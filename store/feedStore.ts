'use client';

import { create } from 'zustand';
import type { FeedArticle, FeedMode, InteractionType } from '@/types';

interface FeedState {
  // Feed state
  articles: FeedArticle[];
  feedMode: FeedMode;
  cursor: string | null;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;

  // Interaction buffer
  pendingInteractions: Array<{
    articleId: string;
    type: InteractionType;
    value?: number;
    timestamp: number;
  }>;

  // Actions
  setFeedMode: (mode: FeedMode) => void;
  setArticles: (articles: FeedArticle[]) => void;
  appendArticles: (articles: FeedArticle[], cursor: string | null) => void;
  setLoading: (loading: boolean) => void;
  setLoadingMore: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Optimistic updates
  toggleBookmark: (articleId: string) => void;
  setArticleVote: (articleId: string, vote: 'upvote' | 'downvote' | null) => void;
  
  // Interaction buffer
  addInteraction: (articleId: string, type: InteractionType, value?: number) => void;
  flushInteractions: () => Array<{
    articleId: string;
    type: InteractionType;
    value?: number;
    timestamp: number;
  }>;
  
  // Reset
  reset: () => void;
}

const initialState = {
  articles: [],
  feedMode: 'foryou' as FeedMode,
  cursor: null,
  hasMore: true,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  pendingInteractions: [],
};

export const useFeedStore = create<FeedState>((set, get) => ({
  ...initialState,

  setFeedMode: (mode) =>
    set({
      feedMode: mode,
      articles: [],
      cursor: null,
      hasMore: true,
      error: null,
    }),

  setArticles: (articles) =>
    set({
      articles,
      isLoading: false,
      error: null,
    }),

  appendArticles: (articles, cursor) =>
    set((state) => ({
      articles: [...state.articles, ...articles],
      cursor,
      hasMore: articles.length > 0,
      isLoadingMore: false,
    })),

  setLoading: (loading) => set({ isLoading: loading }),
  setLoadingMore: (loading) => set({ isLoadingMore: loading }),
  setError: (error) => set({ error, isLoading: false, isLoadingMore: false }),

  toggleBookmark: (articleId) =>
    set((state) => ({
      articles: state.articles.map((a) =>
        a.id === articleId ? { ...a, isBookmarked: !a.isBookmarked } : a
      ),
    })),

  setArticleVote: (articleId, vote) =>
    set((state) => ({
      articles: state.articles.map((a) =>
        a.id === articleId
          ? {
              ...a,
              engagementScore:
                a.engagementScore + (vote === 'upvote' ? 3 : vote === 'downvote' ? -3 : 0),
            }
          : a
      ),
    })),

  addInteraction: (articleId, type, value) =>
    set((state) => ({
      pendingInteractions: [
        ...state.pendingInteractions,
        { articleId, type, value, timestamp: Date.now() },
      ],
    })),

  flushInteractions: () => {
    const { pendingInteractions } = get();
    set({ pendingInteractions: [] });
    return pendingInteractions;
  },

  reset: () => set(initialState),
}));

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SearchResult } from '@/types';

export function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const search = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const params = new URLSearchParams({ q: searchQuery, limit: '20' });
      const res = await fetch(`/api/search?${params}`);
      if (!res.ok) throw new Error('Search failed');

      const data = await res.json();
      setResults(data.results);
    } catch (err) {
      console.error('Search error:', err);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const debouncedSearch = useCallback(
    (searchQuery: string) => {
      setQuery(searchQuery);

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(() => {
        search(searchQuery);
      }, 300);
    },
    [search]
  );

  // Load search history
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await fetch('/api/search?history=true');
        if (res.ok) {
          const data = await res.json();
          setSearchHistory(data.history || []);
        }
      } catch {
        // Ignore
      }
    };
    loadHistory();
  }, []);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
  }, []);

  return {
    query,
    results,
    isSearching,
    searchHistory,
    search: debouncedSearch,
    clearSearch,
    setQuery: debouncedSearch,
  };
}

'use client';

import React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { SearchBar } from '@/components/search/SearchBar';
import { SearchResults } from '@/components/search/SearchResults';
import { useSearch } from '@/hooks/useSearch';

export default function SearchPage() {
  const { query, results, isSearching, searchHistory, search } = useSearch();

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg-primary)' }}>
      <Sidebar />
      <MobileNav />

      <main className="md:ml-64 pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-1">Search</h1>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Powered by semantic AI search — find articles by meaning, not just keywords
            </p>
          </div>

          <SearchBar
            query={query}
            onSearch={search}
            isSearching={isSearching}
            searchHistory={searchHistory}
          />

          <div className="mt-6">
            {isSearching ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="skeleton h-28 rounded-xl" />
                ))}
              </div>
            ) : (
              <SearchResults results={results} query={query} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

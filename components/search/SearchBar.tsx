'use client';

import React from 'react';

interface SearchBarProps {
  query: string;
  onSearch: (query: string) => void;
  isSearching: boolean;
  searchHistory: string[];
}

export function SearchBar({ query, onSearch, isSearching, searchHistory }: SearchBarProps) {
  return (
    <div className="relative">
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
          {isSearching ? (
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          )}
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search articles semantically..."
          className="w-full pl-12 pr-4 py-3.5 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]/50 transition-all text-base"
          autoFocus
        />
      </div>

      {/* Recent searches */}
      {!query && searchHistory.length > 0 && (
        <div className="mt-4">
          <h4 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
            Recent Searches
          </h4>
          <div className="flex flex-wrap gap-2">
            {searchHistory.slice(0, 8).map((term, i) => (
              <button
                key={i}
                onClick={() => onSearch(term)}
                className="px-3 py-1.5 text-sm bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

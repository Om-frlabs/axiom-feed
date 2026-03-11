'use client';

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { MobileNav } from '@/components/layout/MobileNav';
import { SourceCard } from '@/components/sources/SourceCard';
import { AddSourceModal } from '@/components/sources/AddSourceModal';
import { SourceStats } from '@/components/sources/SourceStats';
import { Button } from '@/components/ui/Button';
import type { Source } from '@/types';

export default function SourcesPage() {
  const [sources, setSources] = useState<(Source & { isSubscribed: boolean })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchSources = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/sources');
      const data = await res.json();
      setSources(data.sources || []);
    } catch {
      // Handle error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  const handleAddSource = async (url: string) => {
    await fetch('/api/sources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    fetchSources();
  };

  const handleToggle = async (sourceId: string, isActive: boolean) => {
    await fetch(`/api/sources/${sourceId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !isActive }),
    });
    setSources((prev) =>
      prev.map((s) => (s.id === sourceId ? { ...s, isActive: !isActive } : s))
    );
  };

  const handleRemove = async (sourceId: string) => {
    await fetch(`/api/sources/${sourceId}`, { method: 'DELETE' });
    setSources((prev) => prev.filter((s) => s.id !== sourceId));
  };

  const activeSources = sources.filter((s) => s.isActive).length;
  const totalArticles = sources.reduce((sum, s) => sum + s.articleCount, 0);

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg-primary)' }}>
      <Sidebar />
      <MobileNav />

      <main className="md:ml-64 pb-20 md:pb-0">
        <TopBar />

        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Sources</h1>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                Manage your RSS feed subscriptions
              </p>
            </div>
            <Button variant="primary" onClick={() => setShowAddModal(true)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add Source
            </Button>
          </div>

          {/* Stats */}
          <div className="mb-6">
            <SourceStats
              totalSources={sources.length}
              activeSources={activeSources}
              totalArticles={totalArticles}
            />
          </div>

          {/* Source list */}
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-24 rounded-xl" />
              ))}
            </div>
          ) : sources.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[var(--color-text-secondary)] mb-4">
                No sources yet. Add your first RSS feed to get started.
              </p>
              <Button variant="primary" onClick={() => setShowAddModal(true)}>
                Add Your First Source
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {sources.map((source) => (
                <SourceCard
                  key={source.id}
                  source={source}
                  onToggle={handleToggle}
                  onRemove={handleRemove}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <AddSourceModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddSource}
      />
    </div>
  );
}

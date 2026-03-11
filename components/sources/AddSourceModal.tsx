'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface AddSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (url: string) => Promise<void>;
}

export function AddSourceModal({ isOpen, onClose, onAdd }: AddSourceModalProps) {
  const [url, setUrl] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [preview, setPreview] = useState<{
    valid: boolean;
    name?: string;
    description?: string | null;
    itemCount?: number;
    error?: string;
  } | null>(null);

  const handleValidate = async () => {
    if (!url.trim()) return;
    setIsValidating(true);
    setPreview(null);

    try {
      const res = await fetch('/api/sources/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      setPreview(data);
    } catch {
      setPreview({ valid: false, error: 'Failed to validate feed' });
    } finally {
      setIsValidating(false);
    }
  };

  const handleAdd = async () => {
    if (!preview?.valid) return;
    await onAdd(url);
    setUrl('');
    setPreview(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add RSS Source" size="md">
      <div className="space-y-4">
        {/* URL Input */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
            Feed URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/feed.xml"
              className="flex-1 px-4 py-2.5 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-lg text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
              onKeyDown={(e) => e.key === 'Enter' && handleValidate()}
            />
            <Button
              variant="secondary"
              onClick={handleValidate}
              isLoading={isValidating}
              disabled={!url.trim()}
            >
              Validate
            </Button>
          </div>
        </div>

        {/* Preview */}
        {preview && (
          <div
            className={`p-4 rounded-lg border ${
              preview.valid
                ? 'border-emerald-500/30 bg-emerald-500/5'
                : 'border-red-500/30 bg-red-500/5'
            }`}
          >
            {preview.valid ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-sm font-semibold text-emerald-400">
                    Valid Feed
                  </span>
                </div>
                <h4 className="text-sm font-medium text-[var(--color-text-primary)]">
                  {preview.name}
                </h4>
                {preview.description && (
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">
                    {preview.description}
                  </p>
                )}
                <p className="text-xs text-[var(--color-text-muted)] mt-2 font-mono">
                  {preview.itemCount} articles found
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-400" />
                <span className="text-sm text-red-400">{preview.error}</span>
              </div>
            )}
          </div>
        )}

        {/* Submit */}
        {preview?.valid && (
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAdd}>
              Subscribe
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

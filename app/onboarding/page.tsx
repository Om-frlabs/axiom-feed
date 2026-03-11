'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TopicPicker } from '@/components/onboarding/TopicPicker';
import { OnboardingProgress } from '@/components/onboarding/OnboardingProgress';
import { Button } from '@/components/ui/Button';

export default function OnboardingPage() {
  const router = useRouter();
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async () => {
    if (selectedTopics.length < 3) return;
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topics: selectedTopics }),
      });

      if (res.ok) {
        router.push('/feed');
      }
    } catch {
      // Handle error
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg-primary)' }}>
      {/* Header */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-bg-panel)]">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <OnboardingProgress step={1} totalSteps={1} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="max-w-4xl w-full">
          {/* Heading */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/20 text-[var(--color-accent)] text-xs font-medium mb-4">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
              Personalization
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] mb-3">
              What are you interested in?
            </h1>
            <p className="text-lg text-[var(--color-text-secondary)] max-w-xl mx-auto">
              Select 3–8 topics to personalize your feed. We&apos;ll use AI to learn your preferences over time.
            </p>
          </div>

          {/* Topic Picker */}
          <TopicPicker selectedTopics={selectedTopics} onToggle={toggleTopic} />

          {/* Footer */}
          <div className="flex items-center justify-between mt-10 pt-6 border-t border-[var(--color-border)]">
            <p className="text-sm text-[var(--color-text-muted)]">
              {selectedTopics.length} of 3–8 topics selected
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={handleSubmit}
              isLoading={isSubmitting}
              disabled={selectedTopics.length < 3 || selectedTopics.length > 8}
            >
              Continue to Feed
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

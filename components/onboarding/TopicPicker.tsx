'use client';

import React from 'react';
import { ONBOARDING_TOPICS } from '@/types';

interface TopicPickerProps {
  selectedTopics: string[];
  onToggle: (topic: string) => void;
}

export function TopicPicker({ selectedTopics, onToggle }: TopicPickerProps) {
  const topicIcons: Record<string, string> = {
    Technology: '💻',
    'AI/ML': '🤖',
    Security: '🔒',
    Design: '🎨',
    Science: '🔬',
    Finance: '💰',
    Startups: '🚀',
    'Open Source': '📦',
    'Web Dev': '🌐',
    Mobile: '📱',
    Cloud: '☁️',
    Crypto: '🪙',
    Politics: '🏛️',
    Health: '🏥',
    Space: '🌌',
    Gaming: '🎮',
    Climate: '🌍',
    Business: '📊',
    Philosophy: '🧠',
    Mathematics: '📐',
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
      {ONBOARDING_TOPICS.map((topic) => {
        const isSelected = selectedTopics.includes(topic);
        return (
          <button
            key={topic}
            onClick={() => onToggle(topic)}
            className={`topic-chip flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium ${
              isSelected
                ? 'selected border-transparent shadow-lg'
                : 'border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <span className="text-lg">{topicIcons[topic] || '📌'}</span>
            <span>{topic}</span>
          </button>
        );
      })}
    </div>
  );
}

'use client';

import React from 'react';

interface OnboardingProgressProps {
  step: number;
  totalSteps: number;
}

export function OnboardingProgress({ step, totalSteps }: OnboardingProgressProps) {
  const progress = (step / totalSteps) * 100;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-medium text-[var(--color-text-muted)]">
          Step {step} of {totalSteps}
        </span>
        <span className="text-xs font-mono text-[var(--color-text-muted)]">
          {Math.round(progress)}%
        </span>
      </div>
      <div className="h-1 bg-[var(--color-bg-card)] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, var(--color-accent), var(--color-accent-secondary))',
          }}
        />
      </div>
    </div>
  );
}

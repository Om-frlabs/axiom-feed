'use client';

import React from 'react';

interface MatchScoreProps {
  score: number; // 0-100
  size?: number;
  showLabel?: boolean;
}

export function MatchScore({ score, size = 40, showLabel = true }: MatchScoreProps) {
  const radius = (size - 4) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = () => {
    if (score >= 80) return { stroke: '#10b981', text: '#10b981' }; // green
    if (score >= 60) return { stroke: '#3b82f6', text: '#3b82f6' }; // blue
    if (score >= 40) return { stroke: '#f59e0b', text: '#f59e0b' }; // amber
    return { stroke: '#6b7280', text: '#6b7280' }; // gray
  };

  const color = getColor();

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="3"
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color.stroke}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
            style={{
              filter: `drop-shadow(0 0 4px ${color.stroke}40)`,
            }}
          />
        </svg>
        {/* Center text */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: size * 0.28,
            fontWeight: 600,
            color: color.text,
          }}
        >
          {score}
        </div>
      </div>
      {showLabel && (
        <span
          className="text-xs font-medium"
          style={{ color: color.text, fontFamily: 'var(--font-mono)' }}
        >
          Match
        </span>
      )}
    </div>
  );
}

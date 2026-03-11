'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function useReadingProgress() {
  const [progress, setProgress] = useState(0);
  const [milestones, setMilestones] = useState<number[]>([]);
  const articleRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const calculateProgress = useCallback(() => {
    if (!articleRef.current) return;

    const element = articleRef.current;
    const rect = element.getBoundingClientRect();
    const elementTop = rect.top;
    const elementHeight = rect.height;
    const viewportHeight = window.innerHeight;

    const scrolledPast = Math.max(0, -elementTop);
    const totalScrollable = Math.max(1, elementHeight - viewportHeight);
    const percentage = Math.min(100, (scrolledPast / totalScrollable) * 100);

    setProgress(Math.round(percentage));
  }, []);

  // Throttle scroll handler with requestAnimationFrame
  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return; // already scheduled
    rafRef.current = requestAnimationFrame(() => {
      calculateProgress();
      rafRef.current = null;
    });
  }, [calculateProgress]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [handleScroll]);

  // Track milestones (25%, 50%, 75%, 100%)
  useEffect(() => {
    const milestone = [25, 50, 75, 100].find(
      (m) => progress >= m && !milestones.includes(m)
    );
    if (milestone) {
      setMilestones((prev) => [...prev, milestone]);
    }
  }, [progress, milestones]);

  const setArticleElement = useCallback((element: HTMLElement | null) => {
    articleRef.current = element;
  }, []);

  return {
    progress,
    milestones,
    setArticleElement,
  };
}

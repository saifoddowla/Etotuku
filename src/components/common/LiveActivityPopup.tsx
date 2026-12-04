/**
 * @license
 * Akhanei (এখানেই) — Draggable Bottom-Left Z–A Live Activity Notification Popup
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { X, ArrowDownZA, TrendingUp, GripVertical } from 'lucide-react';

export const LiveActivityPopup: React.FC = () => {
  const { liveActivities, setCurrentView } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisibleWindow, setIsVisibleWindow] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startRef = useRef<{ px: number; py: number; ex: number; ey: number }>({
    px: 0,
    py: 0,
    ex: 0,
    ey: 0
  });

  // Sort strictly Z to A so items cycle in descending alphabetical order
  const sortedActivities = useMemo(() => {
    return [...liveActivities].sort((a, b) =>
      b.title.localeCompare(a.title, 'bn')
    );
  }, [liveActivities]);

  // Increased popup show time gap: wait 8s initially, show for 10s, then pause for 22s before next show
  useEffect(() => {
    if (isDismissed || sortedActivities.length === 0) return;

    const initialTimer = setTimeout(() => {
      setIsVisibleWindow(true);
    }, 8000);

    return () => clearTimeout(initialTimer);
  }, [isDismissed, sortedActivities.length]);

  useEffect(() => {
    if (isDismissed || isPaused || sortedActivities.length === 0 || !isVisibleWindow) return;

    const hideTimer = setTimeout(() => {
      setIsVisibleWindow(false);
    }, 10000);

    return () => clearTimeout(hideTimer);
  }, [isDismissed, isPaused, isVisibleWindow, sortedActivities.length, currentIndex]);

  useEffect(() => {
    if (isDismissed || isPaused || sortedActivities.length === 0 || isVisibleWindow) return;

    const nextTimer = setTimeout(() => {
      setCurrentIndex(prev => (prev + 1) % sortedActivities.length);
      setIsVisibleWindow(true);
    }, 22000);

    return () => clearTimeout(nextTimer);
  }, [isDismissed, isPaused, isVisibleWindow, sortedActivities.length]);

  useEffect(() => {
    const handleResize = () => {
      if (!position || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setPosition(prev =>
        prev
          ? {
              x: Math.min(Math.max(8, prev.x), Math.max(8, window.innerWidth - rect.width - 8)),
              y: Math.min(Math.max(8, prev.y), Math.max(8, window.innerHeight - rect.height - 8))
            }
          : null
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [position]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest('button[aria-label="নোটিফিকেশন বন্ধ করুন"]')) return;
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    draggingRef.current = true;
    movedRef.current = false;
    startRef.current = { px: e.clientX, py: e.clientY, ex: rect.left, ey: rect.top };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !containerRef.current) return;
    const dx = e.clientX - startRef.current.px;
    const dy = e.clientY - startRef.current.py;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) movedRef.current = true;
    const rect = containerRef.current.getBoundingClientRect();
    const nextX = Math.min(Math.max(8, startRef.current.ex + dx), Math.max(8, window.innerWidth - rect.width - 8));
    const nextY = Math.min(Math.max(8, startRef.current.ey + dy), Math.max(8, window.innerHeight - rect.height - 8));
    setPosition({ x: nextX, y: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  if (isDismissed || !isVisibleWindow || sortedActivities.length === 0) return null;

  const currentItem = sortedActivities[currentIndex];
  const styleObj: React.CSSProperties | undefined = position
    ? { left: `${position.x}px`, top: `${position.y}px`, right: 'auto', bottom: 'auto' }
    : undefined;

  return (
    <div
      ref={containerRef}
      data-testid="live-activity-popup"
      style={styleObj}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      title="ধরে যেকোনো দিকে সরান"
      className="fixed bottom-16 left-2.5 right-2.5 sm:right-auto sm:bottom-4 sm:left-4 z-40 sm:max-w-sm rounded-xl border border-blue-200 bg-white/95 backdrop-blur-md p-2.5 sm:p-3 shadow-lg dark:border-blue-900 dark:bg-slate-900/95 cursor-grab active:cursor-grabbing select-none touch-none"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 text-left min-w-0 flex-1">
          <GripVertical className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
          <button
            type="button"
            onClick={() => {
              if (movedRef.current) {
                movedRef.current = false;
                return;
              }
              if (currentItem.type === 'new_classified') {
                setCurrentView('classifieds', { subFilter: 'all', category: 'all', condition: 'all' });
              } else {
                setCurrentView('marketplace', { marketCategory: 'all' });
              }
            }}
            className="flex items-start gap-2.5 text-left group min-w-0 flex-1"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 mt-0.5">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-blue-700">
                {currentItem.title}
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-1 mt-0.5 flex items-center gap-1.5">
                <span className="font-semibold text-orange-600 dark:text-orange-400">
                  {currentItem.userName}
                </span>
                <span>·</span>
                <span>{currentItem.userLocation}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-0.5 text-slate-600 dark:text-slate-400">
                  <ArrowDownZA className="h-3 w-3" /> {currentItem.timestamp}
                </span>
              </p>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="rounded p-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
          aria-label="নোটিফিকেশন বন্ধ করুন"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

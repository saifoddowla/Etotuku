/**
 * @license
 * Akhanei (এখানেই) — Mobile-Safe, Viewport-Bounded & Freely Movable Modal Shell
 * Can be dragged in any direction via the header drag handle while staying within viewport bounds.
 */

import React, { useEffect, useRef, useState } from 'react';
import { X, Move } from 'lucide-react';

interface ResponsiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  maxWidthClass?: string;
  zIndexClass?: string;
  bodyClassName?: string;
  hideHeaderBar?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const ResponsiveModal: React.FC<ResponsiveModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  maxWidthClass = 'max-w-lg',
  zIndexClass = 'z-[80]',
  bodyClassName = 'p-4 sm:p-6',
  hideHeaderBar = false,
  footer,
  children
}) => {
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  }>({ active: false, startX: 0, startY: 0, origOffsetX: 0, origOffsetY: 0 });

  useEffect(() => {
    if (!isOpen) {
      setOffset({ x: 0, y: 0 });
      return;
    }
    setOffset({ x: 0, y: 0 });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handleDragStart = (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea')) return;
    if (!cardRef.current) return;

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: offset.x,
      origOffsetY: offset.y
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic pointer events without active pointerId
    }
  };

  const handleDragMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStateRef.current.active || !cardRef.current) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;

    const cardRect = cardRef.current.getBoundingClientRect();
    const baseTop = (window.innerHeight - cardRect.height) / 2;
    const maxOffsetX = Math.max(48, (window.innerWidth - cardRect.width) / 2 + Math.min(96, cardRect.width * 0.25));
    const minY = Math.min(-24, 8 - baseTop);
    const maxY = Math.max(48, window.innerHeight - 68 - baseTop);

    const nextX = Math.min(Math.max(dragStateRef.current.origOffsetX + dx, -maxOffsetX), maxOffsetX);
    const nextY = Math.min(Math.max(dragStateRef.current.origOffsetY + dy, minY), maxY);

    setOffset({ x: nextX, y: nextY });
  };

  const handleDragEnd = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-2.5 sm:p-4`}
      role="dialog"
      aria-modal="true"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        onClick={e => e.stopPropagation()}
        style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
        className={`relative w-full ${maxWidthClass} max-h-[calc(100dvh-1.25rem)] sm:max-h-[90dvh] flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900`}
      >
        {/* Always-Visible Sticky Draggable Header */}
        {!hideHeaderBar ? (
          <div
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            title="ধরে যেকোনো দিকে সরান"
            className="shrink-0 flex items-start justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 sm:px-5 sm:py-3.5 dark:border-slate-800 dark:bg-slate-900/95 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {badge}
                <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Move className="h-3 w-3" /> সরান
                </span>
              </div>
              {title && (
                <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                  {title}
                </div>
              )}
              {subtitle && (
                <div className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                  {subtitle}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              title="বন্ধ করুন (Close)"
              className="min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-800 hover:bg-red-50 hover:border-red-300 hover:text-red-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-red-950/50 dark:hover:text-red-300 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            title="ধরে যেকোনো দিকে সরান"
            className="shrink-0 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <Move className="h-3.5 w-3.5" /> ধরে যেকোনো দিকে সরান
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              title="বন্ধ করুন (Close)"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 shadow-sm hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Internally Scrollable Modal Body */}
        <div className={`flex-1 overflow-y-auto overscroll-contain ${bodyClassName}`}>
          {children}
        </div>

        {/* Optional Fixed Footer */}
        {footer && (
          <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5 dark:border-slate-800 dark:bg-slate-950">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

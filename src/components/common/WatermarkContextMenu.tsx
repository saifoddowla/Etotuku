/**
 * @license
 * Akhanei (এখানেই) — Global Right-Click Watermarked Image Download Popover
 * Intercepts browser save-image context menu on content images across the site so
 * any right-click download automatically stamps the centered Akhanei logo watermark.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Download, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BRAND_LOGO_ICON } from '../../utils/media';
import { downloadWatermarkedImage } from '../../utils/watermarkedDownload';

interface ContextTargetState {
  x: number;
  y: number;
  src: string;
  alt: string;
  isBlurred: boolean;
}

export const WatermarkContextMenu: React.FC = () => {
  const { showNotification } = useApp();
  const [target, setTarget] = useState<ContextTargetState | null>(null);
  const [downloading, setDownloading] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const eventTarget = e.target as HTMLElement | null;
      const img = eventTarget?.closest('img') as HTMLImageElement | null;
      if (!img) {
        setTarget(null);
        return;
      }

      // Skip navigation chrome or explicitly opted-out UI icons
      if (img.closest('header') || img.dataset.noWatermark === 'true') {
        return;
      }

      const isBlurred =
        img.dataset.blurred === 'true' ||
        img.className.includes('blur-lg') ||
        img.className.includes('blur-md');

      e.preventDefault();

      if (isBlurred) {
        setTarget(null);
        showNotification('সংবেদনশীল ছবি ডাউনলোড করতে প্রথমে "স্পষ্ট ছবি দেখুন" বাটনে ক্লিক করুন।');
        return;
      }

      const menuWidth = 264;
      const menuHeight = 128;
      const clampedX = Math.min(Math.max(12, e.clientX), window.innerWidth - menuWidth - 12);
      const clampedY = Math.min(Math.max(12, e.clientY), window.innerHeight - menuHeight - 12);

      setTarget({
        x: clampedX,
        y: clampedY,
        src: img.currentSrc || img.src,
        alt: img.alt || 'etotuku_photo',
        isBlurred: false
      });
    };

    const closeMenu = (e: Event) => {
      if (e.type === 'mousedown' && menuRef.current && menuRef.current.contains(e.target as Node)) {
        return;
      }
      setTarget(null);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTarget(null);
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('mousedown', closeMenu);
    window.addEventListener('scroll', closeMenu, true);
    window.addEventListener('resize', closeMenu);
    window.addEventListener('keydown', handleKey);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('mousedown', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
      window.removeEventListener('resize', closeMenu);
      window.removeEventListener('keydown', handleKey);
    };
  }, [showNotification]);

  if (!target) return null;

  const handleDownload = async () => {
    setDownloading(true);
    const result = await downloadWatermarkedImage(target.src, target.alt);
    setDownloading(false);
    setTarget(null);

    if (result.success) {
      showNotification('ডাউনলোড সম্পন্ন হয়েছে।');
    } else {
      showNotification(result.error || 'ছবিটি ডাউনলোড করা যায়নি।');
    }
  };

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest('button')) return;
    if (!target) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = target.x;
    const origY = target.y;

    const onMove = (ev: PointerEvent) => {
      const nextX = Math.min(Math.max(12, origX + (ev.clientX - startX)), window.innerWidth - 276);
      const nextY = Math.min(Math.max(12, origY + (ev.clientY - startY)), window.innerHeight - 140);
      setTarget(prev => (prev ? { ...prev, x: nextX, y: nextY } : null));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      ref={menuRef}
      style={{ left: `${target.x}px`, top: `${target.y}px` }}
      className="fixed z-[100] w-[264px] rounded-2xl border border-blue-200 bg-white p-3 shadow-2xl dark:border-blue-800 dark:bg-slate-900"
    >
      <div
        onPointerDown={handleDragStart}
        title="ধরে যেকোনো দিকে সরান"
        className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={BRAND_LOGO_ICON}
            alt="Etotuku"
            data-no-watermark="true"
            className="h-5 w-5 rounded object-contain shrink-0"
          />
          <span className="text-[11px] font-extrabold text-blue-800 dark:text-blue-400 truncate">
            ছবি ডাউনলোড অপশন
          </span>
        </div>
        <button
          type="button"
          onClick={() => setTarget(null)}
          aria-label="বন্ধ করুন"
          className="rounded p-0.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <button
        type="button"
        disabled={downloading}
        onClick={handleDownload}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-3 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-blue-800 disabled:opacity-60 transition-colors"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{downloading ? 'ডাউনলোড হচ্ছে...' : 'ডাউনলোড করুন'}</span>
      </button>

      <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
        <ShieldCheck className="h-3 w-3 text-blue-600 shrink-0" />
        সরাসরি আপনার ডিভাইসে উচ্চমানের ছবি সংরক্ষণ করুন।
      </p>
    </div>
  );
};

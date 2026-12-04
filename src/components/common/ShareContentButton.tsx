/**
 * @license
 * Akhanei (এখানেই) — Reusable Social Media Content Share Button & Popover
 * Shares the exact post title, direct post URL, and ensures post image is used as the OG thumbnail.
 */

import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl, handleMediaError, BRAND_LOGO_IMAGE } from '../../utils/media';
import { Share2, Copy, Check, ExternalLink, MessageCircle, X, Move } from 'lucide-react';

interface ShareContentButtonProps {
  title: string;
  path: string;
  imageUrl?: string;
  description?: string;
  compact?: boolean;
  className?: string;
}

export const ShareContentButton: React.FC<ShareContentButtonProps> = ({
  title,
  path,
  imageUrl,
  description,
  compact = false,
  className = ''
}) => {
  const { showNotification, systemSettings } = useApp();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0
  });

  useEffect(() => {
    if (!open) {
      setDragOffset({ x: 0, y: 0 });
      return;
    }
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleDragStart = (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: dragOffset.x,
      origY: dragOffset.y
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleDragMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setDragOffset({
      x: Math.min(Math.max(dragRef.current.origX + dx, -260), 260),
      y: Math.min(Math.max(dragRef.current.origY + dy, -260), 260)
    });
  };

  const handleDragEnd = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const buildShareUrl = () => {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    if (typeof window !== 'undefined' && window.location.origin) {
      return `${window.location.origin}${normalizedPath}`;
    }
    const base = (systemSettings.primaryDomain || 'https://etotuku.com').replace(/\/+$/, '');
    return `${base}${normalizedPath}`;
  };

  const shareUrl = buildShareUrl();
  const thumbSrc = resolveMediaUrl(imageUrl, BRAND_LOGO_IMAGE);
  const shareText = `${title} — ${systemSettings.tagline || 'আপনার যা প্রয়োজন সব — এতটুকু (Etotuku)-তে!'}`;

  const handleTriggerClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(prev => !prev);
  };

  const handleNativeShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: shareText,
          url: shareUrl
        });
        setOpen(false);
        showNotification('কন্টেন্টটি সফলভাবে শেয়ার করা হয়েছে।');
        return;
      } catch {
        // user cancelled or unsupported — fall back silently
      }
    }
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(`${title}\n${shareUrl}`);
      setCopied(true);
      showNotification('শিরোনাম ও লিংক কপি হয়েছে! এখন যেকোনো সোস্যাল মিডিয়ায় শেয়ার করুন।');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showNotification('লিংক কপি করা যায়নি।');
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedFullText = encodeURIComponent(`${title}\n${shareUrl}`);

  const socialLinks = [
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedTitle}`,
      badgeClass: 'bg-blue-600 text-white hover:bg-blue-700'
    },
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodedFullText}`,
      badgeClass: 'bg-blue-700 text-white hover:bg-blue-800'
    },
    {
      name: 'X (Twitter)',
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      badgeClass: 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-700'
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      badgeClass: 'bg-sky-700 text-white hover:bg-sky-800'
    },
    {
      name: 'Telegram',
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      badgeClass: 'bg-cyan-600 text-white hover:bg-cyan-700'
    }
  ];

  return (
    <div
      ref={containerRef}
      onClick={e => e.stopPropagation()}
      className={`relative inline-block ${className}`}
    >
      <button
        type="button"
        onClick={handleTriggerClick}
        aria-label="সোস্যাল মিডিয়ায় শেয়ার করুন"
        title="সোস্যাল মিডিয়ায় শেয়ার করুন"
        className={
          compact
            ? 'inline-flex items-center justify-center gap-1 rounded-lg border border-sky-200 bg-sky-50 p-2 text-xs font-bold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 transition-colors'
            : 'inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 transition-colors'
        }
      >
        <Share2 className="h-3.5 w-3.5 shrink-0" />
        {!compact && <span>শেয়ার করুন</span>}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="সোস্যাল মিডিয়া শেয়ার"
          style={{ transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` }}
          className="absolute right-0 bottom-full mb-2 z-[95] w-72 max-w-[calc(100vw-24px)] rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 space-y-3"
        >
          <div
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            title="ধরে যেকোনো দিকে সরান"
            className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 dark:border-slate-800 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <span className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Move className="h-3 w-3 text-slate-400" />
              <Share2 className="h-3.5 w-3.5 text-sky-600" />
              সোস্যাল মিডিয়ায় শেয়ার করুন
            </span>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                setOpen(false);
              }}
              aria-label="বন্ধ করুন"
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Thumbnail & Title Preview (uncropped 16:9 contained framing) */}
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950">
            <img
              src={thumbSrc}
              alt={title}
              onError={handleMediaError}
              className="h-14 w-24 rounded-lg object-contain bg-white p-1 shrink-0 border border-slate-200 dark:bg-slate-900 dark:border-slate-700"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                {title}
              </p>
              {description && (
                <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5">
                  {description}
                </p>
              )}
            </div>
          </div>

          {/* Direct Social Share Buttons */}
          <div className="grid grid-cols-2 gap-1.5">
            {socialLinks.map(social => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => {
                  e.stopPropagation();
                  showNotification(`"${title}" — ${social.name}-এ শেয়ার হচ্ছে...`);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition-colors ${social.badgeClass}`}
              >
                {social.name === 'WhatsApp' ? (
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{social.name}</span>
              </a>
            ))}

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-2 text-xs font-bold text-slate-900 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-blue-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'কপি হয়েছে' : 'লিংক কপি'}</span>
            </button>
          </div>

          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full rounded-xl bg-orange-600 py-2 text-xs font-extrabold text-white hover:bg-orange-700 transition-colors"
            >
              ফোন / অ্যাপ দিয়ে সরাসরি শেয়ার করুন
            </button>
          )}
        </div>
      )}
    </div>
  );
};

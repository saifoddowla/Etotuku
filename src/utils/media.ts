/**
 * @license
 * Akhanei (এখানেই) — Image URL Resolution & Safe Fallback Utilities
 */

import React from 'react';

export const FALLBACK_MEDIA_IMAGE = '/assets/images/hero_marketplace_banner_1794403414177.jpg';
export const BRAND_LOGO_IMAGE = '/assets/aistudio/5_copy_77258617.png';
export const BRAND_LOGO_ICON = '/assets/aistudio/5_copy_77258617.png';

/**
 * Normalizes asset paths so legacy `/src/assets/...`, `public/assets/...`, `./assets/...`,
 * `assets/...`, `/api/media/...`, `data:image/...`, and `https://...` all resolve reliably
 * across both root and deep-linked slug routes.
 */
export function resolveMediaUrl(url?: string | null, fallback: string = FALLBACK_MEDIA_IMAGE): string {
  if (!url || typeof url !== 'string') {
    return fallback;
  }
  const trimmed = url.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') {
    return fallback;
  }
  if (trimmed.startsWith('/src/assets/')) {
    return trimmed.replace('/src/assets/', '/assets/');
  }
  if (trimmed.startsWith('src/assets/')) {
    return '/' + trimmed.replace('src/assets/', 'assets/');
  }
  if (trimmed.startsWith('/public/assets/')) {
    return trimmed.replace('/public/assets/', '/assets/');
  }
  if (trimmed.startsWith('public/assets/')) {
    return '/' + trimmed.replace('public/assets/', 'assets/');
  }
  if (trimmed.startsWith('./assets/')) {
    return trimmed.slice(1);
  }
  if (trimmed.startsWith('assets/')) {
    return '/' + trimmed;
  }
  if (trimmed.startsWith('api/media/')) {
    return '/' + trimmed;
  }
  return trimmed;
}

/**
 * Normalizes an array of image URLs, filtering empty entries and preserving fallback guarantees.
 */
export function normalizeMediaList(
  urls?: (string | null | undefined)[] | null,
  fallback: string = FALLBACK_MEDIA_IMAGE
): string[] {
  if (!Array.isArray(urls) || urls.length === 0) {
    return [fallback];
  }
  const cleaned = urls
    .map(u => resolveMediaUrl(u, ''))
    .filter(u => u.length > 0);
  return cleaned.length > 0 ? cleaned : [fallback];
}

/**
 * Safe img onError handler to avoid broken image icons on invalid or slow URLs.
 */
export function handleMediaError(
  e: React.SyntheticEvent<HTMLImageElement>,
  fallback: string = FALLBACK_MEDIA_IMAGE
): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.removeAttribute('srcset');
  img.classList.remove('opacity-0');
  img.src = fallback;
}

/**
 * Formats Bangladesh or international phone numbers cleanly for WhatsApp wa.me links.
 */
export function formatWhatsAppUrl(phone: string, text?: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  let intl = digits;
  if (digits.startsWith('01') && digits.length === 11) {
    intl = `88${digits}`;
  } else if (!digits.startsWith('88') && digits.length === 10 && digits.startsWith('1')) {
    intl = `880${digits}`;
  }
  const base = intl ? `https://wa.me/${intl}` : 'mailto:info@etotuku.com';
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/**
 * Ensures external website/video URLs always have an explicit protocol.
 */
export function normalizeExternalUrl(url?: string | null): string {
  const trimmed = (url || '').trim();
  if (!trimmed || trimmed === '#') return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

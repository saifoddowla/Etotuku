/**
 * @license
 * Akhanei (এখানেই) — Centered Logo Watermark Download Engine
 * Embeds the Akhanei brand logo directly across the center of every downloaded
 * image, digital delivery certificate, and payment receipt via HTML5 Canvas.
 */

import {
  BRAND_LOGO_IMAGE,
  BRAND_LOGO_ICON,
  FALLBACK_MEDIA_IMAGE,
  resolveMediaUrl
} from './media.ts';

export interface WatermarkedDownloadResult {
  success: boolean;
  filename?: string;
  error?: string;
}

export interface WatermarkedDocumentRow {
  label: string;
  value: string;
}

export interface WatermarkedDocumentOptions {
  filenameBase: string;
  badgeText?: string;
  title: string;
  subtitle?: string;
  rows: WatermarkedDocumentRow[];
  footerNote?: string;
}

function sanitizeFilename(base: string): string {
  const ascii = (base || 'etotuku')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  return ascii || 'etotuku_file';
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

function loadImageElement(src: string, useCrossOrigin: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCrossOrigin) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

async function loadImageForCanvas(rawUrl: string, fallbackUrl?: string): Promise<HTMLImageElement> {
  const resolved = resolveMediaUrl(rawUrl, fallbackUrl || FALLBACK_MEDIA_IMAGE);

  // 1. Try fetch -> Blob URL (cleanest way to avoid canvas CORS taint on same-origin & CORS assets)
  if (!resolved.startsWith('data:') && !resolved.startsWith('blob:')) {
    try {
      const response = await fetch(resolved, { mode: 'cors', credentials: 'same-origin' });
      if (response.ok) {
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        try {
          const loaded = await loadImageElement(blobUrl, false);
          URL.revokeObjectURL(blobUrl);
          return loaded;
        } catch (err) {
          URL.revokeObjectURL(blobUrl);
          throw err;
        }
      }
    } catch {
      // Fall through to standard crossOrigin img loading
    }
  }

  // 2. Try crossOrigin="anonymous" direct image element
  try {
    return await loadImageElement(resolved, !resolved.startsWith('data:'));
  } catch {
    if (fallbackUrl && fallbackUrl !== resolved) {
      return loadImageElement(resolveMediaUrl(fallbackUrl), true);
    }
    throw new Error('Unable to load image into canvas');
  }
}

async function loadBrandLogo(): Promise<HTMLImageElement> {
  try {
    return await loadImageForCanvas(BRAND_LOGO_IMAGE, BRAND_LOGO_ICON);
  } catch {
    return await loadImageForCanvas(BRAND_LOGO_ICON, FALLBACK_MEDIA_IMAGE);
  }
}

/**
 * Draws the Etotuku brand logo directly across the center of any canvas surface.
 */
function drawCenteredLogoWatermark(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  logoImg: HTMLImageElement,
  opacity: number = 0.52,
  variant: 'photo' | 'document' = 'photo'
): void {
  const aspect = logoImg.naturalWidth && logoImg.naturalHeight
    ? logoImg.naturalWidth / logoImg.naturalHeight
    : 1;

  // Target balanced proportion across both landscape and portrait photos
  const maxWidth = canvasWidth * (variant === 'document' ? 0.34 : 0.36);
  const maxHeight = canvasHeight * (variant === 'document' ? 0.34 : 0.42);

  let logoW = Math.max(150, maxWidth);
  let logoH = logoW / aspect;

  if (logoH > maxHeight) {
    logoH = maxHeight;
    logoW = logoH * aspect;
  }

  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const drawX = centerX - logoW / 2;
  const drawY = centerY - logoH / 2;

  ctx.save();

  // Subtle radial luminosity halo in the center so the logo remains legible over both dark & light regions
  if (variant === 'photo') {
    const padX = Math.max(18, logoW * 0.14);
    const padY = Math.max(16, logoH * 0.14);
    const pillW = logoW + padX * 2;
    const pillH = logoH + padY * 2 + 16;
    const pillX = centerX - pillW / 2;
    const pillY = centerY - pillH / 2 + 4;
    const radius = Math.min(28, pillH * 0.22);

    ctx.globalAlpha = 0.38;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, radius);
    ctx.fill();

    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#0F172A';
    ctx.stroke();
  }

  // Draw the Etotuku Logo squarely at the center
  ctx.globalAlpha = opacity;
  ctx.shadowColor = 'rgba(15, 23, 42, 0.2)';
  ctx.shadowBlur = variant === 'photo' ? 12 : 6;
  ctx.drawImage(logoImg, drawX, drawY, logoW, logoH);

  // Subtle centered Etotuku signature directly beneath the logo
  const fontSize = Math.max(13, Math.round(canvasWidth * 0.016));
  ctx.shadowBlur = 4;
  ctx.shadowColor = variant === 'photo' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.6)';
  ctx.globalAlpha = Math.min(0.82, opacity + 0.2);
  ctx.font = `800 ${fontSize}px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillStyle = variant === 'photo' ? '#0F172A' : '#1E3A8A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('এতটুকু · Etotuku', centerX, drawY + logoH + 4);

  ctx.restore();
}

/**
 * Downloads any image URL stamped with the centered Etotuku logo watermark.
 */
export async function downloadWatermarkedImage(
  imageUrl: string,
  filenameBase: string = 'etotuku_image'
): Promise<WatermarkedDownloadResult> {
  try {
    const [baseImg, logoImg] = await Promise.all([
      loadImageForCanvas(imageUrl, FALLBACK_MEDIA_IMAGE),
      loadBrandLogo()
    ]);

    const natW = baseImg.naturalWidth || 1200;
    const natH = baseImg.naturalHeight || 800;

    // Ensure crisp resolution (at least 960px on longest side if thumbnail, max 1920px)
    const longest = Math.max(natW, natH);
    let scale = 1;
    if (longest < 960) {
      scale = 960 / longest;
    } else if (longest > 1920) {
      scale = 1920 / longest;
    }

    const width = Math.round(natW * scale);
    const height = Math.round(natH * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { success: false, error: 'ক্যানভাস রেন্ডারিং সমর্থিত নয়।' };
    }

    // White base background in case source PNG has transparency
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(baseImg, 0, 0, width, height);

    // Center watermark across the exact middle
    drawCenteredLogoWatermark(ctx, width, height, logoImg, 0.52, 'photo');

    const safeName = `${sanitizeFilename(filenameBase)}_etotuku_watermarked.png`;
    const blob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(b => resolve(b), 'image/png', 0.95)
    );

    if (!blob) {
      return { success: false, error: 'ডাউনলোডের জন্য ছবি তৈরি করা যায়নি।' };
    }

    triggerBlobDownload(blob, safeName);
    return { success: true, filename: safeName };
  } catch (err) {
    console.error('Watermarked image download error:', err);
    return {
      success: false,
      error: 'ছবিটি ডাউনলোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
    };
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = String(text || '').split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : ['—'];
}

/**
 * Generates and downloads a branded PNG certificate / digital delivery pass / payment receipt
 * with the Etotuku brand logo watermarked prominently across the center.
 */
export async function downloadWatermarkedDocument(
  options: WatermarkedDocumentOptions
): Promise<WatermarkedDownloadResult> {
  try {
    const logoImg = await loadBrandLogo();

    const width = 1200;
    const height = 860;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { success: false, error: 'ডকুমেন্ট ক্যানভাস তৈরি করা যায়নি।' };
    }

    // 1. Clean high-contrast paper card base
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(36, 36, width - 72, height - 72, 24);
    ctx.fill();
    ctx.stroke();

    // 2. Branded blue top header strip
    const headerGrad = ctx.createLinearGradient(36, 36, width - 36, 165);
    headerGrad.addColorStop(0, '#1D4ED8');
    headerGrad.addColorStop(1, '#2563EB');
    ctx.fillStyle = headerGrad;
    ctx.beginPath();
    ctx.roundRect(36, 36, width - 72, 132, [24, 24, 0, 0]);
    ctx.fill();

    // Header badge text & platform title
    ctx.fillStyle = '#FDBA74';
    ctx.font = '700 15px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(
      (options.badgeText || 'এতটুকু (ETOTUKU) · AUTHORIZED DIGITAL RECORD').toUpperCase(),
      76,
      64
    );

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 30px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.fillText(options.title, 76, 94);

    // Compact top-right white pill with Etotuku logo
    const badgeW = 96;
    const badgeH = 64;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(width - 76 - badgeW, 68, badgeW, badgeH, 12);
    ctx.fill();
    const logoAspect = logoImg.naturalWidth && logoImg.naturalHeight
      ? logoImg.naturalWidth / logoImg.naturalHeight
      : 1;
    const miniH = 50;
    const miniW = Math.min(badgeW - 16, miniH * logoAspect);
    ctx.drawImage(
      logoImg,
      width - 76 - badgeW + (badgeW - miniW) / 2,
      68 + (badgeH - miniH) / 2,
      miniW,
      miniH
    );

    // Subtitle under header
    let cursorY = 196;
    if (options.subtitle) {
      ctx.fillStyle = '#475569';
      ctx.font = '600 18px ui-sans-serif, system-ui, -apple-system, sans-serif';
      const subLines = wrapTextLines(ctx, options.subtitle, width - 160);
      for (const line of subLines.slice(0, 2)) {
        ctx.fillText(line, 76, cursorY);
        cursorY += 26;
      }
      cursorY += 14;
    }

    // 3. Key-value details table
    const rowStartX = 76;
    const rowWidth = width - 152;
    const labelWidth = 280;
    const valueWidth = rowWidth - labelWidth - 40;

    options.rows.forEach((row, index) => {
      if (cursorY > height - 150) return;

      ctx.font = '700 17px ui-sans-serif, system-ui, -apple-system, sans-serif';
      const valLines = wrapTextLines(ctx, row.value, valueWidth).slice(0, 2);
      const rowHeight = Math.max(48, 22 + valLines.length * 24);

      ctx.fillStyle = index % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(rowStartX, cursorY, rowWidth, rowHeight, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.font = '700 16px ui-sans-serif, system-ui, -apple-system, sans-serif';
      ctx.fillText(row.label, rowStartX + 18, cursorY + 14);

      ctx.fillStyle = '#0F172A';
      ctx.font = '700 17px ui-sans-serif, system-ui, -apple-system, sans-serif';
      valLines.forEach((ln, idx) => {
        ctx.fillText(ln, rowStartX + labelWidth, cursorY + 14 + idx * 24);
      });

      cursorY += rowHeight + 10;
    });

    // 4. Footer legal & verification strip
    ctx.strokeStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(76, height - 118);
    ctx.lineTo(width - 76, height - 118);
    ctx.stroke();

    ctx.fillStyle = '#1D4ED8';
    ctx.font = '700 15px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.fillText(
      options.footerNote || 'এতটুকু (www.etotuku.com) কর্তৃক ডিজিটালভাবে যাচাইকৃত ও সংরক্ষিত।',
      76,
      height - 96
    );

    ctx.fillStyle = '#64748B';
    ctx.font = '600 14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `ডাউনলোডের সময়: ${new Date().toLocaleString('en-GB')} · Etotuku Brand Watermark Protected`,
      76,
      height - 70
    );

    // 5. Prominent centered Etotuku Logo Watermark right across the middle of the entire document
    drawCenteredLogoWatermark(ctx, width, height, logoImg, 0.25, 'document');

    const safeName = `${sanitizeFilename(options.filenameBase)}_etotuku_watermarked.png`;
    const blob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(b => resolve(b), 'image/png', 0.95)
    );

    if (!blob) {
      return { success: false, error: 'ডকুমেন্ট তৈরি করা যায়নি।' };
    }

    triggerBlobDownload(blob, safeName);
    return { success: true, filename: safeName };
  } catch (err) {
    console.error('Watermarked document download error:', err);
    return {
      success: false,
      error: 'ডকুমেন্ট ডাউনলোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
    };
  }
}

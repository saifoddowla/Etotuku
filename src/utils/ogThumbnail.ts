/**
 * @license
 * Akhanei (এখানেই) — 1200x630 Open Graph Social Thumbnail Framer
 * Frames any photo, product image, or logo into a clean 1200x630 (1.91:1) contained card
 * so social platforms (Facebook, WhatsApp, X, Telegram, LinkedIn) never crop or zoom close-up.
 */

import fs from 'fs';
import path from 'path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import { eq } from '../db/sqlite-orm.ts';
import { db } from '../db/index.ts';
import { mediaAssets } from '../db/schema.ts';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const CACHE_MAX = 60;
const ogCache = new Map<string, Buffer>();

function getCached(key: string): Buffer | undefined {
  const hit = ogCache.get(key);
  if (!hit) return undefined;
  ogCache.delete(key);
  ogCache.set(key, hit);
  return hit;
}

function setCached(key: string, val: Buffer): void {
  if (ogCache.size >= CACHE_MAX) {
    const oldest = ogCache.keys().next().value;
    if (oldest) ogCache.delete(oldest);
  }
  ogCache.set(key, val);
}

interface RawRgba {
  width: number;
  height: number;
  data: Uint8Array;
}

function decodeImageBuffer(buf: Buffer): RawRgba | null {
  if (buf.length < 16) return null;
  // PNG magic: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    try {
      const png = PNG.sync.read(buf);
      return {
        width: png.width,
        height: png.height,
        data: new Uint8Array(png.data)
      };
    } catch {
      return null;
    }
  }
  // JPEG magic: FF D8
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    try {
      const dec = jpeg.decode(buf, { useTArray: true, formatAsRGBA: true, tolerantDecoding: true });
      return {
        width: dec.width,
        height: dec.height,
        data: dec.data
      };
    } catch {
      return null;
    }
  }
  return null;
}

function isPrivateHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '0.0.0.0' ||
    h === '::1' ||
    h.endsWith('.local') ||
    h.startsWith('10.') ||
    h.startsWith('192.168.') ||
    h.startsWith('169.254.')
  ) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  return false;
}

async function loadSourceBytes(rawSrc: string, publicDir: string): Promise<Buffer | null> {
  const clean = (rawSrc || '').trim();
  if (!clean) return null;

  // 1. Uploaded DB media (/api/media/<extId>)
  const mediaMatch = clean.match(/^\/api\/media\/([a-zA-Z0-9_-]+)/);
  if (mediaMatch) {
    const extId = mediaMatch[1];
    try {
      const rows = await db
        .select()
        .from(mediaAssets)
        .where(eq(mediaAssets.externalId, extId))
        .limit(1);
      const asset = rows[0];
      if (asset && !asset.isPrivate && !asset.isBlurred && asset.dataBase64) {
        return Buffer.from(asset.dataBase64, 'base64');
      }
    } catch {
      return null;
    }
    return null;
  }

  // 2. Local static asset under public/
  if (clean.startsWith('/')) {
    const rel = clean.replace(/^\/+/, '');
    const resolved = path.resolve(publicDir, rel);
    if (!resolved.startsWith(path.resolve(publicDir) + path.sep)) {
      return null;
    }
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return fs.readFileSync(resolved);
    }
    return null;
  }

  // 3. Remote HTTPS URL (with SSRF guard)
  if (/^https?:\/\//i.test(clean)) {
    try {
      const parsed = new URL(clean);
      if (isPrivateHostname(parsed.hostname)) return null;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const resp = await fetch(parsed.toString(), { signal: controller.signal });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const arr = await resp.arrayBuffer();
      if (arr.byteLength > 4 * 1024 * 1024) return null;
      return Buffer.from(arr);
    } catch {
      return null;
    }
  }

  return null;
}

function renderFramedOgJpeg(src: RawRgba | null): Buffer {
  const W = OG_WIDTH;
  const H = OG_HEIGHT;
  const out = Buffer.alloc(W * H * 4);

  // Fill outer canvas with clean slate-100 (#F1F5F9)
  for (let i = 0; i < out.length; i += 4) {
    out[i] = 241;
    out[i + 1] = 245;
    out[i + 2] = 249;
    out[i + 3] = 255;
  }

  // Draw crisp inner white card (56, 36) -> (1144, 594)
  const cardX0 = 56;
  const cardY0 = 36;
  const cardW = 1088;
  const cardH = 558;
  const cardX1 = cardX0 + cardW;
  const cardY1 = cardY0 + cardH;

  for (let y = cardY0; y < cardY1; y++) {
    for (let x = cardX0; x < cardX1; x++) {
      const idx = (y * W + x) * 4;
      const isBorder =
        x < cardX0 + 2 || x >= cardX1 - 2 || y < cardY0 + 2 || y >= cardY1 - 2;
      if (y < cardY0 + 8) {
        // Brand dual-color top accent strip (Akhanei Blue + Orange)
        const isBlue = x < cardX0 + Math.round(cardW * 0.66);
        out[idx] = isBlue ? 29 : 234;
        out[idx + 1] = isBlue ? 78 : 88;
        out[idx + 2] = isBlue ? 216 : 12;
        out[idx + 3] = 255;
      } else if (isBorder) {
        out[idx] = 203;
        out[idx + 1] = 213;
        out[idx + 2] = 225;
        out[idx + 3] = 255;
      } else {
        out[idx] = 255;
        out[idx + 1] = 255;
        out[idx + 2] = 255;
        out[idx + 3] = 255;
      }
    }
  }

  if (src && src.width > 0 && src.height > 0) {
    // Generous breathing room inside card so subjects are NEVER cropped or zoomed close-up
    const maxW = 1008;
    const maxH = 478;
    const scale = Math.min(maxW / src.width, maxH / src.height, 1.8);
    const dstW = Math.max(1, Math.round(src.width * scale));
    const dstH = Math.max(1, Math.round(src.height * scale));
    const offsetX = cardX0 + Math.round((cardW - dstW) / 2);
    const offsetY = cardY0 + 8 + Math.round((cardH - 8 - dstH) / 2);

    for (let dy = 0; dy < dstH; dy++) {
      const syFloat = ((dy + 0.5) * src.height) / dstH - 0.5;
      const sy0 = Math.max(0, Math.min(src.height - 1, Math.floor(syFloat)));
      const sy1 = Math.max(0, Math.min(src.height - 1, sy0 + 1));
      const fy = Math.max(0, syFloat - sy0);

      for (let dx = 0; dx < dstW; dx++) {
        const sxFloat = ((dx + 0.5) * src.width) / dstW - 0.5;
        const sx0 = Math.max(0, Math.min(src.width - 1, Math.floor(sxFloat)));
        const sx1 = Math.max(0, Math.min(src.width - 1, sx0 + 1));
        const fx = Math.max(0, sxFloat - sx0);

        const i00 = (sy0 * src.width + sx0) * 4;
        const i10 = (sy0 * src.width + sx1) * 4;
        const i01 = (sy1 * src.width + sx0) * 4;
        const i11 = (sy1 * src.width + sx1) * 4;

        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;

        const r = src.data[i00] * w00 + src.data[i10] * w10 + src.data[i01] * w01 + src.data[i11] * w11;
        const g = src.data[i00 + 1] * w00 + src.data[i10 + 1] * w10 + src.data[i01 + 1] * w01 + src.data[i11 + 1] * w11;
        const b = src.data[i00 + 2] * w00 + src.data[i10 + 2] * w10 + src.data[i01 + 2] * w01 + src.data[i11 + 2] * w11;
        const a = (src.data[i00 + 3] * w00 + src.data[i10 + 3] * w10 + src.data[i01 + 3] * w01 + src.data[i11 + 3] * w11) / 255;

        const outIdx = ((offsetY + dy) * W + (offsetX + dx)) * 4;
        // Alpha composite over white card background
        out[outIdx] = Math.round(r * a + 255 * (1 - a));
        out[outIdx + 1] = Math.round(g * a + 255 * (1 - a));
        out[outIdx + 2] = Math.round(b * a + 255 * (1 - a));
        out[outIdx + 3] = 255;
      }
    }
  }

  return jpeg.encode({ width: W, height: H, data: out }, 88).data;
}

export async function generateFramedOgThumbnail(
  rawSrc: string | undefined | null,
  publicDir: string
): Promise<Buffer> {
  const defaultSrc = '/assets/aistudio/5_copy_77258617.png';
  const target = (rawSrc || defaultSrc).trim() || defaultSrc;

  const cached = getCached(target);
  if (cached) return cached;

  let bytes = await loadSourceBytes(target, publicDir);
  let decoded = bytes ? decodeImageBuffer(bytes) : null;

  if (!decoded && target !== defaultSrc) {
    bytes = await loadSourceBytes(defaultSrc, publicDir);
    decoded = bytes ? decodeImageBuffer(bytes) : null;
  }

  const outBuf = renderFramedOgJpeg(decoded);
  setCached(target, outBuf);
  return outBuf;
}

/**
 * @license
 * Akhanei (এখানেই) — Centralized Multi-Image Uploader & Compressor
 * Compresses via HTML5 Canvas, uploads to PostgreSQL Media Vault when authenticated,
 * supports reorder, remove, preset fallback, and sensitive-image blur toggle.
 */

import React, { useRef, useState } from 'react';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import {
  UploadCloud,
  X,
  ArrowLeft,
  ArrowRight,
  Image as ImageIcon,
  EyeOff,
  Loader2,
  Plus,
  RefreshCw
} from 'lucide-react';

interface PresetOption {
  label: string;
  url: string;
}

interface MultiImageUploaderProps {
  images: string[];
  onChange: (nextImages: string[]) => void;
  maxImages?: number;
  presets?: PresetOption[];
  entityType?: string;
  idToken?: string | null;
  isPrivate?: boolean;
  isBlurred?: boolean;
  onToggleBlur?: (blur: boolean) => void;
  showBlurToggle?: boolean;
  label?: string;
}

async function compressImageFile(
  file: File,
  maxDim = 1280,
  quality = 0.82
): Promise<{ dataUrl: string; mimeType: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: String(reader.result), mimeType: file.type || 'image/jpeg', width, height });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const preferredMime = file.type === 'image/png' ? 'image/png' : 'image/webp';
        let dataUrl = canvas.toDataURL(preferredMime, quality);
        let outMime = preferredMime;
        if (preferredMime === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
          outMime = 'image/jpeg';
          dataUrl = canvas.toDataURL(outMime, quality);
        }
        resolve({ dataUrl, mimeType: outMime, width, height });
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export const MultiImageUploader: React.FC<MultiImageUploaderProps> = ({
  images,
  onChange,
  maxImages = 8,
  presets = [],
  entityType = 'listing',
  idToken = null,
  isPrivate = false,
  isBlurred = false,
  onToggleBlur,
  showBlurToggle = false,
  label = 'ছবি আপলোড ও গ্যালারি নির্বাচন করুন'
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceIdx, setReplaceIdx] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const processSingleFile = async (file: File): Promise<string | null> => {
    if (!file.type.startsWith('image/')) {
      setUploadError('শুধুমাত্র JPG, PNG, WebP বা GIF ছবি আপলোড করা যাবে।');
      return null;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('প্রতিটি ছবির আকার ১০ মেগাবাইটের কম হতে হবে।');
      return null;
    }
    const { dataUrl, mimeType, width, height } = await compressImageFile(file);
    if (idToken) {
      try {
        const resp = await fetch('/api/media/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`
          },
          body: JSON.stringify({
            fileName: file.name,
            mimeType,
            dataBase64: dataUrl,
            width,
            height,
            isPrivate,
            isBlurred,
            entityType
          })
        });
        if (resp.ok) {
          const json = (await resp.json()) as { url: string };
          return json.url;
        }
      } catch {
        // Fall back cleanly to compressed dataUrl
      }
    }
    return dataUrl;
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);
    setIsUploading(true);

    const remaining = Math.max(0, maxImages - images.length);
    const files = Array.from(fileList).slice(0, remaining);
    const addedUrls: string[] = [];

    for (const file of files) {
      try {
        const processed = await processSingleFile(file);
        if (processed) addedUrls.push(processed);
      } catch {
        setUploadError('ছবি প্রসেস করতে সমস্যা হয়েছে। অন্য ছবি চেষ্টা করুন।');
      }
    }

    if (addedUrls.length > 0) {
      onChange([...images, ...addedUrls].slice(0, maxImages));
    }
    setIsUploading(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleReplaceFile = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || replaceIdx === null) return;
    setUploadError(null);
    setIsUploading(true);
    try {
      const processed = await processSingleFile(fileList[0]);
      if (processed) {
        const next = [...images];
        next[replaceIdx] = processed;
        onChange(next);
      }
    } catch {
      setUploadError('ছবি প্রতিস্থাপন করতে সমস্যা হয়েছে।');
    } finally {
      setIsUploading(false);
      setReplaceIdx(null);
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const removeAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  const togglePreset = (url: string) => {
    if (images.includes(url)) {
      if (images.length > 1) {
        onChange(images.filter(u => u !== url));
      }
      return;
    }
    if (images.length >= maxImages) {
      onChange([...images.slice(0, maxImages - 1), url]);
      return;
    }
    onChange([...images, url]);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <ImageIcon className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
          <span>{label}</span>
          <span className="font-mono text-[11px] text-slate-500">
            ({images.length}/{maxImages})
          </span>
        </label>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading || images.length >= maxImages}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-600 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800 hover:bg-blue-100 disabled:opacity-50 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-700"
        >
          {isUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
          <span>{isUploading ? 'আপলোড হচ্ছে...' : 'ডিভাইস থেকে ছবি আপলোড'}</span>
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={e => handleFilesSelected(e.target.files)}
        />

        <input
          ref={replaceInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={e => handleReplaceFile(e.target.files)}
        />
      </div>

      {uploadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {uploadError}
        </div>
      )}

      {/* Selected Images Grid with Reorder, Replace & Remove */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {images.map((url, idx) => (
            <div
              key={`${url.slice(0, 32)}-${idx}`}
              className="relative group rounded-xl border border-slate-200 bg-slate-50 overflow-hidden dark:border-slate-700 dark:bg-slate-800"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={resolveMediaUrl(url)}
                  alt={`ছবি ${idx + 1}`}
                  width={400}
                  height={300}
                  onError={handleMediaError}
                  className={`h-full w-full object-cover ${isBlurred ? 'blur-sm' : ''}`}
                />
              </div>

              {idx === 0 && (
                <span className="absolute top-1 left-1 rounded bg-blue-700/90 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  প্রধান ছবি
                </span>
              )}

              <div className="absolute top-1 right-1 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setReplaceIdx(idx);
                    replaceInputRef.current?.click();
                  }}
                  title="ছবি পরিবর্তন করুন"
                  className="rounded-full bg-slate-900/85 p-1 text-white shadow hover:bg-blue-700"
                >
                  <RefreshCw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  title="ছবি সরান"
                  className="rounded-full bg-red-600/90 p-1 text-white shadow hover:bg-red-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>

              <div className="flex items-center justify-between bg-white/95 dark:bg-slate-900/95 px-1.5 py-1 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  title="বামে নিন"
                  className="p-0.5 text-slate-700 disabled:opacity-30 dark:text-slate-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-slate-400">#{idx + 1}</span>
                <button
                  type="button"
                  disabled={idx === images.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  title="ডানে নিন"
                  className="p-0.5 text-slate-700 disabled:opacity-30 dark:text-slate-300"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Optional Sensitive Image Blur Switch */}
      {showBlurToggle && onToggleBlur && (
        <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200 cursor-pointer">
          <input
            type="checkbox"
            checked={isBlurred}
            onChange={e => onToggleBlur(e.target.checked)}
            className="rounded text-amber-600"
          />
          <EyeOff className="h-3.5 w-3.5 shrink-0" />
          <span>সংবেদনশীল ছবি (যেমন NID / ব্যক্তিগত ডকুমেন্ট) প্রাথমিকভাবে ঝাপসা (Blur) রাখুন</span>
        </label>
      )}

      {/* Preset Fallback Quick Gallery */}
      {presets.length > 0 && (
        <div className="space-y-1">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            অথবা স্টক গ্যালারি থেকে ছবি যুক্ত করুন (ক্লিক করুন):
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {presets.map(p => {
              const selected = images.includes(p.url);
              return (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => togglePreset(p.url)}
                  className={`relative shrink-0 rounded-lg border p-1 transition-all ${
                    selected
                      ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-500/30 dark:bg-blue-950'
                      : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 hover:border-slate-400'
                  }`}
                >
                  <img
                    src={resolveMediaUrl(p.url)}
                    alt={p.label}
                    width={56}
                    height={40}
                    loading="eager"
                    onError={handleMediaError}
                    className="h-10 w-14 rounded object-cover bg-slate-100"
                  />
                  <span className="block text-[10px] font-bold text-slate-800 dark:text-slate-200 mt-0.5 truncate max-w-[68px]">
                    {p.label}
                  </span>
                  {!selected && (
                    <span className="absolute top-1.5 right-1.5 rounded-full bg-slate-900/70 p-0.5 text-white">
                      <Plus className="h-2.5 w-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

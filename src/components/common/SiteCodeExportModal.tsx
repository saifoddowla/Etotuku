/**
 * @license
 * Akhanei (এখানেই) — One-Click Full Site Source Code Copy & ZIP Download Modal
 * Master Super Admin verified export (excludes secrets, .env, keys & node_modules).
 */

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { ResponsiveModal } from './ResponsiveModal';
import {
  Code2,
  Copy,
  Check,
  Download,
  FileArchive,
  FileCode2,
  Database,
  Lock,
  ShieldCheck,
  RefreshCw,
  AlertTriangle,
  Eye,
  EyeOff
} from 'lucide-react';

interface SourceFileSummary {
  path: string;
  bytes: number;
  lines: number;
}

interface SourceBundleResponse {
  generatedAt: string;
  fileCount: number;
  totalBytes: number;
  totalLines: number;
  files: SourceFileSummary[];
  bundleText: string;
}

export async function copyTextReliably(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for restricted iframe clipboard policies
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const SiteCodeExportModal: React.FC = () => {
  const {
    isSiteCodeModalOpen,
    setIsSiteCodeModalOpen,
    currentUser,
    idToken,
    loginWithSocial,
    setIsStaffLoginModalOpen,
    downloadFullSiteBackup,
    showNotification
  } = useApp();

  const [bundle, setBundle] = useState<SourceBundleResponse | null>(null);
  const [loadingBundle, setLoadingBundle] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [includeAssetsInZip, setIncludeAssetsInZip] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const previewRef = useRef<HTMLTextAreaElement>(null);

  const isMasterAdmin = Boolean(
    currentUser &&
      (currentUser.role === 'master_super_admin' ||
        (currentUser.roles || []).includes('master_super_admin') ||
        currentUser.email.toLowerCase() === 'saifoddowla@gmail.com')
  );

  const fetchSourceBundle = useCallback(async () => {
    if (!idToken || !isMasterAdmin) return;
    setLoadingBundle(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/master-root/source-bundle', {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'সোর্স কোড বান্ডেল লোড করা যায়নি।');
        setLoadingBundle(false);
        return;
      }
      setBundle(data as SourceBundleResponse);
    } catch {
      setErrorMsg('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।');
    } finally {
      setLoadingBundle(false);
    }
  }, [idToken, isMasterAdmin]);

  useEffect(() => {
    if (isSiteCodeModalOpen && isMasterAdmin && idToken) {
      fetchSourceBundle();
    } else if (!isSiteCodeModalOpen) {
      setCopiedCode(false);
      setCopiedJson(false);
      setErrorMsg(null);
    }
  }, [isSiteCodeModalOpen, isMasterAdmin, idToken, fetchSourceBundle]);

  const handleCopyAllCode = async () => {
    if (!bundle?.bundleText) {
      await fetchSourceBundle();
      return;
    }
    const ok = await copyTextReliably(bundle.bundleText);
    if (ok) {
      setCopiedCode(true);
      showNotification(`সম্পূর্ণ সাইটের ${bundle.fileCount}টি সোর্স কোড ফাইল এক ক্লিকে কপি হয়েছে!`);
      setTimeout(() => setCopiedCode(false), 3500);
    } else {
      setShowPreview(true);
      setTimeout(() => {
        if (previewRef.current) {
          previewRef.current.focus();
          previewRef.current.select();
        }
      }, 80);
      showNotification('নিচের কোড বক্স থেকে Ctrl+A ও Ctrl+C চেপে কপি করুন।');
    }
  };

  const handleDownloadTextBundle = () => {
    if (!bundle?.bundleText) return;
    const blob = new Blob([bundle.bundleText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `akhanei-full-source-code-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification('সম্পূর্ণ সাইটের সোর্স কোড (.TXT) ডাউনলোড শুরু হয়েছে!');
  };

  const handleDownloadFullZip = async () => {
    if (!idToken) return;
    setDownloadingZip(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/master-root/source-zip?includeAssets=${includeAssetsInZip ? 'true' : 'false'}`,
        {
          headers: { Authorization: `Bearer ${idToken}` }
        }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setErrorMsg(err?.error || 'ZIP আর্কাইভ ডাউনলোড ব্যর্থ হয়েছে।');
        setDownloadingZip(false);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `akhanei-full-site-source-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showNotification('সম্পূর্ণ সাইট প্রজেক্ট (.ZIP) ডাউনলোড সম্পন্ন হয়েছে!');
    } catch {
      setErrorMsg('ZIP ডাউনলোডের সময় নেটওয়ার্ক সমস্যা হয়েছে।');
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleCopyAllPostsJson = async () => {
    if (!idToken) return;
    try {
      const res = await fetch('/api/bootstrap', {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      if (!res.ok) {
        setErrorMsg('ডাটা লোড করা যায়নি।');
        return;
      }
      const data = await res.json();
      const exportPayload = {
        platform: 'Akhanei.Com (এখানেই)',
        exportedAt: new Date().toISOString(),
        categories: data.categories || [],
        digitalProducts: data.products || [],
        classifiedAds: data.classifiedAds || [],
        rentals: data.rentals || [],
        lostFound: data.lostFound || [],
        directoryListings: data.directoryListings || [],
        bloodDonors: data.bloodDonors || [],
        seoConfigs: data.seoConfigs || [],
        systemSettings: data.systemSettings || {}
      };
      const ok = await copyTextReliably(JSON.stringify(exportPayload, null, 2));
      if (ok) {
        setCopiedJson(true);
        showNotification('সাইটের সব পোস্ট ও ডাটা JSON আকারে কপি হয়েছে!');
        setTimeout(() => setCopiedJson(false), 3000);
      }
    } catch {
      setErrorMsg('ডাটা কপি করতে সমস্যা হয়েছে।');
    }
  };

  return (
    <ResponsiveModal
      isOpen={isSiteCodeModalOpen}
      onClose={() => setIsSiteCodeModalOpen(false)}
      maxWidthClass="max-w-2xl"
      zIndexClass="z-[95]"
      badge={
        <span className="inline-flex items-center gap-1.5 rounded bg-blue-700 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
          <Code2 className="h-3.5 w-3.5" />
          <span>সম্পূর্ণ সাইট সোর্স কোড এক্সপোর্ট</span>
        </span>
      }
      title="এক ক্লিকে পুরো সাইটের কোড কপি ও ডাউনলোড"
      subtitle="Akhanei.Com-এর সম্পূর্ণ ফ্রন্টএন্ড, ব্যাকএন্ড ও ডাটাবেস স্ট্রাকচার (গোপন কী/সিক্রেট ব্যতীত)"
      footer={
        <button
          type="button"
          onClick={() => setIsSiteCodeModalOpen(false)}
          className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
        >
          বন্ধ করুন
        </button>
      }
    >
      <div className="space-y-4">
        {!isMasterAdmin ? (
          <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 sm:p-5 space-y-4 dark:border-orange-900 dark:bg-orange-950/30">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm">
                <Lock className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  মাস্টার সুপার অ্যাডমিন অনুমোদন প্রয়োজন
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  নিরাপত্তার স্বার্থে পুরো সাইটের সোর্স কোড কপি ও ডাউনলোড শুধুমাত্র অনুমোদিত সাইট ওনার (
                  <span className="font-mono font-bold">saifoddowla@gmail.com</span>) ব্যবহার করতে পারবেন।
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={signingIn}
                onClick={async () => {
                  setSigningIn(true);
                  await loginWithSocial('google', 'customer');
                  setSigningIn(false);
                }}
                className="flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:bg-blue-800 transition-colors disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{signingIn ? 'যাচাই হচ্ছে...' : 'Google (Owner) দিয়ে সাইন ইন করে আনলক করুন'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSiteCodeModalOpen(false);
                  setIsStaffLoginModalOpen(true);
                }}
                className="min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Lock className="h-4 w-4 text-orange-600" />
                <span>ইমেইল / পাসওয়ার্ড লগইন</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {errorMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Bundle Metrics Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950">
              {loadingBundle ? (
                <div className="flex items-center gap-2 font-bold text-blue-700 dark:text-blue-400">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>পুরো সাইটের সোর্স কোড প্রস্তুত হচ্ছে...</span>
                </div>
              ) : bundle ? (
                <div className="flex flex-wrap items-center gap-3 font-mono text-slate-800 dark:text-slate-200">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    ফাইল: {bundle.fileCount}টি
                  </span>
                  <span>·</span>
                  <span>লাইন: {bundle.totalLines.toLocaleString()}</span>
                  <span>·</span>
                  <span>কোড সাইজ: {(bundle.totalBytes / 1024).toFixed(0)} KB</span>
                </div>
              ) : (
                <span className="text-slate-600 dark:text-slate-400">সোর্স বান্ডেল লোড হয়নি</span>
              )}

              <button
                type="button"
                disabled={loadingBundle}
                onClick={fetchSourceBundle}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingBundle ? 'animate-spin' : ''}`} />
                <span>রিফ্রেশ</span>
              </button>
            </div>

            {/* Primary One-Click Actions: Copy All Code & Download ZIP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loadingBundle || !bundle}
                onClick={handleCopyAllCode}
                className={`min-h-[52px] flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold text-white shadow-md transition-all active:scale-[0.98] disabled:opacity-50 ${
                  copiedCode
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-blue-700 hover:bg-blue-800'
                }`}
              >
                {copiedCode ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
                <span>
                  {copiedCode
                    ? `পুরো কোড কপি হয়েছে (${bundle?.fileCount || 0}টি ফাইল)`
                    : 'এক ক্লিকে পুরো কোড কপি করুন'}
                </span>
              </button>

              <button
                type="button"
                disabled={downloadingZip}
                onClick={handleDownloadFullZip}
                className="min-h-[52px] flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-xs sm:text-sm font-extrabold text-white shadow-md hover:bg-orange-700 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {downloadingZip ? (
                  <RefreshCw className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <FileArchive className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {downloadingZip ? 'ZIP তৈরি হচ্ছে...' : 'সম্পূর্ণ সাইট ডাউনলোড (.ZIP)'}
                </span>
              </button>
            </div>

            {/* Include Media Assets Toggle for ZIP */}
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-xs font-semibold text-slate-800 cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
              <input
                type="checkbox"
                checked={includeAssetsInZip}
                onChange={e => setIncludeAssetsInZip(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <span>ডাউনলোড ZIP ফাইলে সব ছবি ও মিডিয়া অ্যাসেট (`public/`) অন্তর্ভুক্ত রাখুন (~14 MB)</span>
            </label>

            {/* Secondary Export Options: Single TXT Download & All Posts/DB JSON */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                disabled={loadingBundle || !bundle}
                onClick={handleDownloadTextBundle}
                className="min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-blue-50 hover:border-blue-400 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FileCode2 className="h-4 w-4 text-blue-700 shrink-0" />
                <span>এক ফাইল কোড (.TXT)</span>
              </button>

              <button
                type="button"
                onClick={handleCopyAllPostsJson}
                className={`min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  copiedJson
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {copiedJson ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 text-orange-600 shrink-0" />}
                <span>{copiedJson ? 'পোস্ট JSON কপি হয়েছে' : 'সব পোস্ট JSON কপি'}</span>
              </button>

              <button
                type="button"
                onClick={downloadFullSiteBackup}
                className="min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Database className="h-4 w-4 text-emerald-600 shrink-0" />
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span>ডাটাবেস ব্যাকআপ (.JSON)</span>
              </button>
            </div>

            {/* Toggleable Full Code Preview Textarea */}
            {bundle && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowPreview(prev => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
                  >
                    {showPreview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showPreview ? 'কোড প্রিভিউ লুকান' : 'সম্পূর্ণ কোড প্রিভিউ দেখুন / ম্যানুয়ালি কপি করুন'}</span>
                  </button>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    .env ও প্রাইভেট কী বাদ দেওয়া হয়েছে
                  </span>
                </div>

                {showPreview && (
                  <textarea
                    ref={previewRef}
                    readOnly
                    value={bundle.bundleText}
                    onFocus={e => e.currentTarget.select()}
                    className="h-60 w-full rounded-xl border border-slate-300 bg-slate-950 p-3 font-mono text-[11px] text-emerald-300 focus:outline-none dark:border-slate-700"
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </ResponsiveModal>
  );
};

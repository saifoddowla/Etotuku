/**
 * @license
 * Akhanei (এখানেই) — Affiliate Marketing & Referral System (Left Vertical Sidebar)
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Share2,
  Copy,
  Wallet,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  LogIn
} from 'lucide-react';

export const AffiliatePortal: React.FC = () => {
  const {
    currentUser,
    requestWithdrawal,
    systemSettings,
    t,
    setAuthModalMode,
    setIsAuthModalOpen
  } = useApp();

  const [activeTab, setActiveTab] = useState<'referral' | 'payout'>('referral');
  const [copied, setCopied] = useState(false);
  const [withdrawAmountBdt, setWithdrawAmountBdt] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'bank_transfer'>('bkash');
  const [accountDetails, setAccountDetails] = useState(currentUser?.phone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const referralCode = currentUser?.referralCode || 'AKH-PARTNER';
  const referralLink = `${systemSettings.primaryDomain}?ref=${referralCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (!withdrawAmountBdt) return;

    const amountPaisa = Math.round(parseFloat(withdrawAmountBdt) * 100);
    setIsSubmitting(true);

    const res = await requestWithdrawal(amountPaisa, payoutMethod, accountDetails);
    setIsSubmitting(false);

    if (res.success) {
      setWithdrawAmountBdt('');
    }
  };

  const SIDEBAR_ITEMS = [
    { id: 'referral', label: 'রেফারেল লিংক ও ওয়ালেট', icon: Share2 },
    { id: 'payout', label: 'কমিশন উত্তোলনের আবেদন', icon: Wallet }
  ] as const;

  return (
    <div className="py-8 space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-2xl space-y-3">
          <span className="rounded-full bg-black/25 backdrop-blur px-3 py-1 text-xs font-bold uppercase tracking-wider inline-block">
            এতটুকু (Etotuku)-এর সাথে আয় করুন
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            অ্যাফিলিয়েট মার্কেটিং ও রিসেলার নেটওয়ার্ক
          </h1>
          <p className="text-xs sm:text-sm text-orange-50 leading-relaxed">
            আপনার পরিচিত পরিমণ্ডলে মানসম্পন্ন সফটওয়্যার, নতুন/পুরাতন পণ্য, রিসেলিং ক্যাটালগ ও বিজনেস টেমপ্লেট শেয়ার করুন। প্রতি সফল অর্ডারে আকর্ষণীয় কমিশন আয় করুন এবং সরাসরি বিকাশ বা নগদে তুলে নিন।
          </p>
        </div>
      </div>

      {/* Left Vertical Sidebar + Content */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-68 shrink-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-28">
          <nav className="flex flex-col gap-1">
            {SIDEBAR_ITEMS.map(item => {
              const Icon = item.icon;
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {!currentUser && (
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 p-2 space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                ব্যক্তিগত রেফারেল কোড ও কমিশন পেতে লগইন করুন।
              </p>
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 py-2 text-xs font-bold text-white hover:bg-blue-800"
              >
                <LogIn className="h-3.5 w-3.5" /> লগইন / নিবন্ধন
              </button>
            </div>
          )}
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-6">
          {activeTab === 'referral' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Link Generator Box */}
              <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Share2 className="h-5 w-5 text-orange-600" />
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    আপনার ব্যক্তিগত রেফারেল লিংক
                  </h2>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  এই লিংকের মাধ্যমে কেউ এতটুকু (Etotuku)-তে এসে পরবর্তী ৩০ দিনের মধ্যে যেকোনো ডিজিটাল বা রিসেলিং পণ্য কিনলে স্বয়ংক্রিয়ভাবে কমিশন আপনার অ্যাকাউন্টে জমা হবে।
                </p>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={referralLink}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-orange-700 transition-colors shrink-0"
                  >
                    {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span>{copied ? 'কপি হয়েছে!' : 'লিংক কপি করুন'}</span>
                  </button>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    <ShieldCheck className="h-4 w-4 text-blue-600" />
                    <span>জালিয়াতি প্রতিরোধ ও নির্দেশিকা:</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    নিজের অ্যাকাউন্টে নিজের রেফারেল ব্যবহার স্বয়ংক্রিয়ভাবে বাতিল করা হয়। অর্ডার যাচাইকরণের পরপরই উইথড্রয়ের জন্য কমিশন অবমুক্ত করা হয়।
                  </p>
                </div>
              </div>

              {/* Wallet Balance Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 text-xs font-bold mb-2">
                    <Wallet className="h-4 w-4 text-blue-600" />
                    <span>উত্তোলনযোগ্য বর্তমান ব্যালেন্স</span>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {t('common.bdt')}{((currentUser?.walletBalancePaisa || 0) / 100).toLocaleString()}
                  </p>
                  <span className="text-xs text-blue-700 dark:text-blue-400 font-bold">
                    উত্তোলনের জন্য প্রস্তুত
                  </span>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <div className="flex justify-between">
                    <span>রেফারেল কোড:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{referralCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>অ্যাট্রিবিউশন মেয়াদ:</span>
                    <span className="font-bold">৩০ দিন</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payout' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  কমিশন উত্তোলনের আবেদন (বিকাশ / নগদ / ব্যাংক)
                </h2>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  সর্বনিম্ন উত্তোলন: ৳{(systemSettings.minWithdrawalPaisa / 100).toLocaleString()}। অনুমোদিত উত্তোলনসমূহ দৈনিক নিষ্পত্তি করা হয়।
                </p>
              </div>

              <form onSubmit={handleWithdrawalSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    উত্তোলনের পরিমাণ (৳):
                  </label>
                  <input
                    type="number"
                    required
                    min={systemSettings.minWithdrawalPaisa / 100}
                    placeholder="যেমন: 5000"
                    value={withdrawAmountBdt}
                    onChange={e => setWithdrawAmountBdt(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    পেমেন্ট মাধ্যম:
                  </label>
                  <select
                    value={payoutMethod}
                    onChange={e => setPayoutMethod(e.target.value as typeof payoutMethod)}
                    aria-label="Payout Method"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="bkash">বিকাশ ব্যক্তিগত (bKash)</option>
                    <option value="nagad">নগদ ব্যক্তিগত (Nagad)</option>
                    <option value="rocket">রকেট (Rocket)</option>
                    <option value="bank_transfer">সরাসরি ব্যাংক অ্যাকাউন্ট</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    অ্যাকাউন্ট / মোবাইল নম্বর:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="বিকাশ / নগদ বা ব্যাংক অ্যাকাউন্ট নম্বর"
                    value={accountDetails}
                    onChange={e => setAccountDetails(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 py-2.5 text-xs font-bold text-white shadow hover:bg-orange-700 disabled:opacity-50 transition-colors"
                  >
                    <span>{isSubmitting ? 'প্রসেসিং হচ্ছে...' : 'আবেদন জমা দিন'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

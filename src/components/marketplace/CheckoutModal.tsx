/**
 * @license
 * Akhanei (এখানেই) — bKash / Nagad / Rocket & SSLCOMMERZ Sandbox Checkout Modal
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PaymentMethod } from '../../types';
import { downloadWatermarkedDocument } from '../../utils/watermarkedDownload';
import { ResponsiveModal } from '../common/ResponsiveModal';
import {
  ShieldCheck,
  CheckCircle2,
  Copy,
  Download,
  AlertCircle,
  Sparkles,
  ArrowRight,
  CreditCard,
  Clock,
  Wallet,
  LogIn
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose }) => {
  const {
    cart,
    currentUser,
    processCheckout,
    systemSettings,
    gatewayStatus,
    setCurrentView,
    setAuthModalMode,
    setIsAuthModalOpen,
    showNotification,
    t
  } = useApp();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
  const [transactionRef, setTransactionRef] = useState(`BKH-${Math.floor(10000000 + Math.random() * 90000000)}`);
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrderNumber, setCompletedOrderNumber] = useState<string | null>(null);
  const [completedPaymentStatus, setCompletedPaymentStatus] = useState<string>('pending_manual_verification');
  const [receiptSnapshot, setReceiptSnapshot] = useState<{
    orderNumber: string;
    itemsText: string;
    totalBdt: number;
    method: string;
    trxId: string;
    statusLabel: string;
  } | null>(null);
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleClose = () => {
    setCompletedOrderNumber(null);
    onClose();
  };

  const totalAmountPaisa = cart.reduce((sum, item) => sum + item.pricePaisa, 0);

  const getMerchantNumber = () => {
    switch (paymentMethod) {
      case 'bkash':
        return systemSettings.merchantBkash || 'সাপোর্ট ডেস্কের মাধ্যমে নিশ্চিত করুন';
      case 'nagad':
        return systemSettings.merchantNagad || 'সাপোর্ট ডেস্কের মাধ্যমে নিশ্চিত করুন';
      case 'rocket':
        return systemSettings.merchantRocket || 'সাপোর্ট ডেস্কের মাধ্যমে নিশ্চিত করুন';
      case 'sslcommerz':
        return gatewayStatus.sslcommerzConfigured ? 'SSLCOMMERZ Live Merchant' : 'SSLCOMMERZ (ম্যানুয়াল যাচাই)';
      case 'wallet_balance':
        return `অ্যাকাউন্ট ওয়ালেট (৳${((currentUser?.walletBalancePaisa || 0) / 100).toLocaleString()})`;
      default:
        return systemSettings.contactEmail || 'info@etotuku.com';
    }
  };

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(getMerchantNumber());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (paymentMethod !== 'wallet_balance' && transactionRef.trim().length < 4) {
      showNotification('বৈধ ট্রানজ্যাকশন আইডি (কমপক্ষে ৪ অক্ষর) প্রদান করুন।');
      return;
    }

    const purchasedSummary = cart.map(c => `${c.product.title} (${c.selectedLicense})`).join(', ');
    const paidTotalBdt = Math.round(totalAmountPaisa / 100);
    const usedMethod = paymentMethod.toUpperCase();
    const usedTrx = paymentMethod === 'wallet_balance' ? `WALLET-${Date.now()}` : transactionRef.trim();

    setIsProcessing(true);
    const result = await processCheckout(paymentMethod, usedTrx);
    setIsProcessing(false);

    if (result.success && result.orderId) {
      const pStatus = result.paymentStatus || (paymentMethod === 'wallet_balance' ? 'verified' : 'pending_manual_verification');
      setCompletedOrderNumber(result.orderId);
      setCompletedPaymentStatus(pStatus);
      setReceiptSnapshot({
        orderNumber: result.orderId,
        itemsText: purchasedSummary || 'ডিজিটাল মার্কেটপ্লেস অর্ডার',
        totalBdt: paidTotalBdt,
        method: usedMethod,
        trxId: usedTrx,
        statusLabel: pStatus === 'pending_manual_verification' ? 'পেমেন্ট যাচাই অপেক্ষমান (ডাউনলোড লকড)' : 'পরিশোধিত ও ডাউনলোড ভল্টে অনুমোদিত'
      });

      if (pStatus !== 'pending_manual_verification') {
        try {
          confetti({
            particleCount: 70,
            spread: 65,
            origin: { y: 0.6 }
          });
        } catch {
          // ignore
        }
      }
    }
  };

  const handleDownloadOrderReceipt = async () => {
    if (!completedOrderNumber) return;
    setDownloadingReceipt(true);
    const snap = receiptSnapshot;
    const res = await downloadWatermarkedDocument({
      filenameBase: `receipt_${completedOrderNumber}`,
      badgeText:
        completedPaymentStatus === 'pending_manual_verification'
          ? 'এতটুকু (ETOTUKU) · ORDER SUBMISSION RECEIPT'
          : 'এতটুকু (ETOTUKU) · VERIFIED PAYMENT RECEIPT',
      title: 'অফিসিয়াল অর্ডার ও পেমেন্ট রসিদ',
      subtitle: `গ্রাহক: ${currentUser?.name || 'গ্রাহক'} (${currentUser?.email || 'verified'})`,
      rows: [
        { label: 'অর্ডার নম্বর', value: `#${completedOrderNumber}` },
        { label: 'পণ্যসমূহ', value: snap?.itemsText || 'ডিজিটাল মার্কেটপ্লেস পণ্য' },
        { label: 'মোট মূল্য', value: `৳${(snap?.totalBdt || 0).toLocaleString()} BDT` },
        { label: 'পেমেন্ট মাধ্যম ও TrxID', value: `${snap?.method || paymentMethod.toUpperCase()} · ${snap?.trxId || transactionRef}` },
        { label: 'অবস্থা', value: snap?.statusLabel || 'পেমেন্ট যাচাই অপেক্ষমান' }
      ],
      footerNote: 'এতটুকু (etotuku.com) প্ল্যাটফর্ম লেজারে সংরক্ষিত অর্ডার রসিদ।'
    });
    setDownloadingReceipt(false);
    if (res.success) {
      showNotification('অর্ডার রসিদ ডাউনলোড সম্পন্ন হয়েছে।');
    } else {
      showNotification(res.error || 'রসিদ ডাউনলোড করা যায়নি।');
    }
  };

  const isPendingVerification = completedPaymentStatus === 'pending_manual_verification';

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={handleClose}
      maxWidthClass="max-w-lg"
      badge={
        <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400">
          নিরাপদ বাংলাদেশ পেমেন্ট গেটওয়ে
        </span>
      }
      title={
        completedOrderNumber
          ? isPendingVerification
            ? 'অর্ডার গৃহীত · পেমেন্ট যাচাই অপেক্ষমান'
            : 'পেমেন্ট সফল ও অর্ডার নিশ্চিত'
          : `${cart.length}টি পণ্যের মূল্য পরিশোধ`
      }
      subtitle={
        completedOrderNumber
          ? `অর্ডার আইডি: #${completedOrderNumber}`
          : `মোট প্রদেয়: ${t('common.bdt')}${(totalAmountPaisa / 100).toLocaleString()}`
      }
    >
      <div className="text-slate-900 dark:text-slate-100">
        {completedOrderNumber ? (
          <div className="text-center py-4 space-y-4">
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                isPendingVerification ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
              }`}
            >
              {isPendingVerification ? <Clock className="h-8 w-8" /> : <CheckCircle2 className="h-8 w-8" />}
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {isPendingVerification
                  ? 'অর্ডার জমা হয়েছে — পেমেন্ট যাচাইয়ের অপেক্ষায়'
                  : 'পেমেন্ট যাচাই সম্পন্ন ও অর্ডার নিশ্চিত হয়েছে!'}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-mono font-bold">
                অর্ডার আইডি: #{completedOrderNumber}
              </p>
            </div>

            {isPendingVerification ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-left text-xs text-amber-950 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-amber-900">
                  <Clock className="h-4 w-4 text-amber-700" />
                  <span>ফিন্যান্স যাচাইয়ের পর ডাউনলোড ভল্ট আনলক হবে</span>
                </div>
                <p className="text-xs text-amber-900 leading-relaxed">
                  আপনার প্রদত্ত ট্রানজ্যাকশন আইডি (<span className="font-mono font-bold">{receiptSnapshot?.trxId}</span>) আমাদের ফিন্যান্স টিমের যাচাইয়ের জন্য জমা হয়েছে। যাচাই সম্পন্ন হওয়ার সাথে সাথেই ডাউনলোড ভল্ট আনলক হবে।
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-left text-xs text-blue-950 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-blue-800">
                  <Sparkles className="h-4 w-4 text-blue-700" />
                  <span>ডিজিটাল ডাউনলোড ভল্ট প্রস্তুত</span>
                </div>
                <p className="text-xs text-blue-900 leading-relaxed">
                  আপনার ক্রয়াদেশটি প্ল্যাটফর্মের ডাবল-এন্ট্রি ফাইন্যান্সিয়াল লেজারে সফলভাবে লিপিবদ্ধ হয়েছে এবং ডাউনলোড টোকেন সক্রিয় করা হয়েছে।
                </p>
              </div>
            )}

            <div className="space-y-2 pt-2">
              <button
                type="button"
                disabled={downloadingReceipt}
                onClick={handleDownloadOrderReceipt}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-300 bg-blue-50 py-2.5 text-xs font-extrabold text-blue-900 shadow-sm hover:bg-blue-100 disabled:opacity-60 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>{downloadingReceipt ? 'ডাউনলোড হচ্ছে...' : 'অর্ডার জমা রসিদ ডাউনলোড করুন'}</span>
              </button>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    setCurrentView('user_dashboard');
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-800 transition-colors"
                >
                  <Download className="h-4 w-4" /> ড্যাশবোর্ড ও ভল্টে যান
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    setCurrentView('marketplace');
                  }}
                  className="flex items-center justify-center rounded-xl border border-slate-300 py-2.5 px-4 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  আরও পণ্য দেখুন
                </button>
              </div>
            </div>
          </div>
        ) : !currentUser ? (
          <div className="py-6 text-center space-y-4">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              অর্ডার ও ডাউনলোড ভল্ট সংরক্ষণের জন্য প্রথমে আপনার অ্যাকাউন্টে লগইন করুন।
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
            >
              <LogIn className="h-4 w-4" /> লগইন / নিবন্ধন করুন
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitPayment} className="space-y-5">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                নিরাপদ বাংলাদেশ পেমেন্ট গেটওয়ে
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {cart.length}টি পণ্যের মূল্য পরিশোধ
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                মোট প্রদেয়:{' '}
                <strong className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {t('common.bdt')}{(totalAmountPaisa / 100).toLocaleString()}
                </strong>
              </p>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-900 dark:text-slate-200">
                পেমেন্ট মাধ্যম বেছে নিন:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('bkash');
                    setTransactionRef(`BKH-${Math.floor(10000000 + Math.random() * 90000000)}`);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center ${
                    paymentMethod === 'bkash'
                      ? 'border-pink-600 bg-pink-50 text-pink-800 font-bold shadow-sm'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold">bKash</span>
                  <span className="text-[11px] text-pink-700 font-mono">{systemSettings.merchantBkash || 'মার্চেন্ট'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('nagad');
                    setTransactionRef(`NGD-${Math.floor(10000000 + Math.random() * 90000000)}`);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center ${
                    paymentMethod === 'nagad'
                      ? 'border-orange-600 bg-orange-50 text-orange-800 font-bold shadow-sm'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold">Nagad</span>
                  <span className="text-[11px] text-orange-700 font-mono">{systemSettings.merchantNagad || 'মার্চেন্ট'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('rocket');
                    setTransactionRef(`RKT-${Math.floor(10000000 + Math.random() * 90000000)}`);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center ${
                    paymentMethod === 'rocket'
                      ? 'border-purple-600 bg-purple-50 text-purple-800 font-bold shadow-sm'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold">Rocket</span>
                  <span className="text-[11px] text-purple-700 font-mono">{systemSettings.merchantRocket || 'মার্চেন্ট'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('sslcommerz');
                    setTransactionRef(`SSLCZ-${Math.floor(10000000 + Math.random() * 90000000)}`);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center ${
                    paymentMethod === 'sslcommerz'
                      ? 'border-blue-700 bg-blue-50 text-blue-900 font-bold shadow-sm'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <CreditCard className="h-4 w-4 text-blue-700 mb-0.5" />
                  <span className="text-xs font-bold">SSLCOMMERZ</span>
                  <span className="text-[11px] text-slate-700">কার্ড ও ব্যাংক</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('wallet_balance');
                    setTransactionRef('WALLET_INSTANT');
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all text-center col-span-2 sm:col-span-2 ${
                    paymentMethod === 'wallet_balance'
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-bold shadow-sm'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <Wallet className="h-4 w-4 text-emerald-700 mb-0.5" />
                  <span className="text-xs font-bold">ওয়ালেট ব্যালেন্স (তাৎক্ষণিক)</span>
                  <span className="text-[11px] text-emerald-700 font-mono">
                    উপলব্ধ: ৳{((currentUser.walletBalancePaisa || 0) / 100).toLocaleString()}
                  </span>
                </button>
              </div>
            </div>

            {/* Merchant Payment Instructions Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-800">
                  {paymentMethod === 'wallet_balance'
                    ? 'তাৎক্ষণিক ওয়ালেট পেমেন্ট:'
                    : paymentMethod === 'sslcommerz'
                    ? 'SSLCOMMERZ গেটওয়ে রেফারেন্স:'
                    : 'অফিসিয়াল মার্চেন্ট নম্বর:'}
                </span>
                <button
                  type="button"
                  onClick={handleCopyNumber}
                  className="flex items-center gap-1 font-mono font-bold text-blue-700 hover:underline"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{getMerchantNumber()}</span>
                  {copied && <span className="text-xs text-blue-800">(কপি হয়েছে!)</span>}
                </button>
              </div>

              {paymentMethod === 'wallet_balance' ? (
                <p className="text-xs text-emerald-900 leading-relaxed">
                  আপনার ওয়ালেট থেকে সরাসরি <strong>৳{(totalAmountPaisa / 100).toLocaleString()}</strong> কর্তন হয়ে তাৎক্ষণিকভাবে ডাউনলোড ভল্ট আনলক হবে।
                </p>
              ) : paymentMethod === 'sslcommerz' ? (
                <div className="space-y-1 text-slate-800 text-xs leading-relaxed">
                  <p>• ভিসা, মাস্টারকার্ড ও অনলাইন ব্যাংকিং ট্রান্সফার রেফারেন্স নিচে দিন।</p>
                  <p>• যাচাই সম্পন্ন হওয়ার পর অর্ডারটি ডাউনলোড ভল্টে সক্রিয় হবে।</p>
                </div>
              ) : (
                <ol className="list-decimal list-inside space-y-1 text-slate-800 text-xs leading-relaxed">
                  <li>আপনার {paymentMethod.toUpperCase()} অ্যাপ থেকে <strong>&quot;Send Money&quot;</strong> / <strong>&quot;Payment&quot;</strong> করুন।</li>
                  <li>প্রাপক নম্বর: <code className="font-mono bg-white px-1 rounded border border-slate-200">{getMerchantNumber()}</code></li>
                  <li>পরিমাণ: <strong className="text-slate-900 tabular-nums">৳{(totalAmountPaisa / 100).toLocaleString()}</strong></li>
                  <li>প্রাপ্ত ট্রানজ্যাকশন আইডি (TrxID) নিচে বসিয়ে জমা দিন।</li>
                </ol>
              )}
            </div>

            {/* Transaction Reference Input (hidden for instant wallet debit) */}
            {paymentMethod !== 'wallet_balance' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-900 dark:text-slate-200">
                  ট্রানজ্যাকশন আইডি (TrxID / রেফারেন্স) *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={transactionRef}
                    onChange={e => setTransactionRef(e.target.value)}
                    placeholder="যেমন: BKH98421045"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-36 font-mono text-xs text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-amber-700 font-bold">
                    {gatewayStatus.autoPaymentActive ? 'অটো-চেক' : 'TrxID রিভিউ হবে'}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  অ্যাডমিন / ফিন্যান্স টিম TrxID যাচাই করার পর ডাউনলোড ভল্ট আনলক হবে।
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-800 disabled:opacity-50 transition-all"
            >
              {isProcessing ? (
                <span>অর্ডার সার্ভারে জমা হচ্ছে...</span>
              ) : (
                <>
                  <span>
                    {paymentMethod === 'wallet_balance'
                      ? `ওয়ালেট থেকে পরিশোধ করুন (৳${(totalAmountPaisa / 100).toLocaleString()})`
                      : `অর্ডার ও TrxID জমা দিন (৳${(totalAmountPaisa / 100).toLocaleString()})`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-700" />
              <span>সার্ভার-সাইড মূল্য ও লেজার সুরক্ষা • ১০০% স্বচ্ছ</span>
            </div>
          </form>
        )}
      </div>
    </ResponsiveModal>
  );
};

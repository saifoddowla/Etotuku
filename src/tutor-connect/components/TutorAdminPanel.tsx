/**
 * @license
 * Akhanei.Com — TutorConnect Admin & Master Root Console Panel
 * Embedded inside Central AdminDashboard (/master-root/ and staff portal).
 */

import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Lock,
  Eye,
  CheckCircle2,
  XCircle,
  Star,
  RefreshCw,
  CreditCard,
  History,
  BookOpen,
  Users,
  Sliders,
  X
} from 'lucide-react';
import { tutorApi } from '../services/tutorApi';
import type {
  TutorProfile,
  TuitionPost,
  TutorVerificationDocMeta,
  TutorPaymentPolicy,
  TutorPaymentSubmission
} from '../shared/types';

interface TutorAdminPanelProps {
  idToken: string | null;
  isMasterSuperAdmin: boolean;
}

interface AdminAuditRow {
  externalId: string;
  actorUid: string;
  actorRole: string;
  action: string;
  targetTable: string;
  targetId: string;
  createdAt: string;
}

export const TutorAdminPanel: React.FC<TutorAdminPanelProps> = ({
  idToken,
  isMasterSuperAdmin
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [posts, setPosts] = useState<TuitionPost[]>([]);
  const [docs, setDocs] = useState<TutorVerificationDocMeta[]>([]);
  const [payments, setPayments] = useState<TutorPaymentSubmission[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditRow[]>([]);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [consentsCount, setConsentsCount] = useState(0);

  const [policyDraft, setPolicyDraft] = useState<TutorPaymentPolicy | null>(null);
  const [savingPolicy, setSavingPolicy] = useState(false);

  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [paymentNotes, setPaymentNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const [decryptedModal, setDecryptedModal] = useState<{
    id: string;
    tutorName: string;
    docType: string;
    originalFileName: string;
    mimeType: string;
    dataUrl: string;
  } | null>(null);

  const loadOverview = async () => {
    if (!idToken) {
      setLoading(false);
      setError('অ্যাডমিন সেশন টোকেন পাওয়া যায়নি। অনুগ্রহ করে পুনরায় লগইন করুন।');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await tutorApi.getAdminOverview(idToken);
      setTutors(data.tutors || []);
      setPosts(data.posts || []);
      setDocs(data.verificationDocs || []);
      setPayments(data.payments || []);
      setAuditLogs(data.auditLogs || []);
      setApplicationsCount(data.applicationsCount || 0);
      setConsentsCount(data.consentsCount || 0);
      setPolicyDraft(data.policy);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'টিউটর কানেক্ট ডাটা লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, [idToken]);

  const handleDecryptView = async (docId: string) => {
    if (!idToken) return;
    setBusyId(docId);
    setNotice(null);
    try {
      const res = await tutorApi.viewDecryptedDoc(idToken, docId);
      setDecryptedModal(res);
      await loadOverview();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'ডকুমেন্ট ডিক্রিপ্ট করা যায়নি।'
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleReviewDoc = async (docId: string, decision: 'approved' | 'rejected') => {
    if (!idToken) return;
    setBusyId(docId);
    setNotice(null);
    try {
      await tutorApi.reviewVerificationDoc(idToken, docId, decision, rejectReasons[docId]);
      setNotice({
        type: 'ok',
        text:
          decision === 'approved'
            ? 'ডকুমেন্ট অনুমোদিত হয়েছে এবং টিউটর প্রোফাইলে Verified ব্যাজ যুক্ত হয়েছে।'
            : 'ডকুমেন্ট বাতিল করা হয়েছে এবং টিউটরকে নোটিফিকেশন পাঠানো হয়েছে।'
      });
      if (decryptedModal?.id === docId) {
        setDecryptedModal(null);
      }
      await loadOverview();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'রিভিউ সংরক্ষণ ব্যর্থ হয়েছে।'
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleModeratePost = async (
    postId: string,
    payload: { status?: string; isFeatured?: boolean }
  ) => {
    if (!idToken) return;
    setBusyId(postId);
    setNotice(null);
    try {
      await tutorApi.moderatePost(idToken, postId, payload);
      setNotice({ type: 'ok', text: 'টিউশন পোস্টের অবস্থা আপডেট করা হয়েছে।' });
      await loadOverview();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'পোস্ট মডারেশন করা যায়নি।'
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleSavePolicy = async () => {
    if (!idToken || !policyDraft || !isMasterSuperAdmin) return;
    setSavingPolicy(true);
    setNotice(null);
    try {
      const res = await tutorApi.updateMasterPolicy(idToken, policyDraft);
      setPolicyDraft(res.policy);
      setNotice({
        type: 'ok',
        text: 'মাস্টার রুট পেমেন্ট চ্যানেল ও ফি পলিসি সফলভাবে সংরক্ষিত হয়েছে।'
      });
      await loadOverview();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'পলিসি সংরক্ষণ করা যায়নি।'
      });
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleModeratePayment = async (
    paymentId: string,
    status: 'verified' | 'rejected' | 'refunded'
  ) => {
    if (!idToken || !isMasterSuperAdmin) return;
    setBusyId(paymentId);
    setNotice(null);
    try {
      await tutorApi.moderatePaymentSubmission(
        idToken,
        paymentId,
        status,
        paymentNotes[paymentId]
      );
      setNotice({ type: 'ok', text: `পেমেন্ট স্ট্যাটাস "${status}" হিসেবে সংরক্ষিত হয়েছে।` });
      await loadOverview();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'পেমেন্ট যাচাই করা যায়নি।'
      });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        টিউটর কানেক্ট মডারেশন ডাটা লোড হচ্ছে...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-bold text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200 flex flex-wrap items-center justify-between gap-3">
        <span>{error}</span>
        <button
          type="button"
          onClick={() => void loadOverview()}
          className="rounded-xl bg-red-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-800"
        >
          পুনরায় চেষ্টা করুন
        </button>
      </div>
    );
  }

  const pendingDocsCount = docs.filter(d => d.status === 'pending').length;
  const verifiedTutorsCount = tutors.filter(t => t.isVerified).length;
  const activePostsCount = posts.filter(p => p.status === 'active').length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-700 dark:text-blue-400" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              টিউটর কানেক্ট (/tutorconnect) মডারেশন ও মাস্টার কন্ট্রোল
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
            ১ম–১১শ শ্রেণির টিউটর ডকুমেন্ট ভল্ট ডিক্রিপশন, টিউশন পোস্ট মডারেশন, অভিভাবক সম্মতি ও পেমেন্ট পলিসি।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" /> রিফ্রেশ
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-bold ${
            notice.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'মোট টিউটর', value: tutors.length, sub: `যাচাইকৃত: ${verifiedTutorsCount}` },
          { label: 'অপেক্ষমাণ ডকুমেন্ট', value: pendingDocsCount, sub: `মোট ডকুমেন্ট: ${docs.length}` },
          { label: 'টিউশন পোস্ট', value: posts.length, sub: `সক্রিয়: ${activePostsCount}` },
          { label: 'মোট আবেদন', value: applicationsCount, sub: 'টিউটর আবেদন' },
          { label: 'অভিভাবক সম্মতি', value: consentsCount, sub: 'Guardian Consents' },
          { label: 'পেমেন্ট সাবমিশন', value: payments.length, sub: 'ম্যানুয়াল TrxID' }
        ].map(m => (
          <div
            key={m.label}
            className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{m.label}</p>
            <p className="mt-1 text-2xl font-black tabular-nums text-slate-900 dark:text-white">
              {m.value}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-400">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* 1. Encrypted Verification Docs Queue */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-orange-600" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              এনক্রিপ্টেড প্রাইভেট ভেরিফিকেশন ভল্ট (AES-256-GCM)
            </h3>
          </div>
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
            প্রতিবার ডকুমেন্ট ডিক্রিপ্ট করলে অডিট লগে সংরক্ষিত হয়
          </span>
        </div>

        {docs.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-600 dark:text-slate-400">
            এখনো কোনো ভেরিফিকেশন ডকুমেন্ট আপলোড করা হয়নি।
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                <tr>
                  <th className="py-2.5 px-3">টিউটর</th>
                  <th className="py-2.5 px-3">ডকুমেন্ট ধরন</th>
                  <th className="py-2.5 px-3">ফাইল ও রিটেনশন</th>
                  <th className="py-2.5 px-3">স্ট্যাটাস</th>
                  <th className="py-2.5 px-3">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {docs.map(doc => (
                  <tr key={doc.id}>
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                      {doc.tutorName}
                    </td>
                    <td className="py-2.5 px-3 font-mono uppercase text-slate-700 dark:text-slate-300">
                      {doc.docType}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                      <div className="font-medium">{doc.originalFileName}</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {(doc.sizeBytes / 1024).toFixed(1)} KB · মেয়াদ: {doc.retentionUntil}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          doc.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                            : doc.status === 'rejected'
                            ? 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-300'
                            : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === doc.id}
                          onClick={() => void handleDecryptView(doc.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-800 disabled:opacity-50"
                        >
                          <Eye className="h-3.5 w-3.5" /> ডিক্রিপ্ট ও দেখুন
                        </button>
                        <button
                          type="button"
                          disabled={busyId === doc.id}
                          onClick={() => void handleReviewDoc(doc.id, 'approved')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> অনুমোদন
                        </button>
                        <input
                          type="text"
                          value={rejectReasons[doc.id] || ''}
                          onChange={e =>
                            setRejectReasons(prev => ({ ...prev, [doc.id]: e.target.value }))
                          }
                          placeholder="বাতিলের কারণ..."
                          className="w-28 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                        <button
                          type="button"
                          disabled={busyId === doc.id}
                          onClick={() => void handleReviewDoc(doc.id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> বাতিল
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 2. Tuition Posts Moderation Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <BookOpen className="h-4 w-4 text-blue-700" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            টিউশন পোস্ট মডারেশন (১ম–১১শ শ্রেণি ও অভিভাবক সম্মতি)
          </h3>
        </div>

        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              <tr>
                <th className="py-2.5 px-3">শিরোনাম ও বিষয়</th>
                <th className="py-2.5 px-3">শ্রেণি ও এলাকা</th>
                <th className="py-2.5 px-3">অভিভাবক (সম্মতি আইডি)</th>
                <th className="py-2.5 px-3">বাজেট</th>
                <th className="py-2.5 px-3">স্ট্যাটাস</th>
                <th className="py-2.5 px-3">নিয়ন্ত্রণ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {posts.map(post => (
                <tr key={post.id}>
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-slate-900 dark:text-white">{post.title}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {post.subject} · {post.curriculum} · {post.tuitionMode}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    <div className="font-bold">{post.classes.join(', ')}</div>
                    <div className="text-[11px]">
                      {post.localArea ? `${post.localArea}, ` : ''}
                      {post.upazila}, {post.district}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                    <div className="font-bold">{post.guardianName}</div>
                    <div className="font-mono text-[10px] text-slate-500">
                      {post.guardianPhone || 'সুরক্ষিত'} · {post.consentRecordId}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                    ৳{post.salaryMinBdt.toLocaleString()}–{post.salaryMaxBdt.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        post.status === 'active'
                          ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                          : post.status === 'rejected'
                          ? 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-300'
                          : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === post.id}
                        onClick={() =>
                          void handleModeratePost(post.id, { isFeatured: !post.isFeatured })
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
                          post.isFeatured
                            ? 'bg-amber-500 text-white'
                            : 'border border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <Star className="h-3 w-3" /> {post.isFeatured ? 'ফিচার্ড' : 'ফিচার করুন'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === post.id}
                        onClick={() => void handleModeratePost(post.id, { status: 'active' })}
                        className="rounded-lg bg-emerald-700 px-2 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
                      >
                        সক্রিয়
                      </button>
                      <button
                        type="button"
                        disabled={busyId === post.id}
                        onClick={() => void handleModeratePost(post.id, { status: 'rejected' })}
                        className="rounded-lg bg-red-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-red-700"
                      >
                        বাতিল
                      </button>
                      <button
                        type="button"
                        disabled={busyId === post.id}
                        onClick={() => void handleModeratePost(post.id, { status: 'closed' })}
                        className="rounded-lg bg-slate-700 px-2 py-1 text-[11px] font-bold text-white hover:bg-slate-800"
                      >
                        বন্ধ
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Master Super Admin ONLY: Payment Policy, Channels & TrxID Moderation */}
      {isMasterSuperAdmin && policyDraft && (
        <div className="rounded-2xl border-2 border-blue-200 bg-white p-5 shadow-sm dark:border-blue-900/60 dark:bg-slate-900 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-blue-700 dark:text-blue-400" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  মাস্টার সুপার অ্যাডমিন পেমেন্ট পলিসি, কমিশন ও চ্যানেল নিয়ন্ত্রণ
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  ডিফল্টভাবে সব ফি ৳০ (বিনামূল্যে) ও পেমেন্ট চ্যানেল বন্ধ থাকবে যতক্ষণ না মাস্টার রুট চালু করে।
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={savingPolicy}
              onClick={() => void handleSavePolicy()}
              className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {savingPolicy ? 'সংরক্ষণ হচ্ছে...' : 'পলিসি সংরক্ষণ করুন'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <span className="font-bold text-slate-800 dark:text-slate-200">টিউটর কানেক্ট চালু</span>
              <input
                type="checkbox"
                checked={policyDraft.tutorConnectEnabled}
                onChange={e =>
                  setPolicyDraft(p => (p ? { ...p, tutorConnectEnabled: e.target.checked } : p))
                }
                className="h-4 w-4 accent-blue-700"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                পোস্ট পূর্ব-অনুমোদন বাধ্যতামূলক
              </span>
              <input
                type="checkbox"
                checked={policyDraft.requireAdminModerationForPosts}
                onChange={e =>
                  setPolicyDraft(p =>
                    p ? { ...p, requireAdminModerationForPosts: e.target.checked } : p
                  )
                }
                className="h-4 w-4 accent-blue-700"
              />
            </label>

            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 space-y-2">
              <label className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>ভেরিফিকেশন ফি চালু</span>
                <input
                  type="checkbox"
                  checked={policyDraft.verificationFeeEnabled}
                  onChange={e =>
                    setPolicyDraft(p =>
                      p ? { ...p, verificationFeeEnabled: e.target.checked } : p
                    )
                  }
                  className="h-4 w-4 accent-blue-700"
                />
              </label>
              <input
                type="number"
                min={0}
                value={policyDraft.verificationFeeBdt}
                onChange={e =>
                  setPolicyDraft(p =>
                    p ? { ...p, verificationFeeBdt: Number(e.target.value || 0) } : p
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                placeholder="৳০"
              />
            </div>

            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 space-y-2">
              <label className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>ফিচার্ড পোস্ট ফি চালু</span>
                <input
                  type="checkbox"
                  checked={policyDraft.featuredFeeEnabled}
                  onChange={e =>
                    setPolicyDraft(p => (p ? { ...p, featuredFeeEnabled: e.target.checked } : p))
                  }
                  className="h-4 w-4 accent-blue-700"
                />
              </label>
              <input
                type="number"
                min={0}
                value={policyDraft.featuredFeeBdt}
                onChange={e =>
                  setPolicyDraft(p =>
                    p ? { ...p, featuredFeeBdt: Number(e.target.value || 0) } : p
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                placeholder="৳০"
              />
            </div>

            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 space-y-2">
              <label className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>প্ল্যাটফর্ম কমিশন (%)</span>
                <input
                  type="checkbox"
                  checked={policyDraft.commissionEnabled}
                  onChange={e =>
                    setPolicyDraft(p => (p ? { ...p, commissionEnabled: e.target.checked } : p))
                  }
                  className="h-4 w-4 accent-blue-700"
                />
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={policyDraft.commissionPercent}
                onChange={e =>
                  setPolicyDraft(p =>
                    p ? { ...p, commissionPercent: Number(e.target.value || 0) } : p
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 space-y-2">
              <span className="block font-bold text-slate-800 dark:text-slate-200">
                ভল্ট ডকুমেন্ট রিটেনশন (দিন)
              </span>
              <input
                type="number"
                min={7}
                max={365}
                value={policyDraft.retentionDays}
                onChange={e =>
                  setPolicyDraft(p =>
                    p ? { ...p, retentionDays: Number(e.target.value || 90) } : p
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="md:col-span-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800 space-y-2">
              <span className="block font-bold text-slate-800 dark:text-slate-200">
                অনুমোদিত পেমেন্ট চ্যানেলসমূহ
              </span>
              <div className="flex flex-wrap gap-3 pt-1">
                {(['bkash', 'nagad', 'rocket', 'sslcommerz'] as const).map(ch => (
                  <label
                    key={ch}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono font-bold uppercase text-slate-800 dark:border-slate-700 dark:text-slate-200"
                  >
                    <input
                      type="checkbox"
                      checked={policyDraft.authorizedPaymentChannels[ch]}
                      onChange={e =>
                        setPolicyDraft(p =>
                          p
                            ? {
                                ...p,
                                authorizedPaymentChannels: {
                                  ...p.authorizedPaymentChannels,
                                  [ch]: e.target.checked
                                }
                              }
                            : p
                        )
                      }
                      className="h-3.5 w-3.5 accent-blue-700"
                    />
                    {ch}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Manual TrxID Payments Moderation */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-orange-600" />
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                ম্যানুয়াল TrxID পেমেন্ট যাচাইকরণ ({payments.length})
              </h4>
            </div>

            {payments.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                কোনো ম্যানুয়াল পেমেন্ট সাবমিশন পাওয়া যায়নি।
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    <tr>
                      <th className="py-2 px-3">প্রেরক</th>
                      <th className="py-2 px-3">উদ্দেশ্য ও মাধ্যম</th>
                      <th className="py-2 px-3">TrxID ও পরিমাণ</th>
                      <th className="py-2 px-3">স্ট্যাটাস</th>
                      <th className="py-2 px-3">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {payments.map(py => (
                      <tr key={py.id}>
                        <td className="py-2 px-3 font-bold text-slate-900 dark:text-white">
                          {py.payerName}
                        </td>
                        <td className="py-2 px-3 font-mono text-slate-700 dark:text-slate-300">
                          {py.purpose} · {py.gateway.toUpperCase()}
                        </td>
                        <td className="py-2 px-3 font-mono font-bold text-slate-900 dark:text-white">
                          {py.trxId} (৳{py.amountBdt})
                        </td>
                        <td className="py-2 px-3">
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                            {py.status}
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <input
                              type="text"
                              value={paymentNotes[py.id] || ''}
                              onChange={e =>
                                setPaymentNotes(prev => ({ ...prev, [py.id]: e.target.value }))
                              }
                              placeholder="রিভিউ নোট..."
                              className="w-28 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                            <button
                              type="button"
                              disabled={busyId === py.id}
                              onClick={() => void handleModeratePayment(py.id, 'verified')}
                              className="rounded-lg bg-emerald-700 px-2 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
                            >
                              যাচাই
                            </button>
                            <button
                              type="button"
                              disabled={busyId === py.id}
                              onClick={() => void handleModeratePayment(py.id, 'rejected')}
                              className="rounded-lg bg-red-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-red-700"
                            >
                              বাতিল
                            </button>
                            <button
                              type="button"
                              disabled={busyId === py.id}
                              onClick={() => void handleModeratePayment(py.id, 'refunded')}
                              className="rounded-lg bg-amber-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                            >
                              রিফান্ড
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Registered Tutors Quick Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <Users className="h-4 w-4 text-blue-700" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            নিবন্ধিত টিউটর তালিকা ({tutors.length})
          </h3>
        </div>
        <div className="overflow-x-auto max-h-72 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              <tr>
                <th className="py-2 px-3">নাম ও প্রতিষ্ঠান</th>
                <th className="py-2 px-3">এলাকা ও শ্রেণি</th>
                <th className="py-2 px-3">সম্মানী</th>
                <th className="py-2 px-3">ভেরিফিকেশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {tutors.map(t => (
                <tr key={t.id}>
                  <td className="py-2 px-3">
                    <div className="font-bold text-slate-900 dark:text-white">{t.fullName}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {t.educationQualification} · {t.institution}
                    </div>
                  </td>
                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                    <div>
                      {t.upazila}, {t.district}
                    </div>
                    <div className="text-[11px] font-semibold">{t.classes.join(', ')}</div>
                  </td>
                  <td className="py-2 px-3 font-bold tabular-nums text-slate-900 dark:text-white">
                    ৳{t.expectedSalaryBdt.toLocaleString()}/মাস
                  </td>
                  <td className="py-2 px-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        t.isVerified
                          ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {t.isVerified ? 'Verified' : t.verificationStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. TutorConnect Audit Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <History className="h-4 w-4 text-blue-700" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            টিউটর কানেক্ট অডিট লগ ({auditLogs.length})
          </h3>
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-400">কোনো অডিট লগ নেই।</p>
        ) : (
          <div className="overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                <tr>
                  <th className="py-2 px-3">সময়</th>
                  <th className="py-2 px-3">অ্যাক্টর</th>
                  <th className="py-2 px-3">অ্যাকশন</th>
                  <th className="py-2 px-3">টার্গেট</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map(log => (
                  <tr key={log.externalId}>
                    <td className="py-1.5 px-3 text-slate-600 dark:text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-1.5 px-3 text-slate-900 dark:text-white">
                      {log.actorUid} ({log.actorRole})
                    </td>
                    <td className="py-1.5 px-3 font-bold text-orange-700 dark:text-orange-400">
                      {log.action}
                    </td>
                    <td className="py-1.5 px-3 text-slate-700 dark:text-slate-300">
                      {log.targetTable} / {log.targetId}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Decrypted Doc Preview Modal */}
      {decryptedModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-700" />
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {decryptedModal.tutorName} — {decryptedModal.docType.toUpperCase()} ({decryptedModal.originalFileName})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDecryptedModal(null)}
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 max-h-[65vh] overflow-auto bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
              {decryptedModal.mimeType === 'application/pdf' ? (
                <iframe
                  title={decryptedModal.originalFileName}
                  src={decryptedModal.dataUrl}
                  className="h-[55vh] w-full rounded-lg border border-slate-300 bg-white"
                />
              ) : (
                <img
                  src={decryptedModal.dataUrl}
                  alt={decryptedModal.originalFileName}
                  className="max-h-[55vh] w-auto rounded-lg object-contain shadow"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <input
                type="text"
                value={rejectReasons[decryptedModal.id] || ''}
                onChange={e =>
                  setRejectReasons(prev => ({ ...prev, [decryptedModal.id]: e.target.value }))
                }
                placeholder="বাতিলের কারণ লিখুন (প্রয়োজনে)..."
                className="flex-1 min-w-[200px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === decryptedModal.id}
                  onClick={() => void handleReviewDoc(decryptedModal.id, 'approved')}
                  className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800"
                >
                  অনুমোদন করুন
                </button>
                <button
                  type="button"
                  disabled={busyId === decryptedModal.id}
                  onClick={() => void handleReviewDoc(decryptedModal.id, 'rejected')}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-red-700"
                >
                  বাতিল করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

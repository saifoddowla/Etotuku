/**
 * @license
 * Akhanei.Com — TutorConnect Tuition Board (/tutorconnect/tuition-board)
 * Class 1–11 Only · Minor Phone Masked Publicly
 */

import React, { useState, useEffect } from 'react';
import { MapPin, PlusCircle, RotateCcw, ShieldCheck, Search } from 'lucide-react';
import {
  ALLOWED_CLASSES,
  CURRICULA_OPTIONS,
  TUITION_MODES,
  getClassLabelBn,
  getTuitionModeLabelBn
} from '../shared/constants';
import type { TuitionPost } from '../shared/types';
import { tutorApi, type TutorFilterParams, type TutorLocationMetaResponse } from '../services/tutorApi';

interface TuitionBoardViewProps {
  meta: TutorLocationMetaResponse | null;
  onOpenPostModal: () => void;
  onApplyPost: (post: TuitionPost) => void;
}

export const TuitionBoardView: React.FC<TuitionBoardViewProps> = ({
  meta,
  onOpenPostModal,
  onApplyPost
}) => {
  const [filters, setFilters] = useState<TutorFilterParams>({});
  const [posts, setPosts] = useState<TuitionPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    tutorApi
      .getPosts(filters)
      .then(res => {
        if (mounted) setPosts(res.posts);
      })
      .catch(() => {
        if (mounted) setPosts([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [filters]);

  const districtsList =
    filters.division && meta?.tree?.[filters.division] ? Object.keys(meta.tree[filters.division]) : [];
  const upazilasList =
    filters.division && filters.district && meta?.tree?.[filters.division]?.[filters.district]
      ? meta.tree[filters.division][filters.district]
      : [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            চলমান টিউশন বোর্ড (১ম–১১শ শ্রেণি)
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            অভিভাবকের ডিজিটাল সম্মতি ও শিশু সুরক্ষা নীতিমালার আওতায় প্রকাশিত টিউশন বিজ্ঞপ্তি
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilters({})}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" /> রিসেট
          </button>
          <button
            type="button"
            onClick={onOpenPostModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-orange-700 shadow-sm"
          >
            <PlusCircle className="h-4 w-4" /> টিউশন পোস্ট করুন
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={filters.q || ''}
            onChange={e => setFilters(p => ({ ...p, q: e.target.value }))}
            placeholder="বিষয় বা এলাকা খুঁজুন..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-2.5 dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <select
          value={filters.division || ''}
          onChange={e => setFilters(p => ({ ...p, division: e.target.value, district: '', upazila: '' }))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="">সকল বিভাগ</option>
          {(meta?.divisions || []).map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          value={filters.district || ''}
          disabled={!filters.division}
          onChange={e => setFilters(p => ({ ...p, district: e.target.value, upazila: '' }))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="">সকল জেলা</option>
          {districtsList.map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          value={filters.upazila || ''}
          disabled={!filters.district}
          onChange={e => setFilters(p => ({ ...p, upazila: e.target.value }))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="">সকল উপজেলা</option>
          {upazilasList.map(u => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>

        <select
          value={filters.class || ''}
          onChange={e => setFilters(p => ({ ...p, class: e.target.value }))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="">শ্রেণি (১ম–১১শ)</option>
          {ALLOWED_CLASSES.map(c => (
            <option key={c.id} value={c.id}>{c.labelBn}</option>
          ))}
        </select>

        <select
          value={filters.mode || ''}
          onChange={e => setFilters(p => ({ ...p, mode: e.target.value }))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="">সকল মাধ্যম (হোম/অনলাইন)</option>
          {TUITION_MODES.map(m => (
            <option key={m.id} value={m.id}>{m.labelBn}</option>
          ))}
        </select>

        <select
          value={filters.curriculum || ''}
          onChange={e => setFilters(p => ({ ...p, curriculum: e.target.value }))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold dark:border-slate-700 dark:bg-slate-800 lg:col-span-2"
        >
          <option value="">সকল শিক্ষাক্রম</option>
          {CURRICULA_OPTIONS.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Posts List */}
      {loading ? (
        <div className="py-16 text-center text-xs font-bold text-slate-500">টিউশন বোর্ড লোড হচ্ছে...</div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            নির্বাচিত শর্তে কোনো সক্রিয় টিউশন পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={() => setFilters({})}
            className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-extrabold text-white"
          >
            সব টিউশন দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {posts.map(post => (
            <div
              key={post.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                      {post.classes.map(getClassLabelBn).join(', ')}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                      {post.curriculum}
                    </span>
                  </div>
                  <span className="rounded bg-orange-50 px-2 py-0.5 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
                    {getTuitionModeLabelBn(post.tuitionMode)}
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{post.title}</h3>

                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                    <span>{post.localArea ? `${post.localArea}, ` : ''}{post.upazila}, {post.district}</span>
                  </div>
                  <div>
                    বিষয়: <strong>{post.subject}</strong> · সপ্তাহে <strong className="tabular-nums">{post.daysPerWeek} দিন</strong>
                  </div>
                  {post.requiredQualifications && (
                    <div className="text-slate-500 dark:text-slate-400">যোগ্যতা: {post.requiredQualifications}</div>
                  )}
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 pt-1">
                    <ShieldCheck className="h-3.5 w-3.5" /> অভিভাবক সম্মতি যাচাইকৃত · ব্যক্তিগত নম্বর সুরক্ষিত
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <div>
                  <div className="text-[11px] text-slate-500">সম্মানী বাজেট ({post.applicantsCount} আবেদন)</div>
                  <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ৳{post.salaryMinBdt.toLocaleString()} – ৳{post.salaryMaxBdt.toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyPost(post)}
                  className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-800 transition-colors"
                >
                  আবেদন করুন
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

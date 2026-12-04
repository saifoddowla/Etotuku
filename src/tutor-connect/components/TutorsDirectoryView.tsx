/**
 * @license
 * Akhanei.Com — TutorConnect Verified Tutors Directory (/tutorconnect/tutors)
 * Cascading Bangladesh 8 Div -> 64 Dist -> Upazila -> Local Area + Class 1–11 Filters
 */

import React, { useState, useEffect } from 'react';
import { Search, MapPin, ShieldCheck, Star, RotateCcw } from 'lucide-react';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import {
  ALLOWED_CLASSES,
  CURRICULA_OPTIONS,
  SUBJECT_OPTIONS,
  TUITION_MODES,
  getClassLabelBn,
  getTuitionModeLabelBn
} from '../shared/constants';
import type { TutorProfile } from '../shared/types';
import { tutorApi, type TutorFilterParams, type TutorLocationMetaResponse } from '../services/tutorApi';

interface TutorsDirectoryViewProps {
  meta: TutorLocationMetaResponse | null;
  initialFilters: TutorFilterParams;
  onSelectTutor: (tutorId: string) => void;
}

export const TutorsDirectoryView: React.FC<TutorsDirectoryViewProps> = ({
  meta,
  initialFilters,
  onSelectTutor
}) => {
  const [filters, setFilters] = useState<TutorFilterParams>(initialFilters);
  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [localAreaChoices, setLocalAreaChoices] = useState<string[]>([]);

  useEffect(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  useEffect(() => {
    if (!filters.upazila) {
      setLocalAreaChoices([]);
      return;
    }
    tutorApi
      .getLocalAreas(filters.upazila)
      .then(res => setLocalAreaChoices(res.areas))
      .catch(() => setLocalAreaChoices([]));
  }, [filters.upazila]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    tutorApi
      .getTutors(filters)
      .then(res => {
        if (mounted) setTutors(res.tutors);
      })
      .catch(() => {
        if (mounted) setTutors([]);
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
            যোগ্য ও যাচাইকৃত টিউটর ডিরেক্টরি (১ম–১১শ শ্রেণি)
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            বাংলাদেশের ৮ বিভাগ, ৬৪ জেলা ও ৪৯৫+ উপজেলা ভিত্তিক টিউটর অনুসন্ধান
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFilters({})}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 self-start"
        >
          <RotateCcw className="h-3.5 w-3.5" /> ফিল্টার রিসেট করুন
        </button>
      </div>

      {/* Cascading Filters Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={filters.q || ''}
              onChange={e => setFilters(p => ({ ...p, q: e.target.value }))}
              placeholder="নাম, প্রতিষ্ঠান বা বিষয়..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-2.5 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <select
            value={filters.division || ''}
            onChange={e =>
              setFilters(p => ({ ...p, division: e.target.value, district: '', upazila: '', localArea: '' }))
            }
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
            onChange={e => setFilters(p => ({ ...p, district: e.target.value, upazila: '', localArea: '' }))}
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
            onChange={e => setFilters(p => ({ ...p, upazila: e.target.value, localArea: '' }))}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">সকল উপজেলা/থানা</option>
            {upazilasList.map(u => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>

          <input
            type="text"
            list="tc-dir-areas"
            value={filters.localArea || ''}
            onChange={e => setFilters(p => ({ ...p, localArea: e.target.value }))}
            placeholder="ওয়ার্ড / মহল্লা / এলাকা..."
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800"
          />
          <datalist id="tc-dir-areas">
            {localAreaChoices.map(a => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
          <select
            value={filters.class || ''}
            onChange={e => setFilters(p => ({ ...p, class: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">সকল শ্রেণি (১ম–১১শ)</option>
            {ALLOWED_CLASSES.map(c => (
              <option key={c.id} value={c.id}>{c.labelBn}</option>
            ))}
          </select>

          <select
            value={filters.curriculum || ''}
            onChange={e => setFilters(p => ({ ...p, curriculum: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">সকল মাধ্যম</option>
            {CURRICULA_OPTIONS.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={filters.subject || ''}
            onChange={e => setFilters(p => ({ ...p, subject: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">সকল বিষয়</option>
            {SUBJECT_OPTIONS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={filters.mode || ''}
            onChange={e => setFilters(p => ({ ...p, mode: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">হোম ও অনলাইন (সব)</option>
            {TUITION_MODES.map(m => (
              <option key={m.id} value={m.id}>{m.labelBn}</option>
            ))}
          </select>

          <select
            value={filters.gender || ''}
            onChange={e => setFilters(p => ({ ...p, gender: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">যেকোনো লিঙ্গ</option>
            <option value="female">নারী টিউটর</option>
            <option value="male">পুরুষ টিউটর</option>
          </select>

          <label className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-bold cursor-pointer dark:border-slate-700 dark:bg-slate-800">
            <input
              type="checkbox"
              checked={Boolean(filters.verifiedOnly)}
              onChange={e => setFilters(p => ({ ...p, verifiedOnly: e.target.checked }))}
            />
            <span>শুধু যাচাইকৃত</span>
          </label>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="py-16 text-center text-xs font-bold text-slate-500">টিউটর তালিকা লোড হচ্ছে...</div>
      ) : tutors.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            আপনার নির্বাচিত ফিল্টার অনুযায়ী কোনো টিউটর পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={() => setFilters({})}
            className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-extrabold text-white"
          >
            সব টিউটর দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tutors.map(tutor => (
            <div
              key={tutor.id}
              onClick={() => onSelectTutor(tutor.id)}
              className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-500 hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3.5">
                  <img
                    src={resolveMediaUrl(tutor.avatarUrl)}
                    alt={tutor.fullName}
                    onError={handleMediaError}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                        {tutor.fullName}
                      </h3>
                      {tutor.isVerified && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <ShieldCheck className="h-3 w-3" /> Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                      {tutor.educationQualification} · {tutor.institution}
                    </p>
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-600 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      <span>{tutor.ratingAvg.toFixed(1)} ({tutor.reviewsCount} রিভিউ)</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{tutor.headline}</p>

                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                    <span>{tutor.localArea ? `${tutor.localArea}, ` : ''}{tutor.upazila}, {tutor.district}</span>
                  </div>
                  <div>শ্রেণি: {tutor.classes.map(getClassLabelBn).join(', ')}</div>
                  <div>মাধ্যম: {tutor.curricula.join(', ')}</div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800 text-xs">
                <div>
                  <span className="font-extrabold text-blue-700 dark:text-blue-400 tabular-nums">
                    ৳{tutor.expectedSalaryBdt.toLocaleString()}/মাস
                  </span>
                  <span className="text-slate-500 ml-1.5">
                    · {tutor.tuitionModes.map(getTuitionModeLabelBn).join('/')}
                  </span>
                </div>
                <span className="font-extrabold text-orange-600">বিস্তারিত →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

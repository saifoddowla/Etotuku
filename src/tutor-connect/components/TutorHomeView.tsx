/**
 * @license
 * Akhanei.Com — TutorConnect Standalone Homepage (13 Sections, Class 1–11 Only)
 */

import React, { useState, useEffect } from 'react';
import {
  Search,
  PlusCircle,
  ShieldCheck,
  MapPin,
  Star,
  BookOpen,
  GraduationCap,
  Laptop,
  Home as HomeIcon,
  ArrowRight,
  Lock,
  Users,
  CheckCircle2
} from 'lucide-react';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { useApp } from '../../context/AppContext';
import {
  ALLOWED_CLASSES,
  CURRICULA_OPTIONS,
  SUBJECT_OPTIONS,
  getClassLabelBn,
  getTuitionModeLabelBn
} from '../shared/constants';
import type { TutorProfile, TuitionPost } from '../shared/types';
import type { TutorFilterParams, TutorLocationMetaResponse } from '../services/tutorApi';
import { tutorApi } from '../services/tutorApi';
import type { TutorSubRoute } from './TutorHeader';

interface TutorHomeViewProps {
  meta: TutorLocationMetaResponse | null;
  tutors: TutorProfile[];
  posts: TuitionPost[];
  onNavigateSubRoute: (route: TutorSubRoute) => void;
  onQuickSearch: (filters: TutorFilterParams) => void;
  onSelectTutor: (tutorId: string) => void;
  onOpenPostModal: () => void;
  onApplyPost: (post: TuitionPost) => void;
}

export const TutorHomeView: React.FC<TutorHomeViewProps> = ({
  meta,
  tutors,
  posts,
  onNavigateSubRoute,
  onQuickSearch,
  onSelectTutor,
  onOpenPostModal,
  onApplyPost
}) => {
  const { setCurrentView } = useApp();
  const [division, setDivision] = useState('');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [localArea, setLocalArea] = useState('');
  const [localAreaChoices, setLocalAreaChoices] = useState<string[]>([]);
  const [classFilter, setClassFilter] = useState('');
  const [subject, setSubject] = useState('');

  const districtsList = division && meta?.tree?.[division] ? Object.keys(meta.tree[division]) : [];
  const upazilasList = division && district && meta?.tree?.[division]?.[district] ? meta.tree[division][district] : [];

  useEffect(() => {
    setDistrict('');
    setUpazila('');
    setLocalArea('');
  }, [division]);

  useEffect(() => {
    setUpazila('');
    setLocalArea('');
  }, [district]);

  useEffect(() => {
    if (!upazila) {
      setLocalAreaChoices([]);
      return;
    }
    tutorApi
      .getLocalAreas(upazila)
      .then(res => setLocalAreaChoices(res.areas))
      .catch(() => setLocalAreaChoices([]));
  }, [upazila]);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickSearch({
      division: division || undefined,
      district: district || undefined,
      upazila: upazila || undefined,
      localArea: localArea || undefined,
      class: classFilter || undefined,
      subject: subject || undefined
    });
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 01. HERO SECTION */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-extrabold text-blue-900 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-200">
              <GraduationCap className="h-4 w-4 text-blue-700 dark:text-blue-400" />
              <span>টিউটর দিচ্ছি / টিউটর নিচ্ছি · শুধু ১ম থেকে ১১শ শ্রেণি</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.2]">
              আপনার সন্তানের জন্য খুঁজে নিন যোগ্য ও বিশ্বস্ত শিক্ষক
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              ঘরে বসে অথবা অনলাইনে আপনার প্রয়োজন অনুযায়ী অভিজ্ঞ ও উপযুক্ত টিউটর খুঁজুন। বাংলাদেশের ৬৪ জেলা ও ৪৯৫+ উপজেলায় বাংলা মাধ্যম, ইংলিশ ভার্সন, ইংলিশ মিডিয়াম ও মাদ্রাসার শিক্ষার্থীদের জন্য যাচাইকৃত টিউশন প্ল্যাটফর্ম।
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigateSubRoute('tutors')}
                className="flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:bg-blue-800 transition-colors"
              >
                <Search className="h-4 w-4" />
                <span>টিউটর খুঁজুন</span>
              </button>
              <button
                type="button"
                onClick={onOpenPostModal}
                className="flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:bg-orange-700 transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                <span>টিউশন পোস্ট করুন</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateSubRoute('tuition-board')}
                className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <span>টিউশন বোর্ড দেখুন</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-800">
              <img
                src="/assets/images/tutor_hero_study_1795713075291.jpg"
                alt="বাংলাদেশি হোম টিউটর ও শিক্ষার্থী পাঠদান"
                width={800}
                height={450}
                onError={handleMediaError}
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/10] object-cover"
              />
              <div className="grid grid-cols-3 divide-x divide-slate-200 bg-white p-3.5 text-center dark:divide-slate-800 dark:bg-slate-900">
                <div>
                  <div className="text-base font-extrabold text-blue-700 dark:text-blue-400 tabular-nums">১ম–১১শ</div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">অনুমোদিত শ্রেণি</div>
                </div>
                <div>
                  <div className="text-base font-extrabold text-orange-600 tabular-nums">৬৪ জেলা</div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">দেশব্যাপী কাভারেজ</div>
                </div>
                <div>
                  <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">৳০ ফি</div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">প্রাথমিক ব্যবহার ফ্রি</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-16">
        {/* 02. ACADEMIC SCOPE & CURRICULA HIGHLIGHT STRIP */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {CURRICULA_OPTIONS.map((curr, idx) => (
            <button
              key={curr}
              type="button"
              onClick={() => onQuickSearch({ curriculum: curr })}
              className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-400 transition-colors dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400 mb-1.5">
                0{idx + 1}.
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{curr}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                ১ম থেকে ১১শ শ্রেণির বিষয়ভিত্তিক যাচাইকৃত টিউটর
              </p>
            </button>
          ))}
        </section>

        {/* 03. QUICK CASCADING BANGLADESH SEARCH BAR */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                এলাকা, শ্রেণি ও বিষয় অনুযায়ী দ্রুত টিউটর খুঁজুন
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ৮ বিভাগ → ৬৪ জেলা → উপজেলা/থানা → স্থানীয় এলাকা/ওয়ার্ড/মহল্লা
              </p>
            </div>
          </div>

          <form onSubmit={handleQuickSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            <select
              value={division}
              onChange={e => setDivision(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">সকল বিভাগ</option>
              {(meta?.divisions || []).map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={district}
              onChange={e => setDistrict(e.target.value)}
              disabled={!division}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">সকল জেলা</option>
              {districtsList.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={upazila}
              onChange={e => setUpazila(e.target.value)}
              disabled={!district}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">সকল উপজেলা/থানা</option>
              {upazilasList.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>

            <input
              type="text"
              list="tc-home-areas"
              value={localArea}
              onChange={e => setLocalArea(e.target.value)}
              placeholder="এলাকা/মহল্লা লিখুন..."
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800"
            />
            <datalist id="tc-home-areas">
              {localAreaChoices.map(a => (
                <option key={a} value={a} />
              ))}
            </datalist>

            <select
              value={classFilter}
              onChange={e => setClassFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">শ্রেণি (১ম–১১শ)</option>
              {ALLOWED_CLASSES.map(c => (
                <option key={c.id} value={c.id}>{c.labelBn}</option>
              ))}
            </select>

            <button
              type="submit"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 font-extrabold text-white hover:bg-blue-800 transition-colors"
            >
              <Search className="h-4 w-4" />
              <span>খুঁজুন</span>
            </button>
          </form>
        </section>

        {/* 04. FEATURED VERIFIED TUTORS GRID */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                যাচাইকৃত শিক্ষক মণ্ডলী
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                অভিজ্ঞ ও অনুমোদিত টিউটর ({tutors.length} জন)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSubRoute('tutors')}
              className="flex items-center gap-1 text-xs font-extrabold text-blue-700 hover:text-blue-800 dark:text-blue-400"
            >
              <span>সকল টিউটর দেখুন</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {tutors.slice(0, 4).map(tutor => (
              <div
                key={tutor.id}
                onClick={() => onSelectTutor(tutor.id)}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-400 hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={resolveMediaUrl(tutor.avatarUrl)}
                      alt={tutor.fullName}
                      onError={handleMediaError}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {tutor.fullName}
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                        {tutor.institution}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {tutor.isVerified && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <ShieldCheck className="h-3 w-3" /> Verified
                          </span>
                        )}
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600 tabular-nums">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                          {tutor.ratingAvg.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-2">
                    {tutor.headline}
                  </p>

                  <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                      <span className="truncate">
                        {tutor.localArea ? `${tutor.localArea}, ` : ''}{tutor.upazila}, {tutor.district}
                      </span>
                    </div>
                    <div className="truncate">
                      শ্রেণি: {tutor.classes.slice(0, 4).map(getClassLabelBn).join(', ')}
                      {tutor.classes.length > 4 ? ` +${tutor.classes.length - 4}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="text-xs font-extrabold text-blue-700 dark:text-blue-400 tabular-nums">
                    ৳{tutor.expectedSalaryBdt.toLocaleString()}/মাস
                  </span>
                  <span className="text-xs font-bold text-orange-600">প্রোফাইল দেখুন →</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 05. LATEST TUITION BOARD PREVIEW */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
                চলমান টিউশন বিজ্ঞপ্তি
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                সর্বশেষ টিউশন বোর্ড ({posts.length}টি সক্রিয়)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSubRoute('tuition-board')}
              className="flex items-center gap-1 text-xs font-extrabold text-blue-700 hover:text-blue-800 dark:text-blue-400"
            >
              <span>সব টিউশন দেখুন</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {posts.slice(0, 4).map(post => (
              <div
                key={post.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                      {post.classes.map(getClassLabelBn).join(', ')} · {post.curriculum}
                    </span>
                    <span className="rounded bg-orange-50 px-2 py-0.5 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
                      {getTuitionModeLabelBn(post.tuitionMode)}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                    {post.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-orange-600" />
                      {post.localArea ? `${post.localArea}, ` : ''}{post.upazila}, {post.district}
                    </span>
                    <span className="tabular-nums">সপ্তাহে {post.daysPerWeek} দিন</span>
                    <span className="tabular-nums">{post.applicantsCount} জন আবেদন করেছেন</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div>
                    <div className="text-[11px] text-slate-500">সম্মানী বাজেট</div>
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
        </section>

        {/* 06. TRUST, MINOR SAFETY & ENCRYPTED VERIFICATION PILLARS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              AES-256-GCM এনক্রিপ্টেড ভেরিফিকেশন
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              টিউটরদের এনআইডি, স্টুডেন্ট আইডি ও একাডেমিক সনদ পাবলিক ফোল্ডারের বাইরে এনক্রিপ্টেড প্রাইভেট ভল্টে সংরক্ষিত থাকে। শুধুমাত্র অনুমোদিত সেকশন অ্যাডমিন অডিট লগসহ যাচাই করতে পারেন।
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              অভিভাবক সম্মতি ও শিশু সুরক্ষা
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              ১ম–১১শ শ্রেণির শিক্ষার্থীদের পোস্ট প্রকাশের আগে অভিভাবকের ডিজিটাল সম্মতি বাধ্যতামূলক। অপ্রাপ্তবয়স্কের কোনো ব্যক্তিগত ফোন নম্বর বা তথ্য পাবলিক বোর্ডে প্রকাশ করা হয় না।
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              ডেমো ক্লাস ও স্বচ্ছ নিয়োগ
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              আবেদনকারী টিউটরদের শর্টলিস্ট করুন, হোম বা অনলাইনে ডেমো ক্লাস নির্ধারণ করুন এবং সন্তুষ্ট হলে সরাসরি নিয়োগ চূড়ান্ত করুন।
            </p>
          </div>
        </section>

        {/* 07. HOW IT WORKS 4-STEP EDITORIAL STRIP */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">কীভাবে কাজ করে</h2>
            <button
              type="button"
              onClick={() => onNavigateSubRoute('how-it-works')}
              className="text-xs font-extrabold text-blue-700 hover:underline dark:text-blue-400"
            >
              বিস্তারিত নির্দেশিকা পড়ুন →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01.', title: 'সেন্ট্রাল অ্যাকাউন্টে প্রবেশ', desc: 'এতটুকু (Etotuku)-এর একক অ্যাকাউন্ট দিয়ে লগইন করুন এবং টিউটর অথবা অভিভাবক প্রোফাইল বেছে নিন।' },
              { step: '02.', title: 'টিউশন পোস্ট বা প্রোফাইল', desc: 'অভিভাবকরা ১ম–১১শ শ্রেণির টিউশন পোস্ট করবেন; টিউটররা এনআইডি/সনদ ভেরিফাই করবেন।' },
              { step: '03.', title: 'শর্টলিস্ট ও ডেমো ক্লাস', desc: 'অভিভাবকরা আবেদন যাচাই করে ডেমো ক্লাসের সময় নির্ধারণ করবেন।' },
              { step: '04.', title: 'নিয়োগ ও রিভিউ', desc: 'সফল ডেমো ক্লাসের পর টিউটর নিয়োগ সম্পন্ন করুন এবং পড়াশোনার মান অনুযায়ী রিভিউ দিন।' }
            ].map(item => (
              <div key={item.step} className="space-y-1.5">
                <div className="text-lg font-mono font-extrabold text-orange-600">{item.step}</div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 08. HOME & ONLINE TUTORING DUAL MODE SHOWCASE */}
        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900 grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-slate-100 dark:bg-slate-800">
            <img
              src="/assets/images/tutor_online_session_1795713076823.jpg"
              alt="অনলাইন লাইভ টিউশন সেশন"
              onError={handleMediaError}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover min-h-[240px]"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              হোম ও অনলাইন — দ্বিমুখী সুবিধা
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              এলাকাভিত্তিক হোম টিউশন এবং দেশব্যাপী অনলাইন ক্লাস
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              আপনার বাসার পাশের সেরা টিউটর চান, নাকি দেশের শীর্ষস্থানীয় বিশ্ববিদ্যালয়ের শিক্ষকের কাছ থেকে অনলাইনে গণিত-বিজ্ঞান-ইংরেজি শিখতে চান—উভয় অপশনই এখন এক জায়গায়।
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => onQuickSearch({ mode: 'Home' })}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-xs font-extrabold text-slate-900 hover:border-blue-500 dark:border-slate-700 dark:text-white"
              >
                <span className="flex items-center gap-2"><HomeIcon className="h-4 w-4 text-orange-600" /> হোম টিউটর খুঁজুন</span>
                <span>→</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickSearch({ mode: 'Online' })}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-xs font-extrabold text-slate-900 hover:border-blue-500 dark:border-slate-700 dark:text-white"
              >
                <span className="flex items-center gap-2"><Laptop className="h-4 w-4 text-blue-700" /> অনলাইন টিউটর খুঁজুন</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </section>

        {/* 09. SUBJECTS & CLASS 1–11 QUICK DIRECTORY */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            জনপ্রিয় বিষয় ও শ্রেণিভিত্তিক অনুসন্ধান (১ম–১১শ শ্রেণি)
          </h2>
          <div className="flex flex-wrap gap-2">
            {SUBJECT_OPTIONS.slice(1, 13).map(sub => (
              <button
                key={sub}
                type="button"
                onClick={() => onQuickSearch({ subject: sub })}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-blue-500 hover:text-blue-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <BookOpen className="inline h-3.5 w-3.5 mr-1.5 text-orange-600" />
                {sub}
              </button>
            ))}
          </div>
        </section>

        {/* GUARDIAN TESTIMONIALS */}
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">অভিভাবকদের অভিজ্ঞতা ও আস্থা</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-2">
              <div className="text-xs font-extrabold text-amber-600">★★★★★ ৫.০ / ৫</div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                “ধানমন্ডিতে আমার মেয়ের ৯ম শ্রেণির গণিতের জন্য ভেরিফায়েড নারী টিউটর খুঁজে পেতে মাত্র ২ দিন সময় লেগেছে। ডেমো ক্লাস দেখেই নিয়োগ চূড়ান্ত করতে পেরেছি।”
              </p>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">— তানজিনা আহমেদ, অভিভাবক</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-2">
              <div className="text-xs font-extrabold text-amber-600">★★★★★ ৪.৯ / ৫</div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                “রাজশাহী থেকে আমার একাদশ শ্রেণির ছেলের জন্য বুয়েট-ব্যাকগ্রাউন্ডের অনলাইন পদার্থবিজ্ঞান টিউটর পেয়েছি। অত্যন্ত সুশৃঙ্খল ও নিরাপদ প্ল্যাটফর্ম।”
              </p>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">— ফারুক হোসেন, অভিভাবক</div>
            </div>
          </div>
        </section>

        {/* 12. TRANSPARENT FEE POLICY BANNER */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              স্বচ্ছ ফি ও কমিশন নীতিমালা
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              বর্তমানে টিউটর ভেরিফিকেশন ফি: <strong className="text-emerald-700 dark:text-emerald-400">৳০ (ফ্রি)</strong> · টিউশন পোস্ট: <strong className="text-emerald-700 dark:text-emerald-400">ফ্রি</strong> · প্ল্যাটফর্ম কমিশন: <strong className="text-emerald-700 dark:text-emerald-400">০%</strong>।
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSubRoute('verification')}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            ভেরিফিকেশন ও নিরাপত্তা নীতিমালা
          </button>
        </section>

        {/* 13. DUAL CTA BANNER */}
        <section className="rounded-2xl bg-slate-900 text-white p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl font-extrabold">টিউটর হিসেবে যুক্ত হতে চান অথবা টিউটর খুঁজছেন?</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              আজই আপনার প্রোফাইল তৈরি করুন এবং দেশের ১ম থেকে ১১শ শ্রেণির শিক্ষার্থীদের সাথে যুক্ত হোন।
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateSubRoute('dashboard')}
              className="rounded-xl bg-blue-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-blue-700"
            >
              টিউটর ড্যাশবোর্ডে যান
            </button>
            <button
              type="button"
              onClick={onOpenPostModal}
              className="rounded-xl bg-orange-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-orange-700"
            >
              টিউশন পোস্ট করুন
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

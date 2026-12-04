/**
 * @license
 * Akhanei.Com — TutorConnect Interactive Modals (Tutor Detail + Review, Post Tuition with Guardian Consent, Apply Tuition)
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  MapPin,
  Star,
  BookOpen,
  Clock,
  GraduationCap,
  Send,
  AlertTriangle,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { ResponsiveModal } from '../../components/common/ResponsiveModal';
import { resolveMediaUrl, handleMediaError } from '../../utils/media';
import { useApp } from '../../context/AppContext';
import {
  ALLOWED_CLASSES,
  CURRICULA_OPTIONS,
  SUBJECT_OPTIONS,
  TUITION_MODES,
  getClassLabelBn,
  getTuitionModeLabelBn,
  validateAcademicClassScope,
  containsRejectedAcademicText
} from '../shared/constants';
import type { TutorProfile, TuitionPost, TutorReview } from '../shared/types';
import { tutorApi, type TutorLocationMetaResponse } from '../services/tutorApi';

interface TutorDetailModalProps {
  tutorId: string | null;
  onClose: () => void;
}

export const TutorDetailModal: React.FC<TutorDetailModalProps> = ({ tutorId, onClose }) => {
  const { idToken, currentUser, setAuthModalMode, setIsAuthModalOpen, showNotification } = useApp();
  const [tutor, setTutor] = useState<TutorProfile | null>(null);
  const [reviews, setReviews] = useState<TutorReview[]>([]);
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!tutorId) {
      setTutor(null);
      return;
    }
    let mounted = true;
    setLoading(true);
    tutorApi
      .getTutorDetail(tutorId, idToken)
      .then(res => {
        if (!mounted) return;
        setTutor(res.tutor);
        setReviews(res.reviews);
      })
      .catch(err => {
        if (mounted) showNotification(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [tutorId, idToken, showNotification]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutor) return;
    if (!currentUser || !idToken) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await tutorApi.submitReview(idToken, {
        tutorProfileId: tutor.id,
        rating,
        comment: comment.trim()
      });
      setReviews(prev => [res.review, ...prev]);
      setTutor(prev => (prev ? { ...prev, ratingAvg: res.ratingAvg, reviewsCount: res.reviewsCount } : prev));
      setComment('');
      showNotification('আপনার রিভিউ সফলভাবে যুক্ত হয়েছে।');
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'রিভিউ জমা দেওয়া যায়নি।');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <ResponsiveModal
      isOpen={Boolean(tutorId)}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      title={tutor?.fullName || 'টিউটর প্রোফাইল'}
      subtitle={tutor?.headline || 'বিস্তারিত তথ্য ও অভিভাবক রিভিউ'}
    >
      {loading || !tutor ? (
        <div className="py-12 text-center text-xs font-bold text-slate-500">
          টিউটর তথ্য লোড হচ্ছে...
        </div>
      ) : (
        <div className="space-y-5">
          {/* Header summary */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center border-b border-slate-200 pb-4 dark:border-slate-800">
            <img
              src={resolveMediaUrl(tutor.avatarUrl)}
              alt={tutor.fullName}
              onError={handleMediaError}
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{tutor.fullName}</h3>
                {tutor.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" /> যাচাইকৃত টিউটর
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {tutor.educationQualification} · {tutor.institution}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-orange-600" />
                  {tutor.localArea ? `${tutor.localArea}, ` : ''}{tutor.upazila}, {tutor.district}
                </span>
                <span className="flex items-center gap-1 font-bold text-amber-600 tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  {tutor.ratingAvg.toFixed(1)} ({tutor.reviewsCount} রিভিউ)
                </span>
                <span className="font-extrabold text-blue-700 dark:text-blue-400 tabular-nums">
                  প্রত্যাশিত সম্মানী: ৳{tutor.expectedSalaryBdt.toLocaleString()}/মাস
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {tutor.bio}
          </p>

          {/* Academic Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 space-y-1">
              <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-blue-700" /> পাঠদানের শ্রেণি (১ম–১১শ)
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                {tutor.classes.map(getClassLabelBn).join(', ')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 space-y-1">
              <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-orange-600" /> পাঠদান বিষয় ও মাধ্যম
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                {tutor.subjects.join(', ')} · ({tutor.curricula.join(', ')})
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 space-y-1">
              <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-blue-700" /> সময়সূচি ও অভিজ্ঞতা
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                {tutor.experienceYears} বছরের অভিজ্ঞতা · {tutor.availabilityDays.join(', ')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 space-y-1">
              <div className="font-extrabold text-slate-900 dark:text-white">টিউশন ধরন</div>
              <p className="text-slate-600 dark:text-slate-300">
                {tutor.tuitionModes.map(getTuitionModeLabelBn).join(', ')}
              </p>
            </div>
          </div>

          {/* Reviews */}
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800 space-y-3">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              অভিভাবক ও শিক্ষার্থীদের রিভিউ ({reviews.length})
            </h4>
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-500">এখনো কোনো রিভিউ যুক্ত হয়নি।</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {reviews.map(rv => (
                  <div
                    key={rv.id}
                    className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900 dark:text-white">{rv.reviewerName}</span>
                      <span className="font-bold text-amber-600 tabular-nums">★ {rv.rating}/5</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{rv.comment}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="space-y-2 pt-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">রিভিউ লিখুন</label>
                <select
                  value={rating}
                  onChange={e => setRating(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value={5}>৫/৫ (চমৎকার)</option>
                  <option value={4}>৪/৫ (ভালো)</option>
                  <option value={3}>৩/৫ (মোটামুটি)</option>
                  <option value={2}>২/৫</option>
                  <option value={1}>১/৫</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="টিউটরের পড়ানোর মান ও নিয়মানুবর্তিতা সম্পর্কে লিখুন..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {submittingReview ? '...' : 'জমা দিন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ResponsiveModal>
  );
};

interface PostTuitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  meta: TutorLocationMetaResponse | null;
  onCreated: () => void;
}

export const PostTuitionModal: React.FC<PostTuitionModalProps> = ({
  isOpen,
  onClose,
  meta,
  onCreated
}) => {
  const { idToken, currentUser, setAuthModalMode, setIsAuthModalOpen, showNotification } = useApp();

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<string>(SUBJECT_OPTIONS[1]);
  const [selectedClasses, setSelectedClasses] = useState<string[]>(['Class 8']);
  const [curriculum, setCurriculum] = useState<string>(CURRICULA_OPTIONS[0]);
  const [tuitionMode, setTuitionMode] = useState<'Home' | 'Online' | 'Both'>('Home');
  const [preferredGender, setPreferredGender] = useState<'any' | 'male' | 'female'>('any');
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('Dhanmondi');
  const [localArea, setLocalArea] = useState('');
  const [localAreaChoices, setLocalAreaChoices] = useState<string[]>([]);
  const [salaryMinBdt, setSalaryMinBdt] = useState(4500);
  const [salaryMaxBdt, setSalaryMaxBdt] = useState(6500);
  const [requiredQualifications, setRequiredQualifications] = useState('');
  const [instructions, setInstructions] = useState('');
  const [guardianName, setGuardianName] = useState(currentUser?.name || '');
  const [guardianPhone, setGuardianPhone] = useState(currentUser?.phone || '');
  const [relationship, setRelationship] = useState('father');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [emergencyPolicyAccepted, setEmergencyPolicyAccepted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setGuardianName(prev => prev || currentUser.name);
      setGuardianPhone(prev => prev || currentUser.phone);
    }
  }, [currentUser]);

  const districtsMap = meta?.tree?.[division] || {};
  const districtsList = Object.keys(districtsMap);
  const upazilasList = districtsMap[district] || [];

  useEffect(() => {
    if (districtsList.length > 0 && !districtsList.includes(district)) {
      setDistrict(districtsList[0]);
    }
  }, [division, districtsList, district]);

  useEffect(() => {
    if (upazilasList.length > 0 && !upazilasList.includes(upazila)) {
      setUpazila(upazilasList[0]);
    }
  }, [district, upazilasList, upazila]);

  useEffect(() => {
    if (!upazila) return;
    tutorApi
      .getLocalAreas(upazila)
      .then(res => setLocalAreaChoices(res.areas))
      .catch(() => setLocalAreaChoices([]));
  }, [upazila]);

  const toggleClass = (clsId: string) => {
    setSelectedClasses(prev =>
      prev.includes(clsId) ? prev.filter(c => c !== clsId) : [...prev, clsId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!currentUser || !idToken) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }

    const clsCheck = validateAcademicClassScope(selectedClasses);
    if (!clsCheck.valid) {
      setErrorMsg(clsCheck.error || 'সঠিক শ্রেণি নির্বাচন করুন।');
      return;
    }

    if (containsRejectedAcademicText(`${title} ${requiredQualifications} ${instructions}`)) {
      setErrorMsg(
        'টিউটর কানেক্ট শুধুমাত্র ১ম–১১শ শ্রেণির জন্য। দ্বাদশ শ্রেণি, বিশ্ববিদ্যালয়, অনার্স, মাস্টার্স বা ভর্তি কোচিং অনুমোদিত নয়।'
      );
      return;
    }

    if (!consentAccepted || !emergencyPolicyAccepted) {
      setErrorMsg('অপ্রাপ্তবয়স্ক শিক্ষার্থীর নিরাপত্তায় অভিভাবকের উভয় ডিজিটাল সম্মতি চেকবক্স টিক দিন।');
      return;
    }

    setSubmitting(true);
    try {
      await tutorApi.createTuitionPost(idToken, {
        title,
        subject,
        classes: selectedClasses,
        curriculum,
        tuitionMode,
        preferredTutorGender: preferredGender,
        daysPerWeek,
        division,
        district,
        upazila,
        localArea,
        salaryMinBdt,
        salaryMaxBdt,
        requiredQualifications,
        instructions,
        guardianName,
        guardianPhone,
        relationship,
        consentAccepted,
        emergencyPolicyAccepted
      });
      showNotification('আপনার টিউশন পোস্ট সফলভাবে প্রকাশিত হয়েছে।');
      setTitle('');
      setInstructions('');
      setConsentAccepted(false);
      setEmergencyPolicyAccepted(false);
      onCreated();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'টিউশন পোস্ট প্রকাশ করা যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      title="নতুন টিউশন পোস্ট করুন (১ম–১১শ শ্রেণি)"
      subtitle="অভিভাবকের সম্মতি ও গোপনীয়তা সুরক্ষাসহ টিউটর খুঁজুন"
    >
      {!currentUser ? (
        <div className="py-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            <Lock className="h-6 w-6" />
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
            টিউশন পোস্ট করতে আপনার অ্যাকাউন্টে প্রবেশ করুন।
          </p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-extrabold text-white"
            >
              লগইন করুন
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              className="rounded-xl border border-blue-600 px-5 py-2.5 text-xs font-extrabold text-blue-700 dark:text-blue-300"
            >
              রেজিস্ট্রেশন করুন
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 font-bold text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="font-extrabold text-slate-800 dark:text-slate-200">টিউশনের শিরোনাম *</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="যেমন: ধানমন্ডিতে ৮ম শ্রেণির গণিত ও বিজ্ঞানের জন্য টিউটর প্রয়োজন"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-extrabold text-slate-800 dark:text-slate-200">
              শ্রেণি নির্বাচন করুন * <span className="text-emerald-700 dark:text-emerald-400">(শুধুমাত্র ১ম–১১শ শ্রেণি অনুমোদিত)</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ALLOWED_CLASSES.map(c => {
                const active = selectedClasses.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleClass(c.id)}
                    className={`rounded-lg px-2.5 py-1.5 font-bold transition-colors ${
                      active
                        ? 'bg-blue-700 text-white'
                        : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {c.shortBn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="font-bold block mb-1">শিক্ষাক্রম / মাধ্যম *</label>
              <select
                value={curriculum}
                onChange={e => setCurriculum(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                {CURRICULA_OPTIONS.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">মূল বিষয় *</label>
              <select
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                {SUBJECT_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">টিউশন ধরন *</label>
              <select
                value={tuitionMode}
                onChange={e => setTuitionMode(e.target.value as 'Home' | 'Online' | 'Both')}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                {TUITION_MODES.map(m => (
                  <option key={m.id} value={m.id}>{m.labelBn}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Cascading Bangladesh Location */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="font-bold block mb-1">বিভাগ *</label>
              <select
                value={division}
                onChange={e => setDivision(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                {(meta?.divisions || ['Dhaka']).map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">জেলা *</label>
              <select
                value={district}
                onChange={e => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                {districtsList.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">উপজেলা / থানা *</label>
              <select
                value={upazila}
                onChange={e => setUpazila(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                {upazilasList.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">এলাকা / মহল্লা</label>
              <input
                type="text"
                list="tc-local-area-list"
                value={localArea}
                onChange={e => setLocalArea(e.target.value)}
                placeholder="যেমন: ধানমন্ডি ২৭"
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
              <datalist id="tc-local-area-list">
                {localAreaChoices.map(a => (
                  <option key={a} value={a} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="font-bold block mb-1">সর্বনিম্ন বেতন (৳)</label>
              <input
                type="number"
                min={500}
                value={salaryMinBdt}
                onChange={e => setSalaryMinBdt(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 tabular-nums dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">সর্বোচ্চ বেতন (৳)</label>
              <input
                type="number"
                min={500}
                value={salaryMaxBdt}
                onChange={e => setSalaryMaxBdt(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 tabular-nums dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">সপ্তাহে দিন</label>
              <input
                type="number"
                min={1}
                max={7}
                value={daysPerWeek}
                onChange={e => setDaysPerWeek(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 tabular-nums dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">প্রত্যাশিত টিউটর</label>
              <select
                value={preferredGender}
                onChange={e => setPreferredGender(e.target.value as 'any' | 'male' | 'female')}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="any">যেকোনো (পুরুষ/নারী)</option>
                <option value="female">নারী টিউটর</option>
                <option value="male">পুরুষ টিউটর</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="font-bold block mb-1">প্রত্যাশিত শিক্ষাগত যোগ্যতা</label>
              <input
                type="text"
                value={requiredQualifications}
                onChange={e => setRequiredQualifications(e.target.value)}
                placeholder="যেমন: সরকারি বিশ্ববিদ্যালয়ের শিক্ষার্থী বা স্নাতক"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">অতিরিক্ত নির্দেশনা</label>
              <input
                type="text"
                value={instructions}
                onChange={e => setInstructions(e.target.value)}
                placeholder="যেমন: বিকাল ৫টায় পড়াতে হবে"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          {/* Guardian Consent & Minor Safety Section */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <div className="flex items-center gap-1.5 font-extrabold text-emerald-900 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> অভিভাবকের পরিচয় ও ডিজিটাল সম্মতি (Guardian Consent)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={guardianName}
                onChange={e => setGuardianName(e.target.value)}
                placeholder="অভিভাবকের নাম *"
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                type="text"
                required
                value={guardianPhone}
                onChange={e => setGuardianPhone(e.target.value)}
                placeholder="গোপন যোগাযোগ নম্বর *"
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-mono dark:border-slate-700 dark:bg-slate-900"
              />
              <select
                value={relationship}
                onChange={e => setRelationship(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="father">পিতা (Father)</option>
                <option value="mother">মাতা (Mother)</option>
                <option value="legal_guardian">আইনি অভিভাবক</option>
              </select>
            </div>
            <label className="flex items-start gap-2 cursor-pointer text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={e => setConsentAccepted(e.target.checked)}
                className="mt-0.5 rounded"
              />
              <span>
                আমি শিক্ষার্থীর বৈধ অভিভাবক হিসেবে ১ম–১১শ শ্রেণির টিউশনের জন্য এই পোস্ট প্রকাশে সম্মতি দিচ্ছি (আমার ফোন নম্বর পাবলিক বোর্ডে প্রদর্শিত হবে না)।
              </span>
            </label>
            <label className="flex items-start gap-2 cursor-pointer text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={emergencyPolicyAccepted}
                onChange={e => setEmergencyPolicyAccepted(e.target.checked)}
                className="mt-0.5 rounded"
              />
              <span>
                হোম/অনলাইন ডেমো ক্লাসে অভিভাবকের উপস্থিতি ও প্ল্যাটফর্মের শিশু সুরক্ষা নীতিমালা মেনে চলার অঙ্গীকার করছি।
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-orange-600 py-3 text-xs font-extrabold text-white shadow-sm hover:bg-orange-700 disabled:opacity-50"
          >
            {submitting ? 'পোস্ট সংরক্ষণ হচ্ছে...' : 'সম্মতিসহ টিউশন পোস্ট প্রকাশ করুন'}
          </button>
        </form>
      )}
    </ResponsiveModal>
  );
};

interface ApplyTuitionModalProps {
  post: TuitionPost | null;
  onClose: () => void;
  onApplied: () => void;
}

export const ApplyTuitionModal: React.FC<ApplyTuitionModalProps> = ({ post, onClose, onApplied }) => {
  const { idToken, currentUser, setAuthModalMode, setIsAuthModalOpen, showNotification } = useApp();
  const [expectedSalaryBdt, setExpectedSalaryBdt] = useState(5000);
  const [availabilityNote, setAvailabilityNote] = useState('সপ্তাহে ৪ দিন বিকাল/সন্ধ্যায় পড়াতে পারব');
  const [coverMessage, setCoverMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (post) {
      setExpectedSalaryBdt(post.salaryMaxBdt || 5000);
      setErrorMsg(null);
    }
  }, [post]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    if (!currentUser || !idToken) {
      setAuthModalMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await tutorApi.applyToPost(idToken, post.id, {
        expectedSalaryBdt,
        availabilityNote,
        coverMessage
      });
      showNotification('আপনার টিউশন আবেদন সফলভাবে পাঠানো হয়েছে!');
      onApplied();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'আবেদন সম্পন্ন করা যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ResponsiveModal
      isOpen={Boolean(post)}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      title="টিউশনে আবেদন করুন"
      subtitle={post?.title}
    >
      {!currentUser ? (
        <div className="py-6 text-center space-y-4">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
            আবেদন করার জন্য অনুগ্রহ করে লগইন করুন।
          </p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-extrabold text-white"
            >
              লগইন করুন
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              className="rounded-xl border border-blue-600 px-4 py-2 text-xs font-extrabold text-blue-700 dark:text-blue-300"
            >
              রেজিস্ট্রেশন করুন
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleApply} className="space-y-3.5 text-xs">
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 font-bold text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
              {errorMsg}
            </div>
          )}
          <div>
            <label className="font-bold block mb-1">প্রত্যাশিত মাসিক সম্মানী (৳) *</label>
            <input
              type="number"
              min={500}
              required
              value={expectedSalaryBdt}
              onChange={e => setExpectedSalaryBdt(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">সময়সূচি / প্রাপ্যতা *</label>
            <input
              type="text"
              required
              value={availabilityNote}
              onChange={e => setAvailabilityNote(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">অভিভাবকের জন্য সংক্ষিপ্ত বার্তা *</label>
            <textarea
              rows={3}
              required
              value={coverMessage}
              onChange={e => setCoverMessage(e.target.value)}
              placeholder="আপনার পড়ানোর অভিজ্ঞতা ও শিক্ষাগত যোগ্যতা সম্পর্কে সংক্ষেপে লিখুন..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 py-2.5 font-extrabold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{submitting ? 'পাঠানো হচ্ছে...' : 'আবেদন পাঠান'}</span>
          </button>
        </form>
      )}
    </ResponsiveModal>
  );
};

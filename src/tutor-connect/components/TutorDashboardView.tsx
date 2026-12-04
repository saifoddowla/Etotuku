/**
 * @license
 * Akhanei.Com — TutorConnect Dedicated Dashboard (/tutorconnect/dashboard)
 * Dual Persona Switcher: টিউটর ড্যাশবোর্ড <-> অভিভাবক ড্যাশবোর্ড
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  UserCheck,
  ShieldCheck,
  ClipboardList,
  Star,
  Bell,
  PlusCircle,
  CheckCircle2,
  Trash2,
  Upload,
  Lock,
  Calendar,
  CreditCard,
  AlertTriangle,
  FileCheck2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ALLOWED_CLASSES,
  CURRICULA_OPTIONS,
  SUBJECT_OPTIONS,
  TUITION_MODES,
  AVAILABILITY_DAYS,
  getClassLabelBn,
  validateAcademicClassScope,
  containsRejectedAcademicText
} from '../shared/constants';
import type { TutorDashboardData } from '../shared/types';
import { tutorApi, type TutorLocationMetaResponse } from '../services/tutorApi';

interface TutorDashboardViewProps {
  meta: TutorLocationMetaResponse | null;
  onOpenPostModal: () => void;
  onRefreshPublic: () => void;
}

type PersonaMode = 'tutor' | 'guardian';
type TutorTab = 'overview' | 'profile' | 'verification' | 'applications' | 'reviews' | 'notifications';
type GuardianTab = 'overview' | 'posts' | 'received' | 'consents' | 'payments' | 'notifications';

export const TutorDashboardView: React.FC<TutorDashboardViewProps> = ({
  meta,
  onOpenPostModal,
  onRefreshPublic
}) => {
  const { currentUser, idToken, setAuthModalMode, setIsAuthModalOpen, showNotification } = useApp();

  const [dashboard, setDashboard] = useState<TutorDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [persona, setPersona] = useState<PersonaMode>('tutor');
  const [tutorTab, setTutorTab] = useState<TutorTab>('overview');
  const [guardianTab, setGuardianTab] = useState<GuardianTab>('overview');

  // Tutor Profile Form State
  const [fullName, setFullName] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('Dhanmondi');
  const [localArea, setLocalArea] = useState('');
  const [classes, setClasses] = useState<string[]>(['Class 6', 'Class 7', 'Class 8']);
  const [curricula, setCurricula] = useState<string[]>(['বাংলা মাধ্যম']);
  const [subjects, setSubjects] = useState<string[]>(['গণিত', 'সাধারণ বিজ্ঞান']);
  const [tuitionModes, setTuitionModes] = useState<string[]>(['Home', 'Online']);
  const [availabilityDays, setAvailabilityDays] = useState<string[]>(['শনি', 'সোম', 'বুধ']);
  const [expectedSalaryBdt, setExpectedSalaryBdt] = useState(5000);
  const [experienceYears, setExperienceYears] = useState(2);
  const [educationQualification, setEducationQualification] = useState('');
  const [institution, setInstitution] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);

  // Encrypted Document Upload State
  const [docType, setDocType] = useState<'nid' | 'student_id' | 'academic_certificate'>('nid');
  const [docUploading, setDocUploading] = useState(false);

  // Demo scheduling draft
  const [demoDraftAppId, setDemoDraftAppId] = useState<string | null>(null);
  const [demoAt, setDemoAt] = useState('');
  const [demoMode, setDemoMode] = useState<'Home' | 'Online'>('Home');
  const [demoNote, setDemoNote] = useState('');

  // Payment submission state (only active if Master Root enables fee + channel)
  const [payPurpose, setPayPurpose] = useState<'verification_fee' | 'featured_post'>('verification_fee');
  const [payGateway, setPayGateway] = useState<'bkash' | 'nagad' | 'rocket' | 'sslcommerz'>('bkash');
  const [payTrxId, setPayTrxId] = useState('');
  const [payAmountBdt, setPayAmountBdt] = useState(0);
  const [paySubmitting, setPaySubmitting] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!idToken) return;
    setLoading(true);
    try {
      const data = await tutorApi.getDashboard(idToken);
      setDashboard(data);
      if (data.tutorProfile) {
        const tp = data.tutorProfile;
        setFullName(tp.fullName);
        setHeadline(tp.headline);
        setBio(tp.bio);
        setGender(tp.gender);
        setPhone(tp.phone || '');
        setDivision(tp.division);
        setDistrict(tp.district);
        setUpazila(tp.upazila);
        setLocalArea(tp.localArea);
        setClasses(tp.classes);
        setCurricula(tp.curricula);
        setSubjects(tp.subjects);
        setTuitionModes(tp.tuitionModes);
        setAvailabilityDays(tp.availabilityDays);
        setExpectedSalaryBdt(tp.expectedSalaryBdt);
        setExperienceYears(tp.experienceYears);
        setEducationQualification(tp.educationQualification);
        setInstitution(tp.institution);
        setIsPublished(tp.isPublished);
      } else if (currentUser) {
        setFullName(currentUser.name);
        setPhone(currentUser.phone || '');
      }
      if (!data.capabilities.isTutor && data.capabilities.isGuardian) {
        setPersona('guardian');
      }
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'ড্যাশবোর্ড লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  }, [idToken, currentUser, showNotification]);

  useEffect(() => {
    if (currentUser && idToken) {
      loadDashboard();
    }
  }, [currentUser, idToken, loadDashboard]);

  if (!currentUser || !idToken) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            <Lock className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              টিউটর ও অভিভাবক ড্যাশবোর্ড
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              ড্যাশবোর্ড ব্যবহার করতে আপনার অ্যাকাউন্টে প্রবেশ করুন।
            </p>
          </div>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-blue-800"
            >
              লগইন করুন
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              className="rounded-xl border border-blue-600 px-5 py-2.5 text-xs font-extrabold text-blue-700 dark:text-blue-300"
            >
              রেজিস্ট্রেশন করুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  const districtsMap = meta?.tree?.[division] || {};
  const districtsList = Object.keys(districtsMap);
  const upazilasList = districtsMap[district] || [];

  const toggleItem = (list: string[], val: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(list.includes(val) ? list.filter(x => x !== val) : [...list, val]);
  };

  const handleEnableCapability = async (cap: 'tutor' | 'guardian') => {
    try {
      await tutorApi.toggleCapability(idToken, cap, true);
      showNotification(cap === 'tutor' ? 'টিউটর প্রোফাইল মোড সক্রিয় হয়েছে।' : 'অভিভাবক মোড সক্রিয় হয়েছে।');
      setPersona(cap);
      loadDashboard();
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'সক্ষমতা পরিবর্তন করা যায়নি।');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const clsCheck = validateAcademicClassScope(classes);
    if (!clsCheck.valid) {
      showNotification(clsCheck.error || 'সঠিক শ্রেণি নির্বাচন করুন।');
      return;
    }
    if (containsRejectedAcademicText(`${headline} ${bio}`)) {
      showNotification('টিউটর কানেক্ট শুধুমাত্র ১ম–১১শ শ্রেণির জন্য। দ্বাদশ বা বিশ্ববিদ্যালয় টিউশন অনুমোদিত নয়।');
      return;
    }
    setProfileSaving(true);
    try {
      await tutorApi.saveTutorProfile(idToken, {
        fullName,
        headline,
        bio,
        gender,
        phone,
        division,
        district,
        upazila,
        localArea,
        classes,
        curricula,
        subjects,
        tuitionModes,
        availabilityDays,
        expectedSalaryBdt,
        experienceYears,
        educationQualification,
        institution,
        isPublished
      });
      showNotification('টিউটর প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে।');
      await loadDashboard();
      onRefreshPublic();
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'প্রোফাইল সংরক্ষণ করা যায়নি।');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      showNotification('ফাইলের আকার সর্বোচ্চ ৩ মেগাবাইট হতে পারবে।');
      return;
    }
    setDocUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await tutorApi.uploadVerificationDoc(idToken, {
          docType,
          originalFileName: file.name,
          mimeType: file.type || 'image/png',
          base64Payload: String(reader.result || '')
        });
        showNotification('ডকুমেন্ট AES-256-GCM এনক্রিপশনে ভল্টে সংরক্ষিত হয়েছে এবং যাচাইয়ের জন্য পাঠানো হয়েছে।');
        await loadDashboard();
      } catch (err) {
        showNotification(err instanceof Error ? err.message : 'ডকুমেন্ট আপলোড ব্যর্থ হয়েছে।');
      } finally {
        setDocUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteDoc = async (docId: string) => {
    try {
      await tutorApi.deleteVerificationDoc(idToken, docId);
      showNotification('এনক্রিপ্টেড ডকুমেন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে।');
      await loadDashboard();
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'ডকুমেন্ট মুছে ফেলা যায়নি।');
    }
  };

  const handleAppDecision = async (
    appId: string,
    status: 'withdrawn' | 'shortlisted' | 'demo_scheduled' | 'hired' | 'rejected'
  ) => {
    try {
      await tutorApi.updateApplicationStatus(idToken, appId, {
        status,
        demoAt: status === 'demo_scheduled' ? demoAt : undefined,
        demoMode: status === 'demo_scheduled' ? demoMode : undefined,
        demoNote: status === 'demo_scheduled' ? demoNote : undefined
      });
      setDemoDraftAppId(null);
      showNotification('আবেদনের অবস্থা সফলভাবে আপডেট হয়েছে।');
      await loadDashboard();
      onRefreshPublic();
    } catch (err) {
      showNotification(err instanceof Error ? err.message : 'সিদ্ধান্ত সংরক্ষণ করা যায়নি।');
    }
  };

  const unreadCount = dashboard?.notifications.filter(n => !n.isRead).length || 0;
  const policy = dashboard?.paymentPolicy;

  const tutorSidebar: { id: TutorTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'ওভারভিউ', icon: LayoutDashboard },
    { id: 'profile', label: 'প্রোফাইল তৈরি/সম্পাদনা', icon: UserCheck },
    { id: 'verification', label: 'ডকুমেন্ট ভেরিফিকেশন', icon: ShieldCheck },
    { id: 'applications', label: `আমার আবেদন (${dashboard?.myApplications.length || 0})`, icon: ClipboardList },
    { id: 'reviews', label: `রিভিউ ও রেটিং (${dashboard?.reviews.length || 0})`, icon: Star },
    { id: 'notifications', label: `নোটিফিকেশন (${unreadCount})`, icon: Bell }
  ];

  const guardianSidebar: { id: GuardianTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'ওভারভিউ', icon: LayoutDashboard },
    { id: 'posts', label: `আমার টিউশন পোস্ট (${dashboard?.myTuitionPosts.length || 0})`, icon: ClipboardList },
    { id: 'received', label: `প্রাপ্ত আবেদন ও ডেমো (${dashboard?.receivedApplications.length || 0})`, icon: Calendar },
    { id: 'consents', label: `সম্মতি রেকর্ড (${dashboard?.consents.length || 0})`, icon: FileCheck2 },
    { id: 'payments', label: 'ফি ও পেমেন্ট নীতিমালা', icon: CreditCard },
    { id: 'notifications', label: `নোটিফিকেশন (${unreadCount})`, icon: Bell }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar + Profile Switcher */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            টিউটর কানেক্ট ড্যাশবোর্ড · {currentUser.name}
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            {persona === 'tutor' ? 'টিউটর ড্যাশবোর্ড' : 'অভিভাবক ড্যাশবোর্ড'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setPersona('tutor')}
              className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
                persona === 'tutor'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              টিউটর ড্যাশবোর্ড
            </button>
            <button
              type="button"
              onClick={() => setPersona('guardian')}
              className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors ${
                persona === 'guardian'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              অভিভাবক ড্যাশবোর্ড
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenPostModal}
            className="flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-orange-700"
          >
            <PlusCircle className="h-4 w-4" /> নতুন টিউশন পোস্ট
          </button>
        </div>
      </div>

      {loading && !dashboard ? (
        <div className="py-16 text-center text-xs font-bold text-slate-500">ড্যাশবোর্ড তথ্য লোড হচ্ছে...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 space-y-1">
            {persona === 'tutor'
              ? tutorSidebar.map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTutorTab(item.id)}
                      className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                        tutorTab === item.id
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })
              : guardianSidebar.map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGuardianTab(item.id)}
                      className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                        guardianTab === item.id
                          ? 'bg-orange-600 text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
          </aside>

          {/* Main Content Panel */}
          <div className="lg:col-span-9 space-y-6">
            {/* TUTOR PERSONA VIEWS */}
            {persona === 'tutor' && tutorTab === 'overview' && (
              <div className="space-y-5">
                {!dashboard?.capabilities.isTutor && (
                  <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 dark:border-blue-900 dark:bg-blue-950/30">
                    <div className="text-xs space-y-1">
                      <div className="font-extrabold text-blue-900 dark:text-blue-200">
                        টিউটর হিসেবে আপনার প্রোফাইল এখনো তৈরি হয়নি
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">
                        টিউশনে আবেদন করতে নিচের বাটনে ক্লিক করে আপনার ১ম–১১শ শ্রেণির টিউটর প্রোফাইল চালু করুন।
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleEnableCapability('tutor');
                        setTutorTab('profile');
                      }}
                      className="rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-extrabold text-white shrink-0"
                    >
                      টিউটর প্রোফাইল তৈরি করুন
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-[11px] font-bold text-slate-500">ভেরিফিকেশন অবস্থা</div>
                    <div className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                      {dashboard?.tutorProfile?.isVerified
                        ? 'Verified ✓'
                        : dashboard?.tutorProfile?.verificationStatus === 'pending'
                        ? 'যাচাই চলছে'
                        : 'অযাচাইকৃত'}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-[11px] font-bold text-slate-500">আমার আবেদন</div>
                    <div className="text-xl font-extrabold text-blue-700 dark:text-blue-400 mt-1 tabular-nums">
                      {dashboard?.myApplications.length || 0}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-[11px] font-bold text-slate-500">গড় রেটিং</div>
                    <div className="text-xl font-extrabold text-amber-600 mt-1 tabular-nums">
                      ★ {(dashboard?.tutorProfile?.ratingAvg || 5.0).toFixed(1)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-[11px] font-bold text-slate-500">জমাকৃত ডকুমেন্ট</div>
                    <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                      {dashboard?.verificationDocs.length || 0}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {persona === 'tutor' && tutorTab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs"
              >
                <div className="border-b border-slate-200 pb-3 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      টিউটর প্রোফাইল তৈরি ও সম্পাদনা
                    </h2>
                    <p className="text-slate-500">শুধুমাত্র ১ম থেকে ১১শ শ্রেণির পাঠদান অনুমোদিত</p>
                  </div>
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={e => setIsPublished(e.target.checked)}
                    />
                    <span>ডিরেক্টরিতে প্রকাশ করুন</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold block mb-1">পূর্ণ নাম *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">যোগাযোগ নম্বর *</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold block mb-1">প্রোফাইল শিরোনাম (Headline) *</label>
                    <input
                      type="text"
                      required
                      value={headline}
                      onChange={e => setHeadline(e.target.value)}
                      placeholder="যেমন: ৬ষ্ঠ–১০ম শ্রেণির গণিত, বিজ্ঞান ও ইংরেজি বিশেষজ্ঞ টিউটর"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">সর্বোচ্চ শিক্ষাগত যোগ্যতা *</label>
                    <input
                      type="text"
                      required
                      value={educationQualification}
                      onChange={e => setEducationQualification(e.target.value)}
                      placeholder="যেমন: বি.এস.সি / এম.এস.সি / ফাজিল"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">বিশ্ববিদ্যালয় / প্রতিষ্ঠান *</label>
                    <input
                      type="text"
                      required
                      value={institution}
                      onChange={e => setInstitution(e.target.value)}
                      placeholder="যেমন: ঢাকা বিশ্ববিদ্যালয় / বুয়েট"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold block mb-1">নিজের সম্পর্কে ও পড়ানোর ধরন *</label>
                  <textarea
                    rows={3}
                    required
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                    <label className="font-bold block mb-1">উপজেলা/থানা *</label>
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
                    <label className="font-bold block mb-1">স্থানীয় এলাকা</label>
                    <input
                      type="text"
                      value={localArea}
                      onChange={e => setLocalArea(e.target.value)}
                      placeholder="ওয়ার্ড / মহল্লা"
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                </div>

                {/* Class 1-11 selector */}
                <div className="space-y-1.5">
                  <label className="font-extrabold block">পাঠদানের শ্রেণি (Class 1–11 Only) *</label>
                  <div className="flex flex-wrap gap-1.5">
                    {ALLOWED_CLASSES.map(c => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleItem(classes, c.id, setClasses)}
                        className={`rounded-lg px-2.5 py-1.5 font-bold ${
                          classes.includes(c.id)
                            ? 'bg-blue-700 text-white'
                            : 'border border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {c.shortBn}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Curricula, Modes, Days */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-extrabold block">শিক্ষাক্রম / মাধ্যম *</label>
                    <div className="flex flex-wrap gap-1.5">
                      {CURRICULA_OPTIONS.map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => toggleItem(curricula, c, setCurricula)}
                          className={`rounded-lg px-2.5 py-1.5 font-bold ${
                            curricula.includes(c)
                              ? 'bg-orange-600 text-white'
                              : 'border border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-extrabold block">টিউশন ধরন *</label>
                    <div className="flex flex-wrap gap-1.5">
                      {TUITION_MODES.map(m => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleItem(tuitionModes, m.id, setTuitionModes)}
                          className={`rounded-lg px-2.5 py-1.5 font-bold ${
                            tuitionModes.includes(m.id)
                              ? 'bg-blue-700 text-white'
                              : 'border border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {m.labelBn}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-extrabold block">পাঠদানের বিষয়সমূহ *</label>
                  <div className="flex flex-wrap gap-1.5">
                    {SUBJECT_OPTIONS.map(sub => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleItem(subjects, sub, setSubjects)}
                        className={`rounded-lg px-2.5 py-1 font-bold ${
                          subjects.includes(sub)
                            ? 'bg-slate-900 text-white dark:bg-blue-600'
                            : 'border border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold block mb-1">প্রত্যাশিত সম্মানী (৳)</label>
                    <input
                      type="number"
                      min={500}
                      value={expectedSalaryBdt}
                      onChange={e => setExpectedSalaryBdt(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 tabular-nums dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">অভিজ্ঞতা (বছর)</label>
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={experienceYears}
                      onChange={e => setExperienceYears(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 tabular-nums dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">লিঙ্গ</label>
                    <select
                      value={gender}
                      onChange={e => setGender(e.target.value as 'male' | 'female')}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="male">পুরুষ</option>
                      <option value="female">নারী</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">উপলভ্য দিন</label>
                    <div className="flex flex-wrap gap-1">
                      {AVAILABILITY_DAYS.map(d => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleItem(availabilityDays, d, setAvailabilityDays)}
                          className={`rounded px-1.5 py-1 text-[10px] font-bold ${
                            availabilityDays.includes(d)
                              ? 'bg-emerald-700 text-white'
                              : 'border border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={profileSaving}
                  className="rounded-xl bg-blue-700 px-6 py-3 font-extrabold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {profileSaving ? 'সংরক্ষণ হচ্ছে...' : 'টিউটর প্রোফাইল সংরক্ষণ করুন'}
                </button>
              </form>
            )}

            {persona === 'tutor' && tutorTab === 'verification' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5 text-xs">
                <div className="space-y-1">
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Lock className="h-5 w-5 text-emerald-700" /> এনক্রিপ্টেড ডকুমেন্ট ভেরিফিকেশন ভল্ট (AES-256-GCM)
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400">
                    আপনার এনআইডি / স্টুডেন্ট আইডি / একাডেমিক সনদ পাবলিক ফোল্ডারের বাইরে AES-256-GCM এনক্রিপশনে সংরক্ষিত থাকবে। সংরক্ষণ মেয়াদ: <strong className="tabular-nums">{policy?.retentionDays || 90} দিন</strong>।
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div>
                    <label className="font-bold block mb-1">ডকুমেন্টের ধরন</label>
                    <select
                      value={docType}
                      onChange={e => setDocType(e.target.value as 'nid' | 'student_id' | 'academic_certificate')}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="nid">জাতীয় পরিচয়পত্র (NID)</option>
                      <option value="student_id">বিশ্ববিদ্যালয় স্টুডেন্ট আইডি</option>
                      <option value="academic_certificate">একাডেমিক সনদ</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold block mb-1">ফাইল নির্বাচন করুন (JPG / PNG / WebP / PDF, সর্বোচ্চ ৩ এমবি)</label>
                    <label className="flex items-center justify-center gap-2 cursor-pointer rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 px-4 py-2.5 font-extrabold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300">
                      <Upload className="h-4 w-4" />
                      <span>{docUploading ? 'এনক্রিপ্ট ও আপলোড হচ্ছে...' : 'নিরাপদে ডকুমেন্ট আপলোড করুন'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        disabled={docUploading}
                        onChange={handleDocUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-extrabold text-slate-900 dark:text-white">
                    জমাকৃত ডকুমেন্টসমূহ ({dashboard?.verificationDocs.length || 0})
                  </h3>
                  {!dashboard?.verificationDocs.length ? (
                    <p className="text-slate-500">এখনো কোনো ডকুমেন্ট আপলোড করা হয়নি।</p>
                  ) : (
                    dashboard.verificationDocs.map(doc => (
                      <div
                        key={doc.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                      >
                        <div>
                          <div className="font-extrabold text-slate-900 dark:text-white">
                            {doc.originalFileName} ({doc.docType})
                          </div>
                          <div className="text-[11px] text-slate-500">
                            অবস্থা: <strong>{doc.status}</strong> · মেয়াদোত্তীর্ণ: {doc.retentionUntil}
                            {doc.rejectionReason ? ` · কারণ: ${doc.rejectionReason}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(doc.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-bold text-red-700 hover:bg-red-100 self-start sm:self-auto dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> মুছে ফেলুন
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {persona === 'tutor' && tutorTab === 'applications' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  আমার টিউশন আবেদনসমূহ ({dashboard?.myApplications.length || 0})
                </h2>
                {!dashboard?.myApplications.length ? (
                  <p className="text-slate-500">আপনি এখনো কোনো টিউশনে আবেদন করেননি।</p>
                ) : (
                  <div className="space-y-3">
                    {dashboard.myApplications.map(app => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                            {app.postTitle || app.postId}
                          </div>
                          <div className="text-slate-600 dark:text-slate-400">
                            {app.postLocation} · প্রত্যাশিত সম্মানী: <strong className="tabular-nums">৳{app.expectedSalaryBdt.toLocaleString()}</strong>
                          </div>
                          <div className="inline-flex items-center gap-2 pt-1">
                            <span className="rounded bg-blue-50 px-2 py-0.5 font-extrabold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                              অবস্থা: {app.status}
                            </span>
                            {app.demoAt && (
                              <span className="text-emerald-700 font-bold dark:text-emerald-400">
                                ডেমো ক্লাস: {app.demoAt} ({app.demoMode || 'Home'})
                              </span>
                            )}
                          </div>
                        </div>
                        {app.status !== 'withdrawn' && app.status !== 'hired' && (
                          <button
                            type="button"
                            onClick={() => handleAppDecision(app.id, 'withdrawn')}
                            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 font-bold text-red-700 hover:bg-red-100 self-start"
                          >
                            আবেদন প্রত্যাহার করুন
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {persona === 'tutor' && tutorTab === 'reviews' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  প্রাপ্ত রিভিউ ও রেটিং ({dashboard?.reviews.length || 0})
                </h2>
                {!dashboard?.reviews.length ? (
                  <p className="text-slate-500">এখনো কোনো অভিভাবকের রিভিউ যুক্ত হয়নি।</p>
                ) : (
                  dashboard.reviews.map(rv => (
                    <div key={rv.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-1">
                      <div className="flex justify-between font-extrabold">
                        <span>{rv.reviewerName}</span>
                        <span className="text-amber-600">★ {rv.rating}/5</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{rv.comment}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* GUARDIAN PERSONA VIEWS */}
            {persona === 'guardian' && guardianTab === 'overview' && (
              <div className="space-y-5">
                {!dashboard?.capabilities.isGuardian && (
                  <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 dark:border-orange-900 dark:bg-orange-950/30">
                    <div className="text-xs space-y-1">
                      <div className="font-extrabold text-orange-900 dark:text-orange-200">
                        অভিভাবক হিসেবে টিউশন পোস্ট শুরু করুন
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">
                        ১ম থেকে ১১শ শ্রেণির শিক্ষার্থীর জন্য যাচাইকৃত হোম বা অনলাইন টিউটর খুঁজতে প্রথম টিউশন পোস্ট করুন।
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleEnableCapability('guardian');
                        onOpenPostModal();
                      }}
                      className="rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white shrink-0"
                    >
                      টিউশন পোস্ট করুন
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-[11px] font-bold text-slate-500">আমার টিউশন পোস্ট</div>
                    <div className="text-xl font-extrabold text-orange-600 mt-1 tabular-nums">
                      {dashboard?.myTuitionPosts.length || 0}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-[11px] font-bold text-slate-500">প্রাপ্ত টিউটর আবেদন</div>
                    <div className="text-xl font-extrabold text-blue-700 dark:text-blue-400 mt-1 tabular-nums">
                      {dashboard?.receivedApplications.length || 0}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-[11px] font-bold text-slate-500">যাচাইকৃত সম্মতি রেকর্ড</div>
                    <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                      {dashboard?.consents.length || 0}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {persona === 'guardian' && guardianTab === 'posts' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    আমার প্রকাশিত টিউশন পোস্টসমূহ
                  </h2>
                  <button
                    type="button"
                    onClick={onOpenPostModal}
                    className="rounded-xl bg-orange-600 px-3.5 py-2 font-extrabold text-white"
                  >
                    + নতুন পোস্ট
                  </button>
                </div>
                {!dashboard?.myTuitionPosts.length ? (
                  <p className="text-slate-500">আপনি এখনো কোনো টিউশন পোস্ট প্রকাশ করেননি।</p>
                ) : (
                  dashboard.myTuitionPosts.map(post => (
                    <div
                      key={post.id}
                      className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="font-extrabold text-sm text-slate-900 dark:text-white">{post.title}</div>
                        <div className="text-slate-600 dark:text-slate-400">
                          {post.classes.map(getClassLabelBn).join(', ')} · {post.curriculum} · ৳{post.salaryMinBdt.toLocaleString()}–৳{post.salaryMaxBdt.toLocaleString()} · {post.applicantsCount} আবেদন
                        </div>
                        <div className="font-bold text-blue-700 dark:text-blue-400">অবস্থা: {post.status}</div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await tutorApi.updateTuitionPost(idToken, post.id, {
                              status: post.status === 'active' ? 'paused' : 'active'
                            });
                            loadDashboard();
                            onRefreshPublic();
                          }}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 font-bold dark:border-slate-700"
                        >
                          {post.status === 'active' ? 'স্থগিত করুন' : 'সক্রিয় করুন'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await tutorApi.deleteTuitionPost(idToken, post.id);
                            showNotification('টিউশন পোস্ট মুছে ফেলা হয়েছে।');
                            loadDashboard();
                            onRefreshPublic();
                          }}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-bold text-red-700"
                        >
                          মুছুন
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {persona === 'guardian' && guardianTab === 'received' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  প্রাপ্ত টিউটর আবেদন ও ডেমো ক্লাস ব্যবস্থাপনা
                </h2>
                {!dashboard?.receivedApplications.length ? (
                  <p className="text-slate-500">এখনো কোনো টিউটর আবেদন করেননি।</p>
                ) : (
                  dashboard.receivedApplications.map(app => (
                    <div key={app.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{app.tutorName}</span>
                            {app.tutorVerified && (
                              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] text-emerald-800">
                                Verified
                              </span>
                            )}
                          </div>
                          <div className="text-slate-600 dark:text-slate-400">
                            {app.tutorQualification} · পোস্ট: {app.postTitle}
                          </div>
                          <div className="text-slate-700 dark:text-slate-300 mt-1">
                            প্রত্যাশিত সম্মানী: <strong className="tabular-nums">৳{app.expectedSalaryBdt.toLocaleString()}</strong> · {app.availabilityNote}
                          </div>
                          {app.coverMessage && <p className="mt-1 italic text-slate-500">“{app.coverMessage}”</p>}
                        </div>
                        <span className="rounded bg-blue-50 px-2.5 py-1 font-extrabold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 self-start">
                          {app.status}
                        </span>
                      </div>

                      {demoDraftAppId === app.id && (
                        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 space-y-2 dark:border-blue-900 dark:bg-blue-950/20">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="text"
                              value={demoAt}
                              onChange={e => setDemoAt(e.target.value)}
                              placeholder="তারিখ ও সময় (যেমন: শুক্রবার বিকাল ৪টা)"
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                            />
                            <select
                              value={demoMode}
                              onChange={e => setDemoMode(e.target.value as 'Home' | 'Online')}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                            >
                              <option value="Home">হোম ডেমো ক্লাস</option>
                              <option value="Online">অনলাইন ডেমো ক্লাস</option>
                            </select>
                            <input
                              type="text"
                              value={demoNote}
                              onChange={e => setDemoNote(e.target.value)}
                              placeholder="অতিরিক্ত নোট"
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleAppDecision(app.id, 'demo_scheduled')}
                              className="rounded-lg bg-blue-700 px-3 py-1.5 font-extrabold text-white"
                            >
                              ডেমো নিশ্চিত করুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setDemoDraftAppId(null)}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 font-bold"
                            >
                              বাতিল
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleAppDecision(app.id, 'shortlisted')}
                          className="rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 font-bold text-blue-800"
                        >
                          শর্টলিস্ট করুন
                        </button>
                        <button
                          type="button"
                          onClick={() => setDemoDraftAppId(app.id)}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 font-bold text-amber-800"
                        >
                          ডেমো ক্লাস দিন
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAppDecision(app.id, 'hired')}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 font-extrabold text-white"
                        >
                          নিয়োগ চূড়ান্ত (Hire)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAppDecision(app.id, 'rejected')}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-bold text-red-700"
                        >
                          প্রত্যাখ্যান
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {persona === 'guardian' && guardianTab === 'consents' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  অভিভাবকের ডিজিটাল সম্মতি রেকর্ড (GuardianConsentRecord)
                </h2>
                {!dashboard?.consents.length ? (
                  <p className="text-slate-500">কোনো সম্মতি রেকর্ড পাওয়া যায়নি।</p>
                ) : (
                  dashboard.consents.map(c => (
                    <div key={c.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 flex justify-between items-center">
                      <div>
                        <div className="font-extrabold">{c.guardianName} ({c.relationship})</div>
                        <div className="text-slate-500">পোস্ট আইডি: {c.postId} · শ্রেণি: {c.studentClass}</div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2.5 py-1 font-extrabold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {persona === 'guardian' && guardianTab === 'payments' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  টিউটর কানেক্ট ফি ও পেমেন্ট নীতিমালা
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                    <div className="text-slate-500">ভেরিফিকেশন ফি</div>
                    <div className="font-extrabold text-emerald-700 text-sm mt-1 tabular-nums">
                      {policy?.verificationFeeEnabled ? `৳${policy.verificationFeeBdt}` : '৳০ (সম্পূর্ণ ফ্রি)'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                    <div className="text-slate-500">ফিচার্ড টিউশন পোস্ট</div>
                    <div className="font-extrabold text-emerald-700 text-sm mt-1 tabular-nums">
                      {policy?.featuredFeeEnabled ? `৳${policy.featuredFeeBdt}` : 'বর্তমানে নিষ্ক্রিয় (ফ্রি)'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                    <div className="text-slate-500">প্ল্যাটফর্ম কমিশন</div>
                    <div className="font-extrabold text-emerald-700 text-sm mt-1 tabular-nums">
                      {policy?.commissionEnabled ? `${policy.commissionPercent}%` : '০% (কমিশনমুক্ত)'}
                    </div>
                  </div>
                </div>

                {policy &&
                (policy.verificationFeeEnabled || policy.featuredFeeEnabled) &&
                Object.values(policy.authorizedPaymentChannels).some(Boolean) ? (
                  <form
                    onSubmit={async e => {
                      e.preventDefault();
                      setPaySubmitting(true);
                      try {
                        await tutorApi.submitPayment(idToken, {
                          purpose: payPurpose,
                          gateway: payGateway,
                          trxId: payTrxId,
                          amountBdt: payAmountBdt
                        });
                        showNotification('TrxID জমা হয়েছে (ম্যানুয়াল অ্যাডমিন যাচাইয়ের অপেক্ষায়)।');
                        setPayTrxId('');
                        loadDashboard();
                      } catch (err) {
                        showNotification(err instanceof Error ? err.message : 'জমা দেওয়া যায়নি।');
                      } finally {
                        setPaySubmitting(false);
                      }
                    }}
                    className="rounded-xl border border-blue-200 p-4 space-y-3 dark:border-blue-900"
                  >
                    <div className="font-extrabold">অনুমোদিত চ্যানেলে TrxID জমা দিন (অ্যাডমিন যাচাইয়ের পর অনুমোদিত হবে)</div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <select
                        value={payPurpose}
                        onChange={e => setPayPurpose(e.target.value as 'verification_fee' | 'featured_post')}
                        className="rounded-lg border border-slate-300 px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
                      >
                        {policy.verificationFeeEnabled && <option value="verification_fee">ভেরিফিকেশন ফি</option>}
                        {policy.featuredFeeEnabled && <option value="featured_post">ফিচার্ড পোস্ট</option>}
                      </select>
                      <select
                        value={payGateway}
                        onChange={e => setPayGateway(e.target.value as 'bkash' | 'nagad' | 'rocket' | 'sslcommerz')}
                        className="rounded-lg border border-slate-300 px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
                      >
                        {policy.authorizedPaymentChannels.bkash && <option value="bkash">bKash</option>}
                        {policy.authorizedPaymentChannels.nagad && <option value="nagad">Nagad</option>}
                        {policy.authorizedPaymentChannels.rocket && <option value="rocket">Rocket</option>}
                        {policy.authorizedPaymentChannels.sslcommerz && <option value="sslcommerz">SSLCommerz</option>}
                      </select>
                      <input
                        type="number"
                        min={1}
                        required
                        value={payAmountBdt}
                        onChange={e => setPayAmountBdt(Number(e.target.value))}
                        placeholder="টাকা (BDT)"
                        className="rounded-lg border border-slate-300 px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
                      />
                      <input
                        type="text"
                        required
                        value={payTrxId}
                        onChange={e => setPayTrxId(e.target.value)}
                        placeholder="TrxID লিখুন"
                        className="rounded-lg border border-slate-300 px-2.5 py-2 font-mono dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={paySubmitting}
                      className="rounded-xl bg-blue-700 px-4 py-2 font-extrabold text-white"
                    >
                      {paySubmitting ? 'জমা হচ্ছে...' : 'ম্যানুয়াল যাচাইয়ের জন্য জমা দিন'}
                    </button>
                  </form>
                ) : (
                  <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      বর্তমানে টিউটর কানেক্ট সম্পূর্ণ বিনামূল্যে (৳০) চলছে এবং মাস্টার রুট অ্যাডমিন কর্তৃক কোনো পেমেন্ট চ্যানেল চালু করা হয়নি।
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* SHARED NOTIFICATIONS VIEW */}
            {((persona === 'tutor' && tutorTab === 'notifications') ||
              (persona === 'guardian' && guardianTab === 'notifications')) && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-3 text-xs">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  টিউটর কানেক্ট নোটিফিকেশন ({dashboard?.notifications.length || 0})
                </h2>
                {!dashboard?.notifications.length ? (
                  <p className="text-slate-500">নতুন কোনো নোটিফিকেশন নেই।</p>
                ) : (
                  dashboard.notifications.map(n => (
                    <div
                      key={n.id}
                      className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${
                        n.isRead
                          ? 'border-slate-200 dark:border-slate-800'
                          : 'border-blue-300 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20'
                      }`}
                    >
                      <div>
                        <div className="font-extrabold text-slate-900 dark:text-white">{n.title}</div>
                        <p className="text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                      </div>
                      {!n.isRead && (
                        <button
                          type="button"
                          onClick={async () => {
                            await tutorApi.markNotificationRead(idToken, n.id);
                            loadDashboard();
                          }}
                          className="rounded-lg bg-blue-700 px-2.5 py-1 text-[11px] font-bold text-white shrink-0"
                        >
                          পঠিত
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

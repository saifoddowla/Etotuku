/**
 * @license
 * Akhanei.Com — TutorConnect (টিউটর দিচ্ছি / টিউটর নিচ্ছি) Shared Domain Constants & Validators
 */

import { BANGLADESH_GEO } from '../../data/bangladeshGeo.ts';

export interface AcademicClassOption {
  id: string;
  labelBn: string;
  shortBn: string;
  numericLevel: number;
}

/**
 * STRICT ACADEMIC HARD GATE: Class 1 to Class 11 ONLY.
 * Class 12, University, Honours, Masters, and Admission coaching are forbidden.
 */
export const ALLOWED_CLASSES: AcademicClassOption[] = [
  { id: 'Class 1', labelBn: '১ম শ্রেণি (Class 1)', shortBn: '১ম শ্রেণি', numericLevel: 1 },
  { id: 'Class 2', labelBn: '২য় শ্রেণি (Class 2)', shortBn: '২য় শ্রেণি', numericLevel: 2 },
  { id: 'Class 3', labelBn: '৩য় শ্রেণি (Class 3)', shortBn: '৩য় শ্রেণি', numericLevel: 3 },
  { id: 'Class 4', labelBn: '৪র্থ শ্রেণি (Class 4)', shortBn: '৪র্থ শ্রেণি', numericLevel: 4 },
  { id: 'Class 5', labelBn: '৫ম শ্রেণি (Class 5)', shortBn: '৫ম শ্রেণি', numericLevel: 5 },
  { id: 'Class 6', labelBn: '৬ষ্ঠ শ্রেণি (Class 6)', shortBn: '৬ষ্ঠ শ্রেণি', numericLevel: 6 },
  { id: 'Class 7', labelBn: '৭ম শ্রেণি (Class 7)', shortBn: '৭ম শ্রেণি', numericLevel: 7 },
  { id: 'Class 8', labelBn: '৮ম শ্রেণি (Class 8)', shortBn: '৮ম শ্রেণি', numericLevel: 8 },
  { id: 'Class 9', labelBn: '৯ম শ্রেণি (Class 9)', shortBn: '৯ম শ্রেণি', numericLevel: 9 },
  { id: 'Class 10', labelBn: '১০ম শ্রেণি / এসএসসি (Class 10)', shortBn: '১০ম শ্রেণি', numericLevel: 10 },
  { id: 'Class 11', labelBn: '১১শ শ্রেণি / একাদশ (Class 11)', shortBn: 'একাদশ শ্রেণি', numericLevel: 11 }
];

export const ALLOWED_CLASS_IDS = new Set(ALLOWED_CLASSES.map(c => c.id));

export const REJECTED_HIGHER_CLASS_KEYWORDS = [
  'class 12',
  'class-12',
  '12th',
  'hsc 2nd',
  'hsc second',
  'দ্বাদশ',
  '১২শ',
  'university',
  'বিশ্ববিদ্যালয়',
  'বিশ্ববিদ্যালয়',
  'varsity',
  'ভার্সিটি',
  'honours',
  'honors',
  'অনার্স',
  'masters',
  'মাস্টার্স',
  'admission',
  'ভর্তি',
  'bcs',
  'বিসিএস',
  'medical admission',
  'engineering admission',
  'ielts',
  'gre',
  'gmat'
];

export function validateAcademicClassScope(classes: unknown): {
  valid: boolean;
  normalized: string[];
  error?: string;
} {
  if (!Array.isArray(classes) || classes.length === 0) {
    return {
      valid: false,
      normalized: [],
      error: 'অনুগ্রহ করে ১ম থেকে ১১শ শ্রেণির মধ্যে কমপক্ষে একটি শ্রেণি নির্বাচন করুন।'
    };
  }

  const normalized: string[] = [];
  for (const raw of classes) {
    const val = String(raw || '').trim();
    const lower = val.toLowerCase();
    if (!val) continue;

    if (REJECTED_HIGHER_CLASS_KEYWORDS.some(k => lower.includes(k))) {
      return {
        valid: false,
        normalized: [],
        error:
          'টিউটর কানেক্টে শুধুমাত্র ১ম থেকে ১১শ শ্রেণি (Class 1–11) পর্যন্ত অনুমোদিত। দ্বাদশ শ্রেণি, বিশ্ববিদ্যালয়, অনার্স, মাস্টার্স বা ভর্তি কোচিং গ্রহণযোগ্য নয়।'
      };
    }

    if (!ALLOWED_CLASS_IDS.has(val)) {
      return {
        valid: false,
        normalized: [],
        error: `অননুমোদিত শ্রেণি "${val}"। শুধুমাত্র Class 1 থেকে Class 11 পর্যন্ত নির্বাচন করা যাবে।`
      };
    }

    if (!normalized.includes(val)) {
      normalized.push(val);
    }
  }

  if (normalized.length === 0) {
    return {
      valid: false,
      normalized: [],
      error: 'কমপক্ষে একটি অনুমোদিত শ্রেণি (১ম–১১শ) নির্বাচন করুন।'
    };
  }

  return { valid: true, normalized };
}

export function containsRejectedAcademicText(text: string): boolean {
  const lower = (text || '').toLowerCase();
  return REJECTED_HIGHER_CLASS_KEYWORDS.some(k => lower.includes(k));
}

export const CURRICULA_OPTIONS = [
  'বাংলা মাধ্যম',
  'ইংলিশ ভার্সন',
  'ইংলিশ মিডিয়াম',
  'মাদ্রাসা'
] as const;

export const TUITION_MODES = [
  { id: 'Home', labelBn: 'হোম টিউশন' },
  { id: 'Online', labelBn: 'অনলাইন টিউশন' },
  { id: 'Both', labelBn: 'হোম ও অনলাইন উভয়' }
] as const;

export const SUBJECT_OPTIONS = [
  'সকল বিষয় (All Subjects)',
  'বাংলা',
  'ইংরেজি',
  'গণিত',
  'উচ্চতর গণিত',
  'সাধারণ বিজ্ঞান',
  'পদার্থবিজ্ঞান',
  'রসায়ন',
  'জীববিজ্ঞান',
  'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)',
  'হিসাববিজ্ঞান',
  'ফিন্যান্স ও ব্যাংকিং',
  'ব্যবসায় উদ্যোগ',
  'বাংলাদেশ ও বিশ্বপরিচয়',
  'আরবি ও কুরআন শিক্ষা',
  'ইসলাম ও নৈতিক শিক্ষা'
] as const;

export const AVAILABILITY_DAYS = [
  'শনি',
  'রবি',
  'সোম',
  'মঙ্গল',
  'বুধ',
  'বৃহঃ',
  'শুক্র'
] as const;

const UPAZILA_LOCAL_AREAS: Record<string, string[]> = {
  Dhanmondi: ['ধানমন্ডি ২৭', 'সাতমসজিদ রোড', 'জিগাতলা', 'কলাবাগান', 'শংকর'],
  Gulshan: ['গুলশান-১', 'গুলশান-২', 'নিকেতন', 'বারিধারা ডিওএইচএস'],
  Banani: ['বনানী ১১', 'বনানী ডিওএইচএস', 'মহাখালী'],
  Uttara: ['সেক্টর ১–৪', 'সেক্টর ৫–৯', 'সেক্টর ১০–১৪', 'আব্দুল্লাহপুর'],
  Mirpur: ['মিরপুর ১', 'মিরপুর ২', 'মিরপুর ১০', 'মিরপুর ১১', 'মিরপুর ১২', 'পল্লবী', 'কাজীপাড়া'],
  Mohammadpur: ['তাজমহল রোড', 'লালমাটিয়া', 'বছিলা', 'আদাবর', 'নূরজাহান রোড'],
  Motijheel: ['মতিঝিল', 'আরামবাগ', 'ফকিরাপুল', 'কমলাপুর'],
  Badda: ['মধ্য বাড্ডা', 'উত্তর বাড্ডা', 'আফতাবনগর', 'রামপুরা'],
  Tejgaon: ['ফার্মগেট', 'কারওয়ান বাজার', 'নাখালপাড়া'],
  Savar: ['সাভার বাজার', 'আশুলিয়া', 'জাহাঙ্গীরনগর সংলগ্ন'],
  Agrabad: ['আগ্রাবাদ সিডিএ', 'চৌমুহনী', 'হালিশহর'],
  Panchlaish: ['পাঁচলাইশ', 'চকবাজার', 'নাসিরাবাদ', 'জিইসি মোড়'],
  'Sylhet Sadar': ['জিন্দাবাজার', 'আম্বরখানা', 'শাহজালাল উপশহর', 'টিলাগড়'],
  Boalia: ['সাহেব বাজার', 'উপশহর', 'পদ্মা আবাসিক', 'তালাইমারী'],
  'Khulna Sadar': ['শিববাড়ি', 'ময়লাপোতা', 'নিরালা', 'সোনাডাঙ্গা']
};

export function getLocalAreasForUpazila(upazila?: string): string[] {
  if (!upazila) return [];
  return UPAZILA_LOCAL_AREAS[upazila] || [
    `${upazila} সদর ওয়ার্ড-১`,
    `${upazila} সদর ওয়ার্ড-২`,
    `${upazila} বাজার এলাকা`,
    `${upazila} কলেজ রোড`
  ];
}

export function getBangladeshiLocations() {
  const divisions = Object.keys(BANGLADESH_GEO);
  return {
    divisions,
    tree: BANGLADESH_GEO,
    getLocalAreas: getLocalAreasForUpazila
  };
}

export function getClassLabelBn(classId: string): string {
  return ALLOWED_CLASSES.find(c => c.id === classId)?.shortBn || classId;
}

export function getTuitionModeLabelBn(mode: string): string {
  return TUITION_MODES.find(m => m.id === mode)?.labelBn || mode;
}

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  Calculator,
  FileCheck2,
  ArrowRight,
  ArrowLeftRight,
  AlertTriangle,
  CheckCircle2,
  Scale,
  Copy,
  RefreshCw,
  Landmark,
  Share2,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import {
  KineticHeadline,
  SpotlightCard,
} from '@/components/MotionPrimitives';
import { useLanguage } from '@/context/LanguageContext';

/* =========================================================================
   EXACT ETHIOPIAN <-> GREGORIAN CALENDAR ENGINE (JULIAN DAY NUMBER)
   ========================================================================= */
const ETH_EPOCH = 1723856;

const ETH_MONTHS = [
  { num: 1, en: 'Meskerem', am: 'መስከረም' },
  { num: 2, en: 'Tikimt', am: 'ጥቅምት' },
  { num: 3, en: 'Hidar', am: 'ኅዳር' },
  { num: 4, en: 'Tahsas', am: 'ታኅሣሥ' },
  { num: 5, en: 'Tir', am: 'ጥር' },
  { num: 6, en: 'Yekatit', am: 'የካቲት' },
  { num: 7, en: 'Megabit', am: 'መጋቢት' },
  { num: 8, en: 'Miyazya', am: 'ሚያዝያ' },
  { num: 9, en: 'Ginbot', am: 'ግንቦት' },
  { num: 10, en: 'Sene', am: 'ሰኔ' },
  { num: 11, en: 'Hamle', am: 'ሐምሌ' },
  { num: 12, en: 'Nehase', am: 'ነሐሴ' },
  { num: 13, en: 'Pagume', am: 'ጳጉሜን' },
];

function isEthLeapYear(ethYear: number): boolean {
  return ((ethYear % 4) + 4) % 4 === 3;
}

function gregorianToJdn(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yAdj = y + 4800 - a;
  const mAdj = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * mAdj + 2) / 5) +
    365 * yAdj +
    Math.floor(yAdj / 4) -
    Math.floor(yAdj / 100) +
    Math.floor(yAdj / 400) -
    32045
  );
}

function jdnToGregorian(jdn: number): { year: number; month: number; day: number } {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

function ethiopianToJdn(y: number, m: number, d: number): number {
  return (
    ETH_EPOCH +
    365 +
    365 * (y - 1) +
    Math.floor(y / 4) +
    30 * (m - 1) +
    d -
    1
  );
}

function jdnToEthiopian(jdn: number): { year: number; month: number; day: number } {
  const r = (((jdn - ETH_EPOCH) % 1461) + 1461) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year =
    4 * Math.floor((jdn - ETH_EPOCH) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460);
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;
  return { year, month, day };
}

function formatEthLabel(eth: { year: number; month: number; day: number }) {
  const m = ETH_MONTHS[eth.month - 1] || ETH_MONTHS[0];
  return {
    en: `${m.en} ${eth.day}, ${eth.year} E.C.`,
    am: `${m.am} ${eth.day} ቀን ${eth.year} ዓ.ም`,
  };
}

function formatGregorianInput(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

interface StatutoryRule {
  id: string;
  title: string;
  amharicTitle: string;
  statute: string;
  days?: number;
  months?: number;
  categorySlug: string;
  note: string;
}

const STATUTORY_DEADLINES: StatutoryRule[] = [
  {
    id: 'labour-dismissal',
    title: 'Unlawful Termination / Reinstatement Claim',
    amharicTitle: 'ሕገ-ወጥ የሥራ ስንብት ክስ ማቅረቢያ ጊዜ',
    statute: 'Labour Proclamation No. 1156/2019 Art. 162(2)',
    months: 3,
    categorySlug: 'employment',
    note: 'Must be filed within 3 months from the date of termination notice.',
  },
  {
    id: 'ex-parte-cancel',
    title: 'Petition to Cancel Ex-Parte Judgment',
    amharicTitle: 'በሌለበት የተሰጠ ውሳኔን ለማስነሳት',
    statute: 'Ethiopian Civil Procedure Code Art. 78(2)',
    days: 30,
    categorySlug: 'corporate',
    note: 'Defendant must apply within 1 month (30 days) of becoming aware of the ex-parte decree.',
  },
  {
    id: 'civil-appeal',
    title: 'Civil Court Appeal (Memorandum of Appeal)',
    amharicTitle: 'የፍትሐብሔር ይግባኝ ማቅረቢያ ጊዜ',
    statute: 'Ethiopian Civil Procedure Code Art. 323(2)',
    days: 60,
    categorySlug: 'corporate',
    note: 'Appeal must be lodged within 60 days from the date judgment is delivered.',
  },
  {
    id: 'cassation-petition',
    title: 'Federal Supreme Court Cassation Petition',
    amharicTitle: 'የሰበር አቤቱታ ማቅረቢያ ጊዜ',
    statute: 'Federal Courts Proclamation No. 1234/2021',
    days: 90,
    categorySlug: 'corporate',
    note: 'Cassation application for fundamental error of law must be filed within 90 days of the final decision.',
  },
  {
    id: 'wage-overtime',
    title: 'Unpaid Wages, Overtime & Severance Claim',
    amharicTitle: 'ያልተከፈለ ደመወዝ እና የስንብት ክፍያ ክስ',
    statute: 'Labour Proclamation No. 1156/2019 Art. 162(3)',
    months: 6,
    categorySlug: 'employment',
    note: 'Claims for wages, overtime, or severance pay prescribe after 6 months from the date they became due.',
  },
  {
    id: 'tax-objection',
    title: 'Tax Assessment Notice of Objection',
    amharicTitle: 'የታክስ ውሳኔ ቅሬታ ማቅረቢያ ጊዜ',
    statute: 'Federal Tax Administration Proc. No. 983/2016 Art. 54',
    days: 21,
    categorySlug: 'corporate',
    note: 'Taxpayer must file a written notice of objection with the Tax Authority within 21 days of receiving the assessment.',
  },
];

const DARS_CHECKLISTS = [
  {
    id: 'poa',
    title: 'Power of Attorney (ውክልና)',
    typicalTime: 'Same Day (Local) / 3–5 Days (Diaspora)',
    requirements: [
      'Original Kebele ID, National ID (Fayda), or valid Passport of the Principal (ወካይ)',
      'Clear photocopy of the Agent’s (ተወካይ) ID or Advocate Bar License',
      'Two recent passport-size photographs of the Principal',
      'Typed bilingual or Amharic Power of Attorney specifying exact powers (e.g. parcel/Karta no., bank branch)',
      'For Diaspora: Embassy/Consulate stamp + Ministry of Foreign Affairs (MoFA) authentication prior to DARS',
    ],
    lexDraftHref: '/lexdraft?template=general-special-agency',
  },
  {
    id: 'property-sale',
    title: 'Immovable Property / House Sale Contract',
    typicalTime: '1–3 Business Days (after clearance)',
    requirements: [
      'Original Title Deed (ካርታ) verified free of bank mortgage or court injunction',
      'Tax clearance certificate from the Sub-City Revenue Office and Land Administration',
      'Marriage certificate or Spousal Consent (if property is common matrimonial property under Revised Family Code)',
      'Valid IDs & TIN certificates of both Seller and Buyer',
      'Bank transfer receipt / CPO proof of payment matching declared sale value',
    ],
    lexDraftHref: '/lexdraft',
  },
  {
    id: 'plc',
    title: 'PLC Memorandum & Articles of Association',
    typicalTime: '1–2 Business Days',
    requirements: [
      'Trade name reservation approval from the Ministry of Trade & Regional Integration (MoTRI)',
      'Draft Articles of Association aligned with Commercial Code Proclamation No. 1243/2021',
      'Blocked bank account slip showing deposited share capital',
      'Valid IDs/Passports and TINs of all shareholders and the appointed General Manager',
      'Authenticated office lease agreement or property title deed for business address',
    ],
    lexDraftHref: '/lexdraft?template=plc-articles-of-association',
  },
];

interface StampDutyInstrument {
  id: string;
  label: string;
  amharicLabel: string;
  type: 'percent' | 'flat';
  rate: number;
  basisLabel: string;
  statuteNote: string;
}

const STAMP_DUTY_INSTRUMENTS: StampDutyInstrument[] = [
  {
    id: 'property-transfer',
    label: 'Property Title Transfer (House / Land Lease / Vehicle)',
    amharicLabel: 'የንብረት ባለቤትነት ስም ዝውውር (2%)',
    type: 'percent',
    rate: 0.02,
    basisLabel: '2% of Declared / Assessed Property Value (ETB)',
    statuteNote: 'Stamp Duty Proclamation No. 110/1998 Schedule — Transfer of Title to Property.',
  },
  {
    id: 'lease-contract',
    label: 'Commercial / Residential Lease Agreement',
    amharicLabel: 'የቤት ወይም የንግድ ቦታ ኪራይ ውል (0.5%)',
    type: 'percent',
    rate: 0.005,
    basisLabel: '0.5% of Total Contract Lease Value (ETB)',
    statuteNote: 'Stamp Duty Proclamation No. 110/1998 — Lease including Sub-lease & Transfer.',
  },
  {
    id: 'security-deed',
    label: 'Security Deed, Mortgage, Pledge or Bond',
    amharicLabel: 'የዋስትና ሰነድ / መያዣ / ቦንድ (1%)',
    type: 'percent',
    rate: 0.01,
    basisLabel: '1% of Total Secured Amount / Bond Value (ETB)',
    statuteNote: 'Stamp Duty Proclamation No. 110/1998 — Security Deeds & Bonds.',
  },
  {
    id: 'employment',
    label: 'Contract of Employment',
    amharicLabel: 'የሥራ ቅጥር ውል (የ1 ወር ደመወዝ 1%)',
    type: 'percent',
    rate: 0.01,
    basisLabel: '1% of One Month’s Gross Salary (ETB)',
    statuteNote: 'Stamp Duty Proclamation No. 110/1998 — Contract of Employment.',
  },
  {
    id: 'arbitration-award',
    label: 'Arbitral Award (Determinable Value)',
    amharicLabel: 'የግልግል ዳኝነት ውሳኔ (1%)',
    type: 'percent',
    rate: 0.01,
    basisLabel: '1% of Awarded Monetary Value (ETB)',
    statuteNote: 'Stamp Duty Proclamation No. 110/1998 — Determinable Arbitral Award.',
  },
  {
    id: 'memorandum-plc',
    label: 'Memorandum & Articles of Association (First Execution)',
    amharicLabel: 'የኩባንያ መመሥረቻ ጽሑፍ (ቋሚ)',
    type: 'flat',
    rate: 350,
    basisLabel: 'Base Statutory Flat Rate (plus current DARS service fees)',
    statuteNote: 'Stamp Duty Proclamation No. 110/1998 — Subject to updated Federal/Regional fee directives.',
  },
  {
    id: 'poa-flat',
    label: 'Power of Attorney (ውክልና)',
    amharicLabel: 'ውክልና (ቋሚ የቴምብር ቀረጥ)',
    type: 'flat',
    rate: 35,
    basisLabel: 'Base Statutory Flat Rate (plus DARS authentication fee)',
    statuteNote: 'Stamp Duty Proclamation No. 110/1998 — Subject to updated DARS tariff schedules.',
  },
];

// Progressive Civil Court Filing Fee Estimator (aligned with Ethiopia's tiered civil claim schedule)
function estimateFirstInstanceCourtFee(claimEtb: number): number {
  const value = Math.max(0, claimEtb);
  if (value === 0) return 0;

  let fee = 0;
  const tiers: Array<{ limit: number; rate: number }> = [
    { limit: 1000, rate: 0.05 },
    { limit: 5000, rate: 0.04 },
    { limit: 15000, rate: 0.03 },
    { limit: 50000, rate: 0.025 },
    { limit: Infinity, rate: 0.02 },
  ];

  let prevLimit = 0;
  for (const tier of tiers) {
    if (value <= prevLimit) break;
    const taxableInTier = Math.min(value, tier.limit) - prevLimit;
    fee += taxableInTier * tier.rate;
    prevLimit = tier.limit;
  }

  return Math.max(25, Math.round(fee));
}

const DEFAULT_GREG_DATE = '2026-11-28';

export default function LegalToolsPage() {
  const { language } = useLanguage();

  const [activeTab, setActiveTab] = useState<
    'deadlines' | 'calendar' | 'fees' | 'severance' | 'dars'
  >('deadlines');

  // Static build-safe defaults; hydrated to live today inside useEffect
  const [todayIso, setTodayIso] = useState<string>(DEFAULT_GREG_DATE);
  const [selectedRuleId, setSelectedRuleId] = useState<string>(STATUTORY_DEADLINES[0].id);
  const [triggerDateStr, setTriggerDateStr] = useState<string>(DEFAULT_GREG_DATE);

  const [gregInput, setGregInput] = useState<string>(DEFAULT_GREG_DATE);
  const [ethYear, setEthYear] = useState<number>(2019);
  const [ethMonth, setEthMonth] = useState<number>(3);
  const [ethDay, setEthDay] = useState<number>(19);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  // Court Fee & Stamp Duty State
  const [stampInstrumentId, setStampInstrumentId] = useState<string>('property-transfer');
  const [stampValueEtb, setStampValueEtb] = useState<number>(5000000);
  const [courtClaimEtb, setCourtClaimEtb] = useState<number>(250000);
  const [courtStage, setCourtStage] = useState<'first_instance' | 'appeal' | 'execution'>(
    'first_instance'
  );

  // Severance State
  const [monthlySalary, setMonthlySalary] = useState<number>(18000);
  const [yearsOfService, setYearsOfService] = useState<number>(3);
  const [extraMonths, setExtraMonths] = useState<number>(0);
  const [isUnlawfulTermination, setIsUnlawfulTermination] = useState<boolean>(false);

  useEffect(() => {
    const now = new Date();
    const formatted = formatGregorianInput(now);
    const ethNow = jdnToEthiopian(
      gregorianToJdn(now.getFullYear(), now.getMonth() + 1, now.getDate())
    );
    setTodayIso(formatted);
    setTriggerDateStr(formatted);
    setGregInput(formatted);
    setEthYear(ethNow.year);
    setEthMonth(ethNow.month);
    setEthDay(ethNow.day);
  }, []);

  const deadlineResult = useMemo(() => {
    const rule =
      STATUTORY_DEADLINES.find((r) => r.id === selectedRuleId) || STATUTORY_DEADLINES[0];
    const parts = triggerDateStr.split('-').map(Number);
    const todayParts = todayIso.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN) || todayParts.length !== 3) return null;

    const startDate = new Date(parts[0], parts[1] - 1, parts[2]);
    const dueDate = new Date(parts[0], parts[1] - 1, parts[2]);

    if (rule.months) {
      dueDate.setMonth(dueDate.getMonth() + rule.months);
    } else if (rule.days) {
      dueDate.setDate(dueDate.getDate() + rule.days);
    }

    const todayJdn = gregorianToJdn(todayParts[0], todayParts[1], todayParts[2]);
    const dueJdn = gregorianToJdn(
      dueDate.getFullYear(),
      dueDate.getMonth() + 1,
      dueDate.getDate()
    );
    const diffDays = dueJdn - todayJdn;

    const startEth = jdnToEthiopian(
      gregorianToJdn(startDate.getFullYear(), startDate.getMonth() + 1, startDate.getDate())
    );
    const dueEth = jdnToEthiopian(dueJdn);

    return {
      rule,
      startDate,
      dueDate,
      startEthLabel: formatEthLabel(startEth),
      dueEthLabel: formatEthLabel(dueEth),
      diffDays,
    };
  }, [selectedRuleId, triggerDateStr, todayIso]);

  const gregToEthResult = useMemo(() => {
    const parts = gregInput.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    const eth = jdnToEthiopian(gregorianToJdn(parts[0], parts[1], parts[2]));
    return {
      eth,
      labels: formatEthLabel(eth),
      isLeap: isEthLeapYear(eth.year),
    };
  }, [gregInput]);

  const maxDaysInSelectedEthMonth = ethMonth === 13 ? (isEthLeapYear(ethYear) ? 6 : 5) : 30;
  const clampedEthDay = Math.min(Math.max(1, ethDay), maxDaysInSelectedEthMonth);

  const ethToGregResult = useMemo(() => {
    const g = jdnToGregorian(ethiopianToJdn(ethYear, ethMonth, clampedEthDay));
    const dateObj = new Date(g.year, g.month - 1, g.day);
    return {
      formatted: dateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      iso: `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.day).padStart(2, '0')}`,
      ethLabels: formatEthLabel({ year: ethYear, month: ethMonth, day: clampedEthDay }),
    };
  }, [ethYear, ethMonth, clampedEthDay]);

  const stampDutyResult = useMemo(() => {
    const instrument =
      STAMP_DUTY_INSTRUMENTS.find((i) => i.id === stampInstrumentId) ||
      STAMP_DUTY_INSTRUMENTS[0];
    const amount = Math.max(0, Number(stampValueEtb) || 0);
    const duty =
      instrument.type === 'flat' ? instrument.rate : Math.round(amount * instrument.rate);
    return {
      instrument,
      duty,
    };
  }, [stampInstrumentId, stampValueEtb]);

  const courtFeeResult = useMemo(() => {
    const firstInstanceFee = estimateFirstInstanceCourtFee(Number(courtClaimEtb) || 0);
    const multiplier = courtStage === 'first_instance' ? 1 : 0.5;
    const estimatedFee = Math.round(firstInstanceFee * multiplier);
    const courtTierHint =
      (Number(courtClaimEtb) || 0) <= 500000
        ? 'Federal First Instance Court (<= ETB 500,000)'
        : 'Federal High Court (> ETB 500,000 under Proc. No. 1234/2021)';

    return {
      firstInstanceFee,
      estimatedFee,
      courtTierHint,
    };
  }, [courtClaimEtb, courtStage]);

  const severanceResult = useMemo(() => {
    const salary = Math.max(0, Number(monthlySalary) || 0);
    const totalYears = Math.max(0, (Number(yearsOfService) || 0) + (Number(extraMonths) || 0) / 12);

    if (totalYears === 0 || salary === 0) {
      return { baseSeverance: 0, cappedSeverance: 0, unlawfulComp: 0, grandTotal: 0, wasCapped: false };
    }

    let rawSeverance = 0;
    if (totalYears <= 1) {
      rawSeverance = salary * totalYears;
    } else {
      rawSeverance = salary + (totalYears - 1) * (salary / 3);
    }

    const twelveMonthCap = salary * 12;
    const wasCapped = rawSeverance > twelveMonthCap;
    const cappedSeverance = Math.min(rawSeverance, twelveMonthCap);
    const unlawfulComp = isUnlawfulTermination ? salary * 6 : 0;

    return {
      baseSeverance: Math.round(rawSeverance),
      cappedSeverance: Math.round(cappedSeverance),
      unlawfulComp: Math.round(unlawfulComp),
      grandTotal: Math.round(cappedSeverance + unlawfulComp),
      wasCapped,
    };
  }, [monthlySalary, yearsOfService, extraMonths, isUnlawfulTermination]);

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedNotice(text);
      setTimeout(() => setCopiedNotice(null), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  const getTelegramShareHref = (summaryText: string) => {
    return `https://t.me/share/url?url=${encodeURIComponent(
      'https://legallink-two.vercel.app/tools'
    )}&text=${encodeURIComponent(summaryText)}`;
  };

  const resetToToday = () => {
    const now = new Date();
    const formatted = formatGregorianInput(now);
    const ethNow = jdnToEthiopian(
      gregorianToJdn(now.getFullYear(), now.getMonth() + 1, now.getDate())
    );
    setTodayIso(formatted);
    setGregInput(formatted);
    setEthYear(ethNow.year);
    setEthMonth(ethNow.month);
    setEthDay(ethNow.day);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#182235] font-sans selection:bg-[#3B66B8] selection:text-white flex flex-col">
      <Navbar />

      {/* Sky Azure Hero */}
      <section className="relative overflow-hidden ll-sky-canvas pt-14 pb-16 md:pt-18 md:pb-20 text-white">
        <div
          aria-hidden="true"
          className="ll-cloud-left pointer-events-none absolute top-6 -left-20 w-[420px] h-[190px] rounded-full bg-white/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="ll-cloud-right pointer-events-none absolute top-16 -right-20 w-[460px] h-[210px] rounded-full bg-white/30 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 text-white border border-white/35 backdrop-blur-md text-[11px] font-bold">
            <Scale className="w-3.5 h-3.5 text-amber-300" />
            <span>Ethiopian Legal Calculators &amp; Filing Utilities</span>
          </div>

          <div className="max-w-3xl mx-auto">
            <KineticHeadline
              primaryText={language === 'am' ? 'የህግ ጊዜ ገደብ፣' : 'Legal Deadlines,'}
              accentText={
                language === 'am'
                  ? 'የዳኝነት ክፍያ እና የቀን መቁጠሪያ'
                  : 'Court Fees & Statutory Tools'
              }
            />
          </div>

          <p className="text-xs sm:text-sm text-white/95 max-w-2xl mx-auto leading-relaxed font-medium">
            Compute court appeal &amp; labour filing deadlines, convert Ethiopian (ዓ.ም) dates, estimate Stamp Duty &amp; Civil Court filing fees, calculate severance pay, and prepare DARS checklists.
          </p>

          {/* 5-Tool Switcher Pills */}
          <div className="pt-2 flex flex-wrap justify-center gap-2 text-xs font-bold">
            {[
              { id: 'deadlines', label: 'Legal Deadlines', icon: Clock },
              { id: 'calendar', label: 'Ethiopian ↔ Gregorian', icon: Calendar },
              { id: 'fees', label: 'Court Fee & Stamp Duty', icon: Landmark },
              { id: 'severance', label: 'Severance Calculator', icon: Calculator },
              { id: 'dars', label: 'DARS Checklist', icon: FileCheck2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2.5 rounded-full inline-flex items-center gap-2 transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#182235] shadow-md'
                      : 'bg-white/20 hover:bg-white/30 text-white border border-white/30 backdrop-blur-md'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#3B66B8]' : 'text-amber-300'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        {copiedNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Copied to clipboard: {copiedNotice}</span>
          </div>
        )}

        {/* TAB 1: STATUTORY LEGAL DEADLINE CALCULATOR */}
        {activeTab === 'deadlines' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-7 shadow-xs space-y-6 text-xs">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-[#3B66B8] block">
                  Statutory Limitation Engine
                </span>
                <h2 className="text-xl font-black text-[#182235] mt-0.5">
                  Ethiopian Statutory Deadline Calculator
                </h2>
                <p className="text-slate-600 mt-1">
                  Select a legal proceeding and enter the date of notice, dismissal, or court judgment to see your filing deadline in both Gregorian and Ethiopian calendars.
                </p>
              </div>

              <div className="space-y-2.5">
                <label className="block font-bold text-[#182235]">1. Select Legal Proceeding</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STATUTORY_DEADLINES.map((rule) => {
                    const selected = selectedRuleId === rule.id;
                    return (
                      <button
                        key={rule.id}
                        type="button"
                        onClick={() => setSelectedRuleId(rule.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
                          selected
                            ? 'bg-[#EEF3FB] border-[#3B66B8] ring-2 ring-[#3B66B8]/15'
                            : 'bg-[#F5F7FB] border-slate-200 hover:border-[#3B66B8]/50'
                        }`}
                      >
                        <strong className="text-[#182235] block leading-snug">
                          {language === 'am' ? rule.amharicTitle : rule.title}
                        </strong>
                        <span className="text-[10px] font-mono text-[#3B66B8] font-bold block">
                          {rule.months ? `${rule.months} Months` : `${rule.days} Days`} • {rule.statute}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="block font-bold text-[#182235]">
                  2. Trigger Event Date (Judgment, Dismissal, or Notice Date)
                </label>
                <input
                  type="date"
                  value={triggerDateStr}
                  onChange={(e) => setTriggerDateStr(e.target.value)}
                  className="w-full sm:w-72 p-3 bg-[#F5F7FB] border border-slate-200 rounded-xl font-mono font-bold text-[#182235] focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              {deadlineResult && (
                <div className="bg-white rounded-3xl border border-[#D6E2F5] p-7 shadow-sm space-y-5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#EEF3FB] text-[#3B66B8] font-mono font-bold text-[10px] uppercase">
                      Estimated Filing Deadline
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full font-bold text-[10px] ${
                        deadlineResult.diffDays < 0
                          ? 'bg-red-100 text-red-800'
                          : deadlineResult.diffDays <= 14
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {deadlineResult.diffDays < 0
                        ? `Expired ${Math.abs(deadlineResult.diffDays)} days ago`
                        : deadlineResult.diffDays === 0
                        ? 'Due Today'
                        : `${deadlineResult.diffDays} days remaining`}
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-gradient-to-br from-[#2E55A5] via-[#3B66B8] to-[#5784D6] text-white space-y-2">
                    <span className="text-[10px] font-mono uppercase text-white/80 block">
                      Gregorian Deadline
                    </span>
                    <strong className="text-xl font-black block">
                      {deadlineResult.dueDate.toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </strong>
                    <div className="pt-2 border-t border-white/20 space-y-0.5">
                      <span className="text-[10px] font-mono uppercase text-amber-200 block">
                        Ethiopian Calendar (ዓ.ም)
                      </span>
                      <strong className="text-base font-black block">
                        {deadlineResult.dueEthLabel.am}
                      </strong>
                      <span className="text-[11px] text-white/90 block">
                        {deadlineResult.dueEthLabel.en}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-slate-600 leading-relaxed">
                    <p>
                      <strong className="text-[#182235]">Statutory Basis:</strong>{' '}
                      {deadlineResult.rule.statute}
                    </p>
                    <p>{deadlineResult.rule.note}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={getTelegramShareHref(
                        `⚖️ Ethiopian Legal Deadline (${deadlineResult.rule.title}):\nDue: ${deadlineResult.dueEthLabel.am} (${deadlineResult.dueDate.toDateString()})\nStatute: ${deadlineResult.rule.statute}\nCalculated on LegalLink:`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 bg-[#EEF3FB] hover:bg-[#3B66B8] text-[#3B66B8] hover:text-white font-bold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share on Telegram</span>
                    </a>
                    <Link
                      href={`/find-a-lawyer?category=${deadlineResult.rule.categorySlug}`}
                      className="flex-1 py-2.5 bg-[#182235] hover:bg-[#3B66B8] text-white font-bold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <span>Consult Counsel</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ETHIOPIAN <-> GREGORIAN CALENDAR CONVERTER */}
        {activeTab === 'calendar' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-[#182235]">
                  Ethiopian (ዓ.ም) ↔ Gregorian Court Date Converter
                </h2>
                <p className="text-xs text-slate-600">
                  Accurate bidirectional conversion including 5-day and 6-day Pagume leap years.
                </p>
              </div>
              <button
                type="button"
                onClick={resetToToday}
                className="px-4 py-2 bg-white border border-slate-200 hover:border-[#3B66B8] rounded-full text-xs font-bold text-[#182235] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#3B66B8]" />
                <span>Reset to Today</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SpotlightCard className="p-7 rounded-3xl space-y-5 text-xs">
                <div className="flex items-center gap-2 relative z-10">
                  <div className="w-9 h-9 rounded-xl bg-[#EEF3FB] text-[#3B66B8] flex items-center justify-center">
                    <ArrowLeftRight className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#182235]">
                      Gregorian → Ethiopian (ዓ.ም)
                    </h3>
                    <span className="text-[11px] text-slate-500">Pick any international date</span>
                  </div>
                </div>

                <div className="space-y-1.5 relative z-10">
                  <label className="block font-bold text-[#182235]">Gregorian Date</label>
                  <input
                    type="date"
                    value={gregInput}
                    onChange={(e) => setGregInput(e.target.value)}
                    className="w-full p-3 bg-[#F5F7FB] border border-slate-200 rounded-xl font-mono font-bold text-[#182235] focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                  />
                </div>

                {gregToEthResult && (
                  <div className="p-5 rounded-2xl bg-[#EEF3FB] border border-[#D6E2F5] space-y-2 relative z-10">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase font-bold text-[#3B66B8]">
                        Ethiopian Calendar Date
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            `${gregToEthResult.labels.am} (${gregToEthResult.labels.en})`
                          )
                        }
                        className="p-1.5 rounded-lg bg-white hover:bg-[#3B66B8] text-[#3B66B8] hover:text-white cursor-pointer transition-colors"
                        title="Copy Ethiopian date"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <strong className="text-xl font-black text-[#182235] block">
                      {gregToEthResult.labels.am}
                    </strong>
                    <span className="text-xs font-bold text-[#3B66B8] block">
                      {gregToEthResult.labels.en}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 block pt-1">
                      Numeric: {String(gregToEthResult.eth.day).padStart(2, '0')}/
                      {String(gregToEthResult.eth.month).padStart(2, '0')}/
                      {gregToEthResult.eth.year} E.C. •{' '}
                      {gregToEthResult.isLeap
                        ? 'Leap Year (Pagume = 6 days)'
                        : 'Standard Year (Pagume = 5 days)'}
                    </span>
                  </div>
                )}
              </SpotlightCard>

              <SpotlightCard className="p-7 rounded-3xl space-y-5 text-xs">
                <div className="flex items-center gap-2 relative z-10">
                  <div className="w-9 h-9 rounded-xl bg-[#182235] text-amber-400 flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#182235]">
                      Ethiopian (ዓ.ም) → Gregorian
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      Convert court summons or contract dates
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 relative z-10">
                  <div>
                    <label className="block font-bold text-[#182235] mb-1">Month (ወር)</label>
                    <select
                      value={ethMonth}
                      onChange={(e) => setEthMonth(Number(e.target.value))}
                      className="w-full p-2.5 bg-[#F5F7FB] border border-slate-200 rounded-xl font-semibold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                    >
                      {ETH_MONTHS.map((m) => (
                        <option key={m.num} value={m.num}>
                          {m.num}. {m.am} ({m.en})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#182235] mb-1">
                      Day (1–{maxDaysInSelectedEthMonth})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={maxDaysInSelectedEthMonth}
                      value={clampedEthDay}
                      onChange={(e) => setEthDay(Number(e.target.value))}
                      className="w-full p-2.5 bg-[#F5F7FB] border border-slate-200 rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#182235] mb-1">Year (ዓ.ም)</label>
                    <input
                      type="number"
                      min={1900}
                      max={2100}
                      value={ethYear}
                      onChange={(e) => setEthYear(Number(e.target.value))}
                      className="w-full p-2.5 bg-[#F5F7FB] border border-slate-200 rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                    />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#182235] text-white space-y-2 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase font-bold text-amber-300">
                      Gregorian Calendar Date
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(ethToGregResult.formatted)}
                      className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                      title="Copy Gregorian date"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <strong className="text-xl font-black block">{ethToGregResult.formatted}</strong>
                  <span className="text-xs font-mono text-slate-300 block">
                    ISO: {ethToGregResult.iso} • From {ethToGregResult.ethLabels.am}
                  </span>
                </div>
              </SpotlightCard>
            </div>
          </div>
        )}

        {/* TAB 3 (NEW PHASE 2): COURT FEE & FEDERAL STAMP DUTY CALCULATOR */}
        {activeTab === 'fees' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start text-xs">
            {/* LEFT: FEDERAL STAMP DUTY CALCULATOR */}
            <SpotlightCard className="p-7 rounded-3xl space-y-5">
              <div className="space-y-1 relative z-10">
                <span className="text-[10px] font-mono font-bold uppercase text-[#3B66B8] block">
                  Stamp Duty Proclamation No. 110/1998
                </span>
                <h2 className="text-xl font-black text-[#182235]">
                  Stamp Duty Calculator (የቴምብር ቀረጥ)
                </h2>
                <p className="text-slate-600">
                  Estimate statutory stamp duty on property sales, leases, mortgages, employment contracts, and Powers of Attorney.
                </p>
              </div>

              <div className="space-y-3 relative z-10">
                <div>
                  <label className="block font-bold text-[#182235] mb-1">
                    Legal Instrument / Contract Type
                  </label>
                  <select
                    value={stampInstrumentId}
                    onChange={(e) => setStampInstrumentId(e.target.value)}
                    className="w-full p-3 bg-[#F5F7FB] border border-slate-200 rounded-xl font-semibold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                  >
                    {STAMP_DUTY_INSTRUMENTS.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {language === 'am' ? inst.amharicLabel : inst.label}
                      </option>
                    ))}
                  </select>
                </div>

                {stampDutyResult.instrument.type === 'percent' && (
                  <div>
                    <label className="block font-bold text-[#182235] mb-1">
                      Contract / Property / Monthly Salary Value (ETB)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={stampValueEtb}
                      onChange={(e) => setStampValueEtb(Number(e.target.value))}
                      className="w-full p-3 bg-[#F5F7FB] border border-slate-200 rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                    />
                  </div>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#2E55A5] via-[#3B66B8] to-[#5784D6] text-white space-y-1.5 relative z-10">
                <span className="text-[10px] font-mono uppercase text-white/80 block">
                  Estimated Stamp Duty Payable
                </span>
                <strong className="text-3xl font-black font-mono block">
                  ETB {stampDutyResult.duty.toLocaleString()}
                </strong>
                <span className="text-[11px] text-amber-200 block">
                  {stampDutyResult.instrument.basisLabel}
                </span>
              </div>

              <p className="text-[11px] text-slate-600 leading-relaxed relative z-10">
                {stampDutyResult.instrument.statuteNote}
              </p>

              <div className="flex items-center gap-2 relative z-10">
                <a
                  href={getTelegramShareHref(
                    `⚖️ Ethiopian Stamp Duty Estimate (${stampDutyResult.instrument.label}):\nEstimated Duty: ETB ${stampDutyResult.duty.toLocaleString()}\nBasis: ${stampDutyResult.instrument.basisLabel}\nCalculated on LegalLink:`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 bg-[#EEF3FB] hover:bg-[#3B66B8] text-[#3B66B8] hover:text-white font-bold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share on Telegram</span>
                </a>
                <Link
                  href="/lexdraft"
                  className="flex-1 py-2.5 bg-[#182235] hover:bg-[#3B66B8] text-white font-bold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Draft Contract</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                </Link>
              </div>
            </SpotlightCard>

            {/* RIGHT: CIVIL COURT FILING FEE ESTIMATOR */}
            <SpotlightCard className="p-7 rounded-3xl space-y-5">
              <div className="space-y-1 relative z-10">
                <span className="text-[10px] font-mono font-bold uppercase text-[#3B66B8] block">
                  Federal Civil Litigation Estimator
                </span>
                <h2 className="text-xl font-black text-[#182235]">
                  Civil Court Filing Fee Estimator (የዳኝነት ክፍያ)
                </h2>
                <p className="text-slate-600">
                  Estimate pecuniary civil filing fees and court jurisdiction tier before lodging a Statement of Claim or Appeal.
                </p>
              </div>

              <div className="space-y-3 relative z-10">
                <div>
                  <label className="block font-bold text-[#182235] mb-1">
                    Monetary Claim Value (ETB)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={courtClaimEtb}
                    onChange={(e) => setCourtClaimEtb(Number(e.target.value))}
                    className="w-full p-3 bg-[#F5F7FB] border border-slate-200 rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#182235] mb-1.5">Filing Stage</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'first_instance', label: 'First Instance' },
                      { id: 'appeal', label: 'Appeal (50%)' },
                      { id: 'execution', label: 'Execution (50%)' },
                    ].map((stage) => (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setCourtStage(stage.id as any)}
                        className={`py-2 px-2.5 rounded-xl border font-bold text-[11px] cursor-pointer transition-all ${
                          courtStage === stage.id
                            ? 'bg-[#182235] text-white border-[#182235]'
                            : 'bg-[#F5F7FB] text-slate-700 border-slate-200 hover:border-[#3B66B8]'
                        }`}
                      >
                        {stage.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#182235] text-white space-y-2 relative z-10">
                <span className="text-[10px] font-mono uppercase text-amber-300 block">
                  Estimated Court Registry Fee
                </span>
                <strong className="text-3xl font-black font-mono block">
                  ETB {courtFeeResult.estimatedFee.toLocaleString()}
                </strong>
                <span className="text-[11px] text-slate-300 block pt-1 border-t border-white/15">
                  Jurisdiction Guide: {courtFeeResult.courtTierHint}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-2 text-[11px] relative z-10">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  This is a progressive planning estimate. Exact court fees (and indigent fee waivers / ድሃ አደግ) are formally assessed by the Federal or Regional Court Registrar at filing.
                </span>
              </div>

              <div className="flex items-center gap-2 relative z-10">
                <Link
                  href="/cassation"
                  className="flex-1 py-2.5 bg-[#EEF3FB] hover:bg-[#dfe9fa] text-[#3B66B8] font-bold rounded-full text-center transition-colors"
                >
                  Search Cassation Rulings
                </Link>
                <Link
                  href="/find-a-lawyer"
                  className="flex-1 py-2.5 bg-[#3B66B8] hover:bg-[#2F56A6] text-white font-bold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Consult Advocate</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                </Link>
              </div>
            </SpotlightCard>
          </div>
        )}

        {/* TAB 4: SEVERANCE PAY CALCULATOR (PRESERVED) */}
        {activeTab === 'severance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-7 shadow-xs space-y-5 text-xs">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-[#3B66B8] block">
                  Labour Proclamation No. 1156/2019 • Art. 39–40
                </span>
                <h2 className="text-xl font-black text-[#182235] mt-0.5">
                  Ethiopian Statutory Severance Pay Calculator
                </h2>
                <p className="text-slate-600 mt-1">
                  30 days’ wages for the first year of service plus one-third of a monthly wage for each additional year, capped at 12 months’ wages.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-[#182235] mb-1">
                    Last Monthly Gross Salary (ETB)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={monthlySalary}
                    onChange={(e) => setMonthlySalary(Number(e.target.value))}
                    className="w-full p-3 bg-[#F5F7FB] border border-slate-200 rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#182235] mb-1">Full Years Served</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={yearsOfService}
                    onChange={(e) => setYearsOfService(Number(e.target.value))}
                    className="w-full p-3 bg-[#F5F7FB] border border-slate-200 rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#182235] mb-1">
                    Additional Months (0–11)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={11}
                    value={extraMonths}
                    onChange={(e) =>
                      setExtraMonths(Math.min(11, Math.max(0, Number(e.target.value))))
                    }
                    className="w-full p-3 bg-[#F5F7FB] border border-slate-200 rounded-xl font-mono font-bold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 p-4 rounded-2xl bg-[#EEF3FB]/70 border border-[#D6E2F5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUnlawfulTermination}
                  onChange={(e) => setIsUnlawfulTermination(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#3B66B8] cursor-pointer"
                />
                <span>
                  <strong className="text-[#182235] block">
                    Include Unlawful Termination Compensation (Art. 43)
                  </strong>
                  <span className="text-slate-600 text-[11px]">
                    Adds estimated 180 days (6 months’ salary) compensation when dismissal lacked lawful grounds.
                  </span>
                </span>
              </label>
            </div>

            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#D6E2F5] p-7 shadow-sm space-y-5 text-xs">
              <span className="text-[10px] font-mono uppercase font-bold text-[#3B66B8] block">
                Estimated Statutory Entitlement
              </span>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#2E55A5] via-[#3B66B8] to-[#5784D6] text-white space-y-1">
                <span className="text-[11px] text-white/85 block">Total Estimated Payout</span>
                <strong className="text-3xl font-black font-mono block">
                  ETB {severanceResult.grandTotal.toLocaleString()}
                </strong>
                {severanceResult.wasCapped && (
                  <span className="text-[10px] text-amber-200 block pt-1">
                    Note: Base severance capped at statutory maximum of 12 months’ wages.
                  </span>
                )}
              </div>

              <div className="space-y-2 font-mono text-[11px] bg-[#F5F7FB] p-4 rounded-2xl border border-slate-200/70">
                <div className="flex justify-between">
                  <span className="text-slate-600">Base Statutory Severance:</span>
                  <strong className="text-[#182235]">
                    ETB {severanceResult.cappedSeverance.toLocaleString()}
                  </strong>
                </div>
                {isUnlawfulTermination && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Unlawful Dismissal Comp. (180d):</span>
                    <strong className="text-[#3B66B8]">
                      ETB {severanceResult.unlawfulComp.toLocaleString()}
                    </strong>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={getTelegramShareHref(
                    `⚖️ Ethiopian Severance Pay Estimate (Labour Proc. 1156/2019):\nSalary: ETB ${monthlySalary.toLocaleString()} | Service: ${yearsOfService}y ${extraMonths}m\nEstimated Total: ETB ${severanceResult.grandTotal.toLocaleString()}\nCalculate yours on LegalLink:`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 bg-[#EEF3FB] hover:bg-[#3B66B8] text-[#3B66B8] hover:text-white font-bold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </a>
                <Link
                  href="/find-a-lawyer?category=employment"
                  className="flex-1 py-2.5 bg-[#182235] hover:bg-[#3B66B8] text-white font-bold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Labour Advocate</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: DARS AUTHENTICATION CHECKLIST (PRESERVED) */}
        {activeTab === 'dars' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DARS_CHECKLISTS.map((item) => (
              <SpotlightCard
                key={item.id}
                className="p-6 rounded-3xl h-full flex flex-col justify-between space-y-5 text-xs"
              >
                <div className="space-y-3 relative z-10">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-[#EEF3FB] text-[#3B66B8] font-mono font-bold text-[10px]">
                    {item.typicalTime}
                  </span>
                  <h3 className="text-base font-black text-[#182235]">{item.title}</h3>
                  <ul className="space-y-2 text-slate-700 leading-relaxed">
                    {item.requirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#3B66B8] shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={item.lexDraftHref}
                  className="relative z-10 w-full py-2.5 bg-[#182235] hover:bg-[#3B66B8] text-white font-bold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Draft on LexDraft</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                </Link>
              </SpotlightCard>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-[#182235] text-slate-400 text-xs mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© 2026 LegalLink Ethiopia • info.legallinkethiopia@gmail.com • +251-964-600-737</p>
          <p>
            Calculators provide general statutory guidance and do not replace formal legal representation.
          </p>
        </div>
      </footer>
    </div>
  );
}
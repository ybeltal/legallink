'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  X,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Scale,
  Lock,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/context/LanguageContext';

const OPEN_EXACT_ROUTES = new Set([
  '/',
  '/about',
  '/login',
  '/signup',
  '/terms',
  '/privacy',
  '/admin',
]);

const PREVIEW_GATED_ROUTES = new Set([
  '/find-a-lawyer',
  '/for-lawyers',
  '/legaltalk',
  '/lexdraft',
  '/library',
  '/legal-center',
  '/diaspora',
  '/tools',
  '/nextgen',
  '/practice-areas',
]);

function normalizePath(rawPath: string | null): string {
  if (!rawPath) return '/';
  if (rawPath.length > 1 && rawPath.endsWith('/')) {
    return rawPath.slice(0, -1);
  }
  return rawPath;
}

function isAlwaysOpenPath(pathname: string): boolean {
  if (!pathname) return true;
  if (OPEN_EXACT_ROUTES.has(pathname)) return true;
  if (pathname.startsWith('/auth/') || pathname.startsWith('/api/')) return true;
  return false;
}

function isDirectLockedRoute(pathname: string, search: string): boolean {
  if (pathname.startsWith('/legaltalk/') && pathname.length > '/legaltalk/'.length) {
    return true;
  }
  if (pathname.startsWith('/lexdraft/') && pathname.length > '/lexdraft/'.length) {
    return true;
  }
  if (pathname === '/lexdraft' && search.includes('template=')) {
    return true;
  }
  if (
    pathname === '/advocate/register' ||
    pathname === '/advocate/portal' ||
    pathname === '/dashboard'
  ) {
    return true;
  }
  return false;
}

function clearStaleUiCookies() {
  if (typeof document === 'undefined') return;
  document.cookie = 'legallink_auth=; path=/; max-age=0';
  document.cookie = 'legallink_role=; path=/; max-age=0';
  document.cookie = 'legallink_user_name=; path=/; max-age=0';
  document.cookie = 'legallink_user_email=; path=/; max-age=0';
}

function getContextualCopy(pathname: string, language: 'en' | 'am') {
  if (pathname.startsWith('/find-a-lawyer')) {
    return {
      badge: language === 'am' ? 'ነፃ መለያ • 20 ሰከንድ' : 'Free Account • Takes 20 Seconds',
      title:
        language === 'am'
          ? 'ከተረጋገጡ ጠበቆች ጋር ለመገናኘት ይግቡ'
          : 'Sign in to connect with verified advocates',
      subtitle:
        language === 'am'
          ? 'ጥያቄዎን ለመላክ፣ የድምፅ መግለጫ ለማያያዝ እና ሁኔታውን በግል ዳሽቦርድዎ ለመከታተል ነፃ መለያ ይክፈቱ።'
          : 'Create a free LegalLink account to submit your legal brief, attach voice notes, and track advocate responses privately.',
    };
  }
  if (pathname.startsWith('/lexdraft')) {
    return {
      badge: 'LexDraft Studio • አማ / EN',
      title:
        language === 'am'
          ? 'ህጋዊ ሰነዶችን ለማዘጋጀት ይግቡ'
          : 'Sign in to start drafting legal forms',
      subtitle:
        language === 'am'
          ? 'ውሎችን፣ ውክልናዎችን እና የፍርድ ቤት ማመልከቻዎችን በአማርኛና በእንግሊዝኛ አዘጋጅተው ለማውረድ በነፃ ይግቡ።'
          : 'Sign in or create a free account to fill guided questionnaires and export ready-to-use Amharic & English Word documents.',
    };
  }
  if (pathname.startsWith('/legaltalk')) {
    return {
      badge: 'LegalTalk • Audio & Guides',
      title:
        language === 'am'
          ? 'ሙሉ ጽሑፎችንና ድምፅ ለማዳመጥ ይግቡ'
          : 'Sign in to read & listen to LegalTalk guides',
      subtitle:
        language === 'am'
          ? 'በቀላል ቋንቋ የተዘጋጁ የኢትዮጵያ ህግ መመሪያዎችንና የድምፅ ማብራሪያዎችን ለመክፈት ነፃ መለያ ይክፈቱ።'
          : 'Create a free account to unlock full plain-language Ethiopian legal guides, audio narrations, and verified Q&A.',
    };
  }
  if (pathname.startsWith('/library')) {
    return {
      badge: 'Federal Gazette Vault',
      title:
        language === 'am'
          ? 'ይፋዊ አዋጆችን ለመክፈት ይግቡ'
          : 'Sign in to access full official proclamations',
      subtitle:
        language === 'am'
          ? 'ሙሉ የፌዴራል ነጋሪት ጋዜጣ አዋጆችን እና መመሪያዎችን በPDF ለመክፈት በነፃ ይግቡ።'
          : 'Create a free LegalLink account to open full-length official Federal Negarit Gazeta PDFs and save custom legal references.',
    };
  }
  if (pathname.startsWith('/for-lawyers') || pathname.startsWith('/advocate')) {
    return {
      badge: 'Proclamation No. 1249/2021',
      title:
        language === 'am'
          ? 'የጠበቃ መለያዎን ለመክፈት ይግቡ'
          : 'Sign in to register your advocate chamber',
      subtitle:
        language === 'am'
          ? 'የጥብቅና ፍቃድዎን ለማረጋገጥ እና የደንበኛ ጥያቄዎችን በቀጥታ ለመቀበል ነፃ የጠበቃ መለያ ይክፈቱ።'
          : 'Create your free LegalLink account to submit your MOJ license & CV, receive structured client briefs, and access your Advocate Portal.',
    };
  }
  if (pathname.startsWith('/diaspora')) {
    return {
      badge: 'Diaspora Legal Desk',
      title:
        language === 'am'
          ? 'የዲያስፖራ የህግ ጥያቄዎን ለመጀመር ይግቡ'
          : 'Sign in to open your diaspora legal matter',
      subtitle:
        language === 'am'
          ? 'ውክልና፣ የካርታ ማረጋገጫ እና የውርስ ጉዳዮችን ከውጭ ሀገር ሆነው ለመከታተል ነፃ መለያ ይክፈቱ።'
          : 'Sign in to submit your remote Power of Attorney, property audit, or estate inquiry and track updates in your dashboard.',
    };
  }
  return {
    badge: language === 'am' ? 'ነፃ መለያ • Free Access' : 'Get Started Free • LegalLink',
    title:
      language === 'am'
        ? 'ለመቀጠል ወደ ሊጋልሊንክ ይግቡ'
        : 'Get started with LegalLink to continue',
    subtitle:
      language === 'am'
        ? 'ሁሉንም የሊጋልሊንክ አገልግሎቶች በነፃ ለመጠቀም በGoogle ወይም በኢሜይል ይግቡ።'
        : 'Sign in or create your free LegalLink account in seconds to unlock this tool and keep your progress saved.',
  };
}

export default function AuthActionGate() {
  const rawPathname = usePathname();
  const pathname = normalizePath(rawPathname);
  const router = useRouter();
  const { language } = useLanguage();
  const supabase = createClient();

  // Fail-closed: treat visitor as guest until Supabase confirms a real session
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [isHardLocked, setIsHardLocked] = useState<boolean>(false);
  const [targetRedirect, setTargetRedirect] = useState<string>(pathname);
  const [targetRole, setTargetRole] = useState<'client' | 'advocate'>('client');
  const [googleLoading, setGoogleLoading] = useState<boolean>(false);

  // 1. Live Supabase Auth Verification (clears stale UI cookies if no real session exists)
  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        if (!active) return;

        if (data?.user) {
          setIsAuthenticated(true);
          setModalOpen(false);
          setIsHardLocked(false);
        } else {
          clearStaleUiCookies();
          setIsAuthenticated(false);
        }
      } catch {
        if (active) {
          clearStaleUiCookies();
          setIsAuthenticated(false);
        }
      } finally {
        if (active) setAuthChecked(true);
      }
    };

    verifySession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        setIsAuthenticated(true);
        setModalOpen(false);
        setIsHardLocked(false);
      } else {
        clearStaleUiCookies();
        setIsAuthenticated(false);
      }
      setAuthChecked(true);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [pathname]);

  // 2. Immediately hard-lock deep URLs for guests
  useEffect(() => {
    if (isAuthenticated || isAlwaysOpenPath(pathname)) {
      setModalOpen(false);
      setIsHardLocked(false);
      return;
    }

    const currentSearch = typeof window !== 'undefined' ? window.location.search : '';
    if (isDirectLockedRoute(pathname, currentSearch)) {
      const fullTarget = `${pathname}${currentSearch}`;
      setTargetRedirect(fullTarget);
      setTargetRole(pathname.startsWith('/advocate') ? 'advocate' : 'client');
      setIsHardLocked(true);
      if (authChecked) {
        setModalOpen(true);
      }
    } else {
      setIsHardLocked(false);
      setModalOpen(false);
    }
  }, [authChecked, isAuthenticated, pathname]);

  const openGateModal = useCallback(
    (intendedUrl: string, roleHint: 'client' | 'advocate') => {
      setTargetRedirect(intendedUrl.startsWith('/') ? intendedUrl : pathname);
      setTargetRole(roleHint);
      setIsHardLocked(false);
      setModalOpen(true);
    },
    [pathname]
  );

  // 3. Zero-Delay Global Capture Listener on Preview Routes
  useEffect(() => {
    if (isAuthenticated) return;
    if (!PREVIEW_GATED_ROUTES.has(pathname)) return;

    const isExemptNode = (el: HTMLElement | null): boolean => {
      if (!el) return true;
      if (el.closest('[data-auth-exempt="true"]')) return true;
      if (el.closest('header') || el.closest('footer') || el.closest('nav')) return true;
      return false;
    };

    const handleCaptureClick = (e: MouseEvent) => {
      const rawTarget = e.target as HTMLElement | null;
      if (!rawTarget || isExemptNode(rawTarget)) return;

      const interactive = rawTarget.closest(
        'button, a[href], input, textarea, select, label, [role="button"], .cursor-pointer'
      ) as HTMLElement | null;

      if (!interactive || isExemptNode(interactive)) return;

      const anchor = interactive.closest('a[href]') as HTMLAnchorElement | null;
      let nextUrl = `${pathname}${window.location.search}`;
      let inferredRole: 'client' | 'advocate' =
        pathname === '/for-lawyers' ? 'advocate' : 'client';

      if (anchor) {
        const href = anchor.getAttribute('href') || '';
        const cleanPath = normalizePath(href.split('?')[0].split('#')[0]);

        // Only allow pure links back to open pages (Home, About, Login, Signup, Terms, Privacy)
        if (
          href.startsWith('#') ||
          href.startsWith('mailto:') ||
          href.startsWith('tel:') ||
          isAlwaysOpenPath(cleanPath)
        ) {
          return;
        }

        if (href.startsWith('/')) {
          nextUrl = href;
          if (href.startsWith('/advocate')) inferredRole = 'advocate';
        }
      }

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openGateModal(nextUrl, inferredRole);
    };

    const handleCaptureFocus = (e: FocusEvent) => {
      const rawTarget = e.target as HTMLElement | null;
      if (!rawTarget || isExemptNode(rawTarget)) return;

      if (
        rawTarget.tagName === 'INPUT' ||
        rawTarget.tagName === 'TEXTAREA' ||
        rawTarget.tagName === 'SELECT'
      ) {
        rawTarget.blur();
        openGateModal(
          `${pathname}${window.location.search}`,
          pathname === '/for-lawyers' ? 'advocate' : 'client'
        );
      }
    };

    const handleCaptureSubmit = (e: Event) => {
      const rawTarget = e.target as HTMLElement | null;
      if (!rawTarget || isExemptNode(rawTarget)) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openGateModal(
        `${pathname}${window.location.search}`,
        pathname === '/for-lawyers' ? 'advocate' : 'client'
      );
    };

    document.addEventListener('click', handleCaptureClick, true);
    document.addEventListener('focusin', handleCaptureFocus, true);
    document.addEventListener('submit', handleCaptureSubmit, true);

    return () => {
      document.removeEventListener('click', handleCaptureClick, true);
      document.removeEventListener('focusin', handleCaptureFocus, true);
      document.removeEventListener('submit', handleCaptureSubmit, true);
    };
  }, [isAuthenticated, pathname, openGateModal]);

  useEffect(() => {
    if (!modalOpen || isHardLocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, isHardLocked]);

  if (isAuthenticated || isAlwaysOpenPath(pathname)) return null;

  const currentSearch = typeof window !== 'undefined' ? window.location.search : '';
  const showPreviewPill =
    authChecked && !modalOpen && PREVIEW_GATED_ROUTES.has(pathname);
  const showDeepLockShield =
    !authChecked && isDirectLockedRoute(pathname, currentSearch);

  const copy = getContextualCopy(pathname, language);
  const encodedRedirect = encodeURIComponent(targetRedirect || pathname);
  const signupUrl = `/signup?role=${targetRole}&redirect=${encodedRedirect}`;
  const loginUrl = `/login?role=${targetRole}&redirect=${encodedRedirect}`;

  const handleGoogleContinue = () => {
    setGoogleLoading(true);
    window.location.href = `/api/auth/google?role=${targetRole}&redirect=${encodedRedirect}`;
  };

  const handleBackNavigation = () => {
    if (pathname.startsWith('/legaltalk/')) {
      router.push('/legaltalk');
    } else if (pathname.startsWith('/lexdraft')) {
      router.push('/lexdraft');
    } else if (pathname.startsWith('/advocate')) {
      router.push('/for-lawyers');
    } else {
      router.push('/');
    }
  };

  return (
    <>
      {/* Shield direct deep URLs while session check runs */}
      {showDeepLockShield && (
        <div
          data-auth-exempt="true"
          className="fixed inset-0 z-[95] bg-[#F5F7FB]/90 backdrop-blur-md flex items-center justify-center text-xs font-mono text-slate-600"
        >
          Checking LegalLink account session...
        </div>
      )}

      {/* Subtle Floating Preview Pill so guests clearly see login is required to start */}
      {showPreviewPill && (
        <div
          data-auth-exempt="true"
          className="fixed bottom-4 right-4 z-[85] max-w-xs sm:max-w-sm rounded-full bg-[#182235]/95 text-white border border-white/15 shadow-xl backdrop-blur-md pl-4 pr-2 py-2 flex items-center gap-3 text-xs"
        >
          <span className="inline-flex items-center gap-1.5 font-semibold text-white/95">
            <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              {language === 'am' ? 'ቅድመ እይታ • ለመጀመር ይግቡ' : 'Preview Mode • Sign in to start'}
            </span>
          </span>
          <button
            type="button"
            onClick={() =>
              openGateModal(
                `${pathname}${currentSearch}`,
                pathname === '/for-lawyers' ? 'advocate' : 'client'
              )
            }
            className="px-3.5 py-1.5 rounded-full bg-[#3B66B8] hover:bg-[#4E7CD1] text-white font-bold text-[11px] transition-colors cursor-pointer shrink-0"
          >
            {language === 'am' ? 'ይጀምሩ' : 'Get Started'}
          </button>
        </div>
      )}

      {/* Sleek Sky-Azure Mandatory Login Modal */}
      {modalOpen && (
        <div
          data-auth-exempt="true"
          className="fixed inset-0 z-[100] bg-[#182235]/55 backdrop-blur-md flex items-center justify-center p-4"
          onClick={(e) => {
            if (!isHardLocked && e.target === e.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <div className="ll-window-rise w-full max-w-md rounded-[28px] overflow-hidden bg-white border border-white/80 shadow-[0_32px_90px_-16px_rgba(24,34,53,0.45)] relative">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#2E55A5] via-[#3B66B8] to-[#6B99DF] px-7 pt-7 pb-6 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full bg-white/20 blur-2xl"
              />

              {!isHardLocked && (
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              <div className="relative z-10 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-white/20 border border-white/30 backdrop-blur-md flex items-center justify-center shrink-0">
                    <Scale className="w-5 h-5 text-amber-300" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 border border-white/30 text-[10px] font-mono font-bold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    <span>{copy.badge}</span>
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black leading-snug tracking-tight">
                  {copy.title}
                </h2>
                <p className="text-xs text-white/90 leading-relaxed font-medium">
                  {copy.subtitle}
                </p>
              </div>
            </div>

            <div className="p-7 space-y-5 text-xs text-[#182235]">
              <div className="p-3.5 rounded-2xl bg-[#F5F7FB] border border-[#D6E2F5]/80 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-[#3B66B8] shrink-0" />
                  <span>
                    {language === 'am'
                      ? 'ሙሉ በሙሉ ነፃ መለያ • ምንም ክፍያ አይጠየቅም'
                      : '100% Free account — zero subscription or platform fees'}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {language === 'am'
                      ? 'ሚስጥራዊ የደንበኛ መረጃ ጥበቃ እና ቀጥተኛ ክትትል'
                      : 'Private workspace & instant return right back to this page'}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <Lock className="w-4 h-4 text-[#182235] shrink-0" />
                  <span>
                    {language === 'am'
                      ? 'ሁሉንም የሊጋልሊንክ መሳሪያዎች በአንድ መግቢያ ይክፈቱ'
                      : 'One login unlocks Find a Lawyer, LexDraft, LegalTalk & 122 Laws'}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogleContinue}
                  disabled={googleLoading}
                  className="w-full py-3 px-4 bg-[#3B66B8] hover:bg-[#2F56A6] text-white rounded-full text-xs font-bold flex items-center justify-center gap-3 transition-all shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </span>
                  <span>
                    {googleLoading
                      ? 'Connecting to Google...'
                      : language === 'am'
                      ? 'በGoogle በቀላሉ ይቀጥሉ'
                      : 'Continue with Google'}
                  </span>
                </button>

                <Link
                  href={signupUrl}
                  onClick={() => setModalOpen(false)}
                  className="w-full py-3.5 px-4 bg-[#182235] hover:bg-[#24324d] text-white font-bold rounded-full text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
                >
                  <span>
                    {language === 'am'
                      ? 'ነፃ መለያ ይክፈቱ (Get Started)'
                      : 'Create Free Account (Get Started)'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </Link>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-600">
                  {language === 'am' ? 'መለያ አለዎት? ' : 'Already have an account? '}
                  <Link
                    href={loginUrl}
                    onClick={() => setModalOpen(false)}
                    className="font-bold text-[#3B66B8] hover:text-[#2E55A5] underline underline-offset-4"
                  >
                    {language === 'am' ? 'ይግቡ' : 'Log in'}
                  </Link>
                </span>

                {isHardLocked ? (
                  <button
                    type="button"
                    onClick={handleBackNavigation}
                    className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-[#182235] cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>Back</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="font-bold text-slate-500 hover:text-[#182235] cursor-pointer"
                  >
                    Keep browsing
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
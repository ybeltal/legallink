'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Scale,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Briefcase,
  User,
  Loader2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/context/LanguageContext';

type AuthMode = 'login' | 'signup';
type AccountRole = 'client' | 'advocate';

function SlidingAuthCardInner({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language, setLanguage } = useLanguage();
  const supabase = createClient();

  const initialRoleParam = searchParams?.get('role');
  const redirectParam = searchParams?.get('redirect');

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [role, setRole] = useState<AccountRole>(
    initialRoleParam === 'advocate' ? 'advocate' : 'client'
  );

  // Refs for accessible native `inert` toggling (avoids React JSX type mismatches)
  const loginPaneRef = useRef<HTMLDivElement>(null);
  const signupPaneRef = useRef<HTMLDivElement>(null);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [resetLoading, setResetLoading] = useState(false);

  // Signup Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  // Client & Advocate Specific Signup Fields
  const [clientLocation, setClientLocation] = useState('Addis Ababa');
  const [clientLegalNeed, setClientLegalNeed] = useState(
    'Consult a Verified Ethiopian Advocate'
  );
  const [barLicenseNo, setBarLicenseNo] = useState('');
  const [courtTier, setCourtTier] = useState('Federal High Court');
  const [practiceArea, setPracticeArea] = useState('Commercial & Corporate Law');

  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  // Shared Google OAuth Loading
  const [googleLoading, setGoogleLoading] = useState(false);

  // Keep hidden form pane inert so Tab focus stays strictly inside the visible pane
  useEffect(() => {
    const loginEl = loginPaneRef.current as (HTMLDivElement & { inert: boolean }) | null;
    const signupEl = signupPaneRef.current as (HTMLDivElement & { inert: boolean }) | null;

    if (loginEl) loginEl.inert = mode !== 'login';
    if (signupEl) signupEl.inert = mode !== 'signup';
  }, [mode]);

  const getDestination = (selectedRole: AccountRole, flow: AuthMode) => {
    if (redirectParam && redirectParam.startsWith('/')) {
      return redirectParam;
    }
    if (selectedRole === 'advocate') {
      return flow === 'signup' ? '/advocate/register' : '/advocate/portal';
    }
    return '/dashboard';
  };

  const syncUiSession = (
    selectedRole: AccountRole,
    userEmail: string,
    fullName: string,
    userPhone = ''
  ) => {
    const maxAge = 60 * 60 * 24 * 7;
    document.cookie = `legallink_auth=authenticated; path=/; max-age=${maxAge}; SameSite=Lax`;
    document.cookie = `legallink_role=${selectedRole}; path=/; max-age=${maxAge}; SameSite=Lax`;
    document.cookie = `legallink_user_name=${encodeURIComponent(fullName)}; path=/; max-age=${maxAge}; SameSite=Lax`;
    document.cookie = `legallink_user_email=${encodeURIComponent(userEmail)}; path=/; max-age=${maxAge}; SameSite=Lax`;
    document.cookie = `legallink_welcome=true; path=/; max-age=300; SameSite=Lax`;

    try {
      const nameParts = fullName.trim().split(/\s+/);
      localStorage.setItem(
        'legallink_user',
        JSON.stringify({
          role: selectedRole,
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          email: userEmail,
          phone: userPhone,
          authenticatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage restrictions
    }
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setLoginError(null);
    setSignupError(null);
    setResetNotice(null);

    // Sync browser URL cleanly without causing a full page reload so the diagonal sweep finishes smoothly
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qs = params.toString();
      const nextUrl = `/${nextMode}${qs ? `?${qs}` : ''}`;
      window.history.replaceState(null, '', nextUrl);
    }
  };

  const handleGoogleContinue = (activeFlow: AuthMode) => {
    setLoginError(null);
    setSignupError(null);
    setGoogleLoading(true);
    const destination = getDestination(role, activeFlow);
    window.location.href = `/api/auth/google?role=${role}&redirect=${encodeURIComponent(destination)}`;
  };

  /* -----------------------------------------------------------------------
     LOGIN SUBMIT HANDLER
     ----------------------------------------------------------------------- */
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setResetNotice(null);

    const trimmedEmail = loginEmail.trim().toLowerCase();
    if (!trimmedEmail || !loginPassword) {
      setLoginError('Please enter both your email address and password.');
      return;
    }

    setLoginLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: loginPassword,
      });

      if (error || !data?.user) {
        setLoginError(
          error?.message || 'Invalid email or password. Please check your credentials and try again.'
        );
        setLoginLoading(false);
        return;
      }

      const meta = data.user.user_metadata || {};
      const resolvedRole: AccountRole =
        meta.role === 'advocate' || role === 'advocate' ? 'advocate' : 'client';
      const fullName =
        meta.full_name ||
        [meta.first_name, meta.last_name].filter(Boolean).join(' ') ||
        trimmedEmail.split('@')[0];

      syncUiSession(resolvedRole, trimmedEmail, fullName, meta.phone || '');

      await fetch('/api/track-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          email: trimmedEmail,
          fullName,
          role: resolvedRole,
          phone: meta.phone || '',
          location: meta.location || 'Ethiopia',
          legalNeed: meta.legal_need || 'Returning Member',
          provider: 'email',
          eventType: 'login',
        }),
      }).catch(() => {});

      window.location.href = getDestination(resolvedRole, 'login');
    } catch {
      setLoginError('Network error while signing in. Please check your connection.');
      setLoginLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setLoginError(null);
    setResetNotice(null);
    const trimmedEmail = loginEmail.trim().toLowerCase();

    if (!trimmedEmail) {
      setLoginError('Enter your email address above first, then click Forgot password.');
      return;
    }

    setResetLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) {
        setLoginError(error.message);
      } else {
        setResetNotice(`Password reset instructions sent to ${trimmedEmail}.`);
      }
    } catch {
      setLoginError('Could not send password reset email right now.');
    } finally {
      setResetLoading(false);
    }
  };

  /* -----------------------------------------------------------------------
     SIGNUP SUBMIT HANDLER
     ----------------------------------------------------------------------- */
  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = signupEmail.trim().toLowerCase();
    const fullName = `${trimmedFirst} ${trimmedLast}`.trim();

    if (!trimmedFirst || !trimmedLast) {
      setSignupError('Please enter your first and last name.');
      return;
    }
    if (!trimmedEmail) {
      setSignupError('Please enter a valid email address.');
      return;
    }
    if (signupPassword.length < 8) {
      setSignupError('Password must be at least 8 characters long.');
      return;
    }
    if (role === 'advocate' && !barLicenseNo.trim()) {
      setSignupError('Please enter your Ministry of Justice or Regional Bar License Number.');
      return;
    }
    if (!agreedToTerms) {
      setSignupError('Please agree to the LegalLink Terms of Service and Privacy Policy.');
      return;
    }

    setSignupLoading(true);
    try {
      const destination = getDestination(role, 'signup');
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: signupPassword,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?role=${role}&redirect=${encodeURIComponent(destination)}`,
          data: {
            role,
            first_name: trimmedFirst,
            last_name: trimmedLast,
            full_name: fullName,
            phone: phone.trim(),
            location: clientLocation,
            legal_need: role === 'client' ? clientLegalNeed : practiceArea,
            bar_license_no: role === 'advocate' ? barLicenseNo.trim().toUpperCase() : undefined,
            court_tier: role === 'advocate' ? courtTier : undefined,
          },
        },
      });

      if (error) {
        setSignupError(error.message || 'Could not create your account. Please try again.');
        setSignupLoading(false);
        return;
      }

      await Promise.allSettled([
        fetch('/api/track-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            email: trimmedEmail,
            fullName,
            role,
            phone: phone.trim(),
            location: role === 'client' ? clientLocation : 'Ethiopia',
            legalNeed:
              role === 'client'
                ? clientLegalNeed
                : `${practiceArea} (${barLicenseNo.trim()})`,
            provider: 'email',
            eventType: 'signup',
          }),
        }),
        fetch('/api/welcome-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            email: trimmedEmail,
            fullName,
            role,
          }),
        }),
      ]);

      if (data?.session) {
        syncUiSession(role, trimmedEmail, fullName, phone.trim());
        window.location.href = destination;
        return;
      }

      setConfirmationEmail(trimmedEmail);
      setSignupLoading(false);
    } catch {
      setSignupError('Network error while creating your account. Please check your connection.');
      setSignupLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#182235] font-sans selection:bg-[#3B66B8] selection:text-white flex flex-col justify-between relative overflow-hidden">
      {/* Subtle Ambient Sky Wash Behind Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-[#DCE8FA]/70 via-[#EEF3FB]/40 to-transparent"
      />

      {/* Minimal Top Bar */}
      <header className="relative z-20 w-full px-4 sm:px-8 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#EEF3FB] border border-slate-200/80 text-[#182235] text-xs font-bold shadow-2xs transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#3B66B8]" />
            <span>{language === 'am' ? 'መነሻ' : 'Home'}</span>
          </button>

          <Link href="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="LegalLink" className="w-7 h-7 object-contain" />
            <span className="font-black text-lg tracking-tight text-[#182235]">
              Legal<span className="text-[#3B66B8]">Link</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center bg-white rounded-full p-1 border border-slate-200 text-[11px] font-bold shadow-2xs">
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
              language === 'en' ? 'bg-[#182235] text-white' : 'text-slate-600 hover:text-[#182235]'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage('am')}
            className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
              language === 'am' ? 'bg-[#182235] text-white' : 'text-slate-600 hover:text-[#182235]'
            }`}
          >
            አማ
          </button>
        </div>
      </header>

      {/* Main Centered Sliding Auth Card */}
      <main className="relative z-10 flex-1 w-full px-4 sm:px-6 py-4 sm:py-8 flex items-center justify-center">
        <div className="ll-auth-card" data-mode={mode}>
          {/* MOBILE-ONLY SKY HEADER & MODE SWITCHER (< 900px) */}
          <div className="md:hidden bg-gradient-to-br from-[#2E55A5] via-[#3B66B8] to-[#6B99DF] text-white px-6 py-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 border border-white/30 text-[10px] font-mono font-bold uppercase">
                <Scale className="w-3 h-3 text-amber-300" />
                <span>LegalLink Ethiopia</span>
              </span>
              <span className="text-[10px] font-mono text-amber-200 font-bold">Free Access</span>
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight">
                {mode === 'login'
                  ? language === 'am'
                    ? 'እንኳን በደህና ተመለሱ።'
                    : 'Welcome back.'
                  : language === 'am'
                  ? 'ዛሬ በነፃ ይጀምሩ።'
                  : 'Start your legal journey.'}
              </h1>
              <p className="text-xs text-white/90 mt-1">
                {mode === 'login'
                  ? 'Access your inquiries, Saved Documents Vault, and MOJ-verified counsel.'
                  : 'One free account unlocks LexDraft, 122 Laws, Cassation rulings, and verified advocates.'}
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-full bg-white/20 border border-white/30 text-xs font-bold">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 rounded-full transition-all cursor-pointer ${
                  mode === 'login' ? 'bg-white text-[#182235] shadow-xs' : 'text-white/90'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2 rounded-full transition-all cursor-pointer ${
                  mode === 'signup' ? 'bg-white text-[#182235] shadow-xs' : 'text-white/90'
                }`}
              >
                Create account
              </button>
            </div>
          </div>

          {/* ===============================================================
              LEFT PANE: SIGN IN FORM
              =============================================================== */}
          <div
            ref={loginPaneRef}
            aria-hidden={mode !== 'login'}
            className="ll-auth-pane ll-auth-pane-login"
          >
            <div className="max-w-sm w-full mx-auto space-y-6">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#3B66B8] block">
                  {language === 'am' ? 'ወደ መለያዎ ይግቡ' : 'MEMBER ACCESS'}
                </span>
                <h2 className="text-3xl font-black text-[#182235] tracking-tight">
                  {language === 'am' ? 'ይግቡ' : 'Sign in'}
                </h2>
                <p className="text-xs text-slate-500">
                  {language === 'am'
                    ? 'የደንበኛ ወይም የጠበቃ መለያዎን ይክፈቱ።'
                    : 'Enter your credentials to open your LegalLink workspace.'}
                </p>
              </div>

              {/* 1-Click Google OAuth */}
              <button
                type="button"
                onClick={() => handleGoogleContinue('login')}
                disabled={googleLoading || loginLoading}
                className="w-full py-3 px-4 bg-[#EEF3FB] hover:bg-[#dfe9fa] text-[#182235] border border-[#D6E2F5] rounded-full text-xs font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-60"
              >
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-2xs shrink-0">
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
                  {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
                </span>
              </button>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="flex-shrink mx-3 text-[11px] font-semibold text-slate-400">
                  or email
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              {loginError && (
                <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {resetNotice && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{resetNotice}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="ll-underline-input"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                      Password
                    </label>
                    <button
                      type="button"
                      disabled={resetLoading}
                      onClick={handleForgotPassword}
                      className="text-[11px] font-bold text-[#3B66B8] hover:text-[#2E55A5] cursor-pointer"
                    >
                      {resetLoading ? 'Sending...' : 'Forgot password?'}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="ll-underline-input pr-8"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#182235] cursor-pointer"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading || googleLoading}
                  className="w-full py-3.5 px-6 bg-[#182235] hover:bg-[#3B66B8] text-white font-bold text-xs rounded-full inline-flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-60"
                >
                  {loginLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                    </>
                  )}
                </button>
              </form>

              <p className="text-center text-xs text-slate-500 pt-1">
                New to LegalLink?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-bold text-[#3B66B8] hover:text-[#2E55A5] underline underline-offset-4 cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            </div>
          </div>

          {/* ===============================================================
              RIGHT PANE: CREATE ACCOUNT FORM (WITH CLIENT | ADVOCATE TOGGLE)
              =============================================================== */}
          <div
            ref={signupPaneRef}
            aria-hidden={mode !== 'signup'}
            className="ll-auth-pane ll-auth-pane-signup"
          >
            <div className="max-w-sm w-full mx-auto space-y-4">
              {confirmationEmail ? (
                <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-black text-emerald-950">Check Your Email Inbox</h2>
                  <p className="text-xs text-emerald-900 leading-relaxed">
                    We sent a verification link to <strong>{confirmationEmail}</strong>. Click the link to activate your LegalLink{' '}
                    {role === 'advocate' ? 'Advocate' : 'Client'} account.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmationEmail(null);
                      setLoginEmail(confirmationEmail);
                      switchMode('login');
                    }}
                    className="w-full py-3 rounded-full bg-[#182235] text-white font-bold text-xs cursor-pointer"
                  >
                    Return to Sign in
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-2xl sm:text-3xl font-black text-[#182235] tracking-tight">
                        {language === 'am' ? 'መለያ ይፍጠሩ' : 'Create account'}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FB] border border-[#D6E2F5] text-[#3B66B8] text-[10px] font-mono font-bold">
                        FREE
                      </span>
                    </div>

                    {/* Sleek Client | Advocate Segmented Toggle */}
                    <div className="grid grid-cols-2 p-1 rounded-full bg-[#F5F7FB] border border-slate-200 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          setRole('client');
                          setSignupError(null);
                        }}
                        className={`py-1.5 px-3 rounded-full inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          role === 'client'
                            ? 'bg-[#182235] text-white shadow-xs'
                            : 'text-slate-600 hover:text-[#182235]'
                        }`}
                      >
                        <User className="w-3.5 h-3.5" />
                        <span>Client / Public</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRole('advocate');
                          setSignupError(null);
                        }}
                        className={`py-1.5 px-3 rounded-full inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          role === 'advocate'
                            ? 'bg-[#3B66B8] text-white shadow-xs'
                            : 'text-slate-600 hover:text-[#182235]'
                        }`}
                      >
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Advocate</span>
                      </button>
                    </div>
                  </div>

                  {/* 1-Click Google OAuth */}
                  <button
                    type="button"
                    onClick={() => handleGoogleContinue('signup')}
                    disabled={googleLoading || signupLoading}
                    className="w-full py-2.5 px-4 bg-[#EEF3FB] hover:bg-[#dfe9fa] text-[#182235] border border-[#D6E2F5] rounded-full text-xs font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-2xs shrink-0">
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
                        : `Continue with Google (${role === 'client' ? 'Client' : 'Advocate'})`}
                    </span>
                  </button>

                  {signupError && (
                    <div className="p-2.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-semibold flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{signupError}</span>
                    </div>
                  )}

                  <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          First name *
                        </label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Abebe"
                          className="ll-underline-input"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Last name *
                        </label>
                        <input
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Kebede"
                          className="ll-underline-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          autoComplete="email"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="ll-underline-input"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Phone {role === 'advocate' ? '*' : '(Optional)'}
                        </label>
                        <input
                          type="tel"
                          required={role === 'advocate'}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+251 911 000 000"
                          className="ll-underline-input"
                        />
                      </div>
                    </div>

                    {role === 'client' ? (
                      <div className="grid grid-cols-2 gap-3.5">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                            Location
                          </label>
                          <select
                            value={clientLocation}
                            onChange={(e) => setClientLocation(e.target.value)}
                            className="ll-underline-input cursor-pointer"
                          >
                            <option value="Addis Ababa">Addis Ababa</option>
                            <option value="Adama / Oromia">Adama / Oromia</option>
                            <option value="Bahir Dar / Amhara">Bahir Dar</option>
                            <option value="Hawassa / Sidama">Hawassa</option>
                            <option value="Mekelle / Tigray">Mekelle</option>
                            <option value="Dire Dawa">Dire Dawa</option>
                            <option value="Ethiopian Diaspora (International)">Diaspora</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                            Primary Focus
                          </label>
                          <select
                            value={clientLegalNeed}
                            onChange={(e) => setClientLegalNeed(e.target.value)}
                            className="ll-underline-input cursor-pointer"
                          >
                            <option value="Consult a Verified Ethiopian Advocate">
                              Consult Advocate
                            </option>
                            <option value="Draft Amharic & English Legal Forms (LexDraft)">
                              LexDraft Forms
                            </option>
                            <option value="Explore Ethiopian Proclamations & LegalTalk">
                              Laws &amp; Cassation
                            </option>
                            <option value="Business & PLC Incorporation">
                              Business / PLC
                            </option>
                            <option value="Diaspora Power of Attorney & Services">
                              Diaspora PoA
                            </option>
                          </select>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3.5">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              MOJ / Bar License *
                            </label>
                            <input
                              type="text"
                              required
                              value={barLicenseNo}
                              onChange={(e) => setBarLicenseNo(e.target.value)}
                              placeholder="MOJ/FED/1842"
                              className="ll-underline-input font-mono uppercase"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              Court Tier
                            </label>
                            <select
                              value={courtTier}
                              onChange={(e) => setCourtTier(e.target.value)}
                              className="ll-underline-input cursor-pointer"
                            >
                              <option value="Federal Supreme & Cassation Court">
                                Supreme / Cassation
                              </option>
                              <option value="Federal High Court">Federal High Court</option>
                              <option value="Federal First Instance Court">
                                First Instance
                              </option>
                              <option value="Regional Supreme / High Court">
                                Regional Court
                              </option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                            Primary Specialization
                          </label>
                          <select
                            value={practiceArea}
                            onChange={(e) => setPracticeArea(e.target.value)}
                            className="ll-underline-input cursor-pointer"
                          >
                            <option value="Commercial & Corporate Law">
                              Commercial &amp; Corporate Law
                            </option>
                            <option value="Civil, Appellate & Cassation Litigation">
                              Civil, Appellate &amp; Cassation Litigation
                            </option>
                            <option value="Real Estate, Land & Construction Law">
                              Real Estate, Land &amp; Construction
                            </option>
                            <option value="Tax, Customs & Investment Law">
                              Tax, Customs &amp; Investment Law
                            </option>
                            <option value="Labor, Family & Administrative Law">
                              Labour, Family &amp; Administrative Law
                            </option>
                          </select>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                        Password (8+ characters) *
                      </label>
                      <div className="relative">
                        <input
                          type={showSignupPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          placeholder="Create a secure password"
                          className="ll-underline-input pr-8"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignupPassword(!showSignupPassword)}
                          aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#182235] cursor-pointer"
                        >
                          {showSignupPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <label className="flex items-start gap-2 pt-1 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="mt-0.5 w-3.5 h-3.5 accent-[#3B66B8] cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-600 leading-snug">
                        I agree to LegalLink’s{' '}
                        <Link
                          href="/terms"
                          target="_blank"
                          className="font-bold text-[#182235] underline hover:text-[#3B66B8]"
                        >
                          Terms
                        </Link>{' '}
                        &amp;{' '}
                        <Link
                          href="/privacy"
                          target="_blank"
                          className="font-bold text-[#182235] underline hover:text-[#3B66B8]"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={signupLoading || googleLoading}
                      className="w-full py-3.5 px-6 bg-[#182235] hover:bg-[#3B66B8] text-white font-bold text-xs rounded-full inline-flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-60"
                    >
                      {signupLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                          <span>Creating Account...</span>
                        </>
                      ) : (
                        <>
                          <span>
                            {role === 'client'
                              ? 'Create free account'
                              : 'Create advocate account'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                        </>
                      )}
                    </button>
                  </form>

                  <p className="text-center text-xs text-slate-500">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-bold text-[#3B66B8] hover:text-[#2E55A5] underline underline-offset-4 cursor-pointer"
                    >
                      Sign in
                    </button>
                  </p>
                </>
              )}
            </div>
          </div>

          {/* ===============================================================
              SLIDING SKEWED SKY-AZURE BLADE (DESKTOP >= 900px)
              =============================================================== */}
          <div className="ll-auth-blade" aria-hidden="false">
            <div className="ll-auth-blade-inner">
              {/* Soft Drifting Sky Clouds Inside the Blade */}
              <div
                aria-hidden="true"
                className="ll-cloud-left pointer-events-none absolute -top-12 -left-16 w-72 h-44 rounded-full bg-white/15 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="ll-cloud-right pointer-events-none absolute -bottom-14 -right-12 w-80 h-48 rounded-full bg-amber-200/15 blur-3xl"
              />

              {/* BLADE COPY WHEN MODE === 'LOGIN' (Sits on Right Half) */}
              <div className="ll-blade-copy ll-blade-copy-login text-white space-y-6">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-[10px] font-mono uppercase tracking-widest font-bold w-fit">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>LegalLink Ethiopia</span>
                </span>

                <div className="space-y-3">
                  <h1 className="text-4xl lg:text-[42px] font-black tracking-tight leading-[1.08]">
                    {language === 'am' ? 'እንኳን በደህና ተመለሱ።' : 'Welcome back.'}
                  </h1>
                  <p className="text-sm text-white/90 leading-relaxed max-w-xs">
                    {language === 'am'
                      ? 'የምክክር ጥያቄዎችዎን፣ የሰነድ ማኅደርዎን እና የተረጋገጡ የኢትዮጵያ ጠበቆችን በአንድ ቦታ ይቀጥሉ።'
                      : 'Pick up right where you left off — your Saved Documents Vault, active advocate inquiries, and Ethiopian statutory tools are ready.'}
                  </p>
                </div>

                <div className="space-y-2 text-xs text-white/90 pt-1">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>MOJ-Verified Advocates • Proc. No. 1249/2021</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Bilingual LexDraft, 122 Laws &amp; Cassation Hub</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="px-6 py-3 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#182235] border border-white/35 backdrop-blur-md font-bold text-xs inline-flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span>New here? Create free account</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* BLADE COPY WHEN MODE === 'SIGNUP' (Sits on Left Half) */}
              <div className="ll-blade-copy ll-blade-copy-signup text-white space-y-6">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-[10px] font-mono uppercase tracking-widest font-bold w-fit">
                  <Scale className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {role === 'advocate'
                      ? 'Proclamation No. 1249/2021'
                      : 'Free Public & Diaspora Access'}
                  </span>
                </span>

                <div className="space-y-3">
                  <h1 className="text-4xl lg:text-[42px] font-black tracking-tight leading-[1.08]">
                    {language === 'am' ? 'የመጀመሪያውን እርምጃ ይጀምሩ።' : 'Start the first page.'}
                  </h1>
                  <p className="text-sm text-white/90 leading-relaxed max-w-xs">
                    {role === 'advocate'
                      ? 'Verify your Federal or Regional Bar credentials, receive structured client briefs, and mentor NextGen law interns at zero listing cost.'
                      : 'One free LegalLink account unlocks MOJ-verified advocates, bilingual LexDraft forms, Cassation rulings, and your private Documents Vault.'}
                  </p>
                </div>

                <div className="space-y-2 text-xs text-white/90 pt-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>100% free registration — zero platform fees</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>Private, role-protected Ethiopian legal workspace</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="px-6 py-3 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#182235] border border-white/35 backdrop-blur-md font-bold text-xs inline-flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Already registered? Sign in</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 w-full py-4 px-4 text-center text-[11px] text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#3B66B8]" />
            <span>MOJ-Verified Ethiopian Legal Ecosystem • Free Public Access</span>
          </span>
          <span>© 2026 LegalLink Ethiopia • info.legallinkethiopia@gmail.com</span>
        </div>
      </footer>
    </div>
  );
}

export default function SlidingAuthCard({ initialMode }: { initialMode: AuthMode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center text-xs font-mono text-slate-500">
          Loading LegalLink Account Portal...
        </div>
      }
    >
      <SlidingAuthCardInner initialMode={initialMode} />
    </Suspense>
  );
}
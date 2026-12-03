'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  BookOpen,
  GraduationCap,
  Info,
  LogOut,
  Briefcase,
  User,
  Scale,
  LayoutDashboard,
  Gavel,
  Calculator,
} from 'lucide-react';
import { ScrollProgressRibbon } from '@/components/MotionPrimitives';
import { useLanguage } from '@/context/LanguageContext';
import { createClient } from '@/lib/supabase/client';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [userRole, setUserRole] = useState<'client' | 'advocate'>('client');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const supabase = createClient();

  const isHomeTop = pathname === '/' && !isScrolled;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const primaryLinks = [
    { label: t('nav_find_lawyer'), href: '/find-a-lawyer' },
    { label: t('nav_for_lawyers'), href: '/for-lawyers' },
    { label: t('nav_legaltalk'), href: '/legaltalk' },
    { label: t('nav_lexdraft'), href: '/lexdraft' },
  ];

  const moreDropdownLinks = [
    {
      title: language === 'am' ? 'የሰበር ችሎት ውሳኔዎች' : 'Cassation Precedents',
      description:
        language === 'am'
          ? 'የፌዴራል ጠቅላይ ፍርድ ቤት አስገዳጅ የሰበር ውሳኔዎች'
          : 'Binding Federal Supreme Court Cassation holdings',
      href: '/cassation',
      icon: Gavel,
      badge: 'New',
    },
    {
      title: language === 'am' ? 'የህግ ማስያዎች እና ቀን መቁጠሪያ' : 'Legal Tools & Calculators',
      description:
        language === 'am'
          ? 'የጊዜ ገደብ፣ የዳኝነት ክፍያ፣ ቴምብር እና ቀን መቀየሪያ'
          : 'Deadlines, court fees, stamp duty & Ethiopian calendar',
      href: '/tools',
      icon: Calculator,
      badge: 'Tools',
    },
    {
      title: language === 'am' ? 'የህግ መረጃ ማዕከል' : 'Legal Center & Dictionary',
      description:
        language === 'am'
          ? 'የህግ መዝገበ ቃላት፣ የጠበቃ መምረጫ ምክሮችና ነፃ ጥያቄ'
          : 'Bilingual legal dictionary, hiring tips & free Q&A',
      href: '/legal-center',
      icon: Scale,
    },
    {
      title: language === 'am' ? 'የህግ ማውጫ' : 'Legal Library',
      description:
        language === 'am'
          ? 'የፌዴራል አዋጆችና መመሪያዎች'
          : 'Official gazette proclamations & directives',
      href: '/library',
      icon: BookOpen,
      badge: '122',
    },
    {
      title: language === 'am' ? 'የተማሪዎች ማዕከል' : 'NextGen / Student Hub',
      description:
        language === 'am'
          ? 'የስራ ልምምድ፣ የጥብቅና ረዳትነትና ዕድሎች'
          : 'Internships, pupillage & legal careers',
      href: '/nextgen',
      icon: GraduationCap,
      badge: 'Hub',
    },
    {
      title: language === 'am' ? 'ስለ እኛ እና አጋርነት' : 'About & Partnerships',
      description:
        language === 'am'
          ? 'ተልዕኮ፣ መሥራቾች እና የተቋማት አጋርነት'
          : 'Mission, leadership & institutional partnerships',
      href: '/about',
      icon: Info,
    },
  ];

  const isMoreActive = moreDropdownLinks.some((item) => pathname === item.href);

  useEffect(() => {
    let active = true;

    const loadAuth = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;

      if (data?.user) {
        const meta = data.user.user_metadata || {};
        const name =
          meta.full_name ||
          meta.first_name ||
          getCookie('legallink_user_name') ||
          data.user.email?.split('@')[0] ||
          'Member';
        const role: 'client' | 'advocate' =
          meta.role === 'advocate' || getCookie('legallink_role') === 'advocate'
            ? 'advocate'
            : 'client';

        setIsAuthenticated(true);
        setDisplayName(name);
        setUserRole(role);
        return;
      }

      if (getCookie('legallink_auth') === 'authenticated') {
        setIsAuthenticated(true);
        setDisplayName(getCookie('legallink_user_name') || 'Member');
        setUserRole(getCookie('legallink_role') === 'advocate' ? 'advocate' : 'client');
      } else {
        setIsAuthenticated(false);
        setDisplayName('');
      }
    };

    loadAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      loadAuth();
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMoreDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMoreDropdownOpen(false);
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleSignOut = async () => {
    await supabase.auth.signOut().catch(() => {});
    document.cookie = 'legallink_auth=; path=/; max-age=0';
    document.cookie = 'legallink_role=; path=/; max-age=0';
    document.cookie = 'legallink_user_name=; path=/; max-age=0';
    document.cookie = 'legallink_user_email=; path=/; max-age=0';
    document.cookie = 'legallink_welcome=; path=/; max-age=0';
    try {
      localStorage.removeItem('legallink_user');
      sessionStorage.removeItem('ll_active_advocate_id');
    } catch {
      // Ignore storage errors
    }
    window.location.href = '/';
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 bg-transparent backdrop-blur-md ${
        isHomeTop
          ? 'border-b border-white/15 text-white'
          : 'border-b border-slate-200/30 text-[#182235]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <Link href="/" className="flex items-center gap-2.5 group cursor-pointer shrink-0">
            <img src="/logo.png" alt="LegalLink Logo" className="w-8 h-8 object-contain" />
            <span
              className={`font-black text-xl tracking-tight transition-colors ${
                isHomeTop ? 'text-white' : 'text-[#182235]'
              }`}
            >
              Legal<span className={isHomeTop ? 'text-amber-300' : 'text-[#3B66B8]'}>Link</span>
            </span>
          </Link>

          <nav
            className={`hidden md:flex items-center gap-5 lg:gap-7 text-xs font-bold transition-colors ${
              isHomeTop ? 'text-white/90' : 'text-slate-700'
            }`}
          >
            {primaryLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition-colors py-1 ${
                    isHomeTop
                      ? isActive
                        ? 'text-white font-black border-b-2 border-white'
                        : 'hover:text-white'
                      : isActive
                      ? 'text-[#182235] font-black border-b-2 border-[#3B66B8]'
                      : 'hover:text-[#182235]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                className={`py-1 flex items-center gap-1 transition-colors cursor-pointer ${
                  isHomeTop
                    ? 'hover:text-white'
                    : isMoreActive || moreDropdownOpen
                    ? 'text-[#182235] font-black'
                    : 'hover:text-[#182235]'
                }`}
                aria-expanded={moreDropdownOpen}
              >
                <span>{language === 'am' ? 'ተጨማሪ' : 'More'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isHomeTop ? 'text-white/80' : 'text-slate-600'
                  } ${moreDropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {moreDropdownOpen && (
                <div className="absolute top-full left-0 mt-3 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 space-y-1 z-50 text-[#182235]">
                  {moreDropdownLinks.map((item) => {
                    const isActive = pathname === item.href;
                    const IconComponent = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreDropdownOpen(false)}
                        className={`p-2.5 rounded-xl flex items-start gap-3 transition-colors group cursor-pointer ${
                          isActive
                            ? 'bg-[#EEF3FB] text-[#182235]'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div
                          className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                            isActive
                              ? 'bg-[#3B66B8] text-white font-bold'
                              : 'bg-[#EEF3FB] text-[#3B66B8] group-hover:bg-[#3B66B8] group-hover:text-white transition-colors'
                          }`}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-xs text-[#182235]">{item.title}</span>
                            {item.badge && (
                              <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-[#EEF3FB] text-[#3B66B8]">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 leading-snug line-clamp-1 font-normal mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          <div className="hidden sm:flex items-center gap-3">
            <div
              className={`flex items-center rounded-full p-1 border text-xs font-bold transition-colors ${
                isHomeTop
                  ? 'bg-white/15 border-white/25 backdrop-blur-md'
                  : 'bg-white/60 border-slate-200/80 backdrop-blur-md'
              }`}
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-white text-[#182235] shadow-xs'
                    : isHomeTop
                    ? 'text-white/85 hover:text-white'
                    : 'text-slate-600 hover:text-[#182235]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('am')}
                className={`px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  language === 'am'
                    ? 'bg-white text-[#182235] shadow-xs'
                    : isHomeTop
                    ? 'text-white/85 hover:text-white'
                    : 'text-slate-600 hover:text-[#182235]'
                }`}
              >
                አማ
              </button>
            </div>

            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={`px-3.5 py-2 rounded-full border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                    isHomeTop
                      ? 'bg-white/20 hover:bg-white/30 border-white/30 text-white backdrop-blur-md'
                      : 'bg-white/60 hover:bg-white/80 border-slate-200/80 text-[#182235] backdrop-blur-md'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="max-w-[120px] truncate">{displayName}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-75" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 space-y-1 z-50 text-xs text-[#182235]">
                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="font-bold text-[#182235] truncate">{displayName}</p>
                      <p className="text-[10px] font-mono uppercase text-slate-500">
                        {userRole === 'advocate' ? 'Advocate Account' : 'Client Account'}
                      </p>
                    </div>
                    {userRole === 'advocate' ? (
                      <Link
                        href="/advocate/portal"
                        className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-slate-700 hover:bg-slate-50 hover:text-[#182235]"
                      >
                        <Briefcase className="w-3.5 h-3.5 text-[#3B66B8]" />
                        <span>Advocate Portal</span>
                      </Link>
                    ) : (
                      <>
                        <Link
                          href="/dashboard"
                          className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-slate-700 hover:bg-slate-50 hover:text-[#182235]"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-emerald-600" />
                          <span>My Workspace &amp; Vault</span>
                        </Link>
                        <Link
                          href="/find-a-lawyer"
                          className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-slate-700 hover:bg-slate-50 hover:text-[#182235]"
                        >
                          <User className="w-3.5 h-3.5 text-[#3B66B8]" />
                          <span>Find an Advocate</span>
                        </Link>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`px-3.5 py-2 text-xs font-bold transition-colors ${
                    isHomeTop ? 'text-white/90 hover:text-white' : 'text-slate-700 hover:text-[#182235]'
                  }`}
                >
                  {t('nav_sign_in')}
                </Link>
                <Link
                  href="/signup"
                  className={`px-5 py-2.5 text-xs font-bold rounded-full transition-all shadow-sm flex items-center gap-1.5 cursor-pointer ${
                    isHomeTop
                      ? 'bg-white hover:bg-slate-100 text-[#182235]'
                      : 'bg-[#182235] hover:bg-[#24324d] text-white'
                  }`}
                >
                  <span>{t('nav_get_started')}</span>
                  <ArrowRight
                    className={`w-3.5 h-3.5 ${isHomeTop ? 'text-[#3B66B8]' : 'text-amber-400'}`}
                  />
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'am' : 'en')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer border ${
                isHomeTop
                  ? 'bg-white/20 border-white/30 text-white'
                  : 'bg-white/60 border-slate-200/80 text-[#182235] backdrop-blur-md'
              }`}
            >
              {language === 'en' ? 'አማ' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 cursor-pointer ${isHomeTop ? 'text-white' : 'text-[#182235]'}`}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white text-[#182235] px-4 py-6 space-y-5 shadow-xl">
          <nav className="flex flex-col space-y-2 text-sm font-bold text-slate-700">
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-[#3B66B8]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-500 block px-1">
              {language === 'am' ? 'ተጨማሪ አገልግሎቶች' : 'More Resources'}
            </span>
            <div className="grid grid-cols-1 gap-1">
              {moreDropdownLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl flex items-center justify-between text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#182235]"
                >
                  <div className="flex items-center gap-2">
                    <item.icon className="w-4 h-4 text-[#3B66B8]" />
                    <span>{item.title}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-[#EEF3FB] text-[#3B66B8]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center justify-between px-2 py-1 text-xs">
                  <span className="font-bold text-[#182235]">{displayName}</span>
                  <span className="font-mono uppercase text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {userRole}
                  </span>
                </div>
                {userRole === 'advocate' ? (
                  <Link
                    href="/advocate/portal"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 bg-[#182235] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                    <span>Open Advocate Portal</span>
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 bg-[#182235] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-amber-400" />
                    <span>My Workspace &amp; Vault</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full py-2.5 border border-red-200 text-red-600 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center py-2 text-xs font-bold text-slate-700 hover:text-[#182235]"
                >
                  {t('nav_sign_in')}
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 bg-[#182235] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <span>{t('nav_get_started')}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <ScrollProgressRibbon />
    </header>
  );
}
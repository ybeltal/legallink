import { Suspense } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ShieldCheck, Star, Sparkles, Building2, Users,
  Home as HomeIcon, Briefcase, Scale, Globe, CheckCircle2, Lock,
  Languages, Headphones, FileText, BookOpen,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FaqSection from '@/components/FaqSection';
import HeroBookingCard from '@/components/HeroBookingCard';
import ClientTestimonialsCarousel from '@/components/ClientTestimonialsCarousel';
import {
  ScrollTelemetryTrigger, BiText, TKey, HeroKineticTitle, SafeGuideImage,
} from '@/components/HomeClientHelpers';
import {
  RevealOnScroll, SpotlightCard, InteractiveSilkHowItWorks,
  VerticalKineticWaveStack, RadarPulseEcosystemCTA,
} from '@/components/MotionPrimitives';
import {
  PRACTICE_AREAS, HERO_PILLARS, CONSULTATION_HIGHLIGHTS,
  DIASPORA_CARDS, LEX_ITEM_KEYS, WHY_CARDS,
} from '@/data/homeContent';
import { getHomePageData } from '@/lib/home-data';

const ICONS = {
  building: Building2, users: Users, home: HomeIcon, sparkles: Sparkles,
  briefcase: Briefcase, scale: Scale, globe: Globe, shield: ShieldCheck,
  file: FileText, book: BookOpen, languages: Languages, lock: Lock,
} as const;

async function HomeContent() {
  const { featuredLawyers, featuredGuides } = await getHomePageData();

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#182235] font-sans selection:bg-[#3B66B8] selection:text-white flex flex-col">
      <ScrollTelemetryTrigger />
      <Navbar />

      {/* 01. Sky Azure Hero */}
      <section className="relative -mt-16 sm:-mt-20 pt-28 sm:pt-36 pb-20 md:pb-28 overflow-hidden ll-sky-canvas">
        <div className="ll-parallax-cloud-left pointer-events-none absolute top-14 -left-24" aria-hidden="true">
          <div className="ll-cloud-left w-[480px] h-[220px] rounded-full bg-white/25 blur-3xl" />
        </div>
        <div className="ll-parallax-cloud-right pointer-events-none absolute top-28 -right-24" aria-hidden="true">
          <div className="ll-cloud-right w-[520px] h-[240px] rounded-full bg-white/30 blur-3xl" />
        </div>
        <div className="ll-parallax-cloud-left pointer-events-none absolute top-72 left-1/4" aria-hidden="true">
          <div className="ll-cloud-left w-[620px] h-[200px] rounded-full bg-white/35 blur-3xl" />
        </div>

        <div aria-hidden="true" className="lg:hidden pointer-events-none absolute -right-12 top-24 w-[240px] sm:w-[300px] z-0 select-none opacity-15">
          <img src="/lady-justice.png?v=2" alt="" width={300} height={340} fetchPriority="high" className="w-full h-auto object-contain animate-float-slow ll-justice-bottom-fade drop-shadow-[0_12px_28px_rgba(18,34,68,0.28)]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="ll-parallax-hero-copy lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 text-white border border-white/35 backdrop-blur-md text-xs font-bold shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                <span><TKey k="hero_badge" /></span>
              </div>
              <HeroKineticTitle />
              <p className="text-sm sm:text-base text-white/95 leading-relaxed font-medium max-w-xl mx-auto lg:mx-0 drop-shadow-2xs">
                <TKey k="hero_sub" />
              </p>

              {/* Interactive Action CTA Bar */}
              <div className="max-w-lg mx-auto lg:mx-0 p-1.5 rounded-full bg-white/25 border border-white/45 backdrop-blur-xl shadow-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <Link href="/find-a-lawyer" className="flex-1 px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-black transition-all flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-1.5">
                    <TKey k="hero_cta_find" />
                    <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 border border-white/30 text-[10px] font-mono font-bold text-white">
                    <BiText en="MOJ Verified" am="በፍትሕ ሚ/ር የተረጋገጠ" />
                  </span>
                </Link>
                <Link href="/lexdraft" className="px-6 py-3 rounded-full bg-white hover:bg-slate-50 text-[#182235] font-black text-xs inline-flex items-center justify-center gap-1.5 shadow-sm transition-all shrink-0 cursor-pointer">
                  <span><BiText en="Draft Forms" am="ሰነድ ያዘጋጁ" /></span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#3B66B8]" />
                </Link>
              </div>

              <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto lg:mx-0">
                {HERO_PILLARS.map((pillar) => {
                  const Icon = ICONS[pillar.icon];
                  return (
                    <div key={pillar.title.en} className="p-3 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 text-center shadow-xs space-y-1">
                      <Icon className="w-4 h-4 text-[#3B66B8] mx-auto" />
                      <div className="text-xs font-black text-[#182235] leading-snug"><BiText {...pillar.title} /></div>
                      <span className="text-[10px] text-slate-600 font-semibold block"><BiText {...pillar.sub} /></span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div aria-hidden="true" className="hidden lg:flex lg:col-span-5 lg:self-center lg:-mt-8 justify-center items-center relative select-none pointer-events-none z-0">
              <div className="ll-parallax-justice relative flex items-center justify-center w-full max-w-[460px]">
                <div className="absolute w-[340px] xl:w-[390px] h-[340px] xl:h-[390px] rounded-full border border-white/25 bg-radial from-white/15 via-amber-200/10 to-transparent" />
                <div className="absolute w-[400px] xl:w-[450px] h-[400px] xl:h-[450px] rounded-full border border-white/15 border-dashed" />
                <img src="/lady-justice.png?v=2" alt="" width={460} height={520} fetchPriority="high" className="relative z-10 w-full h-auto object-contain animate-float-slow ll-justice-bottom-fade opacity-95 brightness-[1.04] contrast-[0.95] saturate-[0.9] drop-shadow-[0_24px_44px_rgba(18,34,68,0.28)]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. Consultation Spotlight */}
      <section id="consultation-spotlight" className="py-20 md:py-28 bg-white border-b border-slate-200/80 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <RevealOnScroll className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEF3FB] text-[#3B66B8] border border-[#D6E2F5] text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-[#3B66B8]" />
              <span><BiText en="Direct Advocate Matching" am="ቀጥተኛ የሕግ ማማከር" /></span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-[#182235] tracking-tight leading-tight">
              <BiText en="Connect with Verified Counsel in Minutes" am="ከተረጋገጡ የኢትዮጵያ ጠበቆች ጋር በቀጥታ ይገናኙ" />
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
              <BiText en="Submit your legal matter by practice area, city, and preferred language — by text or voice brief. LegalLink routes your inquiry directly to verified advocates with full continuity." am="ጉዳይዎን በአጭሩ ይግለጹና ከሚመለከተው የኢትዮጵያ ጠበቃ ጋር በቀጥታ ይገናኙ።" />
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs font-bold text-[#182235] max-w-lg mx-auto lg:mx-0 text-left">
              {CONSULTATION_HIGHLIGHTS.map((item) => (
                <div key={item.en} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#3B66B8] shrink-0" />
                  <span><BiText {...item} /></span>
                </div>
              ))}
            </div>
          </RevealOnScroll>
          <RevealOnScroll delayMs={140} className="lg:col-span-6 flex justify-center ll-perspective-stage">
            <div className="ll-tilt-card w-full flex justify-center"><HeroBookingCard /></div>
          </RevealOnScroll>
        </div>
      </section>

      <InteractiveSilkHowItWorks />

      {/* 03. Practice Areas */}
      <section className="py-20 md:py-28 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <RevealOnScroll className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EEF3FB] border border-[#D6E2F5] text-[11px] font-bold text-[#3B66B8] uppercase tracking-widest font-mono"><TKey k="pa_tag" /></span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#182235]"><TKey k="pa_title" /></h2>
            <p className="text-xs sm:text-sm text-slate-600"><TKey k="pa_sub" /></p>
          </RevealOnScroll>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PRACTICE_AREAS.map((area, idx) => {
              const Icon = ICONS[area.icon];
              return (
                <RevealOnScroll key={area.slug} delayMs={idx * 45}>
                  <Link href={`/find-a-lawyer?category=${area.slug}`} className="block h-full group">
                    <SpotlightCard className="p-6 rounded-3xl h-full flex flex-col justify-between space-y-4 text-center items-center">
                      <div className="space-y-3 relative z-10 flex flex-col items-center">
                        <div className="w-11 h-11 rounded-2xl bg-[#182235] text-white flex items-center justify-center group-hover:bg-[#3B66B8] transition-colors shadow-xs"><Icon className="w-5 h-5" /></div>
                        <h3 className="text-sm font-black text-[#182235]"><TKey k={area.titleKey} /></h3>
                        <p className="text-xs text-slate-600 leading-relaxed font-normal"><TKey k={area.descKey} /></p>
                      </div>
                      <div className="pt-1 text-xs font-bold text-[#3B66B8] group-hover:translate-x-1 transition-transform flex items-center gap-1 relative z-10">
                        <span><BiText en="Explore →" am="ይመልከቱ →" /></span>
                      </div>
                    </SpotlightCard>
                  </Link>
                </RevealOnScroll>
              );
            })}
          </div>
          <div className="text-center pt-2">
            <Link href="/practice-areas" className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-slate-300 hover:border-[#3B66B8] bg-white text-xs font-bold text-[#182235] transition-all">
              <span><TKey k="pa_browse_all" /></span>
              <ArrowRight className="w-3.5 h-3.5 text-[#3B66B8]" />
            </Link>
          </div>
        </div>
      </section>

      {/* 04. Featured Advocates (Supabase + Static Fallback) */}
      <section className="py-20 md:py-28 bg-[#F5F7FB] border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <RevealOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EEF3FB] border border-[#D6E2F5] text-[11px] font-bold text-[#3B66B8] uppercase tracking-widest font-mono"><TKey k="fl_tag" /></span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#182235]"><TKey k="fl_title" /></h2>
              <p className="text-xs text-slate-600"><TKey k="fl_sub" /></p>
            </div>
            <Link href="/find-a-lawyer" className="px-5 py-2.5 border border-slate-300 hover:border-[#3B66B8] rounded-full bg-white text-xs font-bold text-[#182235] flex items-center gap-1.5 transition-all shrink-0">
              <span><TKey k="fl_view_all" /></span>
              <ArrowRight className="w-3.5 h-3.5 text-[#3B66B8]" />
            </Link>
          </RevealOnScroll>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredLawyers.map((lawyer, idx) => (
              <RevealOnScroll key={lawyer.id} delayMs={idx * 65}>
                <SpotlightCard className="rounded-3xl p-6 h-full flex flex-col justify-between space-y-5">
                  <div className="space-y-3 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-[#3B66B8] text-white font-black flex items-center justify-center text-xs shrink-0">{lawyer.initials}</div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <strong className="text-xs font-bold text-[#182235] truncate"><BiText {...lawyer.name} /></strong>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        </div>
                        <span className="text-[11px] text-slate-600 block truncate"><BiText {...lawyer.role} /></span>
                        <span className="text-[10px] text-slate-500 block"><BiText {...lawyer.location} /></span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1 font-bold text-[#182235]"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /><span>{lawyer.rating}</span></div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px]"><BiText en="Verified" am="የተረጋገጠ" /></span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 py-2 border-y border-slate-100 text-center font-mono">
                      <div className="p-1.5 bg-[#F5F7FB] rounded-xl">
                        <span className="text-[10px] text-slate-500 uppercase block"><BiText en="Standing" am="ችሎት" /></span>
                        <strong className="text-[11px] text-[#182235]"><BiText {...lawyer.standing} /></strong>
                      </div>
                      <div className="p-1.5 bg-[#F5F7FB] rounded-xl">
                        <span className="text-[10px] text-slate-500 uppercase block"><TKey k="fl_yrs_exp" /></span>
                        <strong className="text-[11px] text-[#182235]">{lawyer.experience} <BiText en="yrs" am="ዓመት" /></strong>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-normal"><BiText {...lawyer.bio} /></p>
                  </div>
                  <Link href={lawyer.profileSlug ? `/lawyers/${lawyer.profileSlug}` : `/find-a-lawyer?category=${lawyer.category}`} className="relative z-10 w-full py-2.5 bg-[#EEF3FB] hover:bg-[#3B66B8] text-[#3B66B8] hover:text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1 group">
                    <span><TKey k="fl_view_profile" /></span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </SpotlightCard>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 05. Ethiopian Diaspora Legal Desk */}
      <section className="relative bg-gradient-to-br from-[#2E55A5] via-[#3B66B8] to-[#5784D6] text-white py-20 md:py-28 overflow-hidden">
        <div aria-hidden="true" className="ll-cloud-right pointer-events-none absolute -top-20 right-10 w-[440px] h-[220px] rounded-full bg-white/15 blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
          <RevealOnScroll className="max-w-3xl space-y-3">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-mono text-white uppercase tracking-widest font-bold"><TKey k="diaspora_tag" /></span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white"><TKey k="diaspora_title" /></h2>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal"><TKey k="diaspora_sub" /></p>
          </RevealOnScroll>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DIASPORA_CARDS.map((card, idx) => (
              <RevealOnScroll key={card.titleKey} delayMs={idx * 90}>
                <div className="p-7 rounded-3xl h-full space-y-3 bg-white/12 backdrop-blur-md border border-white/25">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#3B66B8] flex items-center justify-center font-black">{card.glyph}</div>
                  <h3 className="text-sm font-bold text-white"><TKey k={card.titleKey} /></h3>
                  <p className="text-xs text-white/85 leading-relaxed font-normal"><TKey k={card.descKey} /></p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/20">
            <span className="text-xs text-white/90"><BiText en="Remote advocate access for Ethiopian diaspora clients worldwide." am="በዓለም ዙሪያ ለሚኖሩ ኢትዮጵያውያን ዲያስፖራዎች የርቀት የጥብቅና አገልግሎት።" /></span>
            <Link href="/diaspora" className="px-6 py-3 bg-white hover:bg-slate-100 text-[#182235] font-black text-xs rounded-full flex items-center gap-2 transition-all shadow-md group cursor-pointer">
              <span><TKey k="diaspora_cta_btn" /></span>
              <ArrowRight className="w-4 h-4 text-[#3B66B8] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* 06. LexDraft Studio */}
      <section id="lexdraft" className="py-20 md:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <RevealOnScroll className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEF3FB] text-[#3B66B8] border border-[#D6E2F5] text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-[#3B66B8]" /><span><TKey k="lex_pill" /></span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#182235] tracking-tight"><TKey k="lex_title" /></h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal max-w-xl"><TKey k="lex_sub" /></p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {LEX_ITEM_KEYS.map((key) => (
                <div key={key} className="flex items-center gap-2 text-xs font-bold text-[#182235]">
                  <CheckCircle2 className="w-4 h-4 text-[#3B66B8] shrink-0" /><span><TKey k={key} /></span>
                </div>
              ))}
            </div>
            <div className="pt-4 flex flex-col sm:flex-row gap-3">
              <Link href="/lexdraft" className="px-6 py-3.5 bg-[#182235] hover:bg-[#24324d] text-white font-bold text-xs rounded-full flex items-center justify-center gap-2 transition-all shadow-sm group cursor-pointer">
                <span><TKey k="lex_cta_btn" /></span><ArrowRight className="w-3.5 h-3.5 text-amber-400 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/library" className="px-6 py-3.5 bg-[#F5F7FB] hover:bg-slate-100 text-[#182235] border border-slate-200 font-bold text-xs rounded-full flex items-center justify-center transition-all cursor-pointer">
                <span><BiText en="Browse Federal Laws" am="የፌዴራል አዋጆችን ያንብቡ" /></span>
              </Link>
            </div>
          </RevealOnScroll>
          <RevealOnScroll delayMs={140} className="lg:col-span-6"><VerticalKineticWaveStack /></RevealOnScroll>
        </div>
      </section>

      {/* 07. LegalTalk Knowledge Hub (Supabase + Static Fallback) */}
      <section className="py-20 md:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <RevealOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EEF3FB] border border-[#D6E2F5] text-[#3B66B8] text-[10px] font-bold uppercase tracking-wider font-mono"><TKey k="lt_pill" /></span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#182235]"><TKey k="lt_title" /></h2>
              <p className="text-xs text-slate-600"><TKey k="lt_sub" /></p>
            </div>
            <Link href="/legaltalk" className="px-5 py-2.5 border border-slate-300 hover:border-[#3B66B8] rounded-full bg-white text-xs font-bold text-[#182235] flex items-center gap-1.5 transition-all shrink-0">
              <span><TKey k="lt_explore_btn" /></span><ArrowRight className="w-3.5 h-3.5 text-[#3B66B8]" />
            </Link>
          </RevealOnScroll>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredGuides.map((guide, idx) => (
              <RevealOnScroll key={guide.href} delayMs={idx * 80}>
                <Link href={guide.href} className="block h-full group">
                  <SpotlightCard className="rounded-3xl overflow-hidden h-full flex flex-col">
                    <div className="h-44 relative overflow-hidden bg-[#182235] flex flex-col justify-end p-4">
                      <SafeGuideImage src={guide.image} alt={guide.title.en} className="absolute inset-0 w-full h-full object-cover object-center opacity-85 group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#182235]/90 via-[#182235]/25 to-transparent" />
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#182235]/80 border border-white/20 text-white text-[10px] font-black uppercase tracking-wider"><BiText {...guide.tag} /></span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#182235] text-[10px] font-mono font-black"><Headphones className="w-3 h-3 text-[#3B66B8]" /><span>{guide.audio}</span></span>
                      </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4 relative z-10">
                      <div className="space-y-2">
                        <h3 className="text-sm font-bold text-[#182235] group-hover:text-[#3B66B8] transition-colors leading-snug"><BiText {...guide.title} /></h3>
                        <p className="text-xs text-slate-600 leading-relaxed font-normal line-clamp-3"><BiText {...guide.desc} /></p>
                      </div>
                      <div className="pt-2 text-[11px] text-slate-500 font-mono"><BiText {...guide.meta} /></div>
                    </div>
                  </SpotlightCard>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <ClientTestimonialsCarousel />

      {/* 08. Why LegalLink + Bilingual FAQ Accordion + Radar CTA */}
      <section id="about" className="py-20 md:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          <div className="space-y-12">
            <RevealOnScroll className="text-center max-w-2xl mx-auto space-y-2.5">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EEF3FB] border border-[#D6E2F5] text-[11px] font-bold text-[#3B66B8] uppercase tracking-widest font-mono"><TKey k="why_tag" /></span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#182235]"><TKey k="why_title" /></h2>
              <p className="text-xs sm:text-sm text-slate-600"><TKey k="why_sub" /></p>
            </RevealOnScroll>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_CARDS.map((card, idx) => {
                const Icon = ICONS[card.icon];
                return (
                  <RevealOnScroll key={card.titleKey} delayMs={idx * 70}>
                    <SpotlightCard className="p-6 rounded-3xl h-full space-y-3 text-center flex flex-col items-center">
                      <div className="w-11 h-11 rounded-2xl bg-[#EEF3FB] flex items-center justify-center relative z-10"><Icon className={`w-5 h-5 ${card.color}`} /></div>
                      <h3 className="text-sm font-black text-[#182235] relative z-10"><TKey k={card.titleKey} /></h3>
                      <p className="text-xs text-slate-600 leading-relaxed relative z-10"><TKey k={card.descKey} /></p>
                    </SpotlightCard>
                  </RevealOnScroll>
                );
              })}
            </div>
          </div>
          <FaqSection />
          <RevealOnScroll><RadarPulseEcosystemCTA /></RevealOnScroll>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FB]" />}>
      <HomeContent />
    </Suspense>
  );
}
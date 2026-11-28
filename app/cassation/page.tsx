'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Scale,
  BookOpen,
  ArrowRight,
  Copy,
  CheckCircle2,
  Share2,
  X,
  FileText,
  ExternalLink,
  Gavel,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import {
  RevealOnScroll,
  KineticHeadline,
  SpotlightCard,
} from '@/components/MotionPrimitives';
import {
  SEED_CASSATION_DECISIONS,
  CassationDecisionItem,
} from '@/lib/cassation-data';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/context/LanguageContext';

const PRACTICE_FILTERS = [
  'All',
  'Property & Land',
  'Contracts & Arbitration',
  'Labour & Employment',
  'Family & Succession',
  'Banking & Commercial',
  'Civil Procedure',
] as const;

export default function CassationHubPage() {
  const { language } = useLanguage();
  const supabase = createClient();

  const [decisions, setDecisions] = useState<CassationDecisionItem[]>(
    SEED_CASSATION_DECISIONS
  );
  const [selectedArea, setSelectedArea] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeDecision, setActiveDecision] = useState<CassationDecisionItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadLiveDecisions = async () => {
      try {
        const { data, error } = await supabase
          .from('cassation_decisions')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0 && mounted) {
          const liveItems = data as CassationDecisionItem[];
          const seenFiles = new Set(
            liveItems.map((item) => item.file_number.trim().toLowerCase())
          );
          const merged = [
            ...liveItems,
            ...SEED_CASSATION_DECISIONS.filter(
              (seed) => !seenFiles.has(seed.file_number.trim().toLowerCase())
            ),
          ];
          setDecisions(merged);
        }
      } catch {
        // Keep clean seed precedents
      }
    };

    loadLiveDecisions();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredDecisions = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return decisions.filter((item) => {
      const matchArea = selectedArea === 'All' || item.practice_area === selectedArea;
      if (!matchArea) return false;
      if (!q) return true;
      return (
        item.case_title.toLowerCase().includes(q) ||
        item.amharic_title.includes(q) ||
        item.file_number.toLowerCase().includes(q) ||
        item.volume_number.toLowerCase().includes(q) ||
        item.statutes_cited.toLowerCase().includes(q) ||
        item.legal_issue.toLowerCase().includes(q) ||
        item.holding_en.toLowerCase().includes(q) ||
        item.holding_am.includes(q)
      );
    });
  }, [decisions, selectedArea, searchQuery]);

  const handleCopyCitation = async (item: CassationDecisionItem) => {
    const citation = `Federal Supreme Court Cassation Division — ${item.case_title} (${item.volume_number}, ${item.file_number}, ${item.decision_year_ec}). Statutory Basis: ${item.statutes_cited}. Via LegalLink Ethiopia (https://legallink-two.vercel.app/cassation)`;
    try {
      await navigator.clipboard.writeText(citation);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  const getTelegramShareUrl = (item: CassationDecisionItem) => {
    const text = `⚖️ Ethiopian Cassation Precedent (${item.volume_number} • ${item.file_number}):\n${item.case_title}\n\n${item.amharic_title}\n\nStatute: ${item.statutes_cited}\n\nExplore more Ethiopian precedents on LegalLink:`;
    return `https://t.me/share/url?url=${encodeURIComponent(
      'https://legallink-two.vercel.app/cassation'
    )}&text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#182235] font-sans selection:bg-[#3B66B8] selection:text-white flex flex-col">
      <Navbar />

      {/* Sunlit Sky Azure Hero */}
      <section className="relative overflow-hidden ll-sky-canvas pt-14 pb-16 md:pt-18 md:pb-20 text-white">
        <div
          aria-hidden="true"
          className="ll-cloud-left pointer-events-none absolute top-6 -left-20 w-[420px] h-[190px] rounded-full bg-white/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="ll-cloud-right pointer-events-none absolute top-16 -right-20 w-[460px] h-[210px] rounded-full bg-white/30 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 text-white border border-white/35 backdrop-blur-md text-[11px] font-bold">
              <Gavel className="w-3.5 h-3.5 text-amber-300" />
              <span>
                Federal Courts Proc. No. 1234/2021 • Binding Cassation Precedents (የሰበር ውሳኔዎች)
              </span>
            </div>

            <KineticHeadline
              primaryText={
                language === 'am' ? 'የፌዴራል ጠቅላይ ፍርድ ቤት' : 'Federal Supreme Court'
              }
              accentText={
                language === 'am' ? 'ሰበር ሰሚ ችሎት ውሳኔዎች' : 'Cassation Precedent Hub'
              }
            />

            <p className="text-xs sm:text-sm text-white/95 leading-relaxed font-medium max-w-2xl">
              Search binding Ethiopian Cassation holdings by file number, proclamation article, or plain Amharic &amp; English keywords. Built for practicing advocates, law students, corporate counsel, and everyday citizens.
            </p>

            {/* Frosted Pill Search */}
            <div className="relative max-w-xl pt-1">
              <Search className="w-4 h-4 text-[#3B66B8] absolute left-4 top-4" />
              <input
                type="text"
                placeholder="Search by file no., statute, or topic (e.g. 21448, 42239, 1723, probation, ካርታ, ውክልና)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-white/95 text-[#182235] placeholder:text-slate-400 border border-white rounded-full text-xs font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-white/70"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-white/95 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Binding on All Federal &amp; Regional Courts (5+ Judges Bench)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>Bilingual English &amp; Amharic Summaries</span>
            </span>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">
        {/* Practice Area Filter Pills & Count */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {PRACTICE_FILTERS.map((area) => {
              const selected = selectedArea === area;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => setSelectedArea(area)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap font-bold transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#3B66B8] text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-[#3B66B8]/50'
                  }`}
                >
                  {area}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-mono text-slate-500 shrink-0">
            Showing <strong className="text-[#182235]">{filteredDecisions.length}</strong> of{' '}
            <strong className="text-[#182235]">{decisions.length}</strong> indexed holdings
          </span>
        </div>

        {/* Precedent Cards Grid */}
        {filteredDecisions.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2 text-xs">
            <p className="font-bold text-[#182235]">No Cassation holdings matched your search.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedArea('All');
                setSearchQuery('');
              }}
              className="text-[#3B66B8] font-bold underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredDecisions.map((item, idx) => (
              <RevealOnScroll key={item.id} delayMs={(idx % 4) * 55}>
                <SpotlightCard className="p-6 sm:p-7 rounded-3xl h-full flex flex-col justify-between space-y-5 text-xs">
                  <div className="space-y-3 relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#182235] text-amber-300 font-mono font-bold text-[10px]">
                          {item.volume_number} • {item.file_number}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FB] text-[#3B66B8] border border-[#D6E2F5] font-bold text-[10px]">
                          {item.practice_area}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">
                        {item.decision_year_ec}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-black text-[#182235] leading-snug">
                        {language === 'am' ? item.amharic_title : item.case_title}
                      </h2>
                      <p className="text-xs font-bold text-[#3B66B8] mt-0.5">
                        {language === 'am' ? item.case_title : item.amharic_title}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F5F7FB] border border-slate-200/70 space-y-1.5">
                      <span className="text-[10px] font-mono uppercase font-bold text-slate-500 block">
                        Binding Holding (የሰበር አስገዳጅ ትርጉም)
                      </span>
                      <p className="text-slate-700 leading-relaxed line-clamp-3">
                        {language === 'am' ? item.holding_am : item.holding_en}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-800">
                      <Scale className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{item.statutes_cited}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 relative z-10">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyCitation(item)}
                        className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-[#EEF3FB] text-slate-700 hover:text-[#3B66B8] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        {copiedId === item.id ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Cite</span>
                          </>
                        )}
                      </button>

                      <a
                        href={getTelegramShareUrl(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-full bg-[#EEF3FB] hover:bg-[#3B66B8] text-[#3B66B8] hover:text-white font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Telegram</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveDecision(item)}
                      className="px-4 py-2 rounded-full bg-[#182235] hover:bg-[#3B66B8] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <span>Read Full Ruling</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                    </button>
                  </div>
                </SpotlightCard>
              </RevealOnScroll>
            ))}
          </div>
        )}

        {/* Bottom Cross-Links Banner */}
        <div className="p-7 rounded-3xl bg-gradient-to-br from-[#2E55A5] via-[#3B66B8] to-[#5784D6] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-1.5 max-w-2xl">
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold block">
              NEED HELP APPLYING A PRECEDENT TO YOUR CASE?
            </span>
            <h3 className="text-xl font-black">
              Prepare a Cassation Petition or Consult a Supreme Court Advocate
            </h3>
            <p className="text-xs text-white/90 leading-relaxed">
              Draft an Application for Cassation on LexDraft, check your 90-day filing deadline on Legal Tools, or connect directly with a Federal Supreme Court advocate.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/tools"
              className="px-5 py-3 bg-white/20 hover:bg-white/30 border border-white/35 text-white font-bold text-xs rounded-full transition-all"
            >
              Check 90-Day Deadline
            </Link>
            <Link
              href="/find-a-lawyer"
              className="px-5 py-3 bg-white hover:bg-slate-100 text-[#182235] font-black text-xs rounded-full inline-flex items-center gap-1.5 shadow-sm transition-all"
            >
              <span>Consult Counsel</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#3B66B8]" />
            </Link>
          </div>
        </div>
      </main>

      {/* FULL PRECEDENT READING MODAL */}
      {activeDecision && (
        <div className="fixed inset-0 z-50 bg-[#182235]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="ll-window-rise bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5 text-xs relative">
            <button
              type="button"
              onClick={() => setActiveDecision(null)}
              aria-label="Close precedent modal"
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="pr-10 space-y-1.5 border-b border-slate-200 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-[#182235] text-amber-300 font-mono font-bold text-[10px]">
                  {activeDecision.volume_number} • {activeDecision.file_number}
                </span>
                <span className="px-3 py-0.5 rounded-full bg-[#EEF3FB] text-[#3B66B8] font-bold text-[10px]">
                  {activeDecision.practice_area}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-[#182235] pt-1">
                {activeDecision.case_title}
              </h3>
              <p className="text-xs font-bold text-[#3B66B8]">{activeDecision.amharic_title}</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <strong className="text-[10px] font-mono uppercase text-slate-500 block">
                  Core Legal Issue
                </strong>
                <p className="text-slate-700 leading-relaxed">{activeDecision.legal_issue}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#F5F7FB] border border-slate-200/80 space-y-1.5">
                  <strong className="text-[10px] font-mono uppercase text-[#3B66B8] block">
                    Binding Holding (English)
                  </strong>
                  <p className="text-slate-700 leading-relaxed">{activeDecision.holding_en}</p>
                </div>

                <div className="p-4 rounded-2xl bg-[#EEF3FB]/70 border border-[#D6E2F5] space-y-1.5">
                  <strong className="text-[10px] font-mono uppercase text-[#3B66B8] block">
                    አስገዳጅ የሕግ ትርጉም (አማርኛ)
                  </strong>
                  <p className="text-[#182235] leading-relaxed">{activeDecision.holding_am}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <strong className="text-[10px] font-mono uppercase text-emerald-800 block">
                  Practical Takeaway for Clients &amp; Counsel
                </strong>
                <p className="text-emerald-950 leading-relaxed font-medium">
                  {activeDecision.practical_takeaway}
                </p>
              </div>

              <div className="text-[11px] font-mono text-slate-600">
                <strong className="text-[#182235]">Statutes Cited:</strong>{' '}
                {activeDecision.statutes_cited}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyCitation(activeDecision)}
                  className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-[#182235] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedId === activeDecision.id ? 'Citation Copied!' : 'Copy Citation'}</span>
                </button>

                <a
                  href={getTelegramShareUrl(activeDecision)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full bg-[#EEF3FB] hover:bg-[#3B66B8] text-[#3B66B8] hover:text-white font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share on Telegram</span>
                </a>

                {activeDecision.pdf_url && (
                  <a
                    href={activeDecision.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold inline-flex items-center gap-1.5"
                  >
                    <span>Official PDF</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                {activeDecision.related_lexdraft_id && (
                  <Link
                    href={`/lexdraft?template=${activeDecision.related_lexdraft_id}`}
                    className="px-4 py-2 rounded-full bg-[#EEF3FB] text-[#3B66B8] font-bold inline-flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Draft Form</span>
                  </Link>
                )}
                <Link
                  href={`/find-a-lawyer?category=${activeDecision.related_category_slug}`}
                  className="px-5 py-2 rounded-full bg-[#182235] hover:bg-[#3B66B8] text-white font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Consult Advocate</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-[#182235] text-slate-400 text-xs mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© 2026 LegalLink Ethiopia • info.legallinkethiopia@gmail.com • +251-964-600-737</p>
          <p>
            Summaries are for legal research &amp; education; verify full Bench text for active court filings.
          </p>
        </div>
      </footer>
    </div>
  );
}
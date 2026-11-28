'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Scale,
  FileText,
  BookOpen,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  Plus,
  Lock,
  FolderLock,
  Download,
  Copy,
  Trash2,
  Edit3,
  Search,
  Save,
  X,
  Wrench,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import VoiceBriefPlayer from '@/components/VoiceBriefPlayer';
import { createClient } from '@/lib/supabase/client';

interface ClientBooking {
  id: string;
  lawyer_name: string;
  practice_area: string;
  consultation_date: string;
  consultation_time: string;
  brief_description: string;
  voice_brief_url?: string | null;
  voice_brief_duration?: string | null;
  booking_status: string;
  created_at: string;
}

interface SavedDocument {
  id: string;
  user_id?: string | null;
  user_email: string;
  title: string;
  category: string;
  language: string;
  template_slug?: string | null;
  content: string;
  created_at: string;
  updated_at: string;
}

const VAULT_CATEGORIES = [
  'Employment Contract',
  'Power of Attorney (ውክልና)',
  'Commercial / Residential Lease',
  'Court Pleading / Appeal',
  'PLC / Business Document',
  'Case Timeline & Notes',
  'General Legal Draft',
];

export default function ClientDashboardPage() {
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('Member');

  const [activeTab, setActiveTab] = useState<'inquiries' | 'vault'>('inquiries');
  const [bookings, setBookings] = useState<ClientBooking[]>([]);
  const [savedDocs, setSavedDocs] = useState<SavedDocument[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Saved Documents Vault Editor State
  const [vaultSearch, setVaultSearch] = useState('');
  const [showDocModal, setShowDocModal] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState(VAULT_CATEGORIES[0]);
  const [docLanguage, setDocLanguage] = useState<'en' | 'am'>('en');
  const [docContent, setDocContent] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);
  const [vaultToast, setVaultToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setVaultToast(msg);
    setTimeout(() => setVaultToast(null), 3200);
  };

  const loadClientData = async () => {
    setRefreshing(true);
    try {
      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;

      if (!user || !user.email) {
        setUserEmail(null);
        setUserId(null);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const email = user.email.trim().toLowerCase();
      const meta = user.user_metadata || {};
      setUserId(user.id);
      setUserEmail(email);
      setUserName(meta.full_name || meta.first_name || email.split('@')[0] || 'Member');

      const [bookingsRes, docsRes] = await Promise.all([
        supabase
          .from('consultation_bookings')
          .select('*')
          .ilike('client_email', email)
          .order('created_at', { ascending: false }),
        supabase
          .from('saved_documents')
          .select('*')
          .ilike('user_email', email)
          .order('updated_at', { ascending: false }),
      ]);

      if (bookingsRes.data) {
        setBookings(bookingsRes.data as ClientBooking[]);
      }
      if (docsRes.data) {
        setSavedDocs(docsRes.data as SavedDocument[]);
      }
    } catch (err) {
      console.error('Error loading client dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadClientData();
  }, []);

  const stats = useMemo(() => {
    return {
      total: bookings.length,
      pending: bookings.filter((b) => !b.booking_status || b.booking_status === 'pending').length,
      confirmed: bookings.filter((b) => b.booking_status === 'confirmed').length,
      savedCount: savedDocs.length,
    };
  }, [bookings, savedDocs]);

  const filteredDocs = useMemo(() => {
    const q = vaultSearch.trim().toLowerCase();
    if (!q) return savedDocs;
    return savedDocs.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q)
    );
  }, [savedDocs, vaultSearch]);

  const getStepIndex = (status: string) => {
    if (status === 'completed') return 3;
    if (status === 'confirmed') return 2;
    return 1;
  };

  const openNewDocEditor = () => {
    setEditingDocId(null);
    setDocTitle('');
    setDocCategory(VAULT_CATEGORIES[0]);
    setDocLanguage('en');
    setDocContent('');
    setShowDocModal(true);
  };

  const openEditDocEditor = (doc: SavedDocument) => {
    setEditingDocId(doc.id);
    setDocTitle(doc.title);
    setDocCategory(doc.category);
    setDocLanguage(doc.language === 'am' ? 'am' : 'en');
    setDocContent(doc.content);
    setShowDocModal(true);
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail || !docTitle.trim() || !docContent.trim()) return;

    setSavingDoc(true);
    try {
      const nowIso = new Date().toISOString();

      if (editingDocId) {
        const { data, error } = await supabase
          .from('saved_documents')
          .update({
            title: docTitle.trim(),
            category: docCategory,
            language: docLanguage,
            content: docContent.trim(),
            updated_at: nowIso,
          })
          .eq('id', editingDocId)
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setSavedDocs((prev) =>
            prev.map((d) => (d.id === editingDocId ? (data as SavedDocument) : d))
          );
        }
        showToast('Document updated in your private vault.');
      } else {
        const { data, error } = await supabase
          .from('saved_documents')
          .insert({
            user_id: userId,
            user_email: userEmail,
            title: docTitle.trim(),
            category: docCategory,
            language: docLanguage,
            content: docContent.trim(),
            updated_at: nowIso,
          })
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setSavedDocs((prev) => [data as SavedDocument, ...prev]);
        }
        showToast('Document saved securely to your vault.');
      }

      setShowDocModal(false);
    } catch (err: any) {
      showToast(err?.message || 'Could not save document. Check SQL setup.');
    } finally {
      setSavingDoc(false);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    const { error } = await supabase.from('saved_documents').delete().eq('id', id);
    if (!error) {
      setSavedDocs((prev) => prev.filter((d) => d.id !== id));
      showToast('Document removed from your vault.');
    }
  };

  const handleCopyDoc = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      showToast('Draft text copied to clipboard.');
    } catch {
      showToast('Could not copy automatically. Open Edit to copy manually.');
    }
  };

  const handleDownloadWordDoc = (doc: SavedDocument) => {
    const safeTitle = doc.title.replace(/[^a-zA-Z0-9\u1200-\u137F-_ ]/g, '').trim() || 'LegalLink-Draft';
    const escapedBody = doc.content
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');

    const htmlDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="${doc.language}">
<head>
  <meta charset="utf-8" />
  <title>${safeTitle}</title>
  <style>
    body { font-family: 'Nyala', 'Calibri', Arial, sans-serif; line-height: 1.65; color: #182235; padding: 36px; }
    h1 { font-size: 20px; border-bottom: 2px solid #2E55A5; padding-bottom: 8px; margin-bottom: 12px; }
    .meta { font-size: 11px; color: #526077; margin-bottom: 24px; }
    .body { font-size: 13px; white-space: pre-wrap; }
    .footer { margin-top: 40px; font-size: 10px; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 10px; }
  </style>
</head>
<body>
  <h1>${safeTitle}</h1>
  <div class="meta">Category: ${doc.category} | Saved via LegalLink Ethiopia | Updated: ${new Date(doc.updated_at).toLocaleDateString()}</div>
  <div class="body">${escapedBody}</div>
  <div class="footer">Generated from LegalLink Ethiopia Saved Documents Vault (legallink-two.vercel.app)</div>
</body>
</html>`;

    const blob = new Blob(['\ufeff', htmlDoc], {
      type: 'application/msword;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeTitle.replace(/\s+/g, '-')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Word document (.doc) downloaded.');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-xs font-mono text-slate-500">
          Loading Your LegalLink Workspace...
        </div>
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-md mx-auto px-4 py-16 flex items-center justify-center">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-5 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EEF3FB] border border-[#D6E2F5] text-[#3B66B8] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-black text-[#182235]">Sign In to Open Your Workspace</h1>
              <p className="text-xs text-slate-600 leading-relaxed">
                Log in to track live advocate updates, replay voice briefs, and manage your private Saved Documents Vault.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href="/login?redirect=/dashboard"
                className="w-full py-3 bg-[#182235] hover:bg-[#24324d] text-white font-bold text-xs rounded-full"
              >
                Sign In to My Dashboard
              </Link>
              <Link
                href="/find-a-lawyer"
                className="w-full py-3 bg-[#EEF3FB] hover:bg-[#dfe9fa] text-[#3B66B8] font-bold text-xs rounded-full"
              >
                Start a New Consultation Request
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#182235] font-sans flex flex-col">
      <Navbar />

      {/* Sky Azure Top Header */}
      <section className="relative overflow-hidden ll-sky-canvas text-white pt-10 pb-12 border-b border-white/20">
        <div
          aria-hidden="true"
          className="ll-cloud-left pointer-events-none absolute -top-10 -left-16 w-80 h-40 rounded-full bg-white/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="ll-cloud-right pointer-events-none absolute -bottom-10 -right-12 w-96 h-44 rounded-full bg-white/25 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white border border-white/30 backdrop-blur-md text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                <span>Private Client Continuity Workspace</span>
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white pt-1">
                Welcome back, {userName}
              </h1>
              <p className="text-xs text-white/85 font-mono">{userEmail}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={loadClientData}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white border border-white/30 backdrop-blur-md rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('vault');
                  openNewDocEditor();
                }}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white border border-white/30 backdrop-blur-md rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FolderLock className="w-3.5 h-3.5 text-amber-300" />
                <span>Save Draft</span>
              </button>
              <Link
                href="/find-a-lawyer"
                className="px-4 py-2 bg-white hover:bg-slate-50 text-[#182235] rounded-full text-xs font-black inline-flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-[#3B66B8]" />
                <span>New Inquiry</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="p-4 bg-white/90 backdrop-blur-md rounded-2xl border border-white text-[#182235] shadow-xs">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Total Inquiries</span>
              <strong className="text-xl font-black text-[#182235]">{stats.total}</strong>
            </div>
            <div className="p-4 bg-white/90 backdrop-blur-md rounded-2xl border border-white text-[#182235] shadow-xs">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Pending Review</span>
              <strong className="text-xl font-black text-amber-700">{stats.pending}</strong>
            </div>
            <div className="p-4 bg-white/90 backdrop-blur-md rounded-2xl border border-white text-[#182235] shadow-xs">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Advocate Accepted</span>
              <strong className="text-xl font-black text-emerald-700">{stats.confirmed}</strong>
            </div>
            <div className="p-4 bg-white/90 backdrop-blur-md rounded-2xl border border-white text-[#182235] shadow-xs">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Saved Vault Docs</span>
              <strong className="text-xl font-black text-[#3B66B8]">{stats.savedCount}</strong>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        {vaultToast && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{vaultToast}</span>
          </div>
        )}

        {/* Workspace Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`px-5 py-2.5 rounded-full inline-flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'inquiries'
                ? 'bg-[#182235] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-[#3B66B8]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>My Consultation Inquiries ({bookings.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('vault')}
            className={`px-5 py-2.5 rounded-full inline-flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'vault'
                ? 'bg-[#3B66B8] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-[#3B66B8]'
            }`}
          >
            <FolderLock className="w-3.5 h-3.5" />
            <span>Saved Documents Vault ({savedDocs.length})</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT 8 COLUMNS */}
          <div className="lg:col-span-8 space-y-5">
            {activeTab === 'inquiries' ? (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black text-[#182235]">My Consultation Inquiries</h2>
                  <span className="text-xs text-slate-500">Live updates synced with your advocate</span>
                </div>

                {bookings.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4 shadow-xs">
                    <div className="w-12 h-12 rounded-2xl bg-[#EEF3FB] text-[#3B66B8] flex items-center justify-center mx-auto">
                      <Scale className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-black text-[#182235]">No Consultation Requests Yet</h3>
                      <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                        When you request a free consultation on Find a Lawyer using <strong>{userEmail}</strong>, it will appear right here with live status updates.
                      </p>
                    </div>
                    <Link
                      href="/find-a-lawyer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#182235] hover:bg-[#24324d] text-white text-xs font-bold rounded-full"
                    >
                      <span>Find a Verified Advocate</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((b) => {
                      const status = b.booking_status || 'pending';
                      const stepIdx = getStepIndex(status);
                      const isDeclined = status === 'declined';

                      return (
                        <div
                          key={b.id}
                          className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4 text-xs"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-[#3B66B8] bg-[#EEF3FB] px-2.5 py-0.5 rounded-full border border-[#D6E2F5] text-[10px]">
                                  LL-{String(b.id).slice(0, 6).toUpperCase()}
                                </span>
                                <span className="text-slate-500 font-mono text-[11px] flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(b.created_at).toLocaleDateString()}
                                </span>
                              </div>
                              <h3 className="text-base font-black text-[#182235]">{b.practice_area}</h3>
                              <p className="text-slate-600">
                                Assigned Advocate: <strong className="text-[#182235]">{b.lawyer_name}</strong> •{' '}
                                <span>{b.consultation_time}</span>
                              </p>
                            </div>

                            <span
                              className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                                status === 'completed'
                                  ? 'bg-[#EEF3FB] text-[#3B66B8]'
                                  : status === 'confirmed'
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : isDeclined
                                  ? 'bg-red-100 text-red-900'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {status === 'confirmed'
                                ? 'Advocate Accepted'
                                : status === 'completed'
                                ? 'Completed'
                                : isDeclined
                                ? 'Declined'
                                : 'Pending Review'}
                            </span>
                          </div>

                          <div className="p-3.5 bg-[#F5F7FB] rounded-2xl border border-slate-200/70 text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {b.brief_description}
                            {b.voice_brief_url && (
                              <VoiceBriefPlayer
                                filePath={b.voice_brief_url}
                                duration={b.voice_brief_duration}
                              />
                            )}
                          </div>

                          {!isDeclined ? (
                            <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px] font-bold">
                              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200">
                                1. Submitted
                              </div>
                              <div
                                className={`p-2 rounded-xl border ${
                                  stepIdx >= 2
                                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                    : 'bg-slate-50 text-slate-400 border-slate-200'
                                }`}
                              >
                                2. Advocate Accepted
                              </div>
                              <div
                                className={`p-2 rounded-xl border ${
                                  stepIdx >= 3
                                    ? 'bg-[#EEF3FB] text-[#3B66B8] border-[#D6E2F5]'
                                    : 'bg-slate-50 text-slate-400 border-slate-200'
                                }`}
                              >
                                3. Completed
                              </div>
                            </div>
                          ) : (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 flex items-center justify-between gap-2">
                              <span>This advocate could not take this inquiry right now.</span>
                              <Link href="/find-a-lawyer" className="font-bold underline shrink-0">
                                Choose Another Advocate →
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              /* SAVED DOCUMENTS VAULT TAB */
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-[#182235]">Saved Documents Vault</h2>
                    <p className="text-xs text-slate-500">
                      Private, RLS-protected drafts you can edit, copy, or export to Word anytime.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openNewDocEditor}
                    className="px-4 py-2.5 bg-[#3B66B8] hover:bg-[#2F56A6] text-white rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer w-fit"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Saved Draft</span>
                  </button>
                </div>

                {savedDocs.length > 0 && (
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      placeholder="Search your saved contracts, PoAs, or case notes..."
                      value={vaultSearch}
                      onChange={(e) => setVaultSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-full text-xs font-semibold focus:outline-none focus:border-[#3B66B8]"
                    />
                  </div>
                )}

                {filteredDocs.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4 shadow-xs">
                    <div className="w-12 h-12 rounded-2xl bg-[#EEF3FB] text-[#3B66B8] flex items-center justify-center mx-auto">
                      <FolderLock className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-black text-[#182235]">
                        {savedDocs.length === 0
                          ? 'Your Legal Vault Is Empty'
                          : 'No saved documents match your search'}
                      </h3>
                      <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                        Store your LexDraft clauses, Power of Attorney drafts, lease terms, or case timelines securely so you can share them with your advocate or download as Word files anytime.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <button
                        type="button"
                        onClick={openNewDocEditor}
                        className="px-5 py-2.5 bg-[#3B66B8] hover:bg-[#2F56A6] text-white text-xs font-bold rounded-full inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create First Saved Draft</span>
                      </button>
                      <Link
                        href="/lexdraft"
                        className="px-5 py-2.5 bg-[#EEF3FB] hover:bg-[#dfe9fa] text-[#3B66B8] text-xs font-bold rounded-full"
                      >
                        Open LexDraft Templates →
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4 text-xs"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FB] text-[#3B66B8] border border-[#D6E2F5] font-bold text-[10px]">
                                {doc.category}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono font-bold text-[10px] uppercase">
                                {doc.language === 'am' ? 'አማርኛ' : 'English'}
                              </span>
                            </div>
                            <h3 className="text-base font-black text-[#182235] pt-0.5">
                              {doc.title}
                            </h3>
                            <span className="text-[10px] font-mono text-slate-400 block">
                              Last updated {new Date(doc.updated_at).toLocaleString()}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditDocEditor(doc)}
                              className="p-2 rounded-xl bg-slate-100 hover:bg-[#EEF3FB] text-slate-700 hover:text-[#3B66B8] cursor-pointer"
                              title="Edit draft"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopyDoc(doc.content)}
                              className="p-2 rounded-xl bg-slate-100 hover:bg-[#EEF3FB] text-slate-700 hover:text-[#3B66B8] cursor-pointer"
                              title="Copy text"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadWordDoc(doc)}
                              className="px-3 py-2 rounded-xl bg-[#182235] hover:bg-[#3B66B8] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                              title="Download as Word (.doc)"
                            >
                              <Download className="w-3.5 h-3.5 text-amber-300" />
                              <span>.DOC</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDocument(doc.id)}
                              className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                              title="Delete draft"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="p-3.5 bg-[#F5F7FB] rounded-2xl border border-slate-200/70 text-slate-700 leading-relaxed whitespace-pre-wrap line-clamp-4">
                          {doc.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT 4 COLUMNS: CONTINUITY TOOLKIT */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3 text-xs">
              <strong className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block">
                Your Legal Toolkit
              </strong>

              <Link
                href="/lexdraft"
                className="p-3.5 rounded-2xl bg-[#F5F7FB] hover:bg-[#EEF3FB] border border-slate-200/70 flex items-center justify-between font-bold text-[#182235]"
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#3B66B8]" />
                  Draft Bilingual Forms (LexDraft)
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#3B66B8]" />
              </Link>

              <Link
                href="/tools"
                className="p-3.5 rounded-2xl bg-[#F5F7FB] hover:bg-[#EEF3FB] border border-slate-200/70 flex items-center justify-between font-bold text-[#182235]"
              >
                <span className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-amber-600" />
                  Deadlines, Calendar &amp; Severance Tools
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#3B66B8]" />
              </Link>

              <Link
                href="/legal-center"
                className="p-3.5 rounded-2xl bg-[#F5F7FB] hover:bg-[#EEF3FB] border border-slate-200/70 flex items-center justify-between font-bold text-[#182235]"
              >
                <span className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-600" />
                  Legal Center &amp; Dictionary
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#3B66B8]" />
              </Link>

              <Link
                href="/library"
                className="p-3.5 rounded-2xl bg-[#F5F7FB] hover:bg-[#EEF3FB] border border-slate-200/70 flex items-center justify-between font-bold text-[#182235]"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#3B66B8]" />
                  122 Federal Proclamations
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#3B66B8]" />
              </Link>
            </div>

            <div className="bg-gradient-to-br from-[#2E55A5] via-[#3B66B8] to-[#5784D6] text-white rounded-3xl p-6 space-y-3 text-xs shadow-sm">
              <div className="flex items-center gap-2 text-amber-300 font-bold">
                <Clock className="w-4 h-4" />
                <span>Need Support?</span>
              </div>
              <p className="text-white/90 leading-relaxed">
                Reach the LegalLink Ethiopia desk at{' '}
                <strong className="text-white">info.legallinkethiopia@gmail.com</strong> or call{' '}
                <strong className="text-white">+251-964-600-737</strong>.
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* SAVE / EDIT DOCUMENT MODAL */}
      {showDocModal && (
        <div className="fixed inset-0 z-50 bg-[#182235]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="ll-window-rise bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl space-y-4 text-xs relative">
            <button
              type="button"
              onClick={() => setShowDocModal(false)}
              aria-label="Close document editor"
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#EEF3FB] text-[#3B66B8] font-mono font-bold text-[10px]">
                Private Saved Documents Vault
              </span>
              <h3 className="text-lg font-black text-[#182235] mt-1">
                {editingDocId ? 'Edit Saved Document' : 'Save Legal Draft or Case Notes'}
              </h3>
            </div>

            <form onSubmit={handleSaveDocument} className="space-y-3.5">
              <div>
                <label className="block font-bold text-[#182235] mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Commercial Lease Draft — Bole Sub-City"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full p-2.5 bg-[#F5F7FB] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#182235] mb-1">Category</label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                    className="w-full p-2.5 bg-[#F5F7FB] border border-slate-200 rounded-xl font-semibold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                  >
                    {VAULT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#182235] mb-1">Language</label>
                  <select
                    value={docLanguage}
                    onChange={(e) => setDocLanguage(e.target.value === 'am' ? 'am' : 'en')}
                    className="w-full p-2.5 bg-[#F5F7FB] border border-slate-200 rounded-xl font-semibold focus:bg-white focus:outline-none focus:border-[#3B66B8]"
                  >
                    <option value="en">English</option>
                    <option value="am">አማርኛ (Amharic)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#182235] mb-1">
                  Document Text / Draft Content *
                </label>
                <textarea
                  rows={8}
                  required
                  placeholder="Paste your LexDraft clauses, Power of Attorney details, key case dates, or questions for your advocate..."
                  value={docContent}
                  onChange={(e) => setDocContent(e.target.value)}
                  className="w-full p-3 bg-[#F5F7FB] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#3B66B8] leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDocModal(false)}
                  className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDoc}
                  className="px-6 py-2.5 rounded-full bg-[#3B66B8] hover:bg-[#2F56A6] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingDoc ? 'Saving...' : editingDocId ? 'Update Draft' : 'Save to Vault'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="bg-[#182235] text-slate-400 text-xs mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© 2026 LegalLink Ethiopia • info.legallinkethiopia@gmail.com</p>
          <p className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Private, RLS-Protected Client Workspace &amp; Vault</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
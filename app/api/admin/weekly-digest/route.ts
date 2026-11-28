import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { sendLegalLinkEmail } from '@/lib/mailer';

const FALLBACK_SUPABASE_URL = 'https://rkvqnywbsnxzjtwkgbny.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJrdnFueXdic254emp0d2tnYm55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIyMzAyNjIsImV4cCI6MjEwNzgwNjI2Mn0.tIdqzeI77ErBFZYrYATO4-cDxO3VOJ4dSRuTM7FMOrg';

function getSupabaseConfig() {
  const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '')
    .replace(/['"]/g, '')
    .trim();
  const rawKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '')
    .replace(/['"]/g, '')
    .trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '')
    .replace(/['"]/g, '')
    .trim();

  return {
    supabaseUrl: rawUrl.startsWith('https://') ? rawUrl : FALLBACK_SUPABASE_URL,
    supabaseAnonKey: rawKey.length > 20 ? rawKey : FALLBACK_SUPABASE_ANON_KEY,
    serviceRoleKey: serviceKey.length > 20 ? serviceKey : null,
  };
}

function getAllowedAdmins(): string[] {
  const raw = (process.env.ADMIN_EMAILS || 'ybeltalsemagn8899@gmail.com')
    .replace(/['"]/g, '')
    .trim();

  return raw
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export async function GET(request: Request) {
  // Keep cookies() outside try/catch for Next.js 16 cacheComponents compatibility
  const cookieStore = await cookies();

  try {
    const { supabaseUrl, supabaseAnonKey, serviceRoleKey } = getSupabaseConfig();
    const authHeader = request.headers.get('authorization') || '';
    const cronSecret = (process.env.CRON_SECRET || '').trim();
    const isCronAuthorized = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

    const sessionClient = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {
          // Read-only session verification
        },
      },
    });

    let isAdminUser = false;
    if (!isCronAuthorized) {
      const { data: authData } = await sessionClient.auth.getUser();
      const email = authData?.user?.email?.trim().toLowerCase() || '';
      isAdminUser = Boolean(email && getAllowedAdmins().includes(email));
    }

    if (!isCronAuthorized && !isAdminUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const dbClient = serviceRoleKey
      ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } })
      : sessionClient;

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const [
      usersAll,
      usersWeek,
      inquiriesAll,
      inquiriesWeek,
      pendingAdvocates,
      partnersWeek,
      unansweredQa,
    ] = await Promise.all([
      dbClient.from('platform_users').select('id', { count: 'exact', head: true }),
      dbClient
        .from('platform_users')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo),
      dbClient.from('consultation_bookings').select('id', { count: 'exact', head: true }),
      dbClient
        .from('consultation_bookings')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo),
      dbClient
        .from('lawyer_profiles')
        .select('id', { count: 'exact', head: true })
        .eq('is_verified', false),
      dbClient
        .from('partner_inquiries')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo),
      dbClient
        .from('legal_questions')
        .select('id', { count: 'exact', head: true })
        .is('answer', null),
    ]);

    const summary = {
      totalUsers: usersAll.count ?? 0,
      newUsers7d: usersWeek.count ?? 0,
      totalInquiries: inquiriesAll.count ?? 0,
      newInquiries7d: inquiriesWeek.count ?? 0,
      pendingMojAdvocates: pendingAdvocates.count ?? 0,
      newPartners7d: partnersWeek.count ?? 0,
      unansweredQa: unansweredQa.count ?? 0,
    };

    const appUrl =
      process.env.NEXT_PUBLIC_SITE_URL || 'https://legallink-two.vercel.app';
    const recipient = (
      process.env.GMAIL_USER || 'info.legallinkethiopia@gmail.com'
    ).trim();

    await sendLegalLinkEmail({
      to: recipient,
      subject: `[LegalLink Weekly Digest] +${summary.newUsers7d} Users, +${summary.newInquiries7d} Inquiries`,
      html: `
        <div style="font-family:Arial,sans-serif;font-size:14px;color:#182235;line-height:1.6;max-width:560px;">
          <div style="background:linear-gradient(135deg,#2E55A5,#5784D6);padding:24px;border-radius:16px 16px 0 0;color:#ffffff;">
            <h2 style="margin:0;font-size:20px;">LegalLink Ethiopia — Weekly Admin Digest</h2>
            <p style="margin:6px 0 0;font-size:12px;opacity:0.9;">7-Day Platform Activity &amp; Oversight Summary</p>
          </div>
          <div style="border:1px solid #d6e2f5;border-top:none;border-radius:0 0 16px 16px;padding:24px;background:#ffffff;">
            <table cellpadding="8" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:13px;">
              <tr style="border-bottom:1px solid #eef3fb;"><td style="color:#526077;">New Registered Users (7 days)</td><td style="font-weight:700;text-align:right;color:#2E55A5;">+${summary.newUsers7d} (Total: ${summary.totalUsers})</td></tr>
              <tr style="border-bottom:1px solid #eef3fb;"><td style="color:#526077;">New Client Inquiries (7 days)</td><td style="font-weight:700;text-align:right;color:#059669;">+${summary.newInquiries7d} (Total: ${summary.totalInquiries})</td></tr>
              <tr style="border-bottom:1px solid #eef3fb;"><td style="color:#526077;">Advocates Awaiting MOJ Verification</td><td style="font-weight:700;text-align:right;color:#d97706;">${summary.pendingMojAdvocates}</td></tr>
              <tr style="border-bottom:1px solid #eef3fb;"><td style="color:#526077;">New Institutional / Donor Leads (7 days)</td><td style="font-weight:700;text-align:right;color:#2E55A5;">${summary.newPartners7d}</td></tr>
              <tr><td style="color:#526077;">Unanswered Legal Center Q&amp;A</td><td style="font-weight:700;text-align:right;color:#182235;">${summary.unansweredQa}</td></tr>
            </table>
            <p style="margin-top:20px;">
              <a href="${appUrl}/admin" style="display:inline-block;background:#182235;color:#ffffff;padding:11px 20px;border-radius:999px;text-decoration:none;font-weight:700;font-size:12px;">
                Open Admin Oversight Console
              </a>
            </p>
          </div>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      sentTo: recipient,
      summary,
    });
  } catch (err) {
    console.error('Weekly admin digest error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Digest failed' },
      { status: 500 }
    );
  }
}
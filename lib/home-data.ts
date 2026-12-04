import { createClient } from '@supabase/supabase-js';
import {
  STATIC_FEATURED_LAWYERS,
  STATIC_FEATURED_GUIDES,
  FeaturedLawyerItem,
  FeaturedGuideItem,
  BilingualText,
} from '@/data/homeContent';

const FALLBACK_SUPABASE_URL = 'https://rkvqnywbsnxzjtwkgbny.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJrdnFueXdic254emp0d2tnYm55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIyMzAyNjIsImV4cCI6MjEwNzgwNjI2Mn0.tIdqzeI77ErBFZYrYATO4-cDxO3VOJ4dSRuTM7FMOrg';

function getServerSupabase() {
  const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/['"]/g, '').trim();
  const rawKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').replace(/['"]/g, '').trim();

  return createClient(
    rawUrl.startsWith('https://') ? rawUrl : FALLBACK_SUPABASE_URL,
    rawKey.length > 20 ? rawKey : FALLBACK_SUPABASE_ANON_KEY,
    { auth: { persistSession: false } }
  );
}

function toBilingualLocation(city: string): BilingualText {
  const normalized = city.trim().toLowerCase();
  if (normalized.includes('addis')) return { en: 'Addis Ababa', am: 'አዲስ አበባ' };
  if (normalized.includes('bahir')) return { en: 'Bahir Dar', am: 'ባሕር ዳር' };
  if (normalized.includes('hawassa')) return { en: 'Hawassa', am: 'ሐዋሳ' };
  if (normalized.includes('adama')) return { en: 'Adama', am: 'አዳማ' };
  if (normalized.includes('mekelle')) return { en: 'Mekelle', am: 'መቐለ' };
  if (normalized.includes('dire')) return { en: 'Dire Dawa', am: 'ድሬዳዋ' };
  return { en: city || 'Addis Ababa', am: city || 'አዲስ አበባ' };
}

function toBilingualStanding(tier: string): BilingualText {
  const normalized = tier.trim().toLowerCase();
  if (normalized.includes('supreme')) return { en: 'Supreme Court', am: 'ጠቅላይ ፍርድ ቤት' };
  if (normalized.includes('high')) return { en: 'High Court', am: 'ከፍተኛ ፍርድ ቤት' };
  if (normalized.includes('first')) return { en: 'First Instance', am: 'የመጀመሪያ ደረጃ ፍ/ቤት' };
  return { en: tier || 'Federal Court', am: tier || 'የፌዴራል ፍርድ ቤት' };
}

function inferCategorySlug(practiceArea: string): string {
  const lower = (practiceArea || '').toLowerCase();
  if (lower.includes('family') || lower.includes('succession')) return 'family';
  if (lower.includes('property') || lower.includes('land') || lower.includes('real estate')) return 'property';
  if (lower.includes('labour') || lower.includes('labor') || lower.includes('employ')) return 'employment';
  if (lower.includes('criminal')) return 'criminal';
  if (lower.includes('immig') || lower.includes('diaspora')) return 'immigration';
  if (lower.includes('ngo') || lower.includes('civil society')) return 'ngo';
  if (lower.includes('ip') || lower.includes('intellectual')) return 'ip';
  return 'corporate';
}

function getInitials(name: string): string {
  const parts = (name || 'LL').replace(/^Adv\.?\s*/i, '').trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'LL';
}

export async function getHomePageData(): Promise<{
  featuredLawyers: FeaturedLawyerItem[];
  featuredGuides: FeaturedGuideItem[];
}> {
  let featuredLawyers = STATIC_FEATURED_LAWYERS;
  let featuredGuides = STATIC_FEATURED_GUIDES;

  try {
    const supabase = getServerSupabase();

    const [lawyersRes, guidesRes] = await Promise.all([
      supabase
        .from('lawyer_profiles')
        .select('*')
        .eq('is_verified', true)
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('legaltalk_articles')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .limit(3),
    ]);

    if (!lawyersRes.error && lawyersRes.data && lawyersRes.data.length > 0) {
      featuredLawyers = lawyersRes.data.map((row: Record<string, unknown>) => {
        const nameEn = String(row.full_name || row.name || 'Verified Advocate');
        const roleEn = String(row.practice_area || row.specialization || 'General Practice');
        const city = String(row.city || row.location || 'Addis Ababa');
        const tier = String(row.court_tier || row.standing || 'Supreme Court');
        const bioEn = String(
          row.bio || row.summary || 'Licensed Ethiopian advocate verified under Proclamation No. 1249/2021.'
        );
        const slugOrId = String(row.slug || row.id || '').trim();

        return {
          id: String(row.id || slugOrId || nameEn),
          profileSlug: slugOrId || undefined,
          initials: getInitials(nameEn),
          name: { en: nameEn, am: String(row.amharic_name || nameEn) },
          role: { en: roleEn, am: String(row.amharic_role || roleEn) },
          location: toBilingualLocation(city),
          rating: String(row.rating || '5.0'),
          standing: toBilingualStanding(tier),
          experience: String(row.years_experience || row.experience || '8'),
          bio: { en: bioEn, am: String(row.amharic_bio || bioEn) },
          category: inferCategorySlug(roleEn),
        };
      });
    }

    if (!guidesRes.error && guidesRes.data && guidesRes.data.length > 0) {
      featuredGuides = guidesRes.data.map((row: Record<string, unknown>) => {
        const slug = String(row.slug || row.id || '');
        const titleEn = String(row.title || 'LegalTalk Guide');
        const descEn = String(row.summary || row.excerpt || '');
        const tagEn = String(row.category || row.tag || 'Legal Guide');
        const readTime = String(row.read_time || '5 min read');

        return {
          href: slug ? `/legaltalk/${slug}` : '/legaltalk',
          image: String(row.cover_image || '/images/legaltalk/starting-business.jpg'),
          tag: { en: tagEn, am: String(row.amharic_tag || tagEn) },
          title: { en: titleEn, am: String(row.amharic_title || titleEn) },
          desc: { en: descEn, am: String(row.amharic_summary || descEn) },
          meta: { en: readTime, am: String(row.amharic_meta || readTime) },
          audio: String(row.audio_duration || '3:00'),
        };
      });
    }
  } catch {
    // Graceful static fallback keeps the homepage fast and resilient
  }

  return { featuredLawyers, featuredGuides };
}
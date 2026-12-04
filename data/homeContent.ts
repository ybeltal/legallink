export interface BilingualText {
  en: string;
  am: string;
}

export interface PracticeAreaItem {
  titleKey: string;
  descKey: string;
  icon: 'building' | 'users' | 'home' | 'sparkles' | 'briefcase' | 'scale' | 'globe' | 'shield';
  slug: string;
}

export interface FeaturedLawyerItem {
  id: string;
  profileSlug?: string;
  initials: string;
  name: BilingualText;
  role: BilingualText;
  location: BilingualText;
  rating: string;
  standing: BilingualText;
  experience: string;
  bio: BilingualText;
  category: string;
}

export interface FeaturedGuideItem {
  href: string;
  image: string;
  tag: BilingualText;
  title: BilingualText;
  desc: BilingualText;
  meta: BilingualText;
  audio: string;
}

export interface HeroPillarItem {
  icon: 'shield' | 'file' | 'book' | 'languages';
  title: BilingualText;
  sub: BilingualText;
}

export interface FaqItem {
  q: BilingualText;
  a: BilingualText;
}

export const PRACTICE_AREAS: PracticeAreaItem[] = [
  { titleKey: 'pa_corp_title', descKey: 'pa_corp_desc', icon: 'building', slug: 'corporate' },
  { titleKey: 'pa_family_title', descKey: 'pa_family_desc', icon: 'users', slug: 'family' },
  { titleKey: 'pa_prop_title', descKey: 'pa_prop_desc', icon: 'home', slug: 'property' },
  { titleKey: 'pa_ip_title', descKey: 'pa_ip_desc', icon: 'sparkles', slug: 'ip' },
  { titleKey: 'pa_labor_title', descKey: 'pa_labor_desc', icon: 'briefcase', slug: 'employment' },
  { titleKey: 'pa_crim_title', descKey: 'pa_crim_desc', icon: 'scale', slug: 'criminal' },
  { titleKey: 'pa_imm_title', descKey: 'pa_imm_desc', icon: 'globe', slug: 'immigration' },
  { titleKey: 'pa_ngo_title', descKey: 'pa_ngo_desc', icon: 'shield', slug: 'ngo' },
];

export const STATIC_FEATURED_LAWYERS: FeaturedLawyerItem[] = [
  {
    id: 'seed-mulu-haile',
    initials: 'MH',
    name: { en: 'Adv. Mulu Haile', am: 'ጠበቃ ሙሉ ኃይሌ' },
    role: { en: 'Corporate & Business Law', am: 'የንግድና ኩባንያ ሕግ' },
    location: { en: 'Addis Ababa', am: 'አዲስ አበባ' },
    rating: '5.0',
    standing: { en: 'Supreme Court', am: 'ጠቅላይ ፍርድ ቤት' },
    experience: '12',
    bio: {
      en: 'Specializes in company formation, M&A transactions, and corporate governance.',
      am: 'በኩባንያ ምስረታ፣ የንግድ ውህደት እና ኮርፖሬት ተገዢነት ላይ ልዩ ልምድ ያካበቱ።',
    },
    category: 'corporate',
  },
  {
    id: 'seed-tigist-bekele',
    initials: 'TB',
    name: { en: 'Adv. Tigist Bekele', am: 'ጠበቃ ትዕግሥት በቀለ' },
    role: { en: 'Family Law', am: 'የቤተሰብ ሕግ' },
    location: { en: 'Addis Ababa', am: 'አዲስ አበባ' },
    rating: '4.9',
    standing: { en: 'High Court', am: 'ከፍተኛ ፍርድ ቤት' },
    experience: '9',
    bio: {
      en: 'Experienced in divorce proceedings, child custody, adoption, and inheritance.',
      am: 'በፍቺ ስምምነት፣ የልጆች አስተዳደግና የውርስ ሀብት ክፍፍል ላይ የ9 ዓመታት የሙግት ልምድ።',
    },
    category: 'family',
  },
  {
    id: 'seed-dawit-tesfaye',
    initials: 'DT',
    name: { en: 'Adv. Dawit Tesfaye', am: 'ጠበቃ ዳዊት ተስፋዬ' },
    role: { en: 'Property & Real Estate', am: 'የመሬትና ይዞታ ሕግ' },
    location: { en: 'Bahir Dar', am: 'ባሕር ዳር' },
    rating: '4.9',
    standing: { en: 'Supreme Court', am: 'ጠቅላይ ፍርድ ቤት' },
    experience: '15',
    bio: {
      en: 'Handles land rights, title transfers, lease agreements, and property disputes.',
      am: 'በይዞታ መብት፣ የካርታ ትክክለኛነት ማረጋገጫና የሪል እስቴት ክርክሮች ላይ የ15 ዓመታት ልምድ።',
    },
    category: 'property',
  },
  {
    id: 'seed-selamawit-girma',
    initials: 'SG',
    name: { en: 'Adv. Selamawit Girma', am: 'ጠበቃ ሰላማዊት ግርማ' },
    role: { en: 'Immigration & Diaspora Law', am: 'ኢሚግሬሽንና ዲያስፖራ' },
    location: { en: 'Addis Ababa', am: 'አዲስ አበባ' },
    rating: '4.9',
    standing: { en: 'Supreme Court', am: 'ጠቅላይ ፍርድ ቤት' },
    experience: '8',
    bio: {
      en: 'Expert in Ethiopian immigration law, diaspora powers of attorney, and cross-border estates.',
      am: 'በኢሚግሬሽን፣ የዲያስፖራ ውክልናዎችና የድንበር ተሻጋሪ ንብረት አስተዳደር ላይ የካበተ ልምድ።',
    },
    category: 'immigration',
  },
];

export const STATIC_FEATURED_GUIDES: FeaturedGuideItem[] = [
  {
    href: '/legaltalk/starting-a-business-ethiopia-2026',
    image: '/images/legaltalk/starting-business.jpg',
    tag: { en: 'Business & PLC', am: 'ንግድና ኩባንያ' },
    title: {
      en: 'Starting a Business in Ethiopia (2026): Complete Legal Roadmap',
      am: 'በኢትዮጵያ ንግድ መጀመር (2026)፦ ሙሉ የሕግ መመሪያ',
    },
    desc: {
      en: 'Step-by-step Commercial Code Proc. 1243/2021 requirements for trade name, TIN, and PLC registration.',
      am: 'በንግድ ሕግ አዋጅ 1243/2021 መሠረት የንግድ ስም፣ ቲን እና የኃ/የተ/የግ/ማኅበር ምዝገባ ሂደት።',
    },
    meta: { en: 'May 28, 2026 • 8 min read', am: 'ግንቦት 20 ቀን 2018 • 8 ደቂቃ ንባብ' },
    audio: '3:10',
  },
  {
    href: '/legaltalk/wrongful-termination-ethiopia',
    image: '/images/legaltalk/wrongful-termination.jpg',
    tag: { en: 'Labour Law', am: 'የሥራ ሕግ' },
    title: {
      en: 'Wrongful Termination & Severance Pay Under Proclamation No. 1156/2019',
      am: 'ሕገ-ወጥ የሥራ ስንብትና የስንብት ክፍያ በአዋጅ ቁጥር 1156/2019',
    },
    desc: {
      en: 'Know your notice periods, severance formula, and the strict 3-month labour court filing deadline.',
      am: 'የማስጠንቀቂያ ጊዜ፣ የስንብት ክፍያ ስሌት እና የ3 ወር የሥራ ክርክር የይርጋ ጊዜን ይወቁ።',
    },
    meta: { en: 'June 15, 2026 • 6 min read', am: 'ሰኔ 8 ቀን 2018 • 6 ደቂቃ ንባብ' },
    audio: '2:45',
  },
  {
    href: '/legaltalk/ethiopian-diaspora-property-ownership',
    image: '/images/legaltalk/diaspora-property.jpg',
    tag: { en: 'Diaspora', am: 'የዲያስፖራ መብት' },
    title: {
      en: 'Can the Ethiopian Diaspora Own Property in Ethiopia? A Legal Explainer',
      am: 'የኢትዮጵያ ዲያስፖራ በአገሩ ንብረት ባለቤት መሆን ይችላል?',
    },
    desc: {
      en: 'Understanding Yellow Card property rights, municipal land lease transfers, and succession rules.',
      am: 'የቢጫ ካርድ ባለመብቶች በመኖሪያና በንግድ ቤቶች ላይ ያላቸው ሕጋዊ የይዞታና የባለቤትነት መብት።',
    },
    meta: { en: 'March 22, 2026 • 5 min read', am: 'መጋቢት 13 ቀን 2018 • 5 ደቂቃ ንባብ' },
    audio: '2:15',
  },
];

export const HERO_PILLARS: HeroPillarItem[] = [
  {
    icon: 'shield',
    title: { en: 'Verified Advocates', am: 'የተረጋገጡ ጠበቆች' },
    sub: { en: 'Licensed Counsel', am: 'የተፈቀደ የጥብቅና መረብ' },
  },
  {
    icon: 'file',
    title: { en: 'Guided Drafting', am: 'ቀላል ሰነድ ዝግጅት' },
    sub: { en: 'Structured Templates', am: 'ዝግጁ የውል ቅጾች' },
  },
  {
    icon: 'book',
    title: { en: 'Legal Knowledge', am: 'ግልጽ የሕግ እውቀት' },
    sub: { en: 'Guides & Statutes', am: 'ጽሑፎች እና አዋጆች' },
  },
  {
    icon: 'languages',
    title: { en: 'Bilingual Access', am: 'ባለሁለት ቋንቋ' },
    sub: { en: 'Amharic & English', am: 'አማርኛ እና እንግሊዝኛ' },
  },
];

export const CONSULTATION_HIGHLIGHTS: BilingualText[] = [
  { en: 'Structured, transparent inquiry flow', am: 'ቀላል እና ግልጽ የጥያቄ ሂደት' },
  { en: 'Phone, video, or chamber office visits', am: 'በስልክ፣ በቪዲዮ ወይም በቢሮ መገናኘት' },
  { en: 'Ministry of Justice license checks', am: 'በፍትሕ ሚኒስቴር ፍቃድ የተረጋገጡ ጠበቆች' },
  { en: 'Private, role-restricted inquiry handling', am: 'ሚስጥራዊ የደንበኛ መረጃ አያያዝ' },
];

export const DIASPORA_CARDS = [
  { glyph: 'ው', titleKey: 'diaspora_poa_title', descKey: 'diaspora_poa_desc' },
  { glyph: 'ካ', titleKey: 'diaspora_land_title', descKey: 'diaspora_land_desc' },
  { glyph: 'ውር', titleKey: 'diaspora_est_title', descKey: 'diaspora_est_desc' },
] as const;

export const LEX_ITEM_KEYS = [
  'lex_item1',
  'lex_item2',
  'lex_item3',
  'lex_item4',
  'lex_item5',
  'lex_item6',
] as const;

export const WHY_CARDS = [
  { icon: 'shield', color: 'text-emerald-600', titleKey: 'why_c1_title', descKey: 'why_c1_desc' },
  { icon: 'lock', color: 'text-[#182235]', titleKey: 'why_c2_title', descKey: 'why_c2_desc' },
  { icon: 'scale', color: 'text-[#3B66B8]', titleKey: 'why_c3_title', descKey: 'why_c3_desc' },
  { icon: 'languages', color: 'text-amber-600', titleKey: 'why_c4_title', descKey: 'why_c4_desc' },
] as const;

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: {
      en: 'How does LegalLink connect clients with verified Ethiopian advocates?',
      am: 'ሊጋልሊንክ ደንበኞችን ከተረጋገጡ የኢትዮጵያ ጠበቆች ጋር እንዴት ያገናኛል?',
    },
    a: {
      en: 'You choose your practice area, city, and preferred language, then describe your matter by text or voice brief. LegalLink routes your inquiry directly to your chosen advocate and lets you track updates inside your private Client Dashboard.',
      am: 'የሕግ ዘርፍዎን፣ ከተማዎን እና የሚመርጡትን ቋንቋ ከመረጡ በኋላ ጉዳይዎን በጽሑፍ ወይም በድምፅ መግለጫ ያስገባሉ። ሊጋልሊንክ ጥያቄዎን በቀጥታ ለመረጡት ጠበቃ ያደርሳል፤ ሁኔታውንም በግል የደንበኛ ዳሽቦርድዎ ይከታተላሉ።',
    },
  },
  {
    q: {
      en: 'Are advocates on LegalLink verified under Ethiopian law?',
      am: 'በሊጋልሊንክ ላይ የሚገኙ ጠበቆች በኢትዮጵያ ሕግ መሠረት የተረጋገጡ ናቸው?',
    },
    a: {
      en: 'Yes. Advocates submit their Federal Ministry of Justice or Regional Bar license numbers, court standing, and full professional CV for review under Proclamation No. 1249/2021 before receiving a verified badge.',
      am: 'አዎ። ጠበቆች የተረጋገጠ መለያ ከማግኘታቸው በፊት በአዋጅ ቁጥር 1249/2021 መሠረት የፌዴራል ፍትሕ ሚኒስቴር ወይም የክልል የጥብቅና ፍቃድ ቁጥራቸውን፣ የችሎት ደረጃቸውን እና ሙሉ የሥራ ልምድ ማስረጃቸውን አቅርበው ይረጋገጣሉ።',
    },
  },
  {
    q: {
      en: 'Can Ethiopians living abroad use LegalLink for property or Power of Attorney matters?',
      am: 'በውጭ ሀገር የሚኖሩ ኢትዮጵያውያን ለንብረት ወይም ለውክልና ጉዳዮች ሊጋልሊንክን መጠቀም ይችላሉ?',
    },
    a: {
      en: 'Yes. Our Ethiopian Diaspora Legal Hub connects you remotely with local advocates in Addis Ababa and regional cities for Embassy Powers of Attorney (ውክልና), title deed (ካርታ) audits, and estate succession.',
      am: 'አዎ። የኢትዮጵያ ዲያስፖራ የሕግ ማዕከላችን በአዲስ አበባና በክልል ከተሞች ከሚገኙ ጠበቆች ጋር በርቀት ያገናኝዎታል—ለኤምባሲ ውክልና፣ የካርታ ማረጋገጫ እና የውርስ ጉዳዮች ሙሉ ድጋፍ ያገኛሉ።',
    },
  },
  {
    q: {
      en: 'What documents can I generate with LexDraft?',
      am: 'በሌክስድራፍት (LexDraft) ምን ዓይነት ሕጋዊ ሰነዶችን ማዘጋጀት እችላለሁ?',
    },
    a: {
      en: 'LexDraft helps you draft bilingual Amharic and English employment contracts, commercial leases, powers of attorney, PLC articles of association, and court applications ready to download as Word documents.',
      am: 'ሌክስድራፍት በአማርኛና በእንግሊዝኛ የሥራ ቅጥር ውሎችን፣ የንግድ ቤት ኪራይ ውሎችን፣ ውክልናዎችን፣ የኃ/የተ/የግ/ማኅበር መመሥረቻ ጽሑፎችን እና የፍርድ ቤት ማመልከቻዎችን አዘጋጅተው በWord ፋይል እንዲያወርዱ ያስችልዎታል።',
    },
  },
];
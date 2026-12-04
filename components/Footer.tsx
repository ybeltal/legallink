'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const { language, t } = useLanguage();
  const isAm = language === 'am';

  return (
    <footer className="bg-[#182235] text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
          <div className="space-y-4 col-span-2">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="LegalLink" width={28} height={28} className="w-7 h-7 object-contain" />
              <span className="font-black text-base text-white">
                Legal<span className="text-amber-400">Link</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed font-normal">
              {t('footer_tagline')}
            </p>

            <div className="space-y-1.5 text-slate-300 text-xs pt-1">
              <a
                href="mailto:info.legallinkethiopia@gmail.com"
                className="flex items-center gap-2 hover:text-amber-300 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>info.legallinkethiopia@gmail.com</span>
              </a>
              <div className="flex items-center gap-2 flex-wrap">
                <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <a href="tel:+251964600737" className="hover:text-amber-300 transition-colors">
                  +251-964-600-737
                </a>
                <span className="text-slate-500">/</span>
                <a href="tel:+251905941865" className="hover:text-amber-300 transition-colors">
                  +251-905-941-865
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{t('footer_address')}</span>
              </div>
            </div>

            <p className="text-[11px] italic text-amber-300/90 pt-1">“{t('footer_motto')}”</p>
          </div>

          <div className="space-y-3">
            <strong className="text-xs font-mono font-bold text-white uppercase tracking-wider block">
              {t('footer_platform_title')}
            </strong>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li><Link href="/find-a-lawyer" className="hover:text-white transition-colors">{t('nav_find_lawyer')}</Link></li>
              <li><Link href="/for-lawyers" className="hover:text-white transition-colors">{t('nav_for_lawyers')}</Link></li>
              <li><Link href="/lexdraft" className="hover:text-white transition-colors">{t('nav_lexdraft')}</Link></li>
              <li><Link href="/diaspora" className="hover:text-white transition-colors">{isAm ? 'የዲያስፖራ የሕግ ማዕከል' : 'Diaspora Legal Hub'}</Link></li>
              <li><Link href="/nextgen" className="hover:text-white transition-colors">{isAm ? 'የተማሪዎች ማዕከል (NextGen)' : 'NextGen Hub'}</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <strong className="text-xs font-mono font-bold text-white uppercase tracking-wider block">
              {t('footer_resources_title')}
            </strong>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li><Link href="/cassation" className="hover:text-white transition-colors">{isAm ? 'የሰበር ችሎት ውሳኔዎች' : 'Cassation Precedents'}</Link></li>
              <li><Link href="/legal-center" className="hover:text-white transition-colors">{isAm ? 'የሕግ መረጃ ማዕከልና መዝገበ ቃላት' : 'Legal Center & Dictionary'}</Link></li>
              <li><Link href="/library" className="hover:text-white transition-colors">{isAm ? 'የፌዴራል አዋጆች ማውጫ' : 'Federal Legal Library'}</Link></li>
              <li><Link href="/legaltalk" className="hover:text-white transition-colors">{isAm ? 'የድምፅ የሕግ መመሪያዎች' : 'LegalTalk Audio Guides'}</Link></li>
              <li><Link href="/tools" className="hover:text-white transition-colors">{isAm ? 'የሕግ ማስያዎች እና የቀን መቁጠሪያ' : 'Legal Tools & Calculators'}</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">{isAm ? 'የደንበኛ ዳሽቦርድ' : 'Client Dashboard'}</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <strong className="text-xs font-mono font-bold text-white uppercase tracking-wider block">
              {t('footer_company_title')}
            </strong>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li><Link href="/about" className="hover:text-white transition-colors">{isAm ? 'ስለ ሊጋልሊንክ' : 'About LegalLink'}</Link></li>
              <li><Link href="/about#partnerships" className="hover:text-amber-300 text-amber-400 font-bold transition-colors">{isAm ? 'አጋርነት እና ለጋሾች' : 'Partnerships & Donors'}</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">{isAm ? 'የአገልግሎት ውል' : 'Terms of Service'}</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">{isAm ? 'የግላዊነት ፖሊሲ' : 'Privacy Policy'}</Link></li>
              <li><span className="text-slate-500">{isAm ? 'አዋጅ ቁጥር 1249/2021' : 'Proc. No. 1249/2021'}</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>{t('footer_rights')}</p>
          <p>{t('footer_disclaimer')}</p>
        </div>
      </div>
    </footer>
  );
}
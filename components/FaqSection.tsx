'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { RevealOnScroll } from '@/components/MotionPrimitives';
import { useLanguage } from '@/context/LanguageContext';
import { FAQ_ITEMS } from '@/data/homeContent';

export default function FaqSection() {
  const { language } = useLanguage();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <RevealOnScroll className="text-center space-y-2.5">
        <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EEF3FB] border border-[#D6E2F5] text-[11px] font-mono font-bold uppercase tracking-widest text-[#3B66B8]">
          {language === 'am' ? 'ተደጋጋሚ ጥያቄዎች' : 'COMMON QUESTIONS'}
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-[#182235]">
          {language === 'am'
            ? 'ለተደጋጋሚ ጥያቄዎች የተሰጡ መልሶች'
            : 'Answers to Frequently Asked Questions'}
        </h2>
      </RevealOnScroll>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openFaqIdx === idx;
          return (
            <div
              key={idx}
              className={`rounded-2xl border transition-colors ${
                isOpen
                  ? 'bg-[#F5F7FB] border-[#B8CCF0]'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="text-xs sm:text-sm font-bold text-[#182235]">
                  {language === 'am' ? item.q.am : item.q.en}
                </span>
                <Plus
                  className={`w-4 h-4 text-[#3B66B8] shrink-0 transition-transform duration-300 ${
                    isOpen ? 'rotate-45' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-all duration-300 ease-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-6 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-200/70 pt-3">
                    {language === 'am' ? item.a.am : item.a.en}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
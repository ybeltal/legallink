'use client';

import React, { useState } from 'react';
import { useScrollTelemetry } from '@/components/MotionPrimitives';
import { useLanguage } from '@/context/LanguageContext';

export function ScrollTelemetryTrigger() {
  useScrollTelemetry();
  return null;
}

export function BiText({ en, am }: { en: string; am: string }) {
  const { language } = useLanguage();
  return <>{language === 'am' ? am : en}</>;
}

export function TKey({ k }: { k: string }) {
  const { t } = useLanguage();
  const translate = t as (key: string) => string;
  return <>{translate(k)}</>;
}

export function HeroKineticTitle() {
  const { t } = useLanguage();
  const primaryWords = t('hero_title_1').trim().split(/\s+/).filter(Boolean);
  const accentWords = t('hero_title_2').trim().split(/\s+/).filter(Boolean);

  return (
    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-white drop-shadow-2xs">
      <span className="inline-flex flex-wrap justify-center lg:justify-start gap-x-3 gap-y-1">
        {primaryWords.map((word, idx) => (
          <span
            key={`p-${idx}`}
            className="ll-word-reveal"
            style={{ animationDelay: `${idx * 70}ms` }}
          >
            {word}
          </span>
        ))}
      </span>
      <br />
      <span className="inline-flex flex-wrap justify-center lg:justify-start gap-x-3 gap-y-1 text-amber-300">
        {accentWords.map((word, idx) => (
          <span
            key={`a-${idx}`}
            className="ll-word-reveal"
            style={{ animationDelay: `${(primaryWords.length + idx) * 70}ms` }}
          >
            {word}
          </span>
        ))}
      </span>
    </h1>
  );
}

export function SafeGuideImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHidden(true)}
      className={className}
      loading="lazy"
    />
  );
}
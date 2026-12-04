'use client';

import React, { useState } from 'react';
import {
  useScrollTelemetry,
  KineticHeadline,
} from '@/components/MotionPrimitives';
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
  return <KineticHeadline primaryText={t('hero_title_1')} accentText={t('hero_title_2')} />;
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
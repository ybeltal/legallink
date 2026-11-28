import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'LegalLink Ethiopia',
    short_name: 'LegalLink',
    description:
      'Find MOJ-verified Ethiopian advocates, draft bilingual legal forms on LexDraft, explore 122 federal proclamations, and access audio legal guides.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F7FB',
    theme_color: '#2E55A5',
    orientation: 'portrait',
    icons: [
      {
        src: '/logo.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/logo.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
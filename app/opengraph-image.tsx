import { ImageResponse } from 'next/og';

export const alt = 'LegalLink Ethiopia — Verified Advocates, Bilingual LexDraft & 122 Federal Laws';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background:
            'linear-gradient(135deg, #182235 0%, #2E55A5 48%, #5A88DA 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              fontSize: '32px',
              fontWeight: 900,
              letterSpacing: '-0.02em',
            }}
          >
            <span>LegalLink</span>
            <span
              style={{
                fontSize: '18px',
                padding: '6px 16px',
                borderRadius: '999px',
                background: 'rgba(255,255,255,0.18)',
                border: '1px solid rgba(255,255,255,0.35)',
                color: '#FDE68A',
              }}
            >
              Ethiopia
            </span>
          </div>

          <div
            style={{
              fontSize: '18px',
              fontWeight: 700,
              color: 'rgba(255,255,255,0.85)',
            }}
          >
            legallink-two.vercel.app
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: '64px',
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            The Future of Law in Ethiopia, Today.
          </div>
          <div
            style={{
              fontSize: '26px',
              color: 'rgba(255,255,255,0.9)',
              lineHeight: 1.4,
            }}
          >
            MOJ-Verified Advocates • Bilingual LexDraft Forms • LegalTalk Audio • 122 Federal Laws
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '16px',
            fontSize: '18px',
            fontWeight: 700,
          }}
        >
          <div
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              background: '#FFFFFF',
              color: '#182235',
            }}
          >
            Amharic & English
          </div>
          <div
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              background: 'rgba(255,255,255,0.16)',
              border: '1px solid rgba(255,255,255,0.3)',
            }}
          >
            Proclamation No. 1249/2021
          </div>
          <div
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              background: 'rgba(255,255,255,0.16)',
              border: '1px solid rgba(255,255,255,0.3)',
            }}
          >
            Diaspora Legal Hub
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
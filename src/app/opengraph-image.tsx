import { ImageResponse } from 'next/og';

// The picture shown when the site is shared in chats and social posts.
export const alt = 'WorkPulse: stop asking where the hours went';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const runtime = 'edge';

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
          background: '#FAFAF9',
          padding: '72px 80px',
          color: '#18181B',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <svg width="56" height="56" viewBox="0 0 32 32">
            <rect x="1" y="1" width="30" height="30" rx="9" fill="#1E1A13" stroke="#3A3326" />
            <path d="M5 17.5h6l2.2-6.5 3.6 12 2.6-8.5 1.6 3h6" fill="none" stroke="#E2B64E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 34, fontWeight: 700 }}>WorkPulse</div>
          <div style={{ fontSize: 24, color: '#5B5B63', marginLeft: 6 }}>by ValGrow Labs</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>Stop asking where</div>
          <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05 }}>the hours went.</div>
        </div>
        <svg width="1040" height="80" viewBox="0 0 1040 80">
          <path
            d="M0 44 H420 L440 44 L452 20 L470 74 L486 30 L494 44 H560 L600 44 L612 28 L626 62 L638 44 H1040"
            fill="none"
            stroke="#CF9424"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    size
  );
}

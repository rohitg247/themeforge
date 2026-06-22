// src/components/OrientationGate.jsx
// Shows a "Please Rotate" overlay in portrait mode.
// children are ALWAYS mounted — Crestron processor connection never drops on tilt.
// No framer-motion: all animations via Tailwind CSS keyframes (gate-* in tailwind.config.js).
// Standardized on the MC Hall gate (rotate icon turns 0°→90°, frosted glass + shimmer).

import { useState, useEffect } from 'react';

const ACCENT = 'var(--color-primary)';
const GLOW = 'color-mix(in srgb, var(--color-primary) 20%, transparent)';
const BADGE_BG = 'rgba(255,255,255,0.07)';
const BADGE_BORDER = 'color-mix(in srgb, var(--color-primary) 30%, transparent)';
const HEADING = 'rgba(220,235,252,0.93)';
const LABEL = 'rgba(160,190,230,0.70)';
const SUB = 'rgba(130,165,210,0.55)';

export default function OrientationGate({ children }) {
  const [isPortrait, setIsPortrait] = useState(() => window.matchMedia('(orientation: portrait)').matches);

  useEffect(() => {
    // Best-effort native lock — silently ignored in WKWebView if unsupported
    try {
      screen?.orientation?.lock('landscape').catch(() => {});
    } catch {}

    const mq = window.matchMedia('(orientation: portrait)');
    const handler = (e) => setIsPortrait(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <>
      {/* Always mounted — Crestron connection stays alive regardless of orientation */}
      {children}

      {isPortrait && (
        <div
          className="animate-gate-fade-in"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 28,
          }}
        >
          {/* L1 — Dark gradient base */}
          <div
            className="absolute inset-0 animate-gate-fade-in opacity-60"
            style={{
              background: 'linear-gradient(to bottom, rgba(10,14,28,0.60) 0%, rgba(10,14,28,0.96) 100%)',
            }}
          />

          {/* L2 — Frost blur */}
          <div
            className="absolute inset-0"
            style={{ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' }}
          />

          {/* L3 — Shimmer sweep */}
          <div
            className="absolute inset-0 pointer-events-none animate-gate-shimmer"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.14) 50%, transparent 100%)',
              mixBlendMode: 'overlay',
            }}
          />

          {/* L4 — Edge vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              opacity: 0.55,
              background: 'radial-gradient(ellipse 88% 88% at 50% 50%, transparent 38%, rgba(6,4,12,0.70) 100%)',
            }}
          />

          {/* L5 — Content */}
          <div className="relative z-10 flex flex-col items-center select-none animate-gate-reveal" style={{ gap: 26 }}>
            {/* Status badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '5px 14px 5px 10px',
                borderRadius: 100,
                border: `1px solid ${BADGE_BORDER}`,
                background: BADGE_BG,
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                boxShadow: '0 1px 12px rgba(0,0,0,0.22)',
              }}
            >
              <span
                className="animate-gate-dot-pulse"
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: ACCENT,
                  display: 'block',
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: '0.28em',
                  textTransform: 'uppercase',
                  color: LABEL,
                }}
              >
                Landscape Required
              </span>
            </div>

            {/* Rotate icon with ambient halo */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: 116,
                  height: 116,
                  background: `radial-gradient(circle, ${GLOW} 0%, transparent 72%)`,
                  filter: 'blur(16px)',
                }}
              />
              <div className="animate-gate-rotate" style={{ color: ACCENT }}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={64}
                  height={64}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x={5} y={2} width={14} height={20} rx={2} />
                  <path d="M17.5 2.5 A11 11 0 0 1 21 12" />
                  <polyline points="20,8.5 21,12 17.5,12" />
                </svg>
              </div>
            </div>

            {/* Heading */}
            <h2
              style={{
                fontSize: 'clamp(1.5rem, 4vw, 2.4rem)',
                fontWeight: 200,
                letterSpacing: '-0.025em',
                color: HEADING,
                lineHeight: 1,
                margin: 0,
                textShadow: '0 2px 28px rgba(0,0,0,0.35), 0 0 80px rgba(0,100,200,0.14)',
              }}
            >
              Please Rotate Your Device
            </h2>

            {/* Divider */}
            <div
              style={{
                width: 52,
                height: 1,
                background:
                  'linear-gradient(90deg, transparent, color-mix(in srgb, var(--color-primary) 35%, transparent), transparent)',
              }}
            />

            {/* Sub-label */}
            <p
              style={{
                fontSize: 10,
                fontWeight: 500,
                letterSpacing: '0.30em',
                textTransform: 'uppercase',
                color: SUB,
                margin: 0,
              }}
            >
              Rotate to landscape to continue
            </p>
          </div>
        </div>
      )}
    </>
  );
}

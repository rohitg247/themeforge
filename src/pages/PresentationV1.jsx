import { useState, useEffect } from 'react';
import { Tv2, Cable, Monitor, MonitorX } from 'lucide-react';
import { useDigitalJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';

// ── Pulse helper ───────────────────────────────────────────────────────────────
const sendPulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

// ── Cable cubby config ─────────────────────────────────────────────────────────
const CUBBIES = [
  { id: '1', label: 'Left Laptop'},
  { id: '2', label: 'Center Laptop'},
  { id: '3', label: 'Right Laptop'},
];

// ── StatusBadge ────────────────────────────────────────────────────────────────
const StatusBadge = ({ tone = 'idle', label }) => {
  const tones = {
    primary: { bg: 'color-mix(in srgb, var(--color-primary) 12%, transparent)', fg: 'var(--color-primary)', dot: 'var(--color-primary)', pulse: true },
    success: { bg: 'color-mix(in srgb, var(--color-success) 12%, transparent)', fg: 'var(--color-success)', dot: 'var(--color-success)', pulse: true },
    idle:    { bg: 'color-mix(in srgb, var(--color-text-light) 12%, transparent)', fg: 'var(--color-text-light)', dot: 'var(--color-text-light)', pulse: false },
  };
  const t = tones[tone] || tones.idle;
  return (
    <div
      className="inline-flex items-center gap-1.5 px-3 ipad:px-4 xl:px-5 py-1.5 ipad:py-2 xl:py-2 rounded-full text-xs ipad:text-sm xl:text-sm font-medium"
      style={{ backgroundColor: t.bg, color: t.fg }}
    >
      <span
        className={`w-2 h-2 rounded-full ${t.pulse ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: t.dot }}
      />
      {label}
    </div>
  );
};

// ── CubbyTile ──────────────────────────────────────────────────────────────────
const CubbyTile = ({ id, label, active, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative overflow-hidden w-full flex items-center gap-3 ipad:gap-4 xl:gap-5 px-5 ipad:px-6 xl:px-7 py-4 ipad:py-5 xl:py-6 rounded-xl border-2 transition-all duration-200 active:scale-[0.98] select-none touch-manipulation min-h-14 ipad:min-h-16 xl:min-h-20"
      style={{
        background: active
          ? 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)'
          : 'var(--color-bg)',
        borderColor: active ? 'transparent' : 'var(--color-border)',
        color: active ? '#ffffff' : 'var(--color-heading)',
        boxShadow: active
          ? '0 8px 20px -8px color-mix(in srgb, var(--color-primary) 35%, transparent)'
          : '0 1px 2px rgba(0,0,0,0.04)',
      }}
      aria-pressed={active}
    >
      {active && (
        <>
          <div className="absolute inset-0 pointer-events-none content-cubby-sheen" />
          <div
            className="absolute inset-x-0 top-0 h-[38%] pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.05), rgba(255,255,255,0.015), transparent)' }}
          />
        </>
      )}
      <Cable className="w-6 h-6 ipad:w-7 ipad:h-7 xl:w-8 xl:h-8 flex-shrink-0 relative z-10" />
      <div className="flex flex-col items-start flex-1 relative z-10">
        <span className="text-sm ipad:text-base xl:text-lg font-semibold leading-tight">{label}</span>
        <span
          className="text-xs ipad:text-xs xl:text-sm font-normal mt-0.5 opacity-80"
          style={{ color: active ? '#ffffff' : 'var(--color-text-light)' }}
        >
          {active ? 'Active' : 'Tap to select'}
        </span>
      </div>
      {active && (
        <span
          className="w-2.5 h-2.5 rounded-full animate-pulse flex-shrink-0 relative z-10"
          style={{ backgroundColor: '#ffffff' }}
        />
      )}
    </button>
  );
};

// ── PresentationPage ───────────────────────────────────────────────────────────
const PresentationPage = () => {
  const [activeCubby, setActiveCubby] = useState(null);

  const [displayPower] = useState(
    () => safeSessionStorage.getItem('sysDisplayPower') || 'on'
  );

  const heroConfig = ({
    on:  { icon: Monitor,  color: 'var(--color-success)',    glow: '0 0 28px color-mix(in srgb, var(--color-success) 22%, transparent)',    bg: 'color-mix(in srgb, var(--color-success) 14%, transparent)' },
    off: { icon: MonitorX, color: 'var(--color-danger-500)', glow: '0 0 28px color-mix(in srgb, var(--color-danger-500) 18%, transparent)', bg: 'color-mix(in srgb, var(--color-danger-500) 14%, transparent)' },
  })[displayPower] ?? { icon: Monitor, color: 'var(--color-text-light)', glow: 'none', bg: 'color-mix(in srgb, var(--color-text-light) 10%, transparent)' };
  const HeroIcon = heroConfig.icon;

  const [,, sendPresentationEnter] = useDigitalJoin(DIGITAL_JOINS.PAGE_PRESENTATION_ENTER);
  useEffect(() => { sendPulse(sendPresentationEnter); }, []);

  // Persist cubby selection
  useEffect(() => {
    safeSessionStorage.setItem('presentationActiveCubby', activeCubby || '');
  }, [activeCubby]);

  // Joins for each cubby
  const [, , sendCubby1] = useDigitalJoin(DIGITAL_JOINS.PRESENTATION_CABLE_CUBBY_1);
  const [, , sendCubby2] = useDigitalJoin(DIGITAL_JOINS.PRESENTATION_CABLE_CUBBY_2);
  const [, , sendCubby3] = useDigitalJoin(DIGITAL_JOINS.PRESENTATION_CABLE_CUBBY_3);

  const cubbySetters = { '1': sendCubby1, '2': sendCubby2,'3': sendCubby3, };

  const handleCubbySelect = (id) => {
    if (activeCubby === id) {
      setActiveCubby(null);
    } else {
      setActiveCubby(id);
      sendPulse(cubbySetters[id]);
    }
  };

  const activeCubbyLabel = activeCubby
    ? CUBBIES.find(c => c.id === activeCubby)?.label
    : null;

  const badge = activeCubbyLabel
    ? <StatusBadge tone="primary" label={`Source: ${activeCubbyLabel}`} />
    : <StatusBadge tone="idle" label="Idle" />;

  return (
    <div className="h-full w-full flex gap-6 ipad:gap-8 xl:gap-10 p-6 ipad:p-8 xl:p-10 overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>

      {/* ── Left: Display ──────────────────────────────────────────────────── */}
      <div className="w-2/5 flex flex-col">
        <Card className="flex-1 flex flex-col" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 mb-3 ipad:mb-4 xl:mb-5" style={{ color: 'var(--color-heading)' }}>
              <Tv2 className="w-5 h-5 ipad:w-6 ipad:h-6 xl:w-7 xl:h-7" style={{ color: 'var(--color-primary)' }} />
              <span>Display</span>
            </CardTitle>
            {badge}
          </CardHeader>
          <CardContent className="flex-1 flex flex-col items-center justify-center gap-3 ipad:gap-4 xl:gap-5">
            <div
              key={displayPower}
              className="p-4 ipad:p-5 xl:p-6 rounded-full transition-all duration-500 animate-fadeIn content-hero-breath"
              style={{ backgroundColor: heroConfig.bg, boxShadow: heroConfig.glow }}
            >
              <HeroIcon
                className="w-10 h-10 ipad:w-12 ipad:h-12 xl:w-14 xl:h-14 transition-all duration-500"
                style={{ color: heroConfig.color }}
              />
            </div>
            <div className="text-center">
              <p
                className="text-sm ipad:text-base xl:text-lg font-semibold transition-all duration-300"
                style={{ color: activeCubby ? 'var(--color-primary)' : 'var(--color-text-light)' }}
              >
                {activeCubby ? activeCubbyLabel : 'No Source Selected'}
              </p>
              {activeCubby && (
                <p className="text-xs ipad:text-sm mt-1" style={{ color: 'var(--color-text-light)' }}>
                  Active Source
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Right: Cable Cubbies ───────────────────────────────────────────── */}
      <div className="w-3/5 flex flex-col">
        <Card className="flex-1 flex flex-col" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
              <Cable className="w-5 h-5 ipad:w-6 ipad:h-6 xl:w-7 xl:h-7" style={{ color: 'var(--color-primary)' }} />
              <span>Source Selection</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center gap-3 ipad:gap-4 xl:gap-5">
            {CUBBIES.map(({ id, label }) => (
              <CubbyTile
                key={id}
                id={id}
                label={label}
                active={activeCubby === id}
                onClick={() => handleCubbySelect(id)}
              />
            ))}
          </CardContent>
        </Card>
      </div>

    </div>
  );
};

export default PresentationPage;

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Mic, MicOff, Phone, PhoneOff,
  Menu, Shield, MonitorUp, MonitorX, Cable, Camera, ZoomIn, ZoomOut,
  Wifi, WifiOff, Eye, EyeOff, Usb, X,
} from 'lucide-react';
import { useDigitalJoin, useAnalogJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
import DPad from '../components/ui/DPadV2'; // forked: 17 Pax DPad (directional hold + isTouchPanel props), differs from base
import Dialer from '../components/ui/Dialer';
import Button from '../components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';

// ── Shared helpers ─────────────────────────────────────────────────────────────

const sendPulse = (setFn) => {
  if (typeof setFn !== 'function') return;
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const useMaintainedJoin = (joinNumber) => {
  const [, , setJoin] = useDigitalJoin(joinNumber);
  return { press: () => setJoin(true), release: () => setJoin(false) };
};


// ── SelectedCubbyIndicator — clickable to reopen overlay ───────────────────────

const SelectedCubbyIndicator = ({ cubbyId, label, onClick }) => {
  if (!cubbyId) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 ipad:mt-2.5 w-full relative overflow-hidden flex items-center gap-3 px-4 ipad:px-5 py-3 ipad:py-3.5 rounded-xl border-2 transition-all duration-300 active:scale-[0.98] select-none touch-manipulation"
      style={{
        background: 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)',
        borderColor: 'color-mix(in srgb, var(--color-primary-200) 12%, var(--color-primary-700) 88%)',
        color: '#ffffff',
        boxShadow: '0 10px 22px -12px color-mix(in srgb, var(--color-primary) 24%, transparent), inset 0 1px 0 rgba(255,255,255,0.04)',
      }}
    >
      <div className="absolute inset-0 pointer-events-none content-cubby-sheen" />
      <div
        className="w-8 h-8 ipad:w-9 rounded-lg flex items-center justify-center flex-shrink-0 relative z-10"
        style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
      >
        <Cable className="w-4 h-4 ipad:w-5" />
      </div>
      <div className="flex flex-col flex-1 text-left relative z-10">
        <span className="text-xs font-semibold uppercase tracking-wide opacity-80">BYOD Source</span>
        <span className="text-sm ipad:text-base font-semibold">{label}</span>
      </div>
      <span className="w-2.5 h-2.5 rounded-full animate-pulse flex-shrink-0 relative z-10" style={{ backgroundColor: '#ffffff' }} />
      <span className="text-[10px] opacity-60 ml-1 relative z-10">(change)</span>
    </button>
  );
};

// ── PresetButton — left-to-right fill, mutually exclusive ─────────────────────

const PresetButton = ({ label, joinNumber, isActive, isSaving, isApplying, isLocked, onClick, onSave }) => {
  const [, , setJoin] = useDigitalJoin(joinNumber);
  const holdTimerRef  = useRef(null);
  const didSaveRef    = useRef(false);
  const isPressingRef = useRef(false);

  useEffect(() => {
    return () => {
      clearTimeout(holdTimerRef.current);
      if (isPressingRef.current) setJoin(false);
    };
  }, []);

  const handleDown = (e) => {
    e.preventDefault();
    if (isApplying || isSaving || isLocked) return;
    isPressingRef.current = true;
    didSaveRef.current = false;
    setJoin(true);
    holdTimerRef.current = setTimeout(() => {
      didSaveRef.current = true;
      onSave();
    }, 3000);
  };

  const handleUp = () => {
    if (!isPressingRef.current) return;
    isPressingRef.current = false;
    clearTimeout(holdTimerRef.current);
    setJoin(false);
    if (!didSaveRef.current) onClick();
    didSaveRef.current = false;
  };

  return (
    <div className="h-full flex flex-col">
      <button
        type="button"
        onPointerDown={handleDown}
        onPointerUp={handleUp}
        onPointerLeave={handleUp}
        disabled={isApplying || isSaving}
        className="relative w-full flex-1 flex items-center justify-center py-3 ipad:py-4 text-xs ipad:text-sm font-semibold min-h-10 ipad:min-h-11 rounded-xl border-2 overflow-hidden transition-all duration-200 select-none touch-manipulation"
        style={{
          background: isActive && !isApplying && !isSaving
            ? 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)'
            : 'var(--color-bg)',
          borderColor: isActive && !isApplying && !isSaving
            ? 'color-mix(in srgb, var(--color-primary-200) 12%, var(--color-primary-700) 88%)'
            : (isApplying || isSaving) ? 'transparent' : 'var(--color-border)',
          color: isActive || isApplying || isSaving ? '#ffffff' : 'var(--color-heading)',
          boxShadow: isActive && !isApplying && !isSaving
            ? '0 10px 22px -12px color-mix(in srgb, var(--color-primary) 24%, transparent), inset 0 1px 0 rgba(255,255,255,0.04)'
            : '0 1px 2px rgba(0,0,0,0.04)',
        }}
      >
        {isActive && !isApplying && !isSaving && (
          <div className="absolute inset-0 pointer-events-none content-cubby-sheen" />
        )}
        {/* Recall fill bar — plays during isApplying */}
        <div
          className="absolute inset-y-0 left-0 pointer-events-none"
          style={{
            width: isApplying ? '100%' : '0%',
            transition: isApplying ? 'width 2s ease-out' : 'none',
            background: 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)',
          }}
        />
        {/* Save fill bar — plays during isSaving */}
        <div
          className="absolute inset-y-0 left-0 pointer-events-none"
          style={{
            width: isSaving ? '100%' : '0%',
            transition: isSaving ? 'width 3s ease-out' : 'none',
            background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
          }}
        />

        {/* Top glaze when locked-in active */}
        {isActive && !isApplying && !isSaving && (
          <div
            className="absolute inset-x-0 top-0 h-[38%] pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.06), transparent)' }}
          />
        )}

        <span className="relative z-10">{label}</span>
      </button>

      {isApplying && (
        <p className="text-xs text-center mt-1.5" style={{ color: 'var(--color-text-light)' }}>
          Recalling preset...
        </p>
      )}
      {isSaving && (
        <p className="text-xs text-center mt-1.5" style={{ color: '#d97706' }}>
          Saving preset...
        </p>
      )}
    </div>
  );
};


// ── ShimmerSegmentedPair — Tracking/SelfView with shimmer bars ─────────────────

const ShimmerSegmentedPair = ({ label, isOn, onIcon: OnIcon, offIcon: OffIcon, onClickOn, onClickOff }) => {
  return (
    <div
      className={`flex flex-col gap-2 ipad:gap-3 p-3 ipad:p-4 xl:p-5 rounded-xl border-2 transition-all duration-300 ${isOn ? 'tracking-bar-on' : 'tracking-bar-off'}`}
    >
      <div className="flex items-center justify-between">
        <p
          className="text-xs ipad:text-sm xl:text-base font-semibold uppercase tracking-wide"
          style={{ color: isOn ? 'var(--color-primary)' : 'var(--color-text-light)' }}
        >
          {label}
        </p>
        {isOn && (
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: 'var(--color-primary)' }}
          />
        )}
      </div>
      <div className="flex gap-2 ipad:gap-3">
        <Button
          variant={isOn ? 'primary' : 'secondary'}
          size="sm"
          onClick={onClickOn}
          className="flex-1 flex items-center justify-center gap-1.5 ipad:gap-2 py-2.5 ipad:py-3 xl:py-4 text-xs ipad:text-sm xl:text-base font-semibold min-h-10 ipad:min-h-11 xl:min-h-12"
        >
          <OnIcon className="w-4 h-4 ipad:w-5 ipad:h-5 xl:w-6 xl:h-6" />
          <span>On</span>
        </Button>
        <Button
          variant={!isOn ? 'danger' : 'secondary'}
          size="sm"
          onClick={onClickOff}
          className="flex-1 flex items-center justify-center gap-1.5 ipad:gap-2 py-2.5 ipad:py-3 xl:py-4 text-xs ipad:text-sm xl:text-base font-semibold min-h-10 ipad:min-h-11 xl:min-h-12"
        >
          <OffIcon className="w-4 h-4 ipad:w-5 ipad:h-5 xl:w-6 xl:h-6" />
          <span>Off</span>
        </Button>
      </div>
    </div>
  );
};

// ── ZoomButton (maintained hold) ───────────────────────────────────────────────

const ZoomButton = ({ icon: Icon, label, press, release }) => {
  const [held, setHeld] = useState(false);

  const handleDown = () => { setHeld(true); press(); };
  const handleUp = () => { setHeld(false); release(); };

  return (
    <button
      type="button"
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerLeave={handleUp}
      className={`flex items-center justify-center gap-1 ipad:gap-1.5 xl:gap-2 w-full px-2.5 ipad:px-3 xl:px-4 py-2.5 ipad:py-3 xl:py-4 border-2 rounded-lg ipad:rounded-xl xl:rounded-xl font-semibold text-xs ipad:text-sm xl:text-base min-h-10 ipad:min-h-11 xl:min-h-12 select-none transition-all duration-100 touch-manipulation ${held ? 'scale-[0.97]' : 'active:scale-95'}`}
      style={{
        backgroundColor: held ? 'var(--color-primary)' : 'var(--color-bg-secondary)',
        borderColor: held ? 'var(--color-primary)' : 'var(--color-border)',
        color: held ? 'white' : 'var(--color-primary)',
        boxShadow: held
          ? 'inset 0 2px 4px color-mix(in srgb, black 25%, transparent)'
          : '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      <Icon className="w-4 h-4 ipad:w-5 ipad:h-5 xl:w-6 xl:h-6" strokeWidth={2} />
      <span className="hidden ipad:inline">{label}</span>
    </button>
  );
};

// ── CameraShimmerButton — with 20% sheen ───────────────────────────────────────

const CameraShimmerButton = ({ label, icon: Icon, isActive, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative overflow-hidden py-2 ipad:py-2.5 xl:py-3 text-xs font-semibold flex flex-col items-center gap-0.5 ipad:gap-1 min-h-10 ipad:min-h-11 xl:min-h-12 rounded-xl transition-all duration-200 active:scale-[0.97] select-none touch-manipulation"
      style={{
        background: isActive
          ? 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)'
          : 'var(--color-bg)',
        color: isActive ? '#ffffff' : 'var(--color-heading)',
        boxShadow: isActive
          ? '0 10px 22px -12px color-mix(in srgb, var(--color-primary) 24%, transparent), inset 0 1px 0 rgba(255,255,255,0.04)'
          : '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      {isActive && (
        <>
          <div className="absolute inset-0 pointer-events-none content-cubby-sheen" />
          <div
            className="absolute inset-x-0 top-0 h-[38%] pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgba(255,255,255,0.05), rgba(255,255,255,0.015), transparent)',
            }}
          />
        </>
      )}
      <Icon className="w-4 h-4 ipad:w-4 ipad:h-4 xl:w-5 xl:h-5 relative z-10" />
      <span className="relative z-10">{label}</span>
    </button>
  );
};

// ── BYOD CubbyTile — with 20% sheen (for overlay) ─────────────────────────────

const BYODCubbyTile = ({ id, label, active, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="relative overflow-hidden w-full flex items-center gap-3 ipad:gap-4 px-5 ipad:px-6 py-4 ipad:py-5 rounded-xl border-2 transition-all duration-300 active:scale-[0.98] select-none touch-manipulation min-h-14 ipad:min-h-16"
      style={{
        background: active
          ? 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)'
          : 'var(--color-bg)',
        borderColor: active
          ? 'color-mix(in srgb, var(--color-primary-200) 12%, var(--color-primary-700) 88%)'
          : 'var(--color-border)',
        color: active ? '#ffffff' : 'var(--color-heading)',
        boxShadow: active
          ? '0 10px 22px -12px color-mix(in srgb, var(--color-primary) 24%, transparent), inset 0 1px 0 rgba(255,255,255,0.04)'
          : '0 1px 2px rgba(0,0,0,0.04)',
      }}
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
      <Cable className="w-6 h-6 ipad:w-7 ipad:h-7 flex-shrink-0 relative z-10" />
      <div className="flex flex-col items-start flex-1 relative z-10">
        <span className="text-sm ipad:text-base font-semibold leading-tight">{label}</span>
        <span className="text-xs font-normal mt-0.5" style={{ color: active ? 'rgba(255,255,255,0.78)' : 'var(--color-text-light)' }}>
          {active ? 'Selected' : 'Tap to select'}
        </span>
      </div>
      {active && (
        <span className="w-2.5 h-2.5 rounded-full animate-pulse flex-shrink-0 relative z-10" style={{ backgroundColor: '#ffffff' }} />
      )}
    </button>
  );
};


// ── Sub-page A: VC Dialer (2-column layout) ────────────────────────────────────

const VCDialerPage = () => {
  const [webexMicOn, setWebexMicOn] = useState(
    () => safeSessionStorage.getItem('vcWebexMicOn') === 'true'
  );
  const [privacyOn, setPrivacyOn] = useState(
    () => safeSessionStorage.getItem('vcPrivacyOn') === 'true'
  );


  const [, setWebexMicLevel] = useAnalogJoin(ANALOG_JOINS.VC_WEBEX_MIC);
  const [, , sendBack]       = useDigitalJoin(DIGITAL_JOINS.VC_BACK);
  const [, , sendMenu]       = useDigitalJoin(DIGITAL_JOINS.VC_MENU);
  const [, , sendDpadOk]     = useDigitalJoin(DIGITAL_JOINS.VC_DPAD_OK);
  const [, , sendStarSix]    = useDigitalJoin(DIGITAL_JOINS.VC_STAR_SIX);
  const [, setPrivacyLevel]  = useAnalogJoin(ANALOG_JOINS.VC_PRIVACY_ANALOG);

  const dpadUp    = useMaintainedJoin(DIGITAL_JOINS.VC_DPAD_UP);
  const dpadDown  = useMaintainedJoin(DIGITAL_JOINS.VC_DPAD_DOWN);
  const dpadLeft  = useMaintainedJoin(DIGITAL_JOINS.VC_DPAD_LEFT);
  const dpadRight = useMaintainedJoin(DIGITAL_JOINS.VC_DPAD_RIGHT);

  const handleDirDown = (dir) => {
    const map = { up: dpadUp.press, down: dpadDown.press, left: dpadLeft.press, right: dpadRight.press };
    map[dir]?.();
  };
  const handleDirUp = (dir) => {
    const map = { up: dpadUp.release, down: dpadDown.release, left: dpadLeft.release, right: dpadRight.release };
    map[dir]?.();
  };

  const handleWebexMic = () => {
    const next = !webexMicOn;
    setWebexMicOn(next);
    safeSessionStorage.setItem('vcWebexMicOn', String(next));
    setWebexMicLevel(next ? 1 : 0);
  };

  const handleStarSix = () => sendPulse(sendStarSix);

  const handlePrivacy = () => {
    const next = !privacyOn;
    setPrivacyOn(next);
    safeSessionStorage.setItem('vcPrivacyOn', String(next));
    setPrivacyLevel(next ? 1 : 0);
  };

  return (
    <div className="flex gap-4 ipad:gap-6 xl:gap-8 flex-1 min-h-0 overflow-hidden">

      {/* Column 1 — Back+*6 row (top) + DPad + 3 buttons (bottom) */}
      <div className="flex flex-col gap-3 ipad:gap-4 min-h-0" style={{ width: '40%' }}>

        {/* Back + *6 row */}
        <div className="flex gap-2 ipad:gap-3 flex-shrink-0">
          <Button
            variant="secondary"
            size="md"
            onClick={() => sendPulse(sendBack)}
            className="flex-1 py-3 ipad:py-4 flex items-center justify-center gap-2 text-xs ipad:text-sm font-semibold min-h-11 ipad:min-h-12"
          >
            <ArrowLeft className="w-4 h-4 ipad:w-5 ipad:h-5" />
            <span>Back</span>
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={handleStarSix}
            className="flex-1 py-3 ipad:py-4 flex items-center justify-center gap-2 text-xs ipad:text-sm font-semibold min-h-11 ipad:min-h-12"
          >
            <span>Webex Mute/Unmute</span>
          </Button>
        </div>

        {/* DPad — scaled ~2× via isTouchPanel */}
        <div className="flex-1 flex items-center justify-center min-h-0">
          <DPad
            onDirectionDown={handleDirDown}
            onDirectionUp={handleDirUp}
            onCenterPress={() => sendPulse(sendDpadOk)}
            isTouchPanel={true}
          />
        </div>

        {/* 3 buttons stacked */}
        <div className="flex flex-col gap-2 ipad:gap-3 flex-shrink-0">
          <Button
            variant="secondary"
            size="md"
            onClick={() => sendPulse(sendMenu)}
            className="w-full py-3 ipad:py-4 flex items-center justify-center gap-2 text-xs ipad:text-sm font-semibold min-h-11 ipad:min-h-12"
          >
            <Menu className="w-4 h-4 ipad:w-5 ipad:h-5" />
            <span>Menu</span>
          </Button>
          <Button
            variant={webexMicOn ? 'danger' : 'success'}
            size="md"
            onClick={handleWebexMic}
            className="w-full py-3 ipad:py-4 flex items-center justify-center gap-2 text-xs ipad:text-sm font-semibold min-h-11 ipad:min-h-12"
          >
            {webexMicOn ? <MicOff className="w-4 h-4 ipad:w-5 ipad:h-5" /> : <Mic className="w-4 h-4 ipad:w-5 ipad:h-5" />}
            <span>VC Mic {webexMicOn ? 'Muted' : 'On'}</span>
          </Button>
          <Button
            variant={privacyOn ? 'primary' : 'secondary'}
            size="md"
            onClick={handlePrivacy}
            className="w-full py-3 ipad:py-4 flex items-center justify-center gap-2 text-xs ipad:text-sm font-semibold min-h-11 ipad:min-h-12"
          >
            <Shield className="w-4 h-4 ipad:w-5 ipad:h-5" />
            <span>Privacy {privacyOn ? 'On' : 'Off'}</span>
          </Button>
        </div>
      </div>

      {/* Column 2 — Dialer keypad */}
      <div className="flex flex-col min-h-0 overflow-hidden" style={{ width: '60%' }}>
        <Dialer />
      </div>

    </div>
  );
};

const CONTENT_CUBBIES = [
  { id: '1', label: 'Left Laptop',  join: DIGITAL_JOINS.VC_CONTENT_LEFT_LAPTOP },
  { id: '2', label: 'Center Laptop', join: DIGITAL_JOINS.VC_CONTENT_CENTER_LAPTOP },
  { id: '3', label: 'Right Laptop', join: DIGITAL_JOINS.VC_CONTENT_RIGHT_LAPTOP },
];

const ContentCubbyTile = ({ id, label, active, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="relative overflow-hidden w-full flex items-center gap-3 ipad:gap-4 xl:gap-5 px-5 ipad:px-6 xl:px-7 py-4 ipad:py-5 xl:py-6 rounded-xl transition-all duration-300 active:scale-[0.98] select-none touch-manipulation min-h-14 ipad:min-h-16 xl:min-h-20"
      style={{
        background: active
          ? 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)'
          : 'var(--color-bg)',
        borderColor: active
          ? 'color-mix(in srgb, var(--color-primary-200) 12%, var(--color-primary-700) 88%)'
          : 'var(--color-border)',
        color: active ? '#ffffff' : 'var(--color-heading)',
        boxShadow: active
          ? '0 10px 22px -12px color-mix(in srgb, var(--color-primary) 24%, transparent), inset 0 1px 0 rgba(255,255,255,0.04)'
          : '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      {active && (
        <>
          {/* Subtle animated sheen */}
          <div className="absolute inset-0 pointer-events-none content-cubby-sheen" />

          {/* Soft top glaze */}
          <div
            className="absolute inset-x-0 top-0 h-[38%] pointer-events-none"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255,255,255,0.05), rgba(255,255,255,0.015), transparent)',
            }}
          />
        </>
      )}

      <Cable className="w-6 h-6 ipad:w-7 ipad:h-7 xl:w-8 xl:h-8 flex-shrink-0 relative z-10" />

      <div className="flex flex-col items-start flex-1 relative z-10">
        <span className="text-sm ipad:text-base xl:text-lg font-semibold leading-tight">
          {label}
        </span>
        <span
          className="text-xs ipad:text-xs xl:text-sm font-normal mt-0.5"
          style={{ color: active ? 'rgba(255,255,255,0.78)' : 'var(--color-text-light)' }}
        >
          {active ? 'Selected source' : 'Tap to select'}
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

const ContentSharingPage = () => {
  const [sharingActive, setSharingActive] = useState(
    () => safeSessionStorage.getItem('vcSharingActive') === 'true'
  );
  const [sharingStopped, setSharingStopped] = useState(
    () => safeSessionStorage.getItem('vcSharingStopped') === 'true'
  );
  const [activeContentCubby, setActiveContentCubby] = useState(
    () => safeSessionStorage.getItem('vcContentCubby') || null
  );

  const [, , sendShare] = useDigitalJoin(DIGITAL_JOINS.VC_SHARE_CONTENT);
  const [, , sendStop] = useDigitalJoin(DIGITAL_JOINS.VC_STOP_CONTENT);
  const [, , sendContentCubbyLeft] = useDigitalJoin(DIGITAL_JOINS.VC_CONTENT_LEFT_LAPTOP);
  const [, , sendContentCubbyCenter] = useDigitalJoin(DIGITAL_JOINS.VC_CONTENT_CENTER_LAPTOP);
  const [, , sendContentCubbyRight] = useDigitalJoin(DIGITAL_JOINS.VC_CONTENT_RIGHT_LAPTOP);

  useEffect(() => {
    safeSessionStorage.setItem('vcContentCubby', activeContentCubby || '');
  }, [activeContentCubby]);

  const contentSenders = {
    '1': sendContentCubbyLeft,
    '2': sendContentCubbyCenter,
    '3': sendContentCubbyRight,
  };

  const handleShare = () => {
    setSharingActive(true);
    setSharingStopped(false);
    safeSessionStorage.setItem('vcSharingActive', 'true');
    safeSessionStorage.setItem('vcSharingStopped', 'false');
    sendPulse(sendShare);
  };

  const handleStop = () => {
    setSharingActive(false);
    setSharingStopped(true);
    setActiveContentCubby(null);
    safeSessionStorage.setItem('vcSharingActive', 'false');
    safeSessionStorage.setItem('vcSharingStopped', 'true');
    sendPulse(sendStop);
  };

  const handleContentCubbySelect = (id) => {
    setActiveContentCubby(id);
    sendPulse(contentSenders[id]);
  };

  const heroState = sharingActive ? 'sharing' : sharingStopped ? 'stopped' : 'idle';

  const heroConfig = {
    sharing: {
      icon: MonitorUp,
      iconColor: 'var(--color-success)',
      glowBg: 'color-mix(in srgb, var(--color-success) 14%, transparent)',
      glowShadow: '0 0 32px color-mix(in srgb, var(--color-success) 22%, transparent)',
      title: 'Sharing Active',
      subtitle: 'Content is being shared',
      barColor: 'var(--color-success)',
      barWidth: '100%',
    },
    stopped: {
      icon: MonitorX,
      iconColor: 'var(--color-danger-500)',
      glowBg: 'color-mix(in srgb, var(--color-danger-500) 14%, transparent)',
      glowShadow: '0 0 32px color-mix(in srgb, var(--color-danger-500) 18%, transparent)',
      title: 'Sharing Stopped',
      subtitle: 'No content is being shared',
      barColor: 'var(--color-danger-500)',
      barWidth: '100%',
    },
    idle: {
      icon: MonitorUp,
      iconColor: 'var(--color-text-light)',
      glowBg: 'color-mix(in srgb, var(--color-text-light) 10%, transparent)',
      glowShadow: 'none',
      title: 'Ready to Share',
      subtitle: 'Select share content to begin',
      barColor: 'transparent',
      barWidth: '0%',
    },
  }[heroState];

  const HeroIcon = heroConfig.icon;

  return (
    <div className="flex gap-4 ipad:gap-6 xl:gap-8 flex-1 min-h-0 overflow-hidden">

      {/* Left Card — Sharing Controls */}
      <Card
        className="w-2/5 flex flex-col min-h-0"
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
            <MonitorUp className="w-5 h-5 ipad:w-6 ipad:h-6" style={{ color: 'var(--color-primary)' }} />
            <span>Sharing Content</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col items-center justify-center gap-4 ipad:gap-5">

          {/* State-driven hero icon */}
          <div
            key={heroState}
            className="p-5 ipad:p-6 xl:p-8 rounded-full transition-all duration-500 animate-fadeIn content-hero-breath"
            style={{
              backgroundColor: heroConfig.glowBg,
              boxShadow: heroConfig.glowShadow,
            }}
          >
            <HeroIcon
              className="w-12 h-12 ipad:w-16 ipad:h-16 xl:w-20 xl:h-20 transition-all duration-500"
              style={{ color: heroConfig.iconColor }}
            />
          </div>

          <div className="text-center">
            <p
              key={`${heroState}-title`}
              className="text-sm ipad:text-base xl:text-lg font-semibold transition-all duration-300 animate-fadeIn"
              style={{ color: heroConfig.iconColor }}
            >
              {heroConfig.title}
            </p>
            <p
              key={`${heroState}-subtitle`}
              className="text-xs ipad:text-sm mt-1 transition-all duration-300 animate-fadeIn"
              style={{ color: 'var(--color-text-light)' }}
            >
              {heroConfig.subtitle}
            </p>
          </div>

          {/* Share / Stop buttons */}
          <div className="w-full flex flex-col gap-3 ipad:gap-4">
            <Button
              variant={sharingActive ? 'success' : 'secondary'}
              size="lg"
              onClick={handleShare}
              className="w-full py-4 ipad:py-5 xl:py-6 flex items-center justify-center gap-2 ipad:gap-3 text-sm ipad:text-base xl:text-lg font-semibold min-h-14 ipad:min-h-16 xl:min-h-18 transition-all duration-300"
            >
              <MonitorUp className="w-5 h-5 ipad:w-6 ipad:h-6 xl:w-7 xl:h-7 transition-all duration-300" />
              <span>Share Content</span>
            </Button>

            <Button
              variant={sharingStopped ? 'danger' : 'secondary'}
              size="lg"
              onClick={handleStop}
              className="w-full py-4 ipad:py-5 xl:py-6 flex items-center justify-center gap-2 ipad:gap-3 text-sm ipad:text-base xl:text-lg font-semibold min-h-14 ipad:min-h-16 xl:min-h-18 transition-all duration-300"
            >
              <MonitorX className="w-5 h-5 ipad:w-6 ipad:h-6 xl:w-7 xl:h-7 transition-all duration-300" />
              <span>Stop Content</span>
            </Button>
          </div>

          {/* Status bar */}
          <div
            className="w-3/4 rounded-full h-2.5 ipad:h-3 overflow-hidden"
            style={{ backgroundColor: 'color-mix(in srgb, var(--color-text-light) 14%, transparent)' }}
          >
            <div
              className="h-full rounded-full content-status-fill"
              style={{
                width: heroConfig.barWidth,
                backgroundColor: heroConfig.barColor,
                boxShadow: heroState !== 'idle'
                  ? `0 0 12px ${heroConfig.barColor}`
                  : 'none',
              }}
            />
          </div>

        </CardContent>
      </Card>

      {/* Right Card — Source Selection */}
      <Card
        className="flex-1 flex flex-col min-h-0"
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
            <Cable className="w-5 h-5 ipad:w-6 ipad:h-6" style={{ color: 'var(--color-primary)' }} />
            <span>Source Selection</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col justify-center gap-3 ipad:gap-4 xl:gap-5">
          {CONTENT_CUBBIES.map(({ id, label }) => (
            <ContentCubbyTile
              key={id}
              id={id}
              label={label}
              active={activeContentCubby === id}
              onClick={() => handleContentCubbySelect(id)}
            />
          ))}
        </CardContent>
      </Card>

    </div>
  );
};

// ── Sub-page C: Camera — updated with all fixes ───────────────────────────────

const CameraPage = () => {
  const [byodOn, setByodOn] = useState(() => safeSessionStorage.getItem('vcByodOn') === 'true');
  const [byodOverlayOpen, setByodOverlayOpen] = useState(false);
  const [byodCubby, setByodCubby] = useState(null);
  const [selectedCamera, setSelectedCamera] = useState(() => safeSessionStorage.getItem('vcSelectedCamera') || 'left');

  // Tracking & Self View state
  const [trackingOn, setTrackingOn] = useState(() => safeSessionStorage.getItem('vcTrackingOn') === 'true');
  const [selfViewOn, setSelfViewOn] = useState(() => safeSessionStorage.getItem('vcSelfViewOn') === 'true');

  // Presets state (mutually exclusive)
  const [activePreset, setActivePreset] = useState(() => parseInt(safeSessionStorage.getItem('vcActivePreset')) || null);
  const [applyingPreset, setApplyingPreset] = useState(null);
  const [savingPreset, setSavingPreset] = useState(null);

  // PTZ — single set of joins; backend routes to active camera
  const camUp     = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_UP);
  const camDown   = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_DOWN);
  const camLeft   = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_LEFT);
  const camRight  = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_RIGHT);
  const camZoomIn = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_ZOOM_IN);
  const camZoomOut= useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_ZOOM_OUT);

  const handleDirDown = (dir) => {
    const map = { up: camUp.press, down: camDown.press, left: camLeft.press, right: camRight.press };
    map[dir]?.();
  };
  const handleDirUp = (dir) => {
    const map = { up: camUp.release, down: camDown.release, left: camLeft.release, right: camRight.release };
    map[dir]?.();
  };

  // Camera source selection joins
  const [, , sendCamLeft]   = useDigitalJoin(DIGITAL_JOINS.VC_CAM_LEFT);
  const [, , sendCamCenter] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_CENTER);
  const [, , sendCamRight]  = useDigitalJoin(DIGITAL_JOINS.VC_CAM_RIGHT);

  // Camera D-pad OK
  const [, , sendCamDpadOk] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_DPAD_OK);

  // Tracking + self view
  const [, , sendTrackOn] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_TRACKING_ON);
  const [, , sendTrackOff] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_TRACKING_OFF);
  const [, , sendSelfViewOn] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_SELF_VIEW_ON);
  const [, , sendSelfViewOff] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_SELF_VIEW_OFF);

  // BYOD cubby joins
  const [, , sendByod1] = useDigitalJoin(DIGITAL_JOINS.VC_BYOD_LEFT_LAPTOP);
  const [, , sendByod2] = useDigitalJoin(DIGITAL_JOINS.VC_BYOD_RIGHT_LAPTOP);
  const byodSenders = { '1': sendByod1, '2': sendByod2 };

  // BYOD on/off analog join
  const [, setByodLevel] = useAnalogJoin(ANALOG_JOINS.VC_BYOD);

  const BYOD_CUBBIES = [
    { id: '1', label: 'Left Laptop',  join: DIGITAL_JOINS.VC_BYOD_LEFT_LAPTOP },
    { id: '2', label: 'Right Laptop', join: DIGITAL_JOINS.VC_BYOD_RIGHT_LAPTOP },
  ];

  const handleByodToggle = () => {
    const next = !byodOn;
    setByodOn(next);
    safeSessionStorage.setItem('vcByodOn', String(next));
    setByodLevel(next ? 1 : 0);
    if (next) {
      setByodOverlayOpen(true);
    } else {
      setByodOverlayOpen(false);
      setByodCubby(null);
      safeSessionStorage.setItem('vcByodCubby', '');
    }
  };

  // FIX: Can update cubby without turning BYOD off, no auto-close
  const handleByodCubbySelect = (id) => {
    if (byodCubby === id) {
      setByodCubby(null);
      safeSessionStorage.setItem('vcByodCubby', '');
    } else {
      setByodCubby(id);
      safeSessionStorage.setItem('vcByodCubby', id);
      sendPulse(byodSenders[id]);
    }
    // REMOVED: setByodOverlayOpen(false);
  };

  const handleCameraLeft = () => {
    setSelectedCamera('left');
    safeSessionStorage.setItem('vcSelectedCamera', 'left');
    sendPulse(sendCamLeft);
  };
  const handleCameraCenter = () => {
    setSelectedCamera('center');
    safeSessionStorage.setItem('vcSelectedCamera', 'center');
    sendPulse(sendCamCenter);
  };
  const handleCameraRight = () => {
    setSelectedCamera('right');
    safeSessionStorage.setItem('vcSelectedCamera', 'right');
    sendPulse(sendCamRight);
  };

  // Preset recall — short tap; clears active state after animation (presets are momentary)
  const handlePresetPress = (presetNum) => {
    if (applyingPreset !== null || savingPreset !== null) return;
    setApplyingPreset(presetNum);
    setTimeout(() => {
      setActivePreset(null);
      safeSessionStorage.removeItem('vcActivePreset');
      setApplyingPreset(null);
    }, 3000);
  };

  // Preset save — long hold (3s); clears active state after animation
  const handlePresetSave = (presetNum) => {
    if (savingPreset !== null || applyingPreset !== null) return;
    setSavingPreset(presetNum);
    setTimeout(() => {
      setActivePreset(null);
      safeSessionStorage.removeItem('vcActivePreset');
      setSavingPreset(null);
    }, 3000);
  };

  const handleTrackingOn = () => {
    setTrackingOn(true);
    safeSessionStorage.setItem('vcTrackingOn', 'true');
    sendPulse(sendTrackOn);
  };

  const handleTrackingOff = () => {
    setTrackingOn(false);
    safeSessionStorage.setItem('vcTrackingOn', 'false');
    sendPulse(sendTrackOff);
  };

  const handleSelfViewOn = () => {
    setSelfViewOn(true);
    safeSessionStorage.setItem('vcSelfViewOn', 'true');
    sendPulse(sendSelfViewOn);
  };

  const handleSelfViewOff = () => {
    setSelfViewOn(false);
    safeSessionStorage.setItem('vcSelfViewOn', 'false');
    sendPulse(sendSelfViewOff);
  };

  const PRESET_JOINS = [
    DIGITAL_JOINS.VC_CAM_PRESET_1, DIGITAL_JOINS.VC_CAM_PRESET_2,
    DIGITAL_JOINS.VC_CAM_PRESET_3, DIGITAL_JOINS.VC_CAM_PRESET_4,
    DIGITAL_JOINS.VC_CAM_PRESET_5, DIGITAL_JOINS.VC_CAM_PRESET_6,
  ];

  const byodCubbyLabel = byodCubby ? BYOD_CUBBIES.find(c => c.id === byodCubby)?.label : null;

  return (
    <div className="flex gap-4 ipad:gap-6 xl:gap-8 flex-1 min-h-0 overflow-hidden">

      {/* Left Card — PTZ, DPad, Zoom, BYOD */}
      <Card
        className="w-2/5 flex flex-col min-h-0 relative overflow-hidden"
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <CardContent className="flex-1 flex flex-col gap-2 ipad:gap-3 min-h-0 relative">

          {/* Top row: 3 camera buttons with 20% sheen */}
          <div className="grid grid-cols-3 gap-1.5 ipad:gap-2 xl:gap-3 flex-shrink-0">
            <CameraShimmerButton
              label="Left"
              icon={Camera}
              isActive={selectedCamera === 'left'}
              onClick={handleCameraLeft}
            />
            <CameraShimmerButton
              label="Center"
              icon={Camera}
              isActive={selectedCamera === 'center'}
              onClick={handleCameraCenter}
            />
            <CameraShimmerButton
              label="Right"
              icon={Camera}
              isActive={selectedCamera === 'right'}
              onClick={handleCameraRight}
            />
          </div>

          {/* DPad */}
          <div className="flex-1 flex items-center justify-center min-h-0 relative">
            <DPad
              onDirectionDown={handleDirDown}
              onDirectionUp={handleDirUp}
              onCenterPress={() => sendPulse(sendCamDpadOk)}
              isTouchPanel={false}
              sizeMultiplier={1.40}
            />

            {/* Tracking-on overlay */}
            {trackingOn && (
              <div className="absolute inset-0 z-30 rounded-xl flex items-center justify-center tracking-panel-on pointer-events-auto">
                <div className="text-center">
                  <Wifi className="w-10 h-10 ipad:w-12 ipad:h-12 mx-auto mb-2 animate-pulse" style={{ color: 'var(--color-primary)' }} />
                  <p className="text-sm ipad:text-base font-semibold" style={{ color: 'var(--color-primary)' }}>Auto-Tracking Active</p>
                  <p className="text-xs ipad:text-sm mt-1" style={{ color: 'var(--color-text-light)' }}>Manual PTZ disabled</p>
                </div>
              </div>
            )}
          </div>

          {/* Zoom row */}
          <div className={`grid grid-cols-2 gap-1.5 ipad:gap-2 xl:gap-3 flex-shrink-0 transition-opacity duration-300 ${trackingOn ? 'opacity-30 pointer-events-none' : ''}`}>
            <ZoomButton icon={ZoomIn} label="Zoom In" {...camZoomIn} />
            <ZoomButton icon={ZoomOut} label="Zoom Out" {...camZoomOut} />
          </div>

          {/* BYOD button — always accessible */}
          <div className="flex-shrink-0 relative z-40">
            <Button
              variant={byodOn ? 'success' : 'secondary'}
              size="md"
              onClick={handleByodToggle}
              aria-pressed={byodOn}
              className="w-full py-2.5 ipad:py-3 xl:py-4 flex items-center justify-center gap-2 text-xs ipad:text-sm xl:text-base font-semibold min-h-10 transition-all duration-200"
            >
              <Usb className="w-4 h-4 ipad:w-5 xl:w-6" />
              <span>BYOD {byodOn ? 'On' : 'Off'}</span>
            </Button>

            {/* Clickable active cubby indicator */}
            {byodOn && byodCubby && !byodOverlayOpen && (
              <SelectedCubbyIndicator
                cubbyId={byodCubby}
                label={byodCubbyLabel}
                onClick={() => setByodOverlayOpen(true)}
              />
            )}
          </div>

        </CardContent>

        {/* BYOD inline overlay — covers full card (absolute relative to Card) */}
        {byodOverlayOpen && (
          <div
            className="absolute inset-0 z-50 flex flex-col p-4 ipad:p-5 animate-fadeIn"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--color-bg-secondary) 97%, transparent)',
              backdropFilter: 'blur(12px)',
            }}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setByodOverlayOpen(false)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 hover:opacity-80"
              style={{
                backgroundColor: 'var(--color-bg)',
                color: 'var(--color-text-light)',
              }}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex-1 flex flex-col items-center justify-center gap-4">
              <div className="p-4 rounded-full" style={{ backgroundColor: 'color-mix(in srgb, var(--color-primary) 12%, transparent)' }}>
                <Usb className="w-10 h-10" style={{ color: 'var(--color-primary)' }} />
              </div>
              <div className="text-center">
                <p className="text-base font-bold" style={{ color: 'var(--color-heading)' }}>Select BYOD Source</p>
                <p className="text-xs mt-1" style={{ color: 'var(--color-text-light)' }}>Choose a cable cubby</p>
              </div>

              <div className="w-full flex flex-col gap-3 max-w-xs">
                {BYOD_CUBBIES.map((cubby) => (
                  <BYODCubbyTile
                    key={cubby.id}
                    id={cubby.id}
                    label={cubby.label}
                    active={byodCubby === cubby.id}
                    onClick={() => handleByodCubbySelect(cubby.id)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Right Card — Presets, Tracking, Self View */}
      <Card
        className="flex-1 flex flex-col min-h-0"
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <CardContent className="flex-1 flex flex-col gap-3 ipad:gap-4 min-h-0 overflow-y-auto">

          {/* Tracking */}
          <ShimmerSegmentedPair
            label="Tracking"
            isOn={trackingOn}
            onIcon={Wifi}
            offIcon={WifiOff}
            onClickOn={handleTrackingOn}
            onClickOff={handleTrackingOff}
          />

          {/* 6 presets — mutually exclusive with left-to-right fill; grows to fill column */}
          <div className="flex-1 flex flex-col min-h-0">
            <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--color-text-light)' }}>
              Presets
            </p>
            <div className="grid grid-cols-3 grid-rows-2 gap-2 ipad:gap-3 flex-1 min-h-0">
              {PRESET_JOINS.map((join, i) => (
                <PresetButton
                  key={i}
                  label={`P${i + 1}`}
                  joinNumber={join}
                  isActive={activePreset === i + 1}
                  isApplying={applyingPreset === i + 1}
                  isSaving={savingPreset === i + 1}
                  isLocked={applyingPreset !== null || savingPreset !== null}
                  onClick={() => handlePresetPress(i + 1)}
                  onSave={() => handlePresetSave(i + 1)}
                />
              ))}
            </div>
          </div>

          {/* Self View */}
          {/* <ShimmerSegmentedPair
            label="Self View"
            isOn={selfViewOn}
            onIcon={Eye}
            offIcon={EyeOff}
            onClickOn={handleSelfViewOn}
            onClickOff={handleSelfViewOff}
          /> */}

        </CardContent>
      </Card>

    </div>
  );
};
// ── VideoCallPage ──────────────────────────────────────────────────────────────

const TABS = [
  { id: 'dialer', label: 'VC Dialer' },
  { id: 'content', label: 'Content Sharing' },
  { id: 'camera', label: 'Camera' },
];

const VideoCallPage = () => {
  const [activePage, setActivePage] = useState(
    () => safeSessionStorage.getItem('vcActiveSubPage') || 'dialer'
  );

  const [,, sendVCEnter] = useDigitalJoin(DIGITAL_JOINS.PAGE_VC_ENTER);
  useEffect(() => { sendPulse(sendVCEnter); }, []);

  const handleTabChange = (id) => {
    setActivePage(id);
    safeSessionStorage.setItem('vcActiveSubPage', id);
    window.dispatchEvent(new CustomEvent('vcSubPageChange', { detail: id }));
  };

  return (
    <div className="h-full w-full flex flex-col p-6 ipad:p-8 xl:p-10 gap-4 ipad:gap-5 xl:gap-6 overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>

      {/* Tab navigation strip */}
      <div className="flex gap-2 ipad:gap-3 xl:gap-4 flex-shrink-0">
        {TABS.map(({ id, label }) => (
          <Button
            key={id}
            variant={activePage === id ? 'primary' : 'secondary'}
            size="md"
            onClick={() => handleTabChange(id)}
            className="flex-1 py-3 ipad:py-4 xl:py-5 text-xs ipad:text-sm xl:text-base font-semibold min-h-11 ipad:min-h-12 xl:min-h-14"
          >
            {label}
          </Button>
        ))}
      </div>

      {/* Sub-page content */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {activePage === 'dialer'  && <VCDialerPage />}
        {activePage === 'content' && <ContentSharingPage />}
        {activePage === 'camera'  && <CameraPage />}
      </div>

    </div>
  );
};

export default VideoCallPage;
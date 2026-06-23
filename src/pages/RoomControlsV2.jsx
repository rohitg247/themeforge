// src/pages/RoomControlsV2.jsx — BeFree, Cafeteria
import { useState, useEffect } from 'react';
import { Monitor, MonitorX, Mic, Camera, Video, VideoOff, ZoomIn, ZoomOut } from 'lucide-react';
import { useDigitalJoin, useAnalogJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
// import PinModal from '../components/modals/PinModal';
import MicControl from '../components/devices/MicControl';
import Button from '../components/ui/Button';
import Toggle from '../components/ui/Toggle';
import DPadV3 from '../components/ui/DPadV3';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';

// ── Pulse helper ──────────────────────────────────────────────────────────────
const sendPulse = (fn) => { fn(true); setTimeout(() => fn(false), 100); };

// ── DisplayControl ────────────────────────────────────────────────────────────
// Renders a single display on/off card. State stored in safeSessionStorage.
const DisplayControl = ({ label, size, onJoin, offJoin, storageKey }) => {
  const [powerState, setPowerState] = useState(
    () => safeSessionStorage.getItem(storageKey) || 'off'
  );
  const [, , sendOn]  = useDigitalJoin(onJoin);
  const [, , sendOff] = useDigitalJoin(offJoin);

  const handleOn = () => {
    setPowerState('on');
    safeSessionStorage.setItem(storageKey, 'on');
    sendPulse(sendOn);
  };
  const handleOff = () => {
    setPowerState('off');
    safeSessionStorage.setItem(storageKey, 'off');
    sendPulse(sendOff);
  };

  const isOn = powerState === 'on';
  const HeroIcon = isOn ? Monitor : MonitorX;

  return (
    <div className="room-display-block flex-1 min-h-0 flex flex-col justify-between items-center gap-3 ipad:gap-4 px-3 ipad:px-4 py-4 ipad:py-5">
      <div className="w-full flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <p className="text-xs ipad:text-sm font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--color-text-light)' }}>
            {label}
          </p>
          {size && (
            <span
              className="text-[10px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0"
              style={{ color: 'var(--color-text-light)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}
            >
              {size}
            </span>
          )}
        </div>
        <span className={`room-display-status ${isOn ? 'is-on' : 'is-off'}`}>
          {isOn ? 'Active' : 'Standby'}
        </span>
      </div>

      <div className={`room-display-icon-shell ${isOn ? 'is-on' : 'is-off'}`}>
        <HeroIcon className="room-display-icon content-hero-breath" />
      </div>

      <div className="w-full flex flex-col items-center gap-2">
        <div className="room-display-meter" aria-hidden="true">
          <div className={`room-display-meter-fill ${isOn ? 'is-on' : 'is-off'}`} style={{ width: '100%' }} />
        </div>
        <div className="grid grid-cols-2 gap-2 ipad:gap-3 w-full">
          <Button variant={isOn ? 'success' : 'secondary'} size="md" onClick={handleOn}
            className="py-3 ipad:py-4 text-sm ipad:text-base font-semibold">
            On
          </Button>
          <Button variant={!isOn ? 'danger' : 'secondary'} size="md" onClick={handleOff}
            className="py-3 ipad:py-4 text-sm ipad:text-base font-semibold">
            Off
          </Button>
        </div>
      </div>
    </div>
  );
};

// ── VideoWallControl ──────────────────────────────────────────────────────────
// Tall variant of DisplayControl: icon floats center, buttons stack vertically.
const VideoWallControl = ({ label, onJoin, offJoin, storageKey }) => {
  const [powerState, setPowerState] = useState(
    () => safeSessionStorage.getItem(storageKey) || 'off'
  );
  const [, , sendOn]  = useDigitalJoin(onJoin);
  const [, , sendOff] = useDigitalJoin(offJoin);

  const handleOn = () => {
    setPowerState('on');
    safeSessionStorage.setItem(storageKey, 'on');
    sendPulse(sendOn);
  };
  const handleOff = () => {
    setPowerState('off');
    safeSessionStorage.setItem(storageKey, 'off');
    sendPulse(sendOff);
  };

  const isOn = powerState === 'on';
  const HeroIcon = isOn ? Monitor : MonitorX;

  return (
    <div className="room-display-block flex-1 min-h-0 flex flex-col items-center px-4 ipad:px-5 py-5 ipad:py-6">
      {/* Label + status */}
      <div className="w-full flex items-center justify-between gap-3 flex-shrink-0">
        <p className="text-xs ipad:text-sm font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--color-text-light)' }}>
          {label}
        </p>
        <span className={`room-display-status ${isOn ? 'is-on' : 'is-off'}`}>
          {isOn ? 'Active' : 'Standby'}
        </span>
      </div>

      {/* Icon — grows to fill the middle, always centered */}
      <div className="flex-1 flex items-center justify-center">
        <div className={`room-display-icon-shell ${isOn ? 'is-on' : 'is-off'}`}>
          <HeroIcon className="room-display-icon content-hero-breath" />
        </div>
      </div>

      {/* Meter + vertically stacked buttons */}
      <div className="w-full flex flex-col items-center gap-3 flex-shrink-0">
        <div className="room-display-meter" aria-hidden="true">
          <div className={`room-display-meter-fill ${isOn ? 'is-on' : 'is-off'}`} style={{ width: '100%' }} />
        </div>
        <div className="flex flex-col gap-2 ipad:gap-3 w-full">
          <Button variant={isOn ? 'success' : 'secondary'} size="md" onClick={handleOn}
            className="py-3 ipad:py-4 text-sm ipad:text-base font-semibold">
            On
          </Button>
          <Button variant={!isOn ? 'danger' : 'secondary'} size="md" onClick={handleOff}
            className="py-3 ipad:py-4 text-sm ipad:text-base font-semibold">
            Off
          </Button>
        </div>
      </div>
    </div>
  );
};

// Video Wall config
const VIDEO_WALL_CONFIG = {
  label: 'Video Wall',
  onJoin: DIGITAL_JOINS.VIDEO_WALL_ON,
  offJoin: DIGITAL_JOINS.VIDEO_WALL_OFF,
  key: 'videoWallPower',
};

// Display configs
const DISPLAY_CONFIGS = [
  { label: 'LG Display 1', size: '65"', onJoin: DIGITAL_JOINS.ROOM_DISPLAY_1_ON, offJoin: DIGITAL_JOINS.ROOM_DISPLAY_1_OFF, key: 'roomDisplay1Power' },
  { label: 'LG Display 2', size: '65"', onJoin: DIGITAL_JOINS.ROOM_DISPLAY_2_ON, offJoin: DIGITAL_JOINS.ROOM_DISPLAY_2_OFF, key: 'roomDisplay2Power' },
  { label: 'LG Display 3', size: '55"', onJoin: DIGITAL_JOINS.ROOM_DISPLAY_3_ON, offJoin: DIGITAL_JOINS.ROOM_DISPLAY_3_OFF, key: 'roomDisplay3Power' },
  { label: 'LG Display 4', size: '55"', onJoin: DIGITAL_JOINS.ROOM_DISPLAY_4_ON, offJoin: DIGITAL_JOINS.ROOM_DISPLAY_4_OFF, key: 'roomDisplay4Power' },
];

// ── DisplaySubPage ────────────────────────────────────────────────────────────
const DisplaySubPage = () => {
  // syncKey forces remount of DisplayControl components after storage update
  const [syncKey, setSyncKey] = useState(0);

  const applyEventModeSync = (isOn) => {
    if (isOn) {
      DISPLAY_CONFIGS.forEach(d => safeSessionStorage.setItem(d.key, 'on'));
    } else {
      DISPLAY_CONFIGS.slice(1).forEach(d => safeSessionStorage.setItem(d.key, 'off'));
      // Display 1 (LG Display) keeps its own stored state
    }
    setSyncKey(k => k + 1);
  };

  useEffect(() => {
    // Sync visual state on mount from last known event mode
    const savedMode = safeSessionStorage.getItem('cafeteriaEventMode') === 'true';
    applyEventModeSync(savedMode);

    const handler = (e) => applyEventModeSync(e.detail);
    window.addEventListener('cafeteria_event_mode_change', handler);
    return () => window.removeEventListener('cafeteria_event_mode_change', handler);
  }, []);

  const cardStyle = { backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' };

  return (
    <div className="h-full grid grid-cols-3 grid-rows-2 gap-3 touchPanel:gap-4">
      {/* Video Wall — col 1, spans both rows */}
      <div className="row-span-2 flex flex-col rounded-xl border shadow-lg overflow-hidden" style={cardStyle}>
        <VideoWallControl
          label={VIDEO_WALL_CONFIG.label}
          onJoin={VIDEO_WALL_CONFIG.onJoin}
          offJoin={VIDEO_WALL_CONFIG.offJoin}
          storageKey={VIDEO_WALL_CONFIG.key}
        />
      </div>
      {/* Displays 1–4: fill cols 2-3 as a 2×2 */}
      {DISPLAY_CONFIGS.map(d => (
        <div key={`${d.key}-${syncKey}`} className="min-w-0 flex flex-col rounded-xl border shadow-lg overflow-hidden" style={cardStyle}>
          <DisplayControl
            label={d.label}
            size={d.size}
            onJoin={d.onJoin}
            offJoin={d.offJoin}
            storageKey={d.key}
          />
        </div>
      ))}
    </div>
  );
};

// ── MicSubPage ────────────────────────────────────────────────────────────────
const MICS = [
  { name: 'GOOSENECK MIC', micId: 'mic1', levelJoin: ANALOG_JOINS.MIC_1_LEVEL, toggleJoin: ANALOG_JOINS.MIC_1_TOGGLE, defaultLevel: 70 },
  { name: 'LAPEL MIC 1', micId: 'mic2', levelJoin: ANALOG_JOINS.MIC_2_LEVEL, toggleJoin: ANALOG_JOINS.MIC_2_TOGGLE, defaultLevel: 70 },
  { name: 'LAPEL MIC 2', micId: 'mic3', levelJoin: ANALOG_JOINS.MIC_3_LEVEL, toggleJoin: ANALOG_JOINS.MIC_3_TOGGLE, defaultLevel: 70 },
  { name: 'Hand Held 1', micId: 'mic4', levelJoin: ANALOG_JOINS.MIC_4_LEVEL, toggleJoin: ANALOG_JOINS.MIC_4_TOGGLE, defaultLevel: 70 },
  { name: 'Hand Held 2', micId: 'mic5', levelJoin: ANALOG_JOINS.MIC_5_LEVEL, toggleJoin: ANALOG_JOINS.MIC_5_TOGGLE, defaultLevel: 70 },
  { name: 'Catch Box Mic', micId: 'mic6', levelJoin: ANALOG_JOINS.MIC_6_LEVEL, toggleJoin: ANALOG_JOINS.MIC_6_TOGGLE, defaultLevel: 70 },
];

const MicSubPage = () => (
  <div className="h-full flex gap-3 touchPanel:gap-4">
    {MICS.map(mic => (
      <div
        key={mic.micId}
        className="room-mic-tile flex-1 flex flex-col min-h-0 min-w-0 gap-1 ipad:gap-2 rounded-xl border p-2 ipad:p-2.5 xl:p-3"
        style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
      >
        <div
          className="flex items-center justify-center pb-1.5 ipad:pb-2 border-b flex-shrink-0 room-mic-tile-header"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <p className="text-[10px] ipad:text-[11px] font-bold text-center uppercase tracking-wide" style={{ color: 'var(--color-heading)' }}>
            {mic.name}
          </p>
        </div>
        <div className="flex-1 min-h-0">
          <MicControl
            name={mic.name}
            micId={mic.micId}
            levelJoin={mic.levelJoin}
            toggleJoin={mic.toggleJoin}
            defaultLevel={mic.defaultLevel}
          />
        </div>
      </div>
    ))}
  </div>
);

// ── Camera sub-page components ────────────────────────────────────────────────

const useMaintainedJoin = (joinNumber) => {
  const [, , setJoin] = useDigitalJoin(joinNumber);
  return { press: () => setJoin(true), release: () => setJoin(false) };
};

const PresetButton = ({ onPress, label }) => {
  const [pressed, setPressed] = useState(false);
  const handlePress = () => { setPressed(true); onPress(); setTimeout(() => setPressed(false), 500); };
  return (
    <Button variant={pressed ? 'primary' : 'secondary'} size="md" onClick={handlePress}
      className="py-2 touchPanel:py-3 text-sm touchPanel:text-base font-semibold w-full">
      {label}
    </Button>
  );
};

const ZoomButton = ({ onPress, onRelease, icon: Icon, label }) => {
  const [held, setHeld] = useState(false);
  const handleDown = () => { setHeld(true);  onPress(); };
  const handleUp   = () => { setHeld(false); onRelease(); };
  return (
    <button
      type="button"
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerLeave={handleUp}
      className={`flex items-center justify-center gap-2 w-full px-4 py-3 touchPanel:px-6 touchPanel:py-4 border-2 rounded-xl font-semibold text-sm touchPanel:text-base select-none transition-all duration-100 active:scale-95 ${
        held ? 'bg-primary border-primary text-white shadow-md' : 'bg-white border-primary-200 text-primary'
      }`}
    >
      <Icon className="w-5 h-5 touchPanel:w-6 touchPanel:h-6" strokeWidth={2} />
      <span>{label}</span>
    </button>
  );
};

const CameraPanel = ({ label, joins, isDisabled }) => {
  const up    = useMaintainedJoin(joins.UP);
  const down  = useMaintainedJoin(joins.DOWN);
  const left  = useMaintainedJoin(joins.LEFT);
  const right = useMaintainedJoin(joins.RIGHT);
  const zin   = useMaintainedJoin(joins.ZOOM_IN);
  const zout  = useMaintainedJoin(joins.ZOOM_OUT);

  const [, , sendPreset1] = useDigitalJoin(joins.PRESET_1);
  const [, , sendPreset2] = useDigitalJoin(joins.PRESET_2);
  const [, , sendPreset3] = useDigitalJoin(joins.PRESET_3);
  const [, , sendPreset4] = useDigitalJoin(joins.PRESET_4);
  const presetSenders = [sendPreset1, sendPreset2, sendPreset3, sendPreset4];

  const handleDirectionDown = (dir) => ({ up: up.press, down: down.press, left: left.press, right: right.press })[dir]?.();
  const handleDirectionUp   = (dir) => ({ up: up.release, down: down.release, left: left.release, right: right.release })[dir]?.();

  return (
    <Card className="flex-1 flex flex-col items-center min-w-0 relative overflow-hidden">
      <CardHeader className="w-full">
        <CardTitle className="flex items-center justify-center gap-2">
          <Camera className="w-5 h-5 touchPanel:w-6 touchPanel:h-6" />
          <span className="text-base touchPanel:text-xl">{label}</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col justify-center items-center w-full flex-1">
        {/* Tracking overlay */}
        {isDisabled && (
          <div className="absolute inset-0 z-30 rounded-xl flex flex-col items-center justify-center gap-1.5 camera-tracking-overlay pointer-events-auto transition-opacity duration-300">
            <Video
              className="w-18 h-18 touchPanel:w-6 touchPanel:h-6 text-primary opacity-70"
              style={{ strokeWidth: 2 }}
            />
            <p className="text-md touchPanel:text-lg font-semibold text-primary/75 text-center leading-snug">
              Auto-Tracking on
            </p>
            <p className="text-[14px] touchPanel:text-xs text-gray-700 text-center px-6 leading-snug">
              Disable tracking for manual control
            </p>
          </div>
        )}

        <div className={`flex flex-col items-center gap-5 touchPanel:gap-6 w-full ${isDisabled ? 'pointer-events-none' : ''}`}>
          {/* DPad + Zoom */}
          <div className="flex flex-col items-center gap-5 touchPanel:gap-6 w-full">
            <div className="flex items-start justify-center gap-5 touchPanel:gap-8">
              <div className="flex flex-col items-center gap-1">
                <p className="text-xs touchPanel:text-sm font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--color-text-light)' }}>
                  Pan / Tilt
                </p>
                <DPadV3 onDirectionDown={handleDirectionDown} onDirectionUp={handleDirectionUp} isTouchPanel={false} />
              </div>
              <div className="flex flex-col items-center gap-3 touchPanel:gap-4 w-28 touchPanel:w-36">
                <p className="text-xs touchPanel:text-sm font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--color-text-light)' }}>
                  Zoom
                </p>
                <ZoomButton onPress={zin.press}  onRelease={zin.release}  icon={ZoomIn}  label="In" />
                <ZoomButton onPress={zout.press} onRelease={zout.release} icon={ZoomOut} label="Out" />
              </div>
            </div>
            <div className="border-t w-full flex-shrink-0" style={{ borderColor: 'var(--color-border)' }} />
          </div>

          {/* Presets */}
          <div className="w-full">
            <p className="text-xs touchPanel:text-sm font-semibold uppercase tracking-wide text-center mb-3" style={{ color: 'var(--color-text-light)' }}>
              Presets
            </p>
            <div className="grid grid-cols-2 gap-3 touchPanel:gap-4">
              {presetSenders.map((sender, i) => (
                <PresetButton
                  key={i}
                  label={['Full View', 'Chairman View', 'Front Four', 'Last Four'][i]}
                  onPress={() => sendPulse(sender)}
                />
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const CAM1_JOINS = {
  UP: DIGITAL_JOINS.CAM1_UP,       DOWN: DIGITAL_JOINS.CAM1_DOWN,
  LEFT: DIGITAL_JOINS.CAM1_LEFT,   RIGHT: DIGITAL_JOINS.CAM1_RIGHT,
  ZOOM_IN: DIGITAL_JOINS.CAM1_ZOOM_IN, ZOOM_OUT: DIGITAL_JOINS.CAM1_ZOOM_OUT,
  PRESET_1: DIGITAL_JOINS.CAM1_PRESET_1, PRESET_2: DIGITAL_JOINS.CAM1_PRESET_2,
  PRESET_3: DIGITAL_JOINS.CAM1_PRESET_3, PRESET_4: DIGITAL_JOINS.CAM1_PRESET_4,
};

const CAM2_JOINS = {
  UP: DIGITAL_JOINS.CAM2_UP,       DOWN: DIGITAL_JOINS.CAM2_DOWN,
  LEFT: DIGITAL_JOINS.CAM2_LEFT,   RIGHT: DIGITAL_JOINS.CAM2_RIGHT,
  ZOOM_IN: DIGITAL_JOINS.CAM2_ZOOM_IN, ZOOM_OUT: DIGITAL_JOINS.CAM2_ZOOM_OUT,
  PRESET_1: DIGITAL_JOINS.CAM2_PRESET_1, PRESET_2: DIGITAL_JOINS.CAM2_PRESET_2,
  PRESET_3: DIGITAL_JOINS.CAM2_PRESET_3, PRESET_4: DIGITAL_JOINS.CAM2_PRESET_4,
};

// Single labeled auto-tracking toggle (one per camera). Owns its own analog join.
const TrackingToggle = ({ label, trackingJoin, isTracking, onToggle }) => {
  const [, setTracking] = useAnalogJoin(trackingJoin, 0);

  const handleToggle = (next) => {
    onToggle(next);
    setTracking(next ? 1 : 0);
  };

  return (
    <div className="flex items-center justify-between gap-3 touchPanel:gap-4 flex-1">
      <div className="flex items-center gap-2 touchPanel:gap-3 min-w-0">
        <Video
          className={`w-5 h-5 touchPanel:w-6 touchPanel:h-6 flex-shrink-0 ${isTracking ? 'text-primary' : ''}`}
          style={{ strokeWidth: 2, color: isTracking ? undefined : 'var(--color-text-light)' }}
        />
        <span
          className="text-sm touchPanel:text-base font-bold uppercase tracking-wide"
          style={{ color: isTracking ? 'var(--color-primary)' : 'var(--color-text-light)' }}
        >
          {label}
        </span>
      </div>
      <Toggle checked={isTracking} onChange={handleToggle} size="md" />
    </div>
  );
};

const CameraTrackingBar = ({ cam1Tracking, onCam1Toggle, cam2Tracking, onCam2Toggle }) => {
  return (
    <div className="flex gap-4 touchPanel:gap-5 min-h-0">
      <div
        className={`flex-1 rounded-xl border-2 px-5 py-3 touchPanel:px-6 touchPanel:py-4 flex items-center min-w-0 transition-all duration-500 ${cam1Tracking ? 'tracking-bar-on' : 'tracking-bar-off'}`}
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <TrackingToggle label="Presenter" trackingJoin={ANALOG_JOINS.CAM1_TRACKING} isTracking={cam1Tracking} onToggle={onCam1Toggle} />
      </div>
      <div className="w-px self-stretch flex-shrink-0" style={{ backgroundColor: 'var(--color-border)' }} />
      <div
        className={`flex-1 rounded-xl border-2 px-5 py-3 touchPanel:px-6 touchPanel:py-4 flex items-center min-w-0 transition-all duration-500 ${cam2Tracking ? 'tracking-bar-on' : 'tracking-bar-off'}`}
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <TrackingToggle label="Audience" trackingJoin={ANALOG_JOINS.CAM2_TRACKING} isTracking={cam2Tracking} onToggle={onCam2Toggle} />
      </div>
    </div>
  );
};

const CameraSubPage = () => {
  const [cam1Tracking, setCam1Tracking] = useState(
    () => safeSessionStorage.getItem('camera1Tracking') === 'true'
  );
  const [cam2Tracking, setCam2Tracking] = useState(
    () => safeSessionStorage.getItem('camera2Tracking') === 'true'
  );

  useEffect(() => {
    safeSessionStorage.setItem('camera1Tracking', String(cam1Tracking));
  }, [cam1Tracking]);
  useEffect(() => {
    safeSessionStorage.setItem('camera2Tracking', String(cam2Tracking));
  }, [cam2Tracking]);

  return (
    <div className="h-full flex flex-col gap-3 touchPanel:gap-4">
      <CameraTrackingBar
        cam1Tracking={cam1Tracking} onCam1Toggle={setCam1Tracking}
        cam2Tracking={cam2Tracking} onCam2Toggle={setCam2Tracking}
      />
      <div className="flex flex-1 gap-4 touchPanel:gap-5 min-h-0">
        <CameraPanel label="Presenter" joins={CAM1_JOINS} isDisabled={cam1Tracking} />
        <div className="w-px self-stretch flex-shrink-0" style={{ backgroundColor: 'var(--color-border)' }} />
        <CameraPanel label="Audience"  joins={CAM2_JOINS} isDisabled={cam2Tracking} />
      </div>
    </div>
  );
};

// ── Tab configuration ─────────────────────────────────────────────────────────
const TABS = [
  { key: 'display', label: 'Display', icon: Monitor },
  { key: 'mic',     label: 'Mic',     icon: Mic     },
  { key: 'camera',  label: 'Camera',  icon: Camera  },
];

// ── RoomControlsV2 ────────────────────────────────────────────────────────────
const RoomControlsV2 = () => {
  // const [pinVerified, setPinVerified] = useState(false);
  const [activeTab, setActiveTab] = useState(
    () => safeSessionStorage.getItem('roomControlsActiveTab') || 'display'
  );

  useEffect(() => {
    safeSessionStorage.setItem('roomControlsActiveTab', activeTab);
  }, [activeTab]);

  // if (!pinVerified) {
  //   return (
  //     <div className="h-full w-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-bg)' }}>
  //       <PinModal isOpen={true} onSuccess={() => setPinVerified(true)} onClose={() => {}} showCloseButton={false} />
  //     </div>
  //   );
  // }

  return (
    <div
      className="h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-88px)] w-full flex overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Tab bar */}
        <div className="flex gap-2 touchPanel:gap-3 p-6 touchPanel:p-8 pb-0 flex-shrink-0">
          {TABS.map(({ key, label, icon: Icon }) => (
            <Button
              key={key}
              variant={activeTab === key ? 'primary' : 'secondary'}
              size="md"
              onClick={() => setActiveTab(key)}
              className="flex items-center gap-2 flex-1 justify-center py-3 touchPanel:py-4 touchPanel:text-base"
            >
              <Icon className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" />
              <span>{label}</span>
            </Button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 min-h-0 overflow-hidden p-6 touchPanel:p-8 pt-3 touchPanel:pt-4">
          {activeTab === 'display' && <DisplaySubPage />}
          {activeTab === 'mic'     && <MicSubPage />}
          {activeTab === 'camera'  && <CameraSubPage />}
        </div>

      </div>
    </div>
  );
};

export default RoomControlsV2;

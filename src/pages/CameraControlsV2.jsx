// src/pages/CameraControlsV2.jsx — BeFree, 20 Pax Boardroom
import { useState, useEffect } from 'react';
import { Camera, ZoomIn, ZoomOut, Video, VideoOff } from 'lucide-react';
import { useDigitalJoin, useAnalogJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
import Button from '../components/ui/Button';
import DPad from '../components/ui/DPadV3';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';

// ─── Hooks ────────────────────────────────────────────────────────────────────
const useMaintainedJoin = (joinNumber) => {
  const [, , setJoin] = useDigitalJoin(joinNumber);
  return {
    press: () => setJoin(true),
    release: () => setJoin(false),
  };
};

// ─── Shared sub-components ────────────────────────────────────────────────────
const PresetButton = ({ onPress, label }) => {
  const [pressed, setPressed] = useState(false);

  const handlePress = () => {
    setPressed(true);
    onPress();
    setTimeout(() => setPressed(false), 500);
  };

  return (
    <Button
      variant={pressed ? 'primary' : 'secondary'}
      size="md"
      onClick={handlePress}
      className="py-2 touchPanel:py-3 text-sm touchPanel:text-base font-semibold w-full"
    >
      {label}
    </Button>
  );
};

const ZoomButton = ({ onPress, onRelease, icon: Icon, label }) => {
  const [held, setHeld] = useState(false);

  const handleDown = () => {
    setHeld(true);
    onPress();
  };

  const handleUp = () => {
    setHeld(false);
    onRelease();
  };

  return (
    <button
      type="button"
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerLeave={handleUp}
      className={`
        flex items-center justify-center gap-2
        w-full px-5 py-3 touchPanel:px-7 touchPanel:py-4
        border-2 rounded-xl font-semibold text-sm touchPanel:text-base
        select-none transition-all duration-100 active:scale-95
        ${held
          ? 'bg-primary border-primary text-white shadow-md'
          : 'bg-white border-primary-200 text-primary'
        }
      `}
    >
      <Icon className="w-5 h-5 touchPanel:w-6 touchPanel:h-6" style={{ strokeWidth: 2 }} />
      <span>{label}</span>
    </button>
  );
};

const CameraPanel = ({ label, joins, isDisabled }) => {
  const up = useMaintainedJoin(joins.UP);
  const down = useMaintainedJoin(joins.DOWN);
  const left = useMaintainedJoin(joins.LEFT);
  const right = useMaintainedJoin(joins.RIGHT);
  const zin = useMaintainedJoin(joins.ZOOM_IN);
  const zout = useMaintainedJoin(joins.ZOOM_OUT);

  const [, , sendPreset1] = useDigitalJoin(joins.PRESET_1);
  const [, , sendPreset2] = useDigitalJoin(joins.PRESET_2);
  const [, , sendPreset3] = useDigitalJoin(joins.PRESET_3);
  const [, , sendPreset4] = useDigitalJoin(joins.PRESET_4);
  const presetSenders = [sendPreset1, sendPreset2, sendPreset3, sendPreset4];

  const handleDirectionDown = (dir) => {
    const map = { up: up.press, down: down.press, left: left.press, right: right.press };
    map[dir]?.();
  };

  const handleDirectionUp = (dir) => {
    const map = { up: up.release, down: down.release, left: left.release, right: right.release };
    map[dir]?.();
  };

  const handlePreset = (sender) => {
    sender(true);
    setTimeout(() => sender(false), 100);
  };

  return (
    <Card className="flex-1 flex flex-col items-center min-w-0 relative">
      {isDisabled && (
        <div
          className="
            absolute inset-0 z-30 rounded-xl
            flex flex-col items-center justify-center gap-1.5
            bg-white/85
            backdrop-blur-sm
            pointer-events-auto
            transition-opacity duration-300
          "
        >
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

      <CardHeader className="w-full">
        <CardTitle className="flex items-center justify-center gap-2">
          <Camera className="w-5 h-5 touchPanel:w-6 touchPanel:h-6" />
          <span className="text-base touchPanel:text-xl">{label}</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col justify-center items-center w-full flex-1">
        <div className={`flex flex-col items-center gap-5 touchPanel:gap-6 w-full ${isDisabled ? 'pointer-events-none' : ''}`}>
          <div className="flex flex-col items-center gap-5 touchPanel:gap-6 w-full">
            <div className="flex items-start justify-center gap-5 touchPanel:gap-8">
              <div className="flex flex-col items-center gap-1">
                <p className="text-xs touchPanel:text-sm font-semibold text-gray-400 uppercase tracking-wide mb-1">
                  Pan / Tilt
                </p>
                <DPad
                  onDirectionDown={handleDirectionDown}
                  onDirectionUp={handleDirectionUp}
                  isTouchPanel={false}
                />
              </div>

              <div className="flex flex-col items-center gap-3 touchPanel:gap-4 w-28 touchPanel:w-36">
                <p className="text-xs touchPanel:text-sm font-semibold text-gray-400 uppercase tracking-wide mb-1">
                  Zoom
                </p>
                <ZoomButton onPress={zin.press} onRelease={zin.release} icon={ZoomIn} label="In" />
                <ZoomButton onPress={zout.press} onRelease={zout.release} icon={ZoomOut} label="Out" />
              </div>
            </div>

            <div className="border-t border-gray-100 w-full flex-shrink-0" />
          </div>

          <div className="w-full">
            <p className="text-xs touchPanel:text-sm font-semibold text-gray-400 uppercase tracking-wide text-center mb-3">
              Presets
            </p>
            <div className="grid grid-cols-2 gap-4 touchPanel:gap-3">
              {presetSenders.map((sender, i) => (
                <PresetButton
                  key={i}
                  label={['Full View', 'Chairman View', 'Front Four', 'Last Four'][i]}
                  onPress={() => handlePreset(sender)}
                />
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// ─── GlobalTrackingCard ───────────────────────────────────────────────────────
const GlobalTrackingCard = ({ isTracking, onToggle }) => {
  const [, setTracking] = useAnalogJoin(ANALOG_JOINS.CAM_TRACKING, 0);

  const handleToggle = () => {
    const next = !isTracking;
    onToggle(next);
    setTracking(next ? 1 : 0);
  };

  return (
    <div
      className={`
        w-full rounded-xl border-2 shadow-md px-6 py-3 touchPanel:px-8 touchPanel:py-4
        flex items-center justify-between
        transition-all duration-500
        ${isTracking ? 'tracking-bar-on' : 'tracking-bar-off'}
      `}
    >
      <div className="flex items-center gap-2 touchPanel:gap-3">
        <Video
          className={`w-6 h-6 touchPanel:w-5 touchPanel:h-5 ${isTracking ? 'text-primary' : 'text-gray-400'}`}
          style={{ strokeWidth: 2 }}
        />
        <span className={`text-sm touchPanel:text-base font-bold uppercase tracking-wide ${isTracking ? 'text-primary' : 'text-gray-400'}`}>
          Auto-Tracking
        </span>
      </div>

      <Button
        variant={isTracking ? 'success' : 'secondary'}
        size="md"
        onClick={handleToggle}
        className="py-2 touchPanel:py-3 text-sm touchPanel:text-base font-semibold flex items-center gap-2 min-w-[160px] touchPanel:min-w-[200px] justify-center"
      >
        {isTracking
          ? <Video className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" />
          : <VideoOff className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" />}
        {isTracking ? 'Tracking: ON' : 'Tracking: OFF'}
      </Button>
    </div>
  );
};

// ─── Join map ─────────────────────────────────────────────────────────────────
const CAMERA_JOINS = {
  UP: DIGITAL_JOINS.CAM1_UP,
  DOWN: DIGITAL_JOINS.CAM1_DOWN,
  LEFT: DIGITAL_JOINS.CAM1_LEFT,
  RIGHT: DIGITAL_JOINS.CAM1_RIGHT,
  ZOOM_IN: DIGITAL_JOINS.CAM1_ZOOM_IN,
  ZOOM_OUT: DIGITAL_JOINS.CAM1_ZOOM_OUT,
  PRESET_1: DIGITAL_JOINS.CAM1_PRESET_1,
  PRESET_2: DIGITAL_JOINS.CAM1_PRESET_2,
  PRESET_3: DIGITAL_JOINS.CAM1_PRESET_3,
  PRESET_4: DIGITAL_JOINS.CAM1_PRESET_4,
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const CameraControlsV2 = () => {
  const [isTracking, setIsTracking] = useState(() =>
    safeSessionStorage.getItem('cameraTracking') === 'true'
  );

  useEffect(() => {
    safeSessionStorage.setItem('cameraTracking', String(isTracking));
  }, [isTracking]);

  return (
    <div className="h-full flex flex-col gap-4 touchPanel:gap-5 pl-6 pr-3 py-6 touchPanel:pl-8 touchPanel:pr-4 touchPanel:py-8 bg-theme-bg overflow-hidden mr-36 touchPanel:mr-44">
      <div className="flex-shrink-0">
        <GlobalTrackingCard isTracking={isTracking} onToggle={setIsTracking} />
      </div>

      <div className="flex flex-1 min-h-0">
        <CameraPanel label="Camera Controls" joins={CAMERA_JOINS} isDisabled={isTracking} />
      </div>
    </div>
  );
};

export default CameraControlsV2;

import { useEffect, useState } from 'react';
import { Camera, Video, ZoomIn, ZoomOut } from 'lucide-react';
import { useDigitalJoin, useAnalogJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../../crestron/joins';
import { safeSessionStorage } from '../../utils/safeStorage';
import Card from '../../components/ui/Card';
import DPad from '../../components/ui/DPadV2';
import Toggle from '../../components/ui/Toggle';

const pulse = (setFn) => { setFn(true); setTimeout(() => setFn(false), 100); };

const useMaintainedJoin = (join) => {
  const [, , set] = useDigitalJoin(join);
  return { press: () => set(true), release: () => set(false) };
};

// PresetButton — commented out (camera presets disabled)
// const PresetButton = ({ onPress, label }) => { ... };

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
      className="flex items-center justify-center gap-2 w-full px-3 py-3 touchPanel:px-4 touchPanel:py-4 border-2 rounded-xl font-semibold text-sm touchPanel:text-base select-none transition-all duration-100 active:scale-95"
      style={held
        ? {
            backgroundColor: 'var(--color-primary)',
            borderColor: 'var(--color-primary)',
            color: '#fff',
            boxShadow: '0 10px 22px -12px color-mix(in srgb, var(--color-primary) 24%, transparent)',
          }
        : {
            backgroundColor: 'var(--color-bg-secondary)',
            borderColor: 'var(--color-primary-200, #99d3eb)',
            color: 'var(--color-primary)',
          }
      }
    >
      <Icon className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" strokeWidth={2} />
      <span>{label}</span>
    </button>
  );
};

const CameraPanel = ({
  label,
  dpad,
  zoomIn,
  zoomOut,
  // presetSenders,  // presets disabled
  isDisabled,
}) => {
  const handleDirectionDown = (dir) => ({ up: dpad.up, down: dpad.down, left: dpad.left, right: dpad.right })[dir]?.press();
  const handleDirectionUp = (dir) => ({ up: dpad.up, down: dpad.down, left: dpad.left, right: dpad.right })[dir]?.release();

  return (
    <Card className="flex-1 flex flex-col items-center min-w-0 relative overflow-hidden p-4 touchPanel:p-6">
      <div className="w-full mb-3 touchPanel:mb-4">
        <div
          className="flex items-center justify-center gap-2 text-base touchPanel:text-lg font-semibold"
          style={{ color: 'var(--color-primary)' }}
        >
          <Camera className="w-5 h-5 touchPanel:w-6 touchPanel:h-6" />
          <span>{label}</span>
        </div>
      </div>

      {isDisabled && (
        <div
          className="absolute inset-0 z-30 rounded-xl flex flex-col items-center justify-center gap-2 pointer-events-auto"
          style={{ backgroundColor: 'rgba(255,255,255,0.40)', backdropFilter: 'blur(2px)' }}
        >
          <Video
            className="w-6 h-6 touchPanel:w-8 touchPanel:h-8"
            style={{ color: 'var(--color-primary)', opacity: 0.7 }}
            strokeWidth={2}
          />
          <p
            className="text-base touchPanel:text-lg font-semibold text-center"
            style={{ color: 'var(--color-primary)', opacity: 0.8 }}
          >
            Auto-Tracking on
          </p>
          <p
            className="text-sm touchPanel:text-base text-center px-6"
            style={{ color: 'var(--color-text)' }}
          >
            Disable tracking for manual control
          </p>
        </div>
      )}

      <div className={`flex flex-col justify-center items-center w-full flex-1 gap-5 touchPanel:gap-6 ${isDisabled ? 'pointer-events-none' : ''}`}>
        <div className="flex items-start justify-center gap-5 touchPanel:gap-8 w-full">
          <div className="flex flex-col items-center gap-1">
            <p
              className="text-xs touchPanel:text-sm font-semibold uppercase tracking-wide mb-1"
              style={{ color: 'var(--color-text-light)' }}
            >
              Pan / Tilt
            </p>
            <DPad
              onDirectionDown={handleDirectionDown}
              onDirectionUp={handleDirectionUp}
              onCenterPress={() => {
                dpad.select.press();
                setTimeout(() => dpad.select.release(), 100);
              }}
            />
          </div>

          <div className="flex flex-col items-center gap-3 touchPanel:gap-4 w-28 touchPanel:w-36">
            <p
              className="text-xs touchPanel:text-sm font-semibold uppercase tracking-wide mb-1"
              style={{ color: 'var(--color-text-light)' }}
            >
              Zoom
            </p>
            <ZoomButton onPress={zoomIn.press} onRelease={zoomIn.release} icon={ZoomIn} label="In" />
            <ZoomButton onPress={zoomOut.press} onRelease={zoomOut.release} icon={ZoomOut} label="Out" />
          </div>
        </div>

        {/* Presets section — commented out */}
        {/* <div className="border-t w-full flex-shrink-0" style={{ borderColor: 'var(--color-border)' }} />
        <div className="w-full">
          <p className="text-xs touchPanel:text-sm font-semibold uppercase tracking-wide text-center mb-3" style={{ color: 'var(--color-text-light)' }}>Presets</p>
          <div className="grid grid-cols-2 gap-3 touchPanel:gap-4">
            {presetSenders.map((sender, i) => (
              <PresetButton key={i} label={['Preset 1','Preset 2','Preset 3','Preset 4'][i]} onPress={() => pulse(sender)} />
            ))}
          </div>
        </div> */}
      </div>
    </Card>
  );
};

const GlobalTrackingCard = ({ isTracking, onToggle }) => (
  <div
    className={`w-full rounded-xl border-2 px-5 py-3 touchPanel:px-6 touchPanel:py-4 flex items-center justify-between transition-[border-color,box-shadow] duration-500 flex-shrink-0 ${
      isTracking ? 'tracking-bar-on' : 'tracking-bar-off'
    }`}
  >
    <div className="flex items-center gap-2 touchPanel:gap-3">
      <Video
        className="w-5 h-5 touchPanel:w-6 touchPanel:h-6"
        style={{ color: isTracking ? 'var(--color-primary)' : 'var(--color-text-light)' }}
        strokeWidth={2}
      />
      <span
        className="text-sm touchPanel:text-base font-bold uppercase tracking-wide"
        style={{ color: isTracking ? 'var(--color-primary)' : 'var(--color-text-light)' }}
      >
        Auto-Tracking
      </span>
    </div>

    <Toggle
      checked={isTracking}
      onChange={onToggle}
      size="md"
      innerText={{ on: 'ON', off: 'OFF' }}
      checkedBgClass="bg-primary"
    />
  </div>
);

const VCCameraPage = () => {
  const [isTracking, setIsTracking] = useState(
    () => safeSessionStorage.getItem('vcCameraTracking') === 'true'
  );

  useEffect(() => {
    safeSessionStorage.setItem('vcCameraTracking', String(isTracking));
  }, [isTracking]);

  const [, setTrackingAnalog] = useAnalogJoin(ANALOG_JOINS.VC_CAM_AUTO_TRACKING, 0);

  const handleTrackingToggle = (next) => {
    setIsTracking(next);
    setTrackingAnalog(next ? 1 : 0);
  };

  // Left camera
  const leftUp = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_DPAD_UP);
  const leftDown = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_DPAD_DOWN);
  const leftLeft = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_DPAD_LEFT);
  const leftRight = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_DPAD_RIGHT);
  const leftSelect = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_DPAD_SELECT);
  const leftZoomIn = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_ZOOM_IN);
  const leftZoomOut = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_LEFT_ZOOM_OUT);
  // Camera preset joins — commented out
  // const [, , setLeftPreset1] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_LEFT_PRESET_1);
  // const [, , setLeftPreset2] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_LEFT_PRESET_2);
  // const [, , setLeftPreset3] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_LEFT_PRESET_3);
  // const [, , setLeftPreset4] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_LEFT_PRESET_4);

  // Right camera
  const rightUp = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_RIGHT_DPAD_UP);
  const rightDown = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_RIGHT_DPAD_DOWN);
  const rightLeft = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_RIGHT_DPAD_LEFT);
  const rightRight = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_RIGHT_DPAD_RIGHT);
  const rightSelect = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_RIGHT_DPAD_SELECT);
  const rightZoomIn = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_RIGHT_ZOOM_IN);
  const rightZoomOut = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_RIGHT_ZOOM_OUT);
  // const [, , setRightPreset1] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_RIGHT_PRESET_1);
  // const [, , setRightPreset2] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_RIGHT_PRESET_2);
  // const [, , setRightPreset3] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_RIGHT_PRESET_3);
  // const [, , setRightPreset4] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_RIGHT_PRESET_4);

  // Front camera
  const frontUp = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_FRONT_DPAD_UP);
  const frontDown = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_FRONT_DPAD_DOWN);
  const frontLeft = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_FRONT_DPAD_LEFT);
  const frontRight = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_FRONT_DPAD_RIGHT);
  const frontSelect = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_FRONT_DPAD_SELECT);
  const frontZoomIn = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_FRONT_ZOOM_IN);
  const frontZoomOut = useMaintainedJoin(DIGITAL_JOINS.VC_CAM_FRONT_ZOOM_OUT);
  // const [, , setFrontPreset1] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_FRONT_PRESET_1);
  // const [, , setFrontPreset2] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_FRONT_PRESET_2);
  // const [, , setFrontPreset3] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_FRONT_PRESET_3);
  // const [, , setFrontPreset4] = useDigitalJoin(DIGITAL_JOINS.VC_CAM_FRONT_PRESET_4);

  return (
    <div className="h-full flex flex-col gap-3 touchPanel:gap-4 p-6 touchPanel:p-8 overflow-hidden">
      <GlobalTrackingCard isTracking={isTracking} onToggle={handleTrackingToggle} />

      <div className="flex flex-1 gap-4 touchPanel:gap-5 min-h-0">
        <CameraPanel
          label="Audience Camera"
          isDisabled={isTracking}
          dpad={{ up: leftUp, down: leftDown, left: leftLeft, right: leftRight, select: leftSelect }}
          zoomIn={leftZoomIn}
          zoomOut={leftZoomOut}
        />

        <CameraPanel
          label="Presenter Camera"
          isDisabled={isTracking}
          dpad={{ up: rightUp, down: rightDown, left: rightLeft, right: rightRight, select: rightSelect }}
          zoomIn={rightZoomIn}
          zoomOut={rightZoomOut}
        />

        <CameraPanel
          label="Wide Angle Camera"
          isDisabled={isTracking}
          dpad={{ up: frontUp, down: frontDown, left: frontLeft, right: frontRight, select: frontSelect }}
          zoomIn={frontZoomIn}
          zoomOut={frontZoomOut}
        />
      </div>
    </div>
  );
};

export default VCCameraPage;
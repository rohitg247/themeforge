import { useEffect, useMemo, useState, useCallback } from 'react';
import { Camera, ZoomIn, ZoomOut, Focus } from 'lucide-react';
import Modal from '../ui/ModalV2';
import Button from '../ui/Button';
import DPad from '../ui/DPadV2';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';
import { safeSessionStorage } from '../../utils/safeStorage';

const pulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const useMaintainedJoin = (join) => {
  const [, , set] = useDigitalJoin(join);

  return {
    press: () => set(true),
    release: () => set(false),
  };
};

const HoldButton = ({ onPress, onRelease, icon: Icon, label }) => {
  const [held, setHeld] = useState(false);

  const handleDown = () => {
    setHeld(true);
    onPress?.();
  };

  const handleUp = () => {
    setHeld(false);
    onRelease?.();
  };

  return (
    <button
      type="button"
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerLeave={handleUp}
      className="flex items-center justify-center gap-2 w-full px-3 py-3 rounded-xl border-2 font-semibold text-sm transition-all duration-100 active:scale-95 select-none"
      style={
        held
          ? {
              backgroundColor: 'var(--color-primary)',
              borderColor: 'var(--color-primary)',
              color: '#fff',
              boxShadow: '0 10px 22px -12px color-mix(in srgb, var(--color-primary) 24%, transparent)',
            }
          : {
              backgroundColor: 'var(--color-bg-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-primary)',
            }
      }
    >
      <Icon size={16} />
      <span>{label}</span>
    </button>
  );
};

const CAMERA_KEYS = ['leftTop', 'leftBottom', 'rightBottom', 'rightTop'];

const getValidStoredCamera = () => {
  const stored = safeSessionStorage.getItem('vcSelectedCamera');
  return CAMERA_KEYS.includes(stored) ? stored : 'leftTop';
};

const CAMERA_OPTIONS = [
  { key: 'leftTop', label: 'Left Camera' },
  { key: 'leftBottom', label: 'Center Camera' },
  { key: 'rightBottom', label: 'Right Camera' },
  { key: 'rightTop', label: 'Rear Camera' },
];

const VCCameraControlsModal = ({ isOpen, onClose }) => {
  const [selectedCamera, setSelectedCamera] = useState(getValidStoredCamera);

  useEffect(() => {
    if (!CAMERA_KEYS.includes(selectedCamera)) {
      setSelectedCamera('leftTop');
      return;
    }

    safeSessionStorage.setItem('vcSelectedCamera', selectedCamera);
  }, [selectedCamera]);

  // Camera select — one pulse per camera, backend routes PTZ to selected camera
  const [, , setSelect1] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_1);
  const [, , setSelect2] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_2);
  const [, , setSelect3] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_3);
  const [, , setSelect4] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_4);
  const cameraSelectFns = useMemo(
    () => ({ leftTop: setSelect1, leftBottom: setSelect2, rightBottom: setSelect3, rightTop: setSelect4 }),
    [setSelect1, setSelect2, setSelect3, setSelect4]
  );

  // Shared PTZ — same joins regardless of which camera is selected
  const dpadUp    = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_UP);
  const dpadDown  = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_DOWN);
  const dpadLeft  = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_LEFT);
  const dpadRight = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_RIGHT);
  const dpadSel   = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_SELECT);
  const zoomInCtl  = useMaintainedJoin(DIGITAL_JOINS.CAM_ZOOM_IN);
  const zoomOutCtl = useMaintainedJoin(DIGITAL_JOINS.CAM_ZOOM_OUT);

  const [, , setFocusIn]  = useDigitalJoin(DIGITAL_JOINS.CAM_FOCUS_IN);
  const [, , setFocusOut] = useDigitalJoin(DIGITAL_JOINS.CAM_FOCUS_OUT);

  const dpadMap = useMemo(
    () => ({ up: dpadUp, down: dpadDown, left: dpadLeft, right: dpadRight }),
    [dpadUp, dpadDown, dpadLeft, dpadRight]
  );

  const handleCameraSelect = useCallback((cameraKey) => {
    setSelectedCamera(cameraKey);
    pulse(cameraSelectFns[cameraKey] || cameraSelectFns.leftTop);
  }, [cameraSelectFns]);

  const handleDirectionDown = (dir) => dpadMap[dir]?.press();
  const handleDirectionUp   = (dir) => dpadMap[dir]?.release();

  const handleCenterPress = () => {
    dpadSel.press();
    setTimeout(() => dpadSel.release(), 100);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <>
          <Camera size={20} />
          <span>Camera Controls</span>
        </>
      }
      maxWidth="max-w-6xl"
      height="76vh"
    >
      <div className="h-full flex flex-col gap-5">
        <div className="grid grid-cols-4 gap-3" role="group" aria-label="Camera selection">
          {CAMERA_OPTIONS.map(({ key, label }) => (
            <Button
              key={key}
              variant={selectedCamera === key ? 'primary' : 'secondary'}
              size="md"
              onClick={() => handleCameraSelect(key)}
              className="w-full py-3 text-sm font-semibold"
              aria-pressed={selectedCamera === key}
            >
              {label}
            </Button>
          ))}
        </div>

        <div
          className="grid flex-1 min-h-0 items-center"
          style={{
            gridTemplateColumns: 'minmax(0,1fr) minmax(120px,160px) auto minmax(120px,160px) minmax(0,1fr)',
            columnGap: '1rem',
          }}
        >
          <div />

          <div className="flex flex-col gap-4 justify-center self-center">
            <HoldButton
              onPress={() => pulse(setFocusIn)}
              onRelease={() => {}}
              icon={Focus}
              label="Focus In"
            />
            <HoldButton
              onPress={() => pulse(setFocusOut)}
              onRelease={() => {}}
              icon={Focus}
              label="Focus Out"
            />
          </div>

          <div className="flex items-center justify-center min-w-0">
            <DPad
              onDirectionDown={handleDirectionDown}
              onDirectionUp={handleDirectionUp}
              onCenterPress={handleCenterPress}
              sizeMultiplier={1.35}
            />
          </div>

          <div className="flex flex-col gap-4 justify-center self-center">
            <HoldButton
              onPress={zoomInCtl.press}
              onRelease={zoomInCtl.release}
              icon={ZoomIn}
              label="Zoom In"
            />
            <HoldButton
              onPress={zoomOutCtl.press}
              onRelease={zoomOutCtl.release}
              icon={ZoomOut}
              label="Zoom Out"
            />
          </div>

          <div />
        </div>
      </div>
    </Modal>
  );
};

export default VCCameraControlsModal;

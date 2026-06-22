import { useState } from 'react';
import { ZoomIn, ZoomOut, Camera } from 'lucide-react';
import { useDigitalJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import DPad from '../components/ui/DPadV2';

const sendPulse = (setFn) => {
  setFn?.(true);
  setTimeout(() => setFn?.(false), 100);
};

const useMaintainedJoin = (join) => {
  const [, , set] = useDigitalJoin(join);
  return { press: () => set(true), release: () => set(false) };
};

const HoldButton = ({ onPress, onRelease, icon: Icon, label, disabled }) => {
  const [held, setHeld] = useState(false);

  const handleDown = () => {
    if (disabled) return;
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
      onPointerCancel={handleUp}
      disabled={disabled}
      className="flex items-center justify-center gap-2 w-full px-4 py-3.5 rounded-xl border-2 font-semibold text-sm transition-all duration-100 active:scale-95 select-none disabled:opacity-60"
      style={
        held
          ? {
              background: 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)',
              borderColor: 'var(--color-primary)',
              color: '#fff',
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

const CAMERAS = [
  { id: 1, label: 'Camera 1', selectJoin: DIGITAL_JOINS.CAM_SELECT_1 },
  { id: 2, label: 'Camera 2', selectJoin: DIGITAL_JOINS.CAM_SELECT_2 },
];

const CameraControlsPage = () => {
  const [selectedCamera, setSelectedCamera] = useState(
    () => parseInt(safeSessionStorage.getItem('camSelectedCamera'), 10) || 1
  );

  const [, , setSelect1] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_1);
  const [, , setSelect2] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_2);

  const selectFns = { 1: setSelect1, 2: setSelect2 };

  const dpadUp    = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_UP);
  const dpadDown  = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_DOWN);
  const dpadLeft  = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_LEFT);
  const dpadRight = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_RIGHT);
  const zoomIn    = useMaintainedJoin(DIGITAL_JOINS.CAM_ZOOM_IN);
  const zoomOut   = useMaintainedJoin(DIGITAL_JOINS.CAM_ZOOM_OUT);

  const dpadMap = { up: dpadUp, down: dpadDown, left: dpadLeft, right: dpadRight };

  const ensureSelected = (camId) => {
    if (selectedCamera !== camId) {
      setSelectedCamera(camId);
      safeSessionStorage.setItem('camSelectedCamera', String(camId));
      sendPulse(selectFns[camId]);
    }
  };

  const handleDirectionDown = (camId, dir) => {
    ensureSelected(camId);
    dpadMap[dir]?.press();
  };

  const handleDirectionUp = (_camId, dir) => {
    dpadMap[dir]?.release();
  };

  return (
    <div
      className="h-full w-full flex gap-6 ipad:gap-8 p-6 ipad:p-8 overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {CAMERAS.map(({ id, label }) => {
        const isActive = selectedCamera === id;

        return (
          <Card
            key={id}
            className="flex-1 flex flex-col min-h-0 overflow-hidden"
            style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
                <Camera
                  className="w-5 h-5 ipad:w-6 ipad:h-6"
                  style={{ color: isActive ? 'var(--color-primary)' : 'var(--color-text-light)' }}
                />
                <span>{label}</span>
                {isActive && (
                  <span
                    className="ml-auto flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--color-success) 14%, transparent)',
                      color: 'var(--color-success)',
                      border: '1px solid color-mix(in srgb, var(--color-success) 30%, transparent)',
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--color-success)' }}
                    />
                    Active
                  </span>
                )}
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 ipad:gap-6">
              {/* D-Pad */}
              <div className="flex items-center justify-center">
                <DPad
                  showCenter={false}
                  sizeMultiplier={1.3}
                  onDirectionDown={(dir) => handleDirectionDown(id, dir)}
                  onDirectionUp={(dir) => handleDirectionUp(id, dir)}
                />
              </div>

              {/* Zoom buttons */}
              <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
                <HoldButton
                  onPress={() => { ensureSelected(id); zoomIn.press(); }}
                  onRelease={zoomIn.release}
                  icon={ZoomIn}
                  label="Zoom In"
                />
                <HoldButton
                  onPress={() => { ensureSelected(id); zoomOut.press(); }}
                  onRelease={zoomOut.release}
                  icon={ZoomOut}
                  label="Zoom Out"
                />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default CameraControlsPage;

import { useMemo, useState, useEffect, useRef } from 'react';
import { ZoomIn, ZoomOut, Focus, Wifi, WifiOff, Camera } from 'lucide-react';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';
import { safeSessionStorage } from '../../utils/safeStorage';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import DPad from '../../components/ui/DPadV2';

const HOLD_DURATION_MS = 3000;
const PRESET_FEEDBACK_MS = 3000;

const CAMERA_KEYS = ['leftTop', 'leftBottom', 'rightBottom', 'rightTop'];

const CAMERA_OPTIONS = [
  { key: 'leftTop', label: 'Left Camera', id: 1 },
  { key: 'leftBottom', label: 'Center Camera', id: 2 },
  { key: 'rightBottom', label: 'Right Camera', id: 3 },
  { key: 'rightTop', label: 'Rear Camera', id: 4 },
];

const sendPulse = (setFn) => {
  setFn?.(true);
  setTimeout(() => setFn?.(false), 100);
};

const useMaintainedJoin = (join) => {
  const [, , set] = useDigitalJoin(join);
  return { press: () => set(true), release: () => set(false) };
};

const getValidStoredCamera = () => {
  const stored = safeSessionStorage.getItem('sysSelectedCamera');
  return CAMERA_KEYS.includes(stored) ? stored : 'leftTop';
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

const CameraSelectButton = ({ label, isActive, onClick, disabled }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="relative overflow-hidden w-full min-h-[72px] rounded-xl border-2 px-3 py-3 text-sm font-semibold transition-all duration-200 active:scale-95 select-none touch-manipulation disabled:opacity-60"
      style={{
        background: isActive
          ? 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)'
          : 'linear-gradient(135deg, var(--color-primary-50) 0%, var(--color-primary-100) 58%, var(--color-primary-200) 100%)',
        borderColor: isActive ? 'transparent' : 'var(--color-primary-200)',
        color: isActive ? '#fff' : 'var(--color-heading)',
        boxShadow: isActive
          ? '0 10px 22px -12px color-mix(in srgb, var(--color-primary) 24%, transparent), inset 0 1px 0 rgba(255,255,255,0.04)'
          : '0 1px 2px rgba(0,0,0,0.04)',
      }}
      aria-pressed={isActive}
    >
      {isActive && <div className="absolute inset-0 pointer-events-none content-cubby-sheen" />}

      {isActive && (
        <div
          className="absolute inset-x-0 top-0 h-3/8 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.05), rgba(255,255,255,0.015), transparent)',
          }}
        />
      )}

      <span className="relative z-10 flex flex-col items-center justify-center gap-1.5">
        <Camera size={18} />
        <span className="text-xs font-semibold leading-tight text-center">{label}</span>
      </span>
    </button>
  );
};

const PresetButton = ({
  label,
  isActive,
  isSaving,
  isApplying,
  isLocked,
  onRecall,
  onSaveStart,
}) => {
  const holdTimerRef = useRef(null);
  const didSaveRef = useRef(false);
  const isPressingRef = useRef(false);

  useEffect(() => {
    return () => {
      clearTimeout(holdTimerRef.current);
    };
  }, []);

  const handleDown = (e) => {
    e.preventDefault();
    if (isApplying || isSaving || isLocked) return;

    isPressingRef.current = true;
    didSaveRef.current = false;

    holdTimerRef.current = setTimeout(() => {
      didSaveRef.current = true;
      onSaveStart?.();
    }, HOLD_DURATION_MS);
  };

  const handleUp = () => {
    if (!isPressingRef.current) return;

    isPressingRef.current = false;
    clearTimeout(holdTimerRef.current);

    if (!didSaveRef.current) {
      onRecall?.();
    }

    didSaveRef.current = false;
  };

  const buttonText = isApplying ? 'Recalling...' : isSaving ? 'Saving...' : label;

  return (
    <button
      type="button"
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerLeave={handleUp}
      onPointerCancel={handleUp}
      disabled={isApplying || isSaving}
      className={`relative w-full h-full py-2 text-sm font-semibold rounded-xl border-2 overflow-hidden transition-all duration-200 select-none touch-manipulation ${
        isApplying ? 'preset-applying' : ''
      }`}
      style={{
        background:
          isActive && !isApplying && !isSaving
            ? 'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)'
            : 'linear-gradient(135deg, var(--color-primary-50) 0%, var(--color-primary-100) 58%, var(--color-primary-200) 100%)',
        borderColor:
          isActive && !isApplying && !isSaving
            ? 'color-mix(in srgb, var(--color-primary-200) 12%, var(--color-primary-700) 88%)'
            : isApplying || isSaving
            ? 'transparent'
            : 'var(--color-primary-200)',
        color: isActive || isApplying || isSaving ? '#fff' : 'var(--color-heading)',
        boxShadow:
          isActive && !isApplying && !isSaving
            ? '0 10px 22px -12px color-mix(in srgb, var(--color-primary) 24%, transparent), inset 0 1px 0 rgba(255,255,255,0.04)'
            : '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      {isActive && !isApplying && !isSaving && (
        <div className="absolute inset-0 pointer-events-none content-cubby-sheen" />
      )}

      {isApplying && (
        <div
          className="absolute inset-y-0 left-0 pointer-events-none"
          style={{
            width: '100%',
            transition: 'width 2s ease-out',
            background:
              'linear-gradient(135deg, var(--color-primary-700) 0%, var(--color-primary-600) 58%, var(--color-primary-500) 100%)',
          }}
        />
      )}

      {isSaving && (
        <div
          className="absolute inset-y-0 left-0 pointer-events-none"
          style={{
            width: '100%',
            transition: 'width 3s ease-out',
            background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
          }}
        />
      )}

      {isActive && !isApplying && !isSaving && (
        <div
          className="absolute inset-x-0 top-0 h-3/8 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.06), transparent)',
          }}
        />
      )}

      <span className="relative z-10 text-xs font-semibold">{buttonText}</span>
    </button>
  );
};

const ShimmerSegmentedPair = ({
  label,
  isOn,
  onIcon: OnIcon,
  offIcon: OffIcon,
  onClickOn,
  onClickOff,
  disabled,
}) => {
  return (
    <div
      className={`flex flex-col gap-2 p-4 rounded-xl border-2 transition-all duration-300 ${
        isOn ? 'tracking-bar-on' : 'tracking-bar-off'
      } ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
    >
      <div className="flex items-center justify-between">
        <p
          className="text-xs font-semibold uppercase tracking-wide"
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

      <div className="flex gap-2">
        <Button
          variant={isOn ? 'primary' : 'secondary'}
          size="sm"
          onClick={onClickOn}
          disabled={disabled}
          className="flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold min-h-10"
        >
          <OnIcon className="w-4 h-4" />
          <span>On</span>
        </Button>

        <Button
          variant={!isOn ? 'danger' : 'secondary'}
          size="sm"
          onClick={onClickOff}
          disabled={disabled}
          className="flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold min-h-10"
        >
          <OffIcon className="w-4 h-4" />
          <span>Off</span>
        </Button>
      </div>
    </div>
  );
};

const CameraControls = () => {
  const [selectedCamera, setSelectedCamera] = useState(getValidStoredCamera);
  const [trackingOn, setTrackingOn] = useState(
    () => safeSessionStorage.getItem('sysCamTrackingOn') === 'true'
  );

  const [activePreset, setActivePreset] = useState(
    () => parseInt(safeSessionStorage.getItem('sysCamActivePreset'), 10) || null
  );
  const [applyingPreset, setApplyingPreset] = useState(null);
  const [savingPreset, setSavingPreset] = useState(null);
  const saveTimerRef = useRef(null);

  useEffect(() => {
    if (!CAMERA_KEYS.includes(selectedCamera)) {
      setSelectedCamera('leftTop');
      return;
    }
    safeSessionStorage.setItem('sysSelectedCamera', selectedCamera);
  }, [selectedCamera]);

  useEffect(() => {
    return () => {
      clearTimeout(saveTimerRef.current);
    };
  }, []);

  const [, , setSelect1] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_1);
  const [, , setSelect2] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_2);
  const [, , setSelect3] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_3);
  const [, , setSelect4] = useDigitalJoin(DIGITAL_JOINS.CAM_SELECT_4);

  const cameraSelectFns = useMemo(
    () => ({
      leftTop: setSelect1,
      leftBottom: setSelect2,
      rightBottom: setSelect3,
      rightTop: setSelect4,
    }),
    [setSelect1, setSelect2, setSelect3, setSelect4]
  );

  const dpadUp = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_UP);
  const dpadDown = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_DOWN);
  const dpadLeft = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_LEFT);
  const dpadRight = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_RIGHT);
  const dpadSel = useMaintainedJoin(DIGITAL_JOINS.CAM_DPAD_SELECT);
  const zoomInCtl = useMaintainedJoin(DIGITAL_JOINS.CAM_ZOOM_IN);
  const zoomOutCtl = useMaintainedJoin(DIGITAL_JOINS.CAM_ZOOM_OUT);

  const [, , setFocusIn] = useDigitalJoin(DIGITAL_JOINS.CAM_FOCUS_IN);
  const [, , setFocusOut] = useDigitalJoin(DIGITAL_JOINS.CAM_FOCUS_OUT);

  const [, , sendTrackingOn] = useDigitalJoin(DIGITAL_JOINS.CAM_AUTO_TRACKING_ON);
  const [, , sendTrackingOff] = useDigitalJoin(DIGITAL_JOINS.CAM_AUTO_TRACKING_OFF);
  const [, , setCamDefault] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_DEFAULT);
  const [, , setCamFillView] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_FILL_VIEW);

  const [, , save1] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_1);
  const [, , save2] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_2);
  const [, , save3] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_3);
  const [, , save4] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_4);
  const [, , save5] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_5);
  const [, , save6] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_6);
  const [, , save7] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_7);
  const [, , save8] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_8);
  const [, , save9] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_9);
  const [, , save10] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_10);
  const [, , save11] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_11);
  const [, , save12] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_12);
  const [, , save13] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_13);
  const [, , save14] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_14);
  const [, , save15] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_15);
  const [, , save16] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_16);
  const [, , save17] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_17);
  const [, , save18] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_18);
  const [, , save19] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_19);
  const [, , save20] = useDigitalJoin(DIGITAL_JOINS.SYS_CAM_PRESET_SAVE_20);

  const presetSaveSetters = [
    save1, save2, save3, save4, save5,
    save6, save7, save8, save9, save10,
    save11, save12, save13, save14, save15,
    save16, save17, save18, save19, save20,
  ];

  const presetLocked = applyingPreset !== null || savingPreset !== null;
  const ptzLocked = trackingOn || presetLocked;

  const handleCameraSelect = (key) => {
    if (presetLocked) return;
    setSelectedCamera(key);
    sendPulse(cameraSelectFns[key] || cameraSelectFns.leftTop);
  };

  const dpadMap = useMemo(
    () => ({ up: dpadUp, down: dpadDown, left: dpadLeft, right: dpadRight }),
    [dpadUp, dpadDown, dpadLeft, dpadRight]
  );

  const handleDirectionDown = (dir) => {
    if (ptzLocked) return;
    dpadMap[dir]?.press();
  };

  const handleDirectionUp = (dir) => {
    dpadMap[dir]?.release();
  };

  const handleCenterPress = () => {
    if (ptzLocked) return;
    dpadSel.press();
    setTimeout(() => dpadSel.release(), 100);
  };

  const handleTrackingOn = () => {
    if (presetLocked) return;
    setTrackingOn(true);
    safeSessionStorage.setItem('sysCamTrackingOn', 'true');
    sendPulse(sendTrackingOn);
  };

  const handleTrackingOff = () => {
    if (presetLocked) return;
    setTrackingOn(false);
    safeSessionStorage.setItem('sysCamTrackingOn', 'false');
    sendPulse(sendTrackingOff);
  };

  const handlePresetRecall = (presetNum) => {
    if (presetLocked) return;
    setActivePreset(presetNum);
    safeSessionStorage.setItem('sysCamActivePreset', String(presetNum));
    setApplyingPreset(presetNum);
    sendPulse(presetSaveSetters[presetNum - 1]);

    setTimeout(() => {
      setActivePreset(null);
      setApplyingPreset(null);
      safeSessionStorage.removeItem('sysCamActivePreset');
    }, PRESET_FEEDBACK_MS);
  };

  const handlePresetSaveStart = (presetNum) => {
    if (presetLocked) return;

    clearTimeout(saveTimerRef.current);

    setActivePreset(presetNum);
    safeSessionStorage.setItem('sysCamActivePreset', String(presetNum));
    setSavingPreset(presetNum);
    presetSaveSetters[presetNum - 1]?.(true);

    saveTimerRef.current = setTimeout(() => {
      presetSaveSetters[presetNum - 1]?.(false);
      setSavingPreset(null);
      setActivePreset(null);
      safeSessionStorage.removeItem('sysCamActivePreset');
      saveTimerRef.current = null;
    }, PRESET_FEEDBACK_MS);
  };

  return (
    <div className="h-full w-full px-6 py-5 overflow-hidden">
      <div className="grid h-full grid-cols-[1.35fr_0.95fr] gap-5">
        <Card
          className="h-full flex flex-col gap-5 min-h-0"
          style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
        >
          <div className="grid grid-cols-4 gap-3 flex-shrink-0 whitespace-nowrap" role="group" aria-label="Camera selection">
            {CAMERA_OPTIONS.map(({ key, label }) => (
              <CameraSelectButton
                key={key}
                label={label}
                isActive={selectedCamera === key}
                onClick={() => handleCameraSelect(key)}
                disabled={presetLocked}
              />
            ))}
          </div>

          <div className="relative flex-1 min-h-0">
            {ptzLocked && (
              <div
                className={`absolute inset-0 z-30 rounded-xl flex items-center justify-center pointer-events-auto transition-all duration-300 ${
                  trackingOn ? 'tracking-panel-on' : ''
                }`}
                style={{
                  backgroundColor: trackingOn
                    ? 'color-mix(in srgb, var(--color-bg) 74%, transparent)'
                    : 'color-mix(in srgb, var(--color-bg) 82%, transparent)',
                  backdropFilter: 'blur(10px)',
                }}
              >
                <div className="text-center px-6">
                  {trackingOn ? (
                    <>
                      <div
                        className="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center content-hero-breath"
                        style={{
                          backgroundColor: 'color-mix(in srgb, var(--color-primary) 12%, transparent)',
                          boxShadow: '0 0 24px color-mix(in srgb, var(--color-primary) 18%, transparent)',
                        }}
                      >
                        <Wifi
                          className="w-8 h-8 animate-pulse"
                          style={{ color: 'var(--color-primary)' }}
                        />
                      </div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>
                        Auto-Tracking Active
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'var(--color-text-light)' }}>
                        Manual PTZ disabled
                      </p>
                    </>
                  ) : (
                    <>
                      <div
                        className="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor: 'color-mix(in srgb, var(--color-primary) 10%, transparent)',
                          boxShadow: '0 0 20px color-mix(in srgb, var(--color-primary) 14%, transparent)',
                        }}
                      >
                        <div
                          className="w-10 h-10 rounded-full border-[3px] animate-spin"
                          style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}
                        />
                      </div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>
                        Preset Operation In Progress
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'var(--color-text-light)' }}>
                        Camera select and PTZ temporarily locked
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}

            <div
              className="h-full grid items-center"
              style={{
                gridTemplateColumns: 'minmax(0,1fr) minmax(136px,176px) auto minmax(136px,176px) minmax(0,1fr)',
                columnGap: '2rem',
              }}
            >
              <div />

              <div className="flex flex-col gap-5 justify-center self-center px-2">
                <HoldButton
                  onPress={() => sendPulse(setFocusIn)}
                  onRelease={() => {}}
                  icon={Focus}
                  label="Focus In"
                  disabled={ptzLocked}
                />
                <HoldButton
                  onPress={() => sendPulse(setFocusOut)}
                  onRelease={() => {}}
                  icon={Focus}
                  label="Focus Out"
                  disabled={ptzLocked}
                />
              </div>

              <div className="flex items-center justify-center min-w-0">
                <DPad
                  onDirectionDown={handleDirectionDown}
                  onDirectionUp={handleDirectionUp}
                  onCenterPress={handleCenterPress}
                  sizeMultiplier={1.2}
                />
              </div>

              <div className="flex flex-col gap-5 justify-center self-center px-2">
                <HoldButton
                  onPress={zoomInCtl.press}
                  onRelease={zoomInCtl.release}
                  icon={ZoomIn}
                  label="Zoom In"
                  disabled={ptzLocked}
                />
                <HoldButton
                  onPress={zoomOutCtl.press}
                  onRelease={zoomOutCtl.release}
                  icon={ZoomOut}
                  label="Zoom Out"
                  disabled={ptzLocked}
                />
              </div>

              <div />
            </div>
          </div>

          <div className="flex gap-4 flex-shrink-0">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => !ptzLocked && sendPulse(setCamDefault)}
              disabled={ptzLocked}
              className="flex-1 py-3 text-sm font-semibold"
            >
              Default
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => !ptzLocked && sendPulse(setCamFillView)}
              disabled={ptzLocked}
              className="flex-1 py-3 text-sm font-semibold"
            >
              Fill View
            </Button>
          </div>
        </Card>

        <Card
          className="h-full flex flex-col min-h-0"
          style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
        >
          <div className="flex-1 flex flex-col gap-2 min-h-0 p-3">
            <ShimmerSegmentedPair
              label="Tracking"
              isOn={trackingOn}
              onIcon={Wifi}
              offIcon={WifiOff}
              onClickOn={handleTrackingOn}
              onClickOff={handleTrackingOff}
              disabled={presetLocked}
            />

            <div
              className="flex items-center justify-between rounded-xl border px-3 py-2.5 flex-shrink-0"
              style={{
                backgroundColor: 'var(--color-bg)',
                borderColor: 'var(--color-border)',
              }}
            >
              <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-light)' }}>
                Active Camera
              </span>
              <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
                {CAMERA_OPTIONS.find((camera) => camera.key === selectedCamera)?.label || 'Left Camera'}
              </span>
            </div>

            <div className="flex-1 min-h-0 flex flex-col">
              <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--color-text-light)' }}>
                Presets
              </p>

              <div className="grid grid-cols-4 grid-rows-5 gap-2 flex-1 min-h-0">
                {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                  <PresetButton
                    key={n}
                    label={`P${n}`}
                    isActive={activePreset === n}
                    isApplying={applyingPreset === n}
                    isSaving={savingPreset === n}
                    isLocked={presetLocked}
                    onRecall={() => handlePresetRecall(n)}
                    onSaveStart={() => handlePresetSaveStart(n)}
                  />
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CameraControls;
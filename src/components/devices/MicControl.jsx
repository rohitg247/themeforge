// src/components/devices/MicControl.jsx — BeFree (20 Pax Boardroom + Cafeteria, byte-identical)
import { useState, useRef, useEffect } from 'react';
import { Plus, Minus, Mic, MicOff } from 'lucide-react';
import { useAnalogJoin } from '../../hooks/useJoin';
import Button from '../ui/Button';
import VolumeSlider from '../ui/VolumeSlider';
import { safeSessionStorage } from '../../utils/safeStorage';

const HOLD_DURATION_MS = 2000;

const MicControl = ({ name, micId, levelJoin, toggleJoin, defaultLevel = 70 }) => {
  const [level, setLevel] = useState(() => {
    const saved = safeSessionStorage.getItem(`mic_${micId}_level`);
    return saved !== null ? parseInt(saved, 10) : defaultLevel;
  });

  const [micOn, setMicOn] = useState(() => {
    return safeSessionStorage.getItem(`mic_${micId}_toggle`) === 'true';
  });

  const [isDefaultPressed, setIsDefaultPressed] = useState(false);
  const [defaultProgress, setDefaultProgress] = useState(0);

  const [, setLevelAnalog] = useAnalogJoin(levelJoin, level);
  const [, setToggleAnalog] = useAnalogJoin(toggleJoin);

  const holdTimerRef = useRef(null);
  const progressTimerRef = useRef(null);

  useEffect(() => {
    safeSessionStorage.setItem(`mic_${micId}_level`, level);
  }, [micId, level]);

  useEffect(() => {
    safeSessionStorage.setItem(`mic_${micId}_toggle`, micOn);
  }, [micId, micOn]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, []);

  const resetHoldState = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    setIsDefaultPressed(false);
    setDefaultProgress(0);
  };

  const handleIncrease = () => {
    const next = Math.min(100, level + 5);
    setLevel(next);
    setLevelAnalog(next);
  };

  const handleDecrease = () => {
    const next = Math.max(0, level - 5);
    setLevel(next);
    setLevelAnalog(next);
  };

  const handleToggle = () => {
    const next = !micOn;
    setMicOn(next);
    setToggleAnalog(next ? 1 : 0);
  };

  const handleDefaultPressStart = () => {
    if (holdTimerRef.current) return;

    setIsDefaultPressed(true);
    setDefaultProgress(0);

    holdTimerRef.current = setTimeout(() => {
      setLevel(defaultLevel);
      setLevelAnalog(defaultLevel);
      safeSessionStorage.setItem(`mic_${micId}_level`, defaultLevel);
      resetHoldState();
    }, HOLD_DURATION_MS);

    const startedAt = Date.now();
    progressTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setDefaultProgress(pct);
    }, 50);
  };

  const handleDefaultPressEnd = () => {
    resetHoldState();
  };

  return (
    <div className="room-mic-control flex flex-col items-center gap-2 ipad:gap-2.5 xl:gap-3 h-full w-full">
      <Button
        variant="success"
        size="sm"
        onClick={handleIncrease}
        className="w-full flex items-center justify-center flex-shrink-0 room-mic-action-btn"
        aria-label={`Increase ${name} level`}
      >
        <Plus size={14} className="ipad:w-4 ipad:h-4" />
      </Button>

      <div className="room-mic-slider-wrap flex-1 min-h-0 w-full">
        <VolumeSlider
          value={level}
          onChange={() => {}}
          onChangeComplete={() => {}}
          min={0}
          max={100}
          step={1}
          showValue={true}
          label=""
          className="flex-1 min-h-0 w-full"
        />
      </div>

      <Button
        variant="primary"
        size="sm"
        onClick={handleDecrease}
        className="w-full flex items-center justify-center flex-shrink-0 room-mic-action-btn"
        aria-label={`Decrease ${name} level`}
      >
        <Minus size={14} className="ipad:w-4 ipad:h-4" />
      </Button>

      <div
        className="room-mic-divider w-full flex-shrink-0"
        style={{ borderColor: 'var(--color-border)' }}
      />

      <Button
        variant={micOn ? 'success' : 'danger'}
        size="sm"
        onClick={handleToggle}
        className="w-full flex items-center justify-center gap-1 flex-shrink-0 room-mic-toggle-btn"
        aria-label={micOn ? `${name} on` : `${name} off`}
      >
        {micOn ? <Mic size={14} className="ipad:w-4 ipad:h-4" /> : <MicOff size={14} className="ipad:w-4 ipad:h-4" />}
      </Button>

      <div className="relative w-full flex-shrink-0">
        <Button
          variant={isDefaultPressed ? 'primary' : 'secondary'}
          size="sm"
          onMouseDown={handleDefaultPressStart}
          onMouseUp={handleDefaultPressEnd}
          onMouseLeave={handleDefaultPressEnd}
          onTouchStart={handleDefaultPressStart}
          onTouchEnd={handleDefaultPressEnd}
          className="w-full flex items-center justify-center overflow-hidden relative room-mic-default-btn"
        >
          {isDefaultPressed && (
            <div
              className="room-mic-default-fill absolute inset-y-0 left-0 transition-none"
              style={{ width: `${defaultProgress}%` }}
            />
          )}
          <span className="relative z-10 text-xs ipad:text-sm font-semibold">
            {isDefaultPressed ? 'Resetting...' : 'Default'}
          </span>
        </Button>
      </div>

      <p
        className="text-[10px] ipad:text-[11px] text-center leading-tight flex-shrink-0"
        style={{ color: 'var(--color-text-light)' }}
      >
        Press and hold for 2 seconds
      </p>
    </div>
  );
};

export default MicControl;

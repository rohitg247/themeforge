// src/components/ui/LevelSlider.jsx
// Consolidated production slider. Vertical orientation, touch-first, backend-aware.
//
// API:
//   value             number (clamped to [min,max])
//   onChange          (v) => void — fires every tick during drag (LOCAL UI ONLY)
//   onChangeComplete  (v) => void — fires once on release (BACKEND PUBLISH)
//   min/max/step      numeric bounds
//   showValue         show percentage label
//   label             optional title above the track
//   interactive       set false for read-only display
//   colorScheme       'audio' | 'lighting' | 'default'
//
// Why two callbacks: onChange keeps the UI smooth during drag without flooding
// the processor. onChangeComplete is the single backend publish per gesture.

import { useState, useRef, useEffect } from 'react';

const COLOR_SCHEMES = {
  audio: (percentage) => {
    if (percentage <= 70) return 'from-green-500 to-green-600';
    if (percentage <= 90) return 'from-yellow-500 to-yellow-600';
    return 'from-red-500 to-red-600';
  },
  lighting: () => 'from-amber-400 to-amber-500',
  default: () => 'from-primary to-primary',
};

const LevelSlider = ({
  value = 50,
  onChange,
  onChangeComplete,
  min = 0,
  max = 100,
  step = 1,
  showValue = true,
  label = '',
  className = '',
  interactive = true,
  colorScheme = 'default',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef(null);
  const lastSentValueRef = useRef(null);

  const handleStart = (e) => {
    if (!interactive) return;
    setIsDragging(true);
    updateValue(e);
  };

  const handleMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    updateValue(e);
  };

  const handleEnd = (e) => {
    setIsDragging(false);
    if (onChangeComplete && sliderRef.current) {
      const clientY = e?.type?.includes('touch')
        ? e?.changedTouches?.[0]?.clientY
        : e?.clientY;
      const rect = sliderRef.current.getBoundingClientRect();
      let percentage = 1 - (clientY - rect.top) / rect.height;
      percentage = Math.max(0, Math.min(1, percentage));
      const newValue = min + (max - min) * percentage;
      const steppedValue = Math.round(newValue / step) * step;

      if (steppedValue !== lastSentValueRef.current) {
        lastSentValueRef.current = steppedValue;
        onChangeComplete(steppedValue);
      }
    }
  };

  const updateValue = (e) => {
    if (!sliderRef.current) return;
    const clientY = e.type.includes('touch') ? e.touches[0]?.clientY : e.clientY;
    const rect = sliderRef.current.getBoundingClientRect();
    let percentage = 1 - (clientY - rect.top) / rect.height;
    percentage = Math.max(0, Math.min(1, percentage));
    const newValue = min + (max - min) * percentage;
    const steppedValue = Math.round(newValue / step) * step;
    onChange?.(steppedValue);
  };

  useEffect(() => {
    if (!isDragging) return;
    const handleGlobalMove = (e) => handleMove(e);
    const handleGlobalEnd = (e) => handleEnd(e);

    document.addEventListener('mousemove', handleGlobalMove);
    document.addEventListener('mouseup', handleGlobalEnd);
    document.addEventListener('touchmove', handleGlobalMove, { passive: false });
    document.addEventListener('touchend', handleGlobalEnd);

    return () => {
      document.removeEventListener('mousemove', handleGlobalMove);
      document.removeEventListener('mouseup', handleGlobalEnd);
      document.removeEventListener('touchmove', handleGlobalMove);
      document.removeEventListener('touchend', handleGlobalEnd);
    };
  }, [isDragging]); // eslint-disable-line react-hooks/exhaustive-deps

  const percentage = ((value - min) / (max - min)) * 100;
  const colorClass = (COLOR_SCHEMES[colorScheme] || COLOR_SCHEMES.default)(percentage);

  return (
    <div className={`flex flex-col items-center justify-center gap-3 h-full ${className}`}>
      {label && (
        <label className="text-sm md:text-sm touchPanel:text-lg font-semibold text-heading">
          {label}
        </label>
      )}
      <div
        ref={sliderRef}
        className={`relative w-12 md:w-14 touchPanel:w-20 flex-1 min-h-12 md:min-h-16 touchPanel:min-h-20 bg-gradient-to-b from-gray-100 to-gray-200 rounded-full ${
          interactive ? 'cursor-pointer' : 'cursor-default'
        } select-none touch-none shadow-lg border-2 border-gray-300 transition-shadow hover:shadow-xl overflow-hidden`}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
        style={{ touchAction: 'none' }}
      >
        <div className="absolute inset-2 rounded-full bg-white opacity-30" />
        <div
          className={`absolute bottom-0 left-0 right-0 rounded-full bg-gradient-to-t ${colorClass} shadow-md`}
          style={{
            height: `clamp(0px, ${percentage}%, calc(100% - 0px))`,
            opacity: 0.9,
            transition: 'height 0s ease',
          }}
        />
      </div>
      {showValue && (
        <div className="text-center mt-2">
          <p className="text-xs font-semibold text-heading">
            {Math.round(percentage)}%
          </p>
        </div>
      )}
    </div>
  );
};

export default LevelSlider;

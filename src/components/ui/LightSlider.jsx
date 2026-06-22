// src/components/ui/LightSlider.jsx
// Vertical brightness slider — Basalte touchpanel UI.
// Narrower track, larger power button, 200ms throttled backend send during drag.
//
// Props:
//   value            (number 0–100) — current brightness; 0 = OFF
//   onChange         (fn)           — called every frame during drag (smooth UI only)
//   onSend           (fn)           — throttled every 200ms during drag + once on release
//   onToggle         (fn)           — power button tap
//   label            (string)
//   disabled         (bool)

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

const LightSlider = ({
  value = 0,
  onChange,
  onSend,
  onToggle,
  label = '',
  disabled = false,
  orientation = 'vertical',
}) => {
  const [isDragging, setIsDragging]   = useState(false);
  const trackRef      = useRef(null);
  const latestRef     = useRef(value);
  const throttleTimer = useRef(null);

  const isOn = value > 0;
  const pct  = Math.max(0, Math.min(100, value));

  const getValueFromEvent = (e) => {
    if (!trackRef.current) return value;
    const rect = trackRef.current.getBoundingClientRect();
    if (orientation === 'horizontal') {
      const clientX = e.type?.includes('touch')
        ? (e.touches?.[0] ?? e.changedTouches?.[0])?.clientX
        : e.clientX;
      if (clientX == null) return value;
      const raw = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) * 100;
      return Math.round(raw / 5) * 5;
    }
    const clientY = e.type?.includes('touch')
      ? (e.touches?.[0] ?? e.changedTouches?.[0])?.clientY
      : e.clientY;
    if (clientY == null) return value;
    const raw = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height)) * 100;
    return Math.round(raw / 5) * 5;
  };

  const fireSend = (v) => {
    if (throttleTimer.current) return;
    throttleTimer.current = setTimeout(() => {
      throttleTimer.current = null;
      onSend?.(latestRef.current);
    }, 200);
    onSend?.(v);
  };

  const handleTrackStart = (e) => {
    if (disabled) return;
    e.preventDefault();
    setIsDragging(true);
    const v = getValueFromEvent(e);
    latestRef.current = v;
    onChange?.(v);
    fireSend(v);
  };

  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (e) => {
      e.preventDefault();
      const v = getValueFromEvent(e);
      latestRef.current = v;
      onChange?.(v);
      fireSend(v);
    };
    const handleEnd = () => {
      setIsDragging(false);
      clearTimeout(throttleTimer.current);
      throttleTimer.current = null;
      onSend?.(latestRef.current);
    };
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup',   handleEnd);
    document.addEventListener('touchmove', handleMove, { passive: false });
    document.addEventListener('touchend',  handleEnd);
    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup',   handleEnd);
      document.removeEventListener('touchmove', handleMove);
      document.removeEventListener('touchend',  handleEnd);
    };
  }, [isDragging]); // eslint-disable-line react-hooks/exhaustive-deps

  if (orientation === 'horizontal') {
    return (
      <div
        className="flex items-center gap-3 select-none w-full"
        style={{ touchAction: 'none', minHeight: 48 }}
      >
        {/* Power button — 44x44 touch target */}
        <motion.button
          whileTap={{ scale: 0.88, transition: { type: 'spring', stiffness: 500, damping: 28 } }}
          onClick={onToggle}
          disabled={disabled}
          aria-label={isOn ? `Turn off ${label}` : `Turn on ${label}`}
          className="flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center border transition-all duration-200"
          style={{
            borderColor: isOn ? 'rgba(232,135,10,0.65)' : 'rgba(255,255,255,0.14)',
            background:  isOn ? 'rgba(232,135,10,0.18)' : 'rgba(255,255,255,0.05)',
            boxShadow:   isOn ? '0 0 14px rgba(232,135,10,0.32)' : 'none',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke={isOn ? '#E8870A' : 'rgba(255,255,255,0.32)'}
            strokeWidth="2.2" strokeLinecap="round"
          >
            <path d="M12 2v6" />
            <path d="M4.93 4.93A10 10 0 1 0 19.07 4.93" />
          </svg>
        </motion.button>

        {/* Label */}
        <span
          className="text-[12px] font-light tracking-[0.06em] truncate flex-shrink-0"
          style={{ color: 'rgba(255,255,255,0.78)', width: '32%', minWidth: 80 }}
        >
          {label}
        </span>

        {/* Track */}
        <div
          ref={trackRef}
          className="relative rounded-full overflow-hidden cursor-pointer flex-1"
          style={{
            height: 14,
            background:  'rgba(255,255,255,0.055)',
            border:      `1px solid ${isDragging ? 'rgba(232,135,10,0.40)' : 'rgba(255,255,255,0.09)'}`,
            touchAction: 'none',
            transition:  'border-color 0.2s ease',
          }}
          onMouseDown={handleTrackStart}
          onTouchStart={handleTrackStart}
        >
          <div
            className="absolute left-0 top-0 bottom-0 rounded-full"
            style={{
              width:      `${pct}%`,
              background: 'linear-gradient(to right, rgba(232,135,10,0.90) 0%, rgba(248,185,65,0.55) 100%)',
              transition: isDragging ? 'none' : 'width 0.22s ease',
            }}
          />
        </div>

        {/* Value */}
        <span
          className="text-[11px] font-light tabular-nums leading-none flex-shrink-0 text-right"
          style={{ color: isOn ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.25)', width: 38 }}
        >
          {isOn ? `${Math.round(pct)}%` : 'OFF'}
        </span>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col items-center gap-2 select-none w-full h-full"
      style={{ touchAction: 'none' }}
    >
      {/* Power button — large, 48×48 touch target */}
      <div className="w-full flex items-center justify-center flex-shrink-0" style={{ height: 48 }}>
        <motion.button
          whileTap={{ scale: 0.80 }}
          onClick={onToggle}
          disabled={disabled}
          aria-label={isOn ? `Turn off ${label}` : `Turn on ${label}`}
          className="w-14 h-14 rounded-full flex items-center justify-center border transition-all duration-200"
          style={{
            borderColor: isOn ? 'rgba(232,135,10,0.65)' : 'rgba(255,255,255,0.14)',
            background:   isOn ? 'rgba(232,135,10,0.18)' : 'rgba(255,255,255,0.05)',
            boxShadow:    isOn ? '0 0 14px rgba(232,135,10,0.32)' : 'none',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke={isOn ? '#E8870A' : 'rgba(255,255,255,0.32)'}
            strokeWidth="2.2" strokeLinecap="round"
          >
            <path d="M12 2v6" />
            <path d="M4.93 4.93A10 10 0 1 0 19.07 4.93" />
          </svg>
        </motion.button>
      </div>

      {/* Track — narrow width, full remaining height */}
      <div
        ref={trackRef}
        className="relative rounded-full overflow-hidden cursor-pointer flex-1 min-h-0 mt-3"
        style={{
          width:       'clamp(10px, 65%, 64px)',   /* ~half the previous width */
          background:  'rgba(255,255,255,0.055)',
          border:      `1px solid ${isDragging ? 'rgba(232,135,10,0.40)' : 'rgba(255,255,255,0.09)'}`,
          touchAction: 'none',
          transition:  'border-color 0.2s ease',
          alignSelf:   'center',
        }}
        onMouseDown={handleTrackStart}
        onTouchStart={handleTrackStart}
      >
        {/* Amber fill */}
        <div
          className="absolute bottom-0 left-0 right-0 rounded-full"
          style={{
            height:     `${pct}%`,
            background: 'linear-gradient(to top, rgba(232,135,10,0.90) 0%, rgba(248,185,65,0.55) 100%)',
            boxShadow:  isOn ? `0 -4px 14px rgba(232,135,10,${(0.07 + pct * 0.003).toFixed(3)})` : 'none',
            transition: isDragging ? 'none' : 'height 0.22s ease',
          }}
        />
        {/* Drag line */}
        {/* {isDragging && pct > 1 && pct < 99 && (
          <div
            className="absolute left-0 right-0 pointer-events-none"
            style={{
              bottom:     `${pct}%`,
              height:     2,
              background: 'rgba(248,185,65,0.92)',
              boxShadow:  '0 0 5px rgba(232,135,10,0.70)',
            }}
          />
        )} */}
      </div>

      {/* Value */}
      <span
        className="text-[10px] font-light tabular-nums leading-none flex-shrink-0"
        style={{ color: isOn ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.20)' }}
      >
        {isOn ? `${Math.round(pct)}%` : 'OFF'}
      </span>

      {/* Label */}
      <span
        className="text-[9px] md:text-[10px] font-light uppercase tracking-[0.06em] text-center leading-[1.3] flex-shrink-0 w-full px-0.5"
        style={{
          color:           'rgba(255,255,255,0.35)',
          display:         '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow:        'hidden',
          wordBreak:       'break-word',
        }}
      >
        {label}
      </span>
    </div>
  );
};

export default LightSlider;
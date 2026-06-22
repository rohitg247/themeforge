import { useState, useRef, useEffect } from 'react';


const VolumeSlider = ({
  value = 50,
  onChange,
  onChangeComplete,
  min = 0,
  max = 100,
  step = 1,
  showValue = true,
  label = 'Volume',
  className = '',
  sliderHeight = '', // DEPRECATED: Dynamic sizing now uses flex-1 h-full
  interactive = true, // ✅ NEW PROP - default true for backward compatibility
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isActive, setIsActive] = useState(false); // track mouse/finger pressed state
  const sliderRef = useRef(null);
  const lastSentValueRef = useRef(null);


  const handleStart = (e) => {
    if (!interactive) return; // ✅ ADDED - prevent drag if not interactive
    setIsDragging(true);
    setIsActive(true);       // Show thumb on press down
    updateValue(e);
  };


  const handleMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    updateValue(e);
  };


  const handleEnd = (e) => {
    setIsDragging(false);
    setIsActive(false);      // Hide thumb on release
    if (onChangeComplete && sliderRef.current) {
      const clientY = e?.type?.includes('touch') ? e?.changedTouches?.[0]?.clientY : e?.clientY;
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
  }, [isDragging]);


  const percentage = ((value - min) / (max - min)) * 100;


  const getColor = () => {
    if (percentage <= 70) {
      return 'from-green-500 to-green-600';
    } else if (percentage <= 90) {
      return 'from-yellow-500 to-yellow-600';
    } else {
      return 'from-red-500 to-red-600';
    }
  };


  return (
    <div className={`flex flex-col items-center justify-center gap-3 h-full ${className}`}>
      {label && (
        <label
          className="text-sm md:text-sm ipad:text-base xl:text-lg font-semibold"
          style={{ color: 'var(--color-heading)' }}
        >
          {label}
        </label>
      )}
      <div
        ref={sliderRef}
        className={`relative w-12 md:w-14 ipad:w-16 xl:w-20 ${sliderHeight || 'flex-1'} min-h-12 md:min-h-16 ipad:min-h-20 rounded-full ${interactive ? 'cursor-pointer' : 'cursor-default'} select-none touch-none shadow-lg border-2 transition-shadow hover:shadow-xl overflow-hidden`}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
        style={{
          touchAction: 'none',
          background: 'linear-gradient(to bottom, var(--color-bg-secondary), var(--color-bg))',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="absolute inset-2 rounded-full bg-white opacity-30" />
        <div
          className={`absolute bottom-0 left-0 right-0 rounded-full bg-gradient-to-t ${getColor()} shadow-md`}
          style={{
            height: `clamp(0px, ${percentage}%, calc(100% - 0px))`,
            opacity: 0.9,
            transition: 'height 0s ease',
          }}
        />
      </div>
      {showValue && (
        <div className="text-center mt-2">
          <p className="text-xs font-semibold" style={{ color: 'var(--color-heading)' }}>
            {Math.round(percentage)}%
          </p>
        </div>
      )}
    </div>
  );
};


export default VolumeSlider;

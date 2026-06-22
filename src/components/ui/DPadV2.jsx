import React, { useState } from 'react';

// Arrow SVG component with rotation and press translation
const ArrowTriangle = ({ direction, pressed, size = 28 }) => {
  const rotations = {
    up: 'rotate(0deg)',
    right: 'rotate(90deg)',
    down: 'rotate(180deg)',
    left: 'rotate(-90deg)',
  };

  const pressedTranslate = {
    up: 'translateY(-2px)',
    right: 'translateY(-2px)',
    down: 'translateY(-2px)',
    left: 'translateY(-2px)',
  };

  return (
    <svg
      width={size}
      height={size}
      style={{
        transform: `${rotations[direction]} ${pressed ? pressedTranslate[direction] : ''}`,
        transition: 'transform 0.15s ease',
        display: 'block',
        margin: 'auto',
      }}
      viewBox="0 0 30 30"
      aria-hidden="true"
      focusable="false"
    >
      <polygon points="15,5 27,25 3,25" fill={pressed ? '#9CA3AF' : '#fff'} />
    </svg>
  );
};

// Modern dark/cross d-pad
// Props:
//   onDirectionPress(dir)  - legacy: fires on click (pulse-style)
//   onDirectionDown(dir)   - fires on pointer down (for maintained/hold signals)
//   onDirectionUp(dir)     - fires on pointer up/leave (for maintained/hold signals)
//   onCenterPress()        - fires on center button click
const DPad = ({
  onDirectionPress,
  onDirectionDown,
  onDirectionUp,
  onCenterPress,
  isTouchPanel = false,
  sizeMultiplier = 1,
  showCenter = true,
}) => {
  const m = sizeMultiplier;
  const containerSize        = Math.round((isTouchPanel ? 264 : 176) * m);
  const directionalBtnSize   = Math.round((isTouchPanel ? 84 : 56) * m);
  const centerBtnSize        = Math.round((isTouchPanel ? 72 : 48) * m);
  const arrowSize            = Math.round((isTouchPanel ? 42 : 28) * m);
  const edgeOffset           = Math.round((isTouchPanel ? 18 : 12) * m);
  const crossVerticalWidth   = Math.round((isTouchPanel ? 90 : 64) * m);
  const crossVerticalHeight  = Math.round((isTouchPanel ? 216 : 144) * m);
  const crossHorizontalWidth = Math.round((isTouchPanel ? 216 : 144) * m);
  const crossHorizontalHeight= Math.round((isTouchPanel ? 90 : 64) * m);

  const [active, setActive] = useState(null);

  const crossBase = 'absolute bg-primary transition-all duration-150';
  const btnBase =
    'absolute flex items-center justify-center rounded-xl shadow-sm z-10 ' +
    'transition-all duration-100 select-none outline-none cursor-pointer ' +
    'active:scale-95 focus-visible:ring-2 ring-primary';
  const btnBg = 'bg-primary';
  const pressedBg = 'bg-gray-800';

  const handlePointerDown = (dir) => {
    setActive(dir);
    onDirectionDown?.(dir);
  };

  const handlePointerUp = (dir) => {
    setActive(null);
    onDirectionUp?.(dir);
  };

  const handlePointerLeave = (dir) => {
    if (active === dir) {
      setActive(null);
      onDirectionUp?.(dir);
    }
  };

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{
        width: containerSize,
        height: containerSize,
        minWidth: containerSize,
        minHeight: containerSize,
      }}
    >
      {/* Cross arms */}
      <div
        className={crossBase}
        style={{
          width: crossVerticalWidth,
          height: crossVerticalHeight,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          borderRadius: '35px / 75px',
          zIndex: 0,
        }}
      />
      <div
        className={crossBase}
        style={{
          width: crossHorizontalWidth,
          height: crossHorizontalHeight,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          borderRadius: '75px / 35px',
          zIndex: 0,
        }}
      />

      {/* Up */}
      <button
        className={`${btnBase} ${btnBg} ${active === 'up' ? pressedBg : ''}`}
        style={{ width: directionalBtnSize, height: directionalBtnSize, top: edgeOffset, left: '50%', transform: 'translateX(-50%)' }}
        onPointerDown={() => handlePointerDown('up')}
        onPointerUp={() => handlePointerUp('up')}
        onPointerLeave={() => handlePointerLeave('up')}
        onClick={() => onDirectionPress?.('up')}
        aria-label="Up"
        tabIndex={0}
        type="button"
      >
        <ArrowTriangle direction="up" pressed={active === 'up'} size={arrowSize} />
      </button>

      {/* Down */}
      <button
        className={`${btnBase} ${btnBg} ${active === 'down' ? pressedBg : ''}`}
        style={{ width: directionalBtnSize, height: directionalBtnSize, bottom: edgeOffset, left: '50%', transform: 'translateX(-50%)' }}
        onPointerDown={() => handlePointerDown('down')}
        onPointerUp={() => handlePointerUp('down')}
        onPointerLeave={() => handlePointerLeave('down')}
        onClick={() => onDirectionPress?.('down')}
        aria-label="Down"
        tabIndex={0}
        type="button"
      >
        <ArrowTriangle direction="down" pressed={active === 'down'} size={arrowSize} />
      </button>

      {/* Left */}
      <button
        className={`${btnBase} ${btnBg} ${active === 'left' ? pressedBg : ''}`}
        style={{ width: directionalBtnSize, height: directionalBtnSize, left: edgeOffset, top: '50%', transform: 'translateY(-50%)' }}
        onPointerDown={() => handlePointerDown('left')}
        onPointerUp={() => handlePointerUp('left')}
        onPointerLeave={() => handlePointerLeave('left')}
        onClick={() => onDirectionPress?.('left')}
        aria-label="Left"
        tabIndex={0}
        type="button"
      >
        <ArrowTriangle direction="left" pressed={active === 'left'} size={arrowSize} />
      </button>

      {/* Right */}
      <button
        className={`${btnBase} ${btnBg} ${active === 'right' ? pressedBg : ''}`}
        style={{ width: directionalBtnSize, height: directionalBtnSize, right: edgeOffset, top: '50%', transform: 'translateY(-50%)' }}
        onPointerDown={() => handlePointerDown('right')}
        onPointerUp={() => handlePointerUp('right')}
        onPointerLeave={() => handlePointerLeave('right')}
        onClick={() => onDirectionPress?.('right')}
        aria-label="Right"
        tabIndex={0}
        type="button"
      >
        <ArrowTriangle direction="right" pressed={active === 'right'} size={arrowSize} />
      </button>

      {/* Center OK */}
      {showCenter && (
        <button
          className={`absolute flex items-center justify-center rounded-full z-20
                       transition-all duration-100 select-none outline-none cursor-pointer
                       active:scale-95 focus-visible:ring-2 ring-primary ${btnBg}
                       ${active === 'center' ? pressedBg : ''}`}
          style={{ width: centerBtnSize, height: centerBtnSize, left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
          onPointerDown={() => setActive('center')}
          onPointerUp={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          onClick={() => onCenterPress?.()}
          aria-label="OK"
          tabIndex={0}
          type="button"
        >
          <span className={`font-bold text-white ${isTouchPanel ? 'text-sm' : 'text-xs'}`}>OK</span>
        </button>
      )}
    </div>
  );
};

export default DPad;

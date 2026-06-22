import { useState } from 'react';

const ArrowTriangle = ({ direction, pressed, size = 28 }) => {
  const rotations = {
    up: 'rotate(0deg)',
    right: 'rotate(90deg)',
    down: 'rotate(180deg)',
    left: 'rotate(-90deg)',
  };

  return (
    <svg
      width={size}
      height={size}
      style={{
        transform: `${rotations[direction]} ${pressed ? 'translateY(-1.5px)' : ''}`,
        transition: 'transform 0.12s ease, filter 0.12s ease',
        display: 'block',
        margin: 'auto',
        filter: pressed
          ? 'drop-shadow(0 0 4px var(--color-glow-primary))'
          : 'none',
      }}
      viewBox="0 0 30 30"
      aria-hidden="true"
      focusable="false"
    >
      <polygon
        points="15,6 26,24 4,24"
        style={{
          fill: pressed
            ? 'var(--color-primary)'
            : 'var(--color-dpad-arrow)',
          transition: 'fill 0.12s ease',
        }}
      />
    </svg>
  );
};

// Circular-plate DPad — 21 Pac Boardroom / MPR design
// Props:
//   onDirectionPress(dir)  — fires on click (pulse-style, legacy)
//   onDirectionDown(dir)   — fires on pointer down (maintained hold signals)
//   onDirectionUp(dir)     — fires on pointer up/leave (maintained hold signals)
//   onCenterPress()        — fires on center button click
//   isTouchPanel           — boolean, true for 1920×1200 panel
//   sizeMultiplier         — optional scale factor (default 1)
const DPad = ({
  onDirectionPress,
  onDirectionDown,
  onDirectionUp,
  onCenterPress,
  isTouchPanel,
  sizeMultiplier = 1,
}) => {
  const detectedTP = window.matchMedia('(min-width: 1920px) and (min-height: 1200px)').matches;
  const resolvedTP = isTouchPanel ?? detectedTP;
  const m = sizeMultiplier;
  const S = {
    container:   Math.round((resolvedTP ? 270 : 180) * m),
    btnDir:      Math.round((resolvedTP ? 82  : 54 ) * m),
    btnCenter:   Math.round((resolvedTP ? 68  : 46 ) * m),
    arrow:       Math.round((resolvedTP ? 38  : 26 ) * m),
    edgeOffset:  Math.round((resolvedTP ? 14  : 9  ) * m),
    recessPad:   Math.round((resolvedTP ? 8   : 6  ) * m),
  };

  const [active, setActive] = useState(null);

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

  const getDirStyle = (dir) => ({
    position:     'absolute',
    width:        S.btnDir,
    height:       S.btnDir,
    display:      'flex',
    alignItems:   'center',
    justifyContent: 'center',
    borderRadius: '50%',
    zIndex:       10,
    cursor:       'pointer',
    userSelect:   'none',
    outline:      'none',
    willChange:   'transform',
    background:   active === dir
      ? 'var(--color-dpad-btn-bg-active)'
      : 'var(--color-dpad-btn-bg)',
    border:       `1px solid ${active === dir ? 'var(--color-dpad-btn-border-active)' : 'var(--color-dpad-btn-border)'}`,
    boxShadow:    active === dir
      ? 'inset 0 3px 8px rgba(0,0,0,0.45)'
      : 'inset 0 1px 0 rgba(255,255,255,0.12), 0 4px 10px rgba(0,0,0,0.3)',
    transform:    active === dir ? 'scale(0.92)' : 'scale(1)',
    transition:   'transform 0.12s ease, box-shadow 0.15s ease, background 0.15s ease, border-color 0.15s ease',
  });

  const positions = {
    up:    { top: S.edgeOffset,    left: '50%', marginLeft: -(S.btnDir / 2) },
    down:  { bottom: S.edgeOffset, left: '50%', marginLeft: -(S.btnDir / 2) },
    left:  { left: S.edgeOffset,   top: '50%',  marginTop:  -(S.btnDir / 2) },
    right: { right: S.edgeOffset,  top: '50%',  marginTop:  -(S.btnDir / 2) },
  };

  const dirs = ['up', 'down', 'left', 'right'];

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ width: S.container, height: S.container, minWidth: S.container, minHeight: S.container }}
    >
      {/* Outer circular plate */}
      <div
        style={{
          position:     'absolute',
          inset:        0,
          borderRadius: '50%',
          background:   'var(--color-dpad-plate)',
          border:       '1px solid var(--color-dpad-plate-border)',
          boxShadow:    '0 8px 32px rgba(0,0,0,0.45), 0 2px 8px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.06)',
          zIndex:       0,
        }}
      />

      {/* Center recessed ring */}
      <div
        style={{
          position:     'absolute',
          width:        S.btnCenter + S.recessPad * 2,
          height:       S.btnCenter + S.recessPad * 2,
          left:         '50%',
          top:          '50%',
          transform:    'translate(-50%, -50%)',
          borderRadius: '50%',
          background:   'var(--color-dpad-recess)',
          border:       '1px solid var(--color-dpad-recess-border)',
          boxShadow:    'inset 0 2px 6px rgba(0,0,0,0.22)',
          zIndex:       9,
        }}
      />

      {/* Directional buttons */}
      {dirs.map((dir) => (
        <button
          key={dir}
          style={{ ...getDirStyle(dir), ...positions[dir] }}
          onPointerDown={() => handlePointerDown(dir)}
          onPointerUp={() => handlePointerUp(dir)}
          onPointerLeave={() => handlePointerLeave(dir)}
          onClick={() => onDirectionPress?.(dir)}
          aria-label={dir.charAt(0).toUpperCase() + dir.slice(1)}
          tabIndex={0}
          type="button"
        >
          <ArrowTriangle direction={dir} pressed={active === dir} size={S.arrow} />
        </button>
      ))}

      {/* Center OK button */}
      <button
        style={{
          position:     'absolute',
          display:      'flex',
          alignItems:   'center',
          justifyContent: 'center',
          borderRadius: '50%',
          zIndex:       20,
          cursor:       'pointer',
          userSelect:   'none',
          outline:      'none',
          width:        S.btnCenter,
          height:       S.btnCenter,
          left:         '50%',
          top:          '50%',
          transform:    `translate(-50%, -50%) ${active === 'center' ? 'scale(0.91)' : 'scale(1)'}`,
          transition:   'all 0.12s ease',
          background:   active === 'center'
            ? 'linear-gradient(145deg, var(--color-primary-700), var(--color-primary-600))'
            : 'linear-gradient(145deg, var(--color-primary-600), var(--color-primary-500))',
          border:       '1px solid rgba(255,255,255,0.15)',
          boxShadow:    active === 'center'
            ? 'inset 0 3px 8px rgba(0,0,0,0.4)'
            : `0 0 16px var(--color-glow-primary), inset 0 1px 0 rgba(255,255,255,0.20), 0 4px 10px rgba(0,0,0,0.28)`,
        }}
        onPointerDown={() => setActive('center')}
        onPointerUp={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        onClick={() => onCenterPress?.()}
        aria-label="OK"
        tabIndex={0}
        type="button"
      >
        {/* Inner shine ring */}
        <div
          style={{
            position:     'absolute',
            inset:        3,
            borderRadius: '50%',
            border:       '1px solid rgba(255,255,255,0.12)',
            pointerEvents: 'none',
          }}
        />
        <span
          style={{
            fontWeight:    700,
            color:         '#ffffff',
            fontSize:      resolvedTP ? '13px' : '10px',
            letterSpacing: '0.08em',
            position:      'relative',
            zIndex:        1,
            textShadow:    '0 1px 3px rgba(0,0,0,0.4)',
          }}
        >
          OK
        </span>
      </button>
    </div>
  );
};

export default DPad;

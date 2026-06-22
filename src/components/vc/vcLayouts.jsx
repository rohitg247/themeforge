import { DIGITAL_JOINS } from '../../crestron/joins';

export const VC_LAYOUTS = [
  { key: 'layout1', label: 'Discussion Mode', type: 'discussion',  join: DIGITAL_JOINS.VC_LAYOUT_1 },
  { key: 'layout2', label: 'Full Window',     type: 'full',        join: DIGITAL_JOINS.VC_LAYOUT_2 },
  { key: 'layout3', label: 'Center Window',   type: 'center',      join: DIGITAL_JOINS.VC_LAYOUT_3 },
  { key: 'layout4', label: 'Dual Window',     type: 'dual',        join: DIGITAL_JOINS.VC_LAYOUT_4 },
  { key: 'layout5', label: '3 Window Left',   type: 'three-right', join: DIGITAL_JOINS.VC_LAYOUT_5 },
  { key: 'layout6', label: '3 Window Right',  type: 'three-left',  join: DIGITAL_JOINS.VC_LAYOUT_6 },
];

export const getVcLayout = (key) => VC_LAYOUTS.find((l) => l.key === key) || null;

// A single screen tile inside a layout glyph.
const Panel = ({ active, className = '', style }) => (
  <div
    className={`rounded-[4px] transition-colors duration-200 ${className}`}
    style={{
      backgroundColor: active ? 'var(--color-primary)' : 'var(--color-bg)',
      border: `1.5px solid ${active ? 'var(--color-primary-700)' : 'var(--color-border)'}`,
      ...style,
    }}
  />
);

/**
 * Renders the schematic glyph for a layout `type`.
 * Fills its parent — the parent controls the actual size.
 */
export const VcLayoutGlyph = ({ type, active = false }) => {
  switch (type) {
    case 'discussion':
      return (
        <div className="relative w-full h-full">
          <Panel active={active} className="absolute top-[25%] bottom-[25%]" style={{ left: 0, width: '28%' }} />
          <Panel active={active} className="absolute top-0 bottom-0" style={{ left: '28%', right: '28%' }} />
          <Panel active={active} className="absolute top-[25%] bottom-[25%]" style={{ right: 0, width: '28%' }} />
        </div>
      );

    case 'full':
      return (
        <div className="w-full h-full">
          <Panel active={active} className="w-full h-full" />
        </div>
      );

    case 'center':
      return (
        <div className="relative w-full h-full">
          <Panel active={active} className="absolute top-0 bottom-0" style={{ left: '15%', right: '15%' }} />
        </div>
      );

    case 'dual':
      return (
        <div className="grid w-full h-full grid-cols-2 gap-1.5">
          <Panel active={active} />
          <Panel active={active} />
        </div>
      );

    case 'three-right':
      return (
        <div className="relative w-full h-full">
          <Panel active={active} className="absolute top-0 bottom-0" style={{ left: 0, width: '72%', paddingRight: 4 }} />
          <Panel active={active} className="absolute top-0" style={{ right: 0, width: '28%', height: 'calc(50% - 3px)' }} />
          <Panel active={active} className="absolute bottom-0" style={{ right: 0, width: '28%', height: 'calc(50% - 3px)' }} />
        </div>
      );

    case 'three-left':
      return (
        <div className="relative w-full h-full">
          <Panel active={active} className="absolute top-0" style={{ left: 0, width: '28%', height: 'calc(50% - 3px)' }} />
          <Panel active={active} className="absolute bottom-0" style={{ left: 0, width: '28%', height: 'calc(50% - 3px)' }} />
          <Panel active={active} className="absolute top-0 bottom-0" style={{ right: 0, width: '72%', paddingLeft: 4 }} />
        </div>
      );

    case 'quad':
      return (
        <div className="grid w-full h-full grid-cols-2 grid-rows-2 gap-1.5">
          <Panel active={active} />
          <Panel active={active} />
          <Panel active={active} />
          <Panel active={active} />
        </div>
      );

    case 'pip':
      return (
        <div className="relative w-full h-full">
          <Panel active={active} className="absolute inset-0" />
          <Panel
            active={active}
            className="absolute"
            style={{
              right: '8%',
              bottom: '8%',
              width: '36%',
              height: '42%',
              backgroundColor: active ? 'var(--color-primary-700)' : 'var(--color-text-light)',
              borderColor: active ? 'var(--color-primary-700)' : 'var(--color-border)',
            }}
          />
        </div>
      );

    case 'single':
    default:
      return (
        <div className="w-full h-full">
          <Panel active={active} className="w-full h-full" />
        </div>
      );
  }
};

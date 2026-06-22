import { Check, LayoutGrid } from 'lucide-react';
import Modal from '../ui/Modal';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';

// ─── Layout data ────────────────────────────────────────────────────────────

export const VC_LAYOUTS = [
  { key: 'layout1', label: 'Single',       type: 'full',       join: DIGITAL_JOINS.VC_LAYOUT_1 },
  { key: 'layout2', label: 'Dual',         type: 'dual',       join: DIGITAL_JOINS.VC_LAYOUT_2 },
  { key: 'layout3', label: 'Three Window', type: 'three-left', join: DIGITAL_JOINS.VC_LAYOUT_3 },
  { key: 'layout4', label: 'Quad',         type: 'quad',       join: DIGITAL_JOINS.VC_LAYOUT_4 },
];

export const getVcLayout = (key) => VC_LAYOUTS.find((l) => l.key === key) || null;

// ─── Panel tile ─────────────────────────────────────────────────────────────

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

// ─── Layout glyph ───────────────────────────────────────────────────────────

export const VcLayoutGlyph = ({ type, active = false }) => {
  switch (type) {
    case 'full':
      return (
        <div className="w-full h-full">
          <Panel active={active} className="w-full h-full" />
        </div>
      );

    case 'dual':
      return (
        <div className="grid w-full h-full grid-cols-2 gap-1.5">
          <Panel active={active} />
          <Panel active={active} />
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

    default:
      return (
        <div className="w-full h-full">
          <Panel active={active} className="w-full h-full" />
        </div>
      );
  }
};

// ─── Modal ───────────────────────────────────────────────────────────────────

const pulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const VCLayoutModal = ({ isOpen, onClose, selectedLayout, onSelectLayout }) => {
  const [, , setLayout1] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_1);
  const [, , setLayout2] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_2);
  const [, , setLayout3] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_3);
  const [, , setLayout4] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_4);

  const setterMap = {
    layout1: setLayout1,
    layout2: setLayout2,
    layout3: setLayout3,
    layout4: setLayout4,
  };

  const handleSelect = (layout) => {
    pulse(setterMap[layout.key]);
    onSelectLayout?.(layout.key);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <>
          <LayoutGrid size={20} />
          <span>VC Layouts</span>
        </>
      }
      maxWidth="max-w-2xl"
    >
      <div className="grid grid-cols-2 gap-4 sm:gap-5" role="group" aria-label="VC layout selection">
        {VC_LAYOUTS.map((layout) => {
          const active = selectedLayout === layout.key;

          return (
            <button
              key={layout.key}
              type="button"
              onClick={() => handleSelect(layout)}
              aria-pressed={active}
              className="relative flex flex-col items-center gap-3 rounded-2xl border-2 p-4 sm:p-5 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                backgroundColor: active
                  ? 'color-mix(in srgb, var(--color-primary) 10%, var(--color-bg-secondary))'
                  : 'var(--color-bg-secondary)',
                borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                boxShadow: active
                  ? '0 0 0 2px color-mix(in srgb, var(--color-primary) 40%, transparent), 0 12px 28px -14px color-mix(in srgb, var(--color-primary) 60%, transparent)'
                  : '0 1px 2px rgba(0,0,0,0.04)',
              }}
            >
              {active && (
                <span
                  className="absolute top-2.5 right-2.5 flex items-center justify-center w-6 h-6 rounded-full shadow-md"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                >
                  <Check size={15} strokeWidth={3} />
                </span>
              )}

              <div className="w-full aspect-video p-2">
                <VcLayoutGlyph type={layout.type} active={active} />
              </div>

              <span
                className={`${active ? 'text-base sm:text-lg font-bold' : 'text-sm sm:text-base font-semibold'} transition-all duration-200`}
                style={{ color: active ? 'var(--color-primary)' : 'var(--color-text)' }}
              >
                {layout.label}
              </span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
};

export default VCLayoutModal;

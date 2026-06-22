import { Check, LayoutGrid } from 'lucide-react';
import Modal from '../ui/ModalV2';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';
import { VC_LAYOUTS, VcLayoutGlyph } from './vcLayouts';

const pulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const VCLayoutModal = ({ isOpen, onClose, selectedLayout, onSelectLayout }) => {
  const [, , setLayout1] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_1);
  const [, , setLayout2] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_2);
  const [, , setLayout3] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_3);
  const [, , setLayout4] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_4);
  const [, , setLayout5] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_5);
  const [, , setLayout6] = useDigitalJoin(DIGITAL_JOINS.VC_LAYOUT_6);

  const setterMap = {
    layout1: setLayout1,
    layout2: setLayout2,
    layout3: setLayout3,
    layout4: setLayout4,
    layout5: setLayout5,
    layout6: setLayout6,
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
      <div className="grid grid-cols-3 gap-4 sm:gap-5" role="group" aria-label="VC layout selection">
        {VC_LAYOUTS.map((layout) => {
          const active = selectedLayout === layout.key;

          return (
            <button
              key={layout.key}
              type="button"
              onClick={() => handleSelect(layout)}
              aria-pressed={active}
              className="vc-layout-card relative flex flex-col items-center gap-3 rounded-2xl border-2 p-4 sm:p-5 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                backgroundColor: active
                  ? 'color-mix(in srgb, var(--color-primary) 10%, var(--color-bg-secondary))'
                  : 'var(--color-bg-secondary)',
                borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                borderTopColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                boxShadow: active
                  ? '0 0 0 2px color-mix(in srgb, var(--color-primary) 40%, transparent), 0 12px 28px -14px color-mix(in srgb, var(--color-primary) 60%, transparent)'
                  : '0 1px 2px rgba(0,0,0,0.04)',
              }}
            >
              <div className="w-full aspect-video p-2">
                <VcLayoutGlyph type={layout.type} active={active} />
              </div>

              {active && (
                <span
                  className="absolute top-2.5 right-2.5 flex items-center justify-center w-6 h-6 rounded-full shadow-md"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                >
                  <Check size={15} strokeWidth={3} />
                </span>
              )}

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

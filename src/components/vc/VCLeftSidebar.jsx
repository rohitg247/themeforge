import Button from '../ui/Button';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';
import { getVcLayout, VcLayoutGlyph } from './vcLayouts';

const pulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const VCLeftSidebar = ({
  selectedLayout,
  onOpenLayoutModal,
  onOpenContentModal,
  onOpenCameraModal,
  onOpenScheduleModal,
  onOpenAudioModal,
  onStopContent,
}) => {
  const [, , setStopContent] = useDigitalJoin(DIGITAL_JOINS.VC_STOP_CONTENT);
  const [, , setReceiveContent] = useDigitalJoin(DIGITAL_JOINS.VC_RECEIVE_CONTENT);

  const activeLayout = getVcLayout(selectedLayout);

  return (
    <aside
      className="w-40 h-full border-r flex flex-col items-stretch px-3 py-5"
      style={{ borderColor: 'var(--color-border)' }}
    >
      {/* Selected layout preview — fits within the existing sidebar width */}
      <button
        type="button"
        onClick={onOpenLayoutModal}
        aria-label="Selected VC layout — open layout chooser"
        className="flex-shrink-0 w-full rounded-xl border-2 p-2.5 mb-4 transition-all duration-200 active:scale-[0.98] hover:shadow-md cursor-pointer"
        style={{
          backgroundColor: activeLayout ? 'var(--color-primary-50)' : 'var(--color-bg-secondary)',
          borderColor: activeLayout ? 'var(--color-primary)' : 'var(--color-border)',
        }}
      >
        <p
          className="text-[10px] font-semibold uppercase tracking-wide mb-1.5 text-center"
          style={{ color: 'var(--color-text-light)' }}
        >
          Current Layout
        </p>

        <div className="w-full aspect-video px-1">
          {activeLayout ? (
            <VcLayoutGlyph type={activeLayout.type} active />
          ) : (
            <div
              className="w-full h-full rounded-md border-2 border-dashed flex items-center justify-center"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <span className="text-[10px]" style={{ color: 'var(--color-text-light)' }}>
                None
              </span>
            </div>
          )}
        </div>

        <p
          className="text-xs font-semibold mt-1.5 text-center truncate"
          style={{ color: activeLayout ? 'var(--color-primary)' : 'var(--color-text-light)' }}
        >
          {activeLayout ? activeLayout.label : 'Tap to select a layout'}
        </p>
      </button>

      <div className="flex-1 flex flex-col justify-center gap-3 min-h-0">
        <Button
          variant="secondary"
          size="md"
          onClick={onOpenLayoutModal}
          className="w-full py-3 text-sm font-semibold"
        >
          VC Layouts
        </Button>

        <Button
          variant="secondary"
          size="md"
          onClick={onOpenContentModal}
          className="w-full py-3 text-sm font-semibold"
        >
          VC Content
        </Button>

        <Button
          variant="secondary"
          size="md"
          onClick={() => {
            pulse(setStopContent);
            onStopContent?.();
          }}
          className="w-full py-3 text-sm font-semibold"
        >
          Stop Content
        </Button>

        <Button
          variant="secondary"
          size="md"
          onClick={() => pulse(setReceiveContent)}
          className="w-full py-3 text-sm font-semibold"
        >
          Receive Content
        </Button>

        <Button
          variant="secondary"
          size="md"
          onClick={onOpenScheduleModal}
          className="w-full py-3 text-sm font-semibold"
        >
          Schedule Meeting
        </Button>

        <Button variant="secondary" size="md" onClick={onOpenCameraModal} className="w-full py-3 text-sm font-semibold">
          Camera Controls
        </Button>

        <Button variant="secondary" size="md" onClick={onOpenAudioModal} className="w-full py-3 text-sm font-semibold">
          VC Audio
        </Button>
      </div>
    </aside>
  );
};

export default VCLeftSidebar;

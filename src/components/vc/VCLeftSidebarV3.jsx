import Button from '../ui/Button';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';

const pulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const VCLeftSidebar = ({ onModeClick }) => {
  const [, , setMode] = useDigitalJoin(DIGITAL_JOINS.VC_MODE);
  const [, , setHome] = useDigitalJoin(DIGITAL_JOINS.VC_HOME);
  const [isContentActive, , setContent] = useDigitalJoin(DIGITAL_JOINS.VC_CONTENT);
  const [isReceiveActive, , setReceive] = useDigitalJoin(DIGITAL_JOINS.VC_RECEIVE);

  const handleContentToggle = () => {
    setContent(!isContentActive);
  };

  const handleReceiveToggle = () => {
    setReceive(!isReceiveActive);
  };

  return (
    <aside
      className="w-32 touchPanel:w-40 h-full border-r flex flex-col items-stretch px-3 py-6 touchPanel:px-4 touchPanel:py-8"
      style={{
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex-1 flex flex-col justify-center gap-5 touchPanel:gap-6 min-h-0">
        <Button
          variant="secondary"
          size="md"
          onClick={() => { pulse(setMode); onModeClick?.(); }}
          className="w-full py-3 touchPanel:py-4 text-sm touchPanel:text-base font-semibold active:scale-95"
        >
          Mode
        </Button>

        <Button
          variant="secondary"
          size="md"
          onClick={() => pulse(setHome)}
          className="w-full py-3 touchPanel:py-4 text-sm touchPanel:text-base font-semibold active:scale-95"
        >
          Home
        </Button>

        <Button
          variant={isContentActive ? 'primary' : 'secondary'}
          size="md"
          onClick={handleContentToggle}
          className="w-full py-3 touchPanel:py-4 text-sm touchPanel:text-base font-semibold active:scale-95"
        >
          {isContentActive ? 'Stop Content' : 'Start Content'}
        </Button>

        <Button
          variant={isReceiveActive ? 'primary' : 'secondary'}
          size="md"
          onClick={handleReceiveToggle}
          className="w-full py-3 touchPanel:py-4 text-sm touchPanel:text-base font-semibold active:scale-95"
        >
          {isReceiveActive ? 'Stop Receiving' : 'Start Receiving'}
        </Button>
      </div>
    </aside>
  );
};

export default VCLeftSidebar;
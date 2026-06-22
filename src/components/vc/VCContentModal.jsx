import { MonitorUp } from 'lucide-react';
import Modal from '../ui/ModalV2';
import Button from '../ui/Button';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';

const pulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const SOURCES = [
  {
    key: 'airmedia2',
    label: 'Air-Media 2',
    joinKey: 'VC_CONTENT_SOURCE_AIRMEDIA_2',
  },
  {
    key: 'laptop1',
    label: 'Laptop 1',
    joinKey: 'VC_CONTENT_SOURCE_LAPTOP_1',
  },
  {
    key: 'laptop2',
    label: 'Laptop 2',
    joinKey: 'VC_CONTENT_SOURCE_LAPTOP_2',
  },
];

const VCContentModal = ({ isOpen, onClose, selectedSource, onSelectedSourceChange }) => {
  const [, , setAirMedia2] = useDigitalJoin(DIGITAL_JOINS.VC_CONTENT_SOURCE_AIRMEDIA_2);
  const [, , setLaptop1] = useDigitalJoin(DIGITAL_JOINS.VC_CONTENT_SOURCE_LAPTOP_1);
  const [, , setLaptop2] = useDigitalJoin(DIGITAL_JOINS.VC_CONTENT_SOURCE_LAPTOP_2);
  const [, , setSendContent] = useDigitalJoin(DIGITAL_JOINS.VC_CONTENT_SEND);

  const sourceSetterMap = {
    airmedia2: setAirMedia2,
    laptop1: setLaptop1,
    laptop2: setLaptop2,
  };

  const handleSendContent = () => {
    if (!selectedSource) return;

    pulse(sourceSetterMap[selectedSource]);
    setTimeout(() => pulse(setSendContent), 120);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <MonitorUp size={20} />
          <span>VC Content</span>
        </div>
      }
      maxWidth="max-w-md"
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-3" role="group" aria-label="VC content source selection">
          {SOURCES.map(({ key, label }) => (
            <Button
              key={key}
              variant={selectedSource === key ? 'primary' : 'secondary'}
              size="md"
              onClick={() => onSelectedSourceChange(key)}
              className="w-full py-3 text-sm font-semibold"
              aria-pressed={selectedSource === key}
            >
              {label}
            </Button>
          ))}
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={handleSendContent}
          disabled={!selectedSource}
          className="w-full py-3 text-sm font-semibold"
        >
          Send Content
        </Button>
      </div>
    </Modal>
  );
};

export default VCContentModal;

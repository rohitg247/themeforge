import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { safeSessionStorage } from '../utils/safeStorage';
import Button from '../components/ui/Button';
import PinModal from '../components/modals/PinModal';
import AudioControls from './systemV3/AudioControls';
import MicControls from './systemV3/MicControls';
import CameraControls from './systemV3/CameraControls';

const TABS = [
  { id: 'audio',  label: 'Audio Controls' },
  { id: 'mics',   label: 'Mic Controls'   },
  { id: 'camera', label: 'Camera'         },
];

const SystemControlsPage = () => {
  const navigate = useNavigate();
  const [unlocked, setUnlocked] = useState(false);
  const [activePage, setActivePage] = useState(
    () => safeSessionStorage.getItem('sysActiveTabPage') || 'audio'
  );

  if (!unlocked) {
    return (
      <PinModal
        isOpen={true}
        onSuccess={() => setUnlocked(true)}
        onClose={() => navigate(-1)}
        showCloseButton={true}
      />
    );
  }

  const handleTabChange = (id) => {
    setActivePage(id);
    safeSessionStorage.setItem('sysActiveTabPage', id);
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div className="flex gap-2 px-6 pt-6 pb-2 flex-shrink-0 border-b"
           style={{ borderColor: 'var(--color-border)' }}>
        {TABS.map(({ id, label }) => (
          <Button
            key={id}
            variant={activePage === id ? 'primary' : 'secondary'}
            size="md"
            onClick={() => handleTabChange(id)}
            className="flex-1 py-2 touchPanel:py-3 text-sm touchPanel:text-base font-semibold"
          >
            {label}
          </Button>
        ))}
      </div>
      <div className="flex-1 overflow-hidden min-h-0">
        {activePage === 'audio'  && <AudioControls />}
        {activePage === 'mics'   && <MicControls />}
        {activePage === 'camera' && <CameraControls />}
      </div>
    </div>
  );
};

export default SystemControlsPage;

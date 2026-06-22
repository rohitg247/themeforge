import { useState } from 'react';
import { safeSessionStorage } from '../utils/safeStorage';
import Button from '../components/ui/Button';
import AudioControls from './systemV2/AudioControls';
import TableMicControls from './systemV2/TableMicControls';
import CameraControls from './systemV2/CameraControls';
import VideoWallControls from './systemV2/VideoWallControls';

const TABS = [
  { id: 'audio', label: 'Audio Controls' },
  { id: 'tableMics', label: 'Table Mic Controls' },
  { id: 'cameraControls', label: 'Camera Controls' },
  { id: 'videoWall', label: 'Video Wall' },
];

const VALID_TAB_IDS = new Set(TABS.map((t) => t.id));

const getInitialTab = () => {
  const stored = safeSessionStorage.getItem('sysActiveTabPage');
  return VALID_TAB_IDS.has(stored) ? stored : 'audio';
};

const SystemControlsPage = () => {
  const [activePage, setActivePage] = useState(getInitialTab);

  const handleTabChange = (id) => {
    setActivePage(id);
    safeSessionStorage.setItem('sysActiveTabPage', id);
  };
      
  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <div
        className="flex gap-2 px-6 pt-6 flex-shrink-0"
        // className="flex gap-2 px-6 pt-6 pb-2 flex-shrink-0 border-b"
        style={{ borderColor: 'var(--color-border)' }}
      >
        {TABS.map(({ id, label }) => (
          <Button
            key={id}
            variant={activePage === id ? 'primary' : 'secondary'}
            size="md"
            onClick={() => handleTabChange(id)}
            className="flex-1 py-2 text-sm font-semibold"
          >
            {label}
          </Button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden min-h-0">
        {activePage === 'audio' && <AudioControls />}
        {activePage === 'tableMics' && <TableMicControls />}
        {activePage === 'cameraControls' && <CameraControls />}
        {activePage === 'videoWall' && <VideoWallControls />}
      </div>
    </div>
  );
};

export default SystemControlsPage;
import { useState, useEffect } from 'react';
import { useDigitalJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
import VCLeftSidebar from '../components/vc/VCLeftSidebarV3';
import VCLayoutModal from '../components/modals/VCLayoutModal';
import Button from '../components/ui/Button';
import BasicControls from './vcV3/BasicControls';
import VCPCPage from './vcV3/PCPage';
import VCCameraPage from './vcV3/CameraPage';

const TABS = [
  { id: 'basic',  label: 'Basic Controls' },
  { id: 'pc',     label: 'PC'             },
  { id: 'camera', label: 'Camera'         },
];

const VCPage = () => {
  const [activePage, setActivePage] = useState(
    () => safeSessionStorage.getItem('vcActiveTabPage') || 'basic'
  );
  const [isLayoutModalOpen, setIsLayoutModalOpen] = useState(false);
  const [vcLayout, setVcLayout] = useState(
    () => safeSessionStorage.getItem('vcSelectedLayout') || null
  );
  const [, , setPageLoad] = useDigitalJoin(DIGITAL_JOINS.AC_PAGE_LOAD);

  useEffect(() => {
    setPageLoad(true);
    setTimeout(() => setPageLoad(false), 100);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (vcLayout) safeSessionStorage.setItem('vcSelectedLayout', vcLayout);
  }, [vcLayout]);

  const handleTabChange = (id) => {
    setActivePage(id);
    safeSessionStorage.setItem('vcActiveTabPage', id);
    window.dispatchEvent(new CustomEvent('vcSubPageChange', { detail: id }));
  };

  return (
    <div className="flex h-full w-full">
      <VCLeftSidebar onModeClick={() => setIsLayoutModalOpen(true)} />
      <div className="flex flex-col flex-1 min-w-0 h-full">
        <div className="flex gap-2 px-6 pt-6 pb-2 flex-shrink-0 border-b"
             style={{ borderColor: 'var(--color-border)' }}>
          {TABS.map(({ id, label }) => (
            <Button key={id}
              variant={activePage === id ? 'primary' : 'secondary'}
              size="md"
              onClick={() => handleTabChange(id)}
              className="flex-1 py-2 touchPanel:py-3 text-sm touchPanel:text-base font-semibold">
              {label}
            </Button>
          ))}
        </div>
        <div className="flex-1 overflow-hidden min-h-0">
          {activePage === 'basic'  && <BasicControls />}
          {activePage === 'pc'     && <VCPCPage />}
          {activePage === 'camera' && <VCCameraPage />}
        </div>
      </div>

      <VCLayoutModal
        isOpen={isLayoutModalOpen}
        onClose={() => setIsLayoutModalOpen(false)}
        selectedLayout={vcLayout}
        onSelectLayout={setVcLayout}
      />
    </div>
  );
};

export default VCPage;

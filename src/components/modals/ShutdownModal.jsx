import { useState } from 'react';
import { Power } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';

const ShutdownModal = ({ isOpen, onConfirm, onCancel }) => {
  const [isShuttingDown, setIsShuttingDown] = useState(false);
  
  // Get set function for sending shutdown pulse to processor
  const [, , sendShutdown] = useDigitalJoin(DIGITAL_JOINS.SYSTEM_SHUTDOWN);

  // Send momentary pulse (true → false) on join
  const sendPulse = (setFunction, joinNumber, name) => {
    console.log(`📤 Sending pulse to ${name} (Join: ${joinNumber})`);
    setFunction(true);
    setTimeout(() => {
      setFunction(false);
      console.log(`✅ Pulse completed for ${name} (Join: ${joinNumber})`);
    }, 100);
  };

  const handleConfirm = () => {
    setIsShuttingDown(true);

    // 🔥 Clear all sessionStorage (resets all UI states)
    sessionStorage.clear();
    console.log('🧹 SessionStorage cleared - all UI states reset');

    // 🔥 Send shutdown pulse to processor (join 10)
    sendPulse(sendShutdown, DIGITAL_JOINS.SYSTEM_SHUTDOWN, 'SYSTEM_SHUTDOWN');

    // Navigate to landing page after animation
    setTimeout(() => {
      onConfirm();
      setIsShuttingDown(false);
    }, 500);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Shutdown System"
      showCloseButton={!isShuttingDown}
      maxWidth="max-w-lg touchPanel:max-w-fit"
    >
      <div className="text-center py-6 touchPanel:py-12 touchPanel:px-12">
        <div className="mb-8 touchPanel:mb-16">
          <Power className="w-12 h-12 md:w-16 md:h-16 touchPanel:w-24 touchPanel:h-24 mx-auto text-danger mb-6 touchPanel:mb-12" />
          <p className="text-lg touchPanel:text-3xl text-danger font-semibold touchPanel:font-bold mb-4 touchPanel:mb-6 touchPanel:whitespace-nowrap">
            Are you sure you want to shut down the system?
          </p>
          <p className="text-sm touchPanel:text-xl text-gray-600 touchPanel:text-gray-800">
            This will power off all connected AV equipment and end the session.
          </p>
        </div>

        {isShuttingDown ? (
          <div className="space-y-4 touchPanel:space-y-8">
            <div className="animate-spin rounded-full h-8 w-8 touchPanel:h-16 touchPanel:w-16 border-b-2 touchPanel:border-b-4 border-danger mx-auto"></div>
            <p className="text-danger touchPanel:text-xl">Shutting down system...</p>
          </div>
        ) : (
          <div className="flex space-x-3 touchPanel:space-x-8 justify-center">
            <Button 
              variant="secondary" 
              size="responsive" 
              onClick={onCancel}
              className="py-2 touchPanel:py-8 px-6 touchPanel:px-12"
            >
              Cancel
            </Button>
            <Button 
              variant="danger" 
              size="responsive" 
              onClick={handleConfirm}
              className="py-2 touchPanel:py-8 px-6 touchPanel:px-12"
            >
              Confirm Shutdown
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ShutdownModal;

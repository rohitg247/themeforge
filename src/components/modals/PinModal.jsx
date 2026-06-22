import { useState } from 'react';
import { Lock, X } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const CORRECT_PIN = '123456';
const PIN_LENGTH  = 6;

const PinModal = ({ isOpen, onSuccess, onClose, showCloseButton = true }) => {
  const [pin,   setPin]   = useState('');
  const [error, setError] = useState('');

  const handleDigitClick = (digit) => {
    if (pin.length >= PIN_LENGTH) return;
    const newPin = pin + digit;
    setPin(newPin);
    setError('');
    if (newPin.length === PIN_LENGTH) {
      setTimeout(() => handleSubmit(newPin), 100);
    }
  };

  const handleBackspace = () => { setPin(pin.slice(0, -1)); setError(''); };
  const handleClear     = () => { setPin(''); setError(''); };

  const handleSubmit = (pinToCheck = pin) => {
    if (pinToCheck === CORRECT_PIN) {
      onSuccess();
      setPin('');
      setError('');
    } else {
      setError('Incorrect PIN. Please try again.');
      setPin('');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Enter PIN"
      showCloseButton={showCloseButton}
      maxWidth="max-w-md touchPanel:max-w-2xl"
    >
      <div className="py-6 touchPanel:py-12">
        {/* Lock icon */}
        <div className="mb-6 touchPanel:mb-10 flex justify-center">
          <Lock size={48} className="text-primary touchPanel:w-20 touchPanel:h-20" />
        </div>

        <p className="text-center text-gray-600 mb-6 touchPanel:text-xl touchPanel:mb-10">
          Please enter the Engineering Access Code
        </p>

        {/* PIN dots — 6 slots */}
        <div className="flex justify-center space-x-2 touchPanel:space-x-3 mb-8 touchPanel:mb-12">
          {Array.from({ length: PIN_LENGTH }, (_, i) => (
            <div
              key={i}
              className={`w-10 h-10 touchPanel:w-14 touchPanel:h-14 rounded-full border-2 flex items-center justify-center ${
                pin.length > i ? 'bg-primary border-primary' : 'bg-white border-gray-300'
              }`}
            >
              {pin.length > i && (
                <div className="w-3 h-3 touchPanel:w-4 touchPanel:h-4 bg-white rounded-full" />
              )}
            </div>
          ))}
        </div>

        {error && (
          <p className="text-center text-danger mb-4 touchPanel:text-lg touchPanel:mb-6">
            {error}
          </p>
        )}

        {/* Numpad 1–9 */}
        <div className="grid grid-cols-3 gap-3 touchPanel:gap-4 mb-4 touchPanel:mb-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
            <Button
              key={digit}
              variant="secondary"
              size="md"
              onClick={() => handleDigitClick(digit.toString())}
              className="h-16 touchPanel:h-24 text-2xl touchPanel:text-4xl"
            >
              {digit}
            </Button>
          ))}
        </div>

        {/* Bottom row: Clear, 0, Backspace */}
        <div className="grid grid-cols-3 gap-3 touchPanel:gap-4">
          <Button
            variant="secondary"
            size="md"
            onClick={handleClear}
            className="h-16 touchPanel:h-24 text-lg touchPanel:text-2xl"
          >
            Clear
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => handleDigitClick('0')}
            className="h-16 touchPanel:h-24 text-2xl touchPanel:text-4xl"
          >
            0
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={handleBackspace}
            className="h-16 touchPanel:h-24 flex items-center justify-center"
          >
            <X size={24} className="touchPanel:w-10 touchPanel:h-10" />
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PinModal;

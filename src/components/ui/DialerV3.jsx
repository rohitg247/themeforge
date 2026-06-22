import { useState, useCallback, useEffect } from 'react';
import { Phone, PhoneOff } from 'lucide-react';
import Button from './Button';
import { useDigitalJoin, useSerialJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS, SERIAL_JOINS } from '../../crestron/joins';
import { useCall } from '../../context/CallContext';
import { useSharedState } from '../../hooks/useSharedState';
import { safeSessionStorage } from '../../utils/safeStorage';

const KEYPAD = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['*', '0', '#'],
];

const Dialer = ({ prefillNumber }) => {
  const {
    outgoingCall, startOutgoingCall, endOutgoingCall,
    incomingVCCall, endIncomingVCCall,
    activeCallType, canStartCall, formatTime,
  } = useCall();

  const [input, setInput] = useState('');
  const isCallActive = outgoingCall.isActive || incomingVCCall.isActive;
  const isDisabledByIncoming = activeCallType === 'incoming';

  // Write-only: saves recent calls on every successful Connect
  const [, setRecentCalls] = useSharedState('recentCalls', []);

  // Serial join — sends full dialed number to backend on Connect
  const [, sendNumberString] = useSerialJoin(SERIAL_JOINS.DIALER_NUMBER_STRING);

  // Digital joins — control signals only (no digit joins)
  const [, , sendDialerClear] = useDigitalJoin(DIGITAL_JOINS.DIALER_CLEAR);
  const [, , sendDialerBack]  = useDigitalJoin(DIGITAL_JOINS.DIALER_BACKSPACE);
  const [, , sendConnect]     = useDigitalJoin(DIGITAL_JOINS.DIALER_CONNECT);
  const [, , sendDisconnect]  = useDigitalJoin(DIGITAL_JOINS.DIALER_DISCONNECT);

  // Prefill input when a recent call entry is tapped
  useEffect(() => {
    if (prefillNumber) setInput(prefillNumber);
  }, [prefillNumber]);

  const pulse = (setter) => { setter(true); setTimeout(() => setter(false), 100); };

  // Clear input whenever the outgoing call ends
  useEffect(() => {
    if (!outgoingCall.isActive) setInput('');
  }, [outgoingCall.isActive]);

  // Keypad — visual only, no individual digit pulses to backend
  const handleKeypad    = (d) => { if (isCallActive || isDisabledByIncoming) return; setInput(c => c + d); };
  const handleBackspace = ()  => { if (isCallActive || isDisabledByIncoming) return; setInput(c => c.slice(0, -1)); pulse(sendDialerBack); };
  const handleClear     = ()  => { if (isCallActive || isDisabledByIncoming) return; setInput(''); pulse(sendDialerClear); };

  const handleConnect = () => {
    const number = input.trim();
    if (!number || !canStartCall('outgoing')) return;

    // Save to recent calls — deduplicate, newest first, max 6
    try {
      const stored = safeSessionStorage.getItem('recentCalls');
      const list = stored ? JSON.parse(stored) : [];
      const deduped = list.filter(e => e.number !== number);
      const updated = [{ number, timestamp: Date.now() }, ...deduped].slice(0, 6);
      setRecentCalls(updated);
    } catch {
      setRecentCalls([{ number, timestamp: Date.now() }]);
    }

    // Send full number string then pulse Connect
    sendNumberString(number);
    startOutgoingCall(number);
    pulse(sendConnect);
  };

  const handleDisconnect = () => {
    pulse(sendDisconnect);
    if (incomingVCCall.isActive) {
      endIncomingVCCall();
    } else {
      endOutgoingCall();
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full gap-3 touchPanel:gap-4">

      {/* Status row */}
      <div className="flex gap-3 touchPanel:gap-4 flex-shrink-0">
        <div className={`flex-1 px-4 py-3 touchPanel:py-4 rounded-lg text-white font-bold text-sm touchPanel:text-lg text-center transition-colors ${isCallActive ? 'bg-primary animate-pulse' : 'bg-gray-400'}`}>
          {isCallActive ? 'Video Call Active' : 'No Active Call'}
        </div>
        <div className={`px-4 py-3 touchPanel:py-4 rounded-lg text-white font-bold text-sm touchPanel:text-lg min-w-[90px] touchPanel:min-w-[130px] text-center tabular-nums transition-colors ${isCallActive ? 'bg-red-500' : 'bg-gray-400'}`}>
          {formatTime(incomingVCCall.isActive ? incomingVCCall.duration : outgoingCall.duration)}
        </div>
      </div>

      {/* Input */}
      <input
        type="text" value={input} readOnly
        placeholder={isCallActive ? 'Video call in progress…' : isDisabledByIncoming ? 'Incoming call active…' : 'Enter number'}
        className={`w-full flex-shrink-0 px-4 py-3 touchPanel:py-4 border-2 rounded-lg text-xl touchPanel:text-2xl font-semibold text-center focus:outline-none transition-colors ${
          isCallActive || isDisabledByIncoming
            ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'border-primary/40 bg-white text-theme-text'
        }`}
      />

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-2 touchPanel:gap-3 flex-1 min-h-0">
        {KEYPAD.flat().map((d) => (
          <Button key={d} variant="secondary" size="md"
            onClick={() => handleKeypad(d)}
            disabled={isCallActive || isDisabledByIncoming}
            className="text-xl touchPanel:text-3xl font-bold h-full w-full"
          >{d}</Button>
        ))}
      </div>

      {/* Clear + Backspace */}
      <div className="grid grid-cols-2 gap-2 touchPanel:gap-3 flex-shrink-0">
        <Button variant="secondary" size="md" onClick={handleClear}
          disabled={isCallActive || isDisabledByIncoming}
          className="py-3 touchPanel:py-4 text-sm touchPanel:text-base">
          Clear
        </Button>
        <Button variant="secondary" size="md" onClick={handleBackspace}
          disabled={isCallActive || isDisabledByIncoming}
          className="py-3 touchPanel:py-4 text-sm touchPanel:text-base">
          ⌫ Backspace
        </Button>
      </div>

      {/* Connect + Disconnect */}
      <div className="grid grid-cols-2 gap-2 touchPanel:gap-3 flex-shrink-0">
        <Button variant="success" size="md" onClick={handleConnect}
          disabled={isCallActive || isDisabledByIncoming || !input.trim()}
          className="py-4 touchPanel:py-6 flex items-center justify-center gap-2 text-sm touchPanel:text-lg">
          <Phone className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" strokeWidth={2} />
          <span>Connect</span>
        </Button>
        <Button variant="danger" size="md" onClick={handleDisconnect}
          disabled={!isCallActive}
          className="py-4 touchPanel:py-6 flex items-center justify-center gap-2 text-sm touchPanel:text-lg">
          <PhoneOff className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" strokeWidth={2} />
          <span>Disconnect</span>
        </Button>
      </div>

    </div>
  );
};

export default Dialer;

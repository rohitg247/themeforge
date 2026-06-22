import { useState, useCallback, useEffect } from 'react';
import { Phone, PhoneOff } from 'lucide-react';
import Button from './Button';
import { useDigitalJoin, useSerialJoin } from '../../hooks/useJoin';
// import { useDigitalJoin, useDigitalPulse, useSerialJoin } from '../../hooks/useJoin'; // VC-MODAL-DISABLED (useDigitalPulse removed)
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
  // VC-MODAL-DISABLED — full destructure to restore:
  // const {
  //   outgoingCall, startOutgoingCall, endOutgoingCall,
  //   incomingVCCall, endIncomingVCCall,
  //   isInOutgoingProtectionWindow, activeCallType, canStartCall, formatTime,
  // } = useCall();
  const {
    startOutgoingCall, endOutgoingCall,
  } = useCall();

  const [input, setInput] = useState('');

  // VC-MODAL-DISABLED — re-enable with full useCall() destructure above:
  // const isCallActive = outgoingCall.isActive || incomingVCCall.isActive;
  // const isDisabledByIncoming = activeCallType === 'incoming';

  // Write-only: saves recent calls on every successful Connect
  const [, setRecentCalls] = useSharedState('recentCalls', []);

  // Serial join — sends full dialed number to backend on Connect
  const [, sendNumberString] = useSerialJoin(SERIAL_JOINS.DIALER_NUMBER_STRING);

  // Digital joins — control signals
  const [, , sendDialerClear] = useDigitalJoin(DIGITAL_JOINS.DIALER_CLEAR);
  const [, , sendDialerBack]  = useDigitalJoin(DIGITAL_JOINS.DIALER_BACKSPACE);
  const [, , sendConnect]     = useDigitalJoin(DIGITAL_JOINS.DIALER_CONNECT);
  const [, , sendDisconnect]  = useDigitalJoin(DIGITAL_JOINS.DIALER_DISCONNECT);

  // Digital joins — individual keypad keys
  const [, , sendKey1]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_1);
  const [, , sendKey2]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_2);
  const [, , sendKey3]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_3);
  const [, , sendKey4]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_4);
  const [, , sendKey5]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_5);
  const [, , sendKey6]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_6);
  const [, , sendKey7]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_7);
  const [, , sendKey8]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_8);
  const [, , sendKey9]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_9);
  const [, , sendKeyStar] = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_STAR);
  const [, , sendKey0]    = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_0);
  const [, , sendKeyHash] = useDigitalJoin(DIGITAL_JOINS.DIALER_KEY_HASH);

  // Prefill input when a recent call entry is tapped
  useEffect(() => {
    if (prefillNumber) setInput(prefillNumber);
  }, [prefillNumber]);

  const pulse = (setter) => { setter(true); setTimeout(() => setter(false), 100); };

  // VC-MODAL-DISABLED — backend call-end handler; restore with full destructure:
  // const handleBackendEnd = useCallback(() => {
  //   if (isInOutgoingProtectionWindow()) return;
  //   if (outgoingCall.isActive) { endOutgoingCall(); setInput(''); }
  // }, [outgoingCall.isActive, endOutgoingCall, isInOutgoingProtectionWindow]);
  // useDigitalPulse(DIGITAL_JOINS.VC_CALL_END_FROM_BACKEND, handleBackendEnd);

  const KEYPAD_SENDERS = {
    '1': sendKey1, '2': sendKey2, '3': sendKey3,
    '4': sendKey4, '5': sendKey5, '6': sendKey6,
    '7': sendKey7, '8': sendKey8, '9': sendKey9,
    '*': sendKeyStar, '0': sendKey0, '#': sendKeyHash,
  };

  // VC-MODAL-DISABLED — guards removed; restore: if (isCallActive || isDisabledByIncoming) return;
  const handleKeypad    = (d) => { setInput(c => c + d); KEYPAD_SENDERS[d] && pulse(KEYPAD_SENDERS[d]); };
  const handleBackspace = ()  => { setInput(c => c.slice(0, -1)); pulse(sendDialerBack); };
  const handleClear     = ()  => { setInput(''); pulse(sendDialerClear); };

  const handleConnect = () => {
    const number = input.trim();
    // VC-MODAL-DISABLED — empty-input and canStartCall guards removed; Dial always fires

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

  // VC-MODAL-DISABLED — incoming call branch removed; restore full handleDisconnect:
  // const handleDisconnect = () => {
  //   pulse(sendDisconnect);
  //   if (incomingVCCall.isActive) { endIncomingVCCall(); } else { endOutgoingCall(); setInput(''); }
  // };
  const handleDisconnect = () => {
    pulse(sendDisconnect);
    endOutgoingCall();
    setInput('');
  };

  return (
    <div className="flex flex-col h-full gap-3 touchPanel:gap-4">

      {/* VC-MODAL-DISABLED — status row commented out; restore to re-enable call state UI:
      <div className="flex gap-3 touchPanel:gap-4 flex-shrink-0">
        <div className={`flex-1 px-4 py-3 touchPanel:py-4 rounded-lg text-white font-bold text-sm touchPanel:text-lg text-center transition-colors ${isCallActive ? 'bg-primary animate-pulse' : 'bg-gray-400'}`}>
          {isCallActive ? 'Call Active' : 'No Active Call'}
        </div>
        <div className={`px-4 py-3 touchPanel:py-4 rounded-lg text-white font-bold text-sm touchPanel:text-lg min-w-[90px] touchPanel:min-w-[130px] text-center tabular-nums transition-colors ${isCallActive ? 'bg-red-500' : 'bg-gray-400'}`}>
          {formatTime(incomingVCCall.isActive ? incomingVCCall.duration : outgoingCall.duration)}
        </div>
      </div>
      */}

      {/* Input */}
      <input
        type="text" value={input} readOnly
        placeholder="Enter number"
        className="w-full flex-shrink-0 px-4 py-3 touchPanel:py-4 border-2 rounded-lg text-xl touchPanel:text-2xl font-semibold text-center focus:outline-none transition-colors border-primary/40 bg-white text-theme-text"
      />

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-2 touchPanel:gap-3 flex-1 min-h-0">
        {KEYPAD.flat().map((d) => (
          <Button key={d} variant="secondary" size="md"
            onClick={() => handleKeypad(d)}
            className="text-xl touchPanel:text-3xl font-bold h-full w-full"
          >{d}</Button>
        ))}
      </div>

      {/* Clear + Backspace */}
      <div className="grid grid-cols-2 gap-2 touchPanel:gap-3 flex-shrink-0">
        <Button variant="secondary" size="md" onClick={handleClear}
          className="py-3 touchPanel:py-4 text-sm touchPanel:text-base">
          Clear
        </Button>
        <Button variant="secondary" size="md" onClick={handleBackspace}
          className="py-3 touchPanel:py-4 text-sm touchPanel:text-base">
          ⌫ Backspace
        </Button>
      </div>

      {/* Connect + Disconnect */}
      <div className="grid grid-cols-2 gap-2 touchPanel:gap-3 flex-shrink-0">
        <Button variant="success" size="md" onClick={handleConnect}
          className="py-4 touchPanel:py-6 flex items-center justify-center gap-2 text-sm touchPanel:text-lg">
          <Phone className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" strokeWidth={2} />
          <span>Dial</span>
        </Button>
        <Button variant="danger" size="md" onClick={handleDisconnect}
          className="py-4 touchPanel:py-6 flex items-center justify-center gap-2 text-sm touchPanel:text-lg">
          <PhoneOff className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" strokeWidth={2} />
          <span>Hang Up</span>
        </Button>
      </div>

    </div>
  );
};

export default Dialer;

import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';

const CallContext = createContext();

export const useCall = () => {
  const context = useContext(CallContext);
  if (!context) throw new Error('useCall must be used within CallProvider');
  return context;
};

export const CallProvider = ({ children }) => {
  const [outgoingCall, setOutgoingCallState] = useState({
    isActive: false,
    duration: 0,
    dialedNumber: '',
  });

  const [incomingVCCall, setIncomingVCCallState] = useState({
    isActive: false,
    duration: 0,
    callerInfo: '',
  });

  // null | 'outgoing' | 'incoming'
  const [activeCallType, setActiveCallTypeState] = useState(null);

  const callStartTimeRef = useRef(null);

  // Outgoing call timer
  useEffect(() => {
    if (!outgoingCall.isActive) return;
    const interval = setInterval(() => {
      setOutgoingCallState(prev => ({ ...prev, duration: prev.duration + 1 }));
    }, 1000);
    return () => clearInterval(interval);
  }, [outgoingCall.isActive]);

  // Incoming call timer
  useEffect(() => {
    if (!incomingVCCall.isActive) return;
    const interval = setInterval(() => {
      setIncomingVCCallState(prev => ({ ...prev, duration: prev.duration + 1 }));
    }, 1000);
    return () => clearInterval(interval);
  }, [incomingVCCall.isActive]);

  const startOutgoingCall = useCallback((dialedNumber) => {
    setActiveCallTypeState('outgoing');
    setOutgoingCallState({ isActive: true, duration: 0, dialedNumber });
    callStartTimeRef.current = Date.now();
  }, []);

  const endOutgoingCall = useCallback(() => {
    setOutgoingCallState({ isActive: false, duration: 0, dialedNumber: '' });
    setActiveCallTypeState(null);
    callStartTimeRef.current = null;
  }, []);

  const startIncomingVCCall = useCallback((callerInfo = '') => {
    setActiveCallTypeState('incoming');
    setIncomingVCCallState({ isActive: true, duration: 0, callerInfo: callerInfo || '' });
  }, []);

  const updateIncomingVCCallerInfo = useCallback((callerInfo) => {
    setIncomingVCCallState(prev => ({ ...prev, callerInfo }));
  }, []);

  const endIncomingVCCall = useCallback(() => {
    setIncomingVCCallState({ isActive: false, duration: 0, callerInfo: '' });
    setActiveCallTypeState(null);
  }, []);

  // Returns true if within 2s protection window after outgoing call start
  const isInOutgoingProtectionWindow = useCallback(() => {
    if (!callStartTimeRef.current) return false;
    return (Date.now() - callStartTimeRef.current) < 2000;
  }, []);

  const canStartCall = useCallback((type) => {
    if (activeCallType === null) return true;
    return activeCallType === type ? false : false;
  }, [activeCallType]);

  const formatTime = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const value = useMemo(() => ({
    outgoingCall,
    startOutgoingCall,
    endOutgoingCall,
    incomingVCCall,
    startIncomingVCCall,
    updateIncomingVCCallerInfo,
    endIncomingVCCall,
    isInOutgoingProtectionWindow,
    activeCallType,
    canStartCall,
    formatTime,
  }), [
    outgoingCall, startOutgoingCall, endOutgoingCall,
    incomingVCCall, startIncomingVCCall, updateIncomingVCCallerInfo, endIncomingVCCall,
    isInOutgoingProtectionWindow, activeCallType, canStartCall, formatTime,
  ]);

  return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
};

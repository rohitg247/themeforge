// src/hooks/useJoin.js
//
// React hooks for Crestron CH5 joins. All subscriptions/publishes are routed
// through ProcessorConnectionContext, which owns the single CrComLib reference
// and handles the boot race with main.jsx (CrComLib may not exist yet when the
// provider mounts; it polls and sets isReady=true when located).
//
// Stale-closure fix: each hook keeps a useRef of the latest setter/transform/
// callback, updated on every render. The subscription's wrapper reads from the
// ref instead of capturing values directly. This is the canonical React-18
// pattern (pre-useEffectEvent) for "subscriptions that need the latest state
// without re-subscribing."
//
// Type prefixes per Crestron CH5 docs:
//   'b' digital (boolean) — buttons, toggles, feedback flags
//   'n' analog  (numeric) — sliders, levels, 0–65535
//   's' serial  (string)  — JSON, text, identifiers
//   'o' object            — press-and-hold {repeatdigital} + Ramp Control Block {rcb:{time,value}}
//
// SAME PREFIX FOR SUBSCRIBE AND PUBLISH on any given join — otherwise feedback
// is silently dropped.

import { useState, useEffect, useRef, useCallback } from 'react';
import { isActive, WebXPanel } from '../main.jsx';
import { useProcessorConnection } from '../context/ProcessorConnectionContext.jsx';

// ============================================
// Digital Join Hook — boolean
// ============================================
// Returns [state, toggle, setDigital].
//   state      — latest boolean received from backend (or last set locally)
//   toggle()   — flip current state + publish
//   setDigital(v) — set explicit boolean + publish (use for momentary pulses:
//                   setDigital(true); setTimeout(()=>setDigital(false), 100))
export function useDigitalJoin(joinNumber) {
  const { subscribe, unsubscribe, publish, isReady } = useProcessorConnection();
  const [state, setState] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    if (!joinNumber || !isReady) return;
    console.log(`📡 Subscribing to digital join ${joinNumber}`);
    const subId = subscribe('b', joinNumber, (value) => {
      console.log(`📥 Digital join ${joinNumber} received:`, value);
      setState(Boolean(value));
    });
    return () => {
      unsubscribe('b', joinNumber, subId);
      console.log(`🔌 Unsubscribed from digital join ${joinNumber}`);
    };
  }, [joinNumber, isReady, subscribe, unsubscribe]);

  const toggle = useCallback(() => {
    if (!joinNumber) {
      console.warn(`⚠️ Cannot toggle digital join — joinNumber missing`);
      return;
    }
    const next = !stateRef.current;
    console.log(`📤 Toggling digital join ${joinNumber} to:`, next);
    setState(next);                  // optimistic UI
    publish('b', joinNumber, next);  // backend
  }, [joinNumber, publish]);

  const setDigital = useCallback((value) => {
    if (!joinNumber) {
      console.warn(`⚠️ Cannot set digital join — joinNumber missing`);
      return;
    }
    const boolValue = Boolean(value);
    console.log(`📤 Setting digital join ${joinNumber} to:`, boolValue);
    setState(boolValue);                   // optimistic UI
    publish('b', joinNumber, boolValue);   // backend
  }, [joinNumber, publish]);

  return [state, toggle, setDigital];
}

// ============================================
// Analog Join Hook — numeric (0–65535 on the wire)
// ============================================
// Returns [value, setAnalog].
//   value          — latest UI value (0–100 by convention; transformed if recvXform given)
//   setAnalog(v)   — clamp to [0, 100], optimistic UI update, publish backend value
//                    (applies sendTransform if provided)
//
// Optional transforms let the UI work in 0–100% while the backend works in
// 0–65535 (or any other range). Common pairing:
//   useAnalogJoin(join, init,
//     v => Math.round(v * 655.35),    // sendTransform: UI 0-100 → backend 0-65535
//     v => Math.round(v / 655.35)     // receiveTransform: backend 0-65535 → UI 0-100
//   )
export function useAnalogJoin(
  joinNumber,
  initialValue = 0,
  sendTransform = null,
  receiveTransform = null
) {
  const { subscribe, unsubscribe, publish, isReady } = useProcessorConnection();
  const [value, setValue] = useState(initialValue);

  // Refs so the subscription callback always sees the latest transforms
  // (consumers often pass inline arrow functions that change identity each render).
  const sendXformRef = useRef(sendTransform);
  sendXformRef.current = sendTransform;
  const recvXformRef = useRef(receiveTransform);
  recvXformRef.current = receiveTransform;

  useEffect(() => {
    if (!joinNumber || !isReady) return;
    console.log(`📡 Subscribing to analog join ${joinNumber}`);
    const subId = subscribe('n', joinNumber, (raw) => {
      const num = Number(raw);
      const uiVal = recvXformRef.current ? recvXformRef.current(num) : num;
      console.log(`📥 Analog join ${joinNumber} received:`, num, recvXformRef.current ? `→ UI: ${uiVal}` : '');
      setValue(uiVal);
    });
    return () => {
      unsubscribe('n', joinNumber, subId);
      console.log(`🔌 Unsubscribed from analog join ${joinNumber}`);
    };
  }, [joinNumber, isReady, subscribe, unsubscribe]);

  const setAnalog = useCallback((newValue) => {
    if (!joinNumber) {
      console.warn(`⚠️ Cannot set analog join — joinNumber missing`);
      return;
    }
    const uiVal = Math.max(0, Math.min(100, Number(newValue)));
    setValue(uiVal);                                                    // optimistic UI
    const backendVal = sendXformRef.current ? sendXformRef.current(uiVal) : uiVal;
    console.log(`📤 Analog join ${joinNumber} → UI: ${uiVal}%, backend: ${backendVal}`);
    publish('n', joinNumber, backendVal);                               // backend
  }, [joinNumber, publish]);

  return [value, setAnalog];
}

// ============================================
// Serial Join Hook — string
// ============================================
// Returns [text, sendText].
export function useSerialJoin(joinNumber, initialValue = '') {
  const { subscribe, unsubscribe, publish, isReady } = useProcessorConnection();
  const [text, setText] = useState(initialValue);

  useEffect(() => {
    if (!joinNumber || !isReady) return;
    console.log(`📡 Subscribing to serial join ${joinNumber}`);
    const subId = subscribe('s', joinNumber, (val) => {
      console.log(`📥 Serial join ${joinNumber} received:`, val);
      setText(String(val));
    });
    return () => {
      unsubscribe('s', joinNumber, subId);
      console.log(`🔌 Unsubscribed from serial join ${joinNumber}`);
    };
  }, [joinNumber, isReady, subscribe, unsubscribe]);

  const sendText = useCallback((newText) => {
    if (!joinNumber) {
      console.warn(`⚠️ Cannot send serial join — joinNumber missing`);
      return;
    }
    const textValue = String(newText);
    console.log(`📤 Sending to serial join ${joinNumber}:`, textValue);
    setText(textValue);                       // optimistic UI
    publish('s', joinNumber, textValue);      // backend
  }, [joinNumber, publish]);

  return [text, sendText];
}

// ============================================
// Object Join Hook — press-and-hold + Ramp Control Block
// ============================================
// Returns [value, sendObject].
//   value          — last received object (null if none)
//   sendObject(o)  — publish an arbitrary object
//
// Two canonical Crestron use cases:
//   1. Press-and-hold (publish): sendObject({repeatdigital: true}) on press,
//      sendObject({repeatdigital: false}) on release — makes a digital button
//      auto-repeat while held. Useful for vol-up / vol-down hold.
//   2. Ramp Control Block (subscribe): processor emits {rcb: {time, value, ...}}
//      while ramping a level (lights, shades, audio). Use value.rcb.time to
//      drive a CSS transition matching the actual processor ramp duration.
export function useObjectJoin(joinNumber) {
  const { subscribe, unsubscribe, publish, isReady } = useProcessorConnection();
  const [value, setValue] = useState(null);

  useEffect(() => {
    if (!joinNumber || !isReady) return;
    console.log(`📡 Subscribing to object join ${joinNumber}`);
    const subId = subscribe('o', joinNumber, (val) => {
      console.log(`📥 Object join ${joinNumber} received:`, val);
      setValue(val);
    });
    return () => {
      unsubscribe('o', joinNumber, subId);
      console.log(`🔌 Unsubscribed from object join ${joinNumber}`);
    };
  }, [joinNumber, isReady, subscribe, unsubscribe]);

  const sendObject = useCallback((obj) => {
    if (!joinNumber) {
      console.warn(`⚠️ Cannot send object join — joinNumber missing`);
      return;
    }
    console.log(`📤 Sending to object join ${joinNumber}:`, obj);
    publish('o', joinNumber, obj);
  }, [joinNumber, publish]);

  return [value, sendObject];
}

// ============================================
// Serial Join Callback Hook — read-only, custom handler
// ============================================
// Subscribes to a serial join and invokes the given callback on every value.
// useRef captures the latest callback so consumers can pass inline closures
// without triggering resubscription each render.
export function useSerialJoinCallback(joinNumber, callback) {
  const { subscribe, unsubscribe, isReady } = useProcessorConnection();
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!joinNumber || !isReady) return;
    console.log(`📡 Subscribing to serial join callback ${joinNumber}`);
    const subId = subscribe('s', joinNumber, (val) => {
      console.log(`📥 Serial join callback ${joinNumber} received:`, val);
      callbackRef.current?.(String(val));
    });
    return () => {
      unsubscribe('s', joinNumber, subId);
      console.log(`🔌 Unsubscribed from serial join callback ${joinNumber}`);
    };
  }, [joinNumber, isReady, subscribe, unsubscribe]);
}

// ============================================
// System Status Hook — WebXPanel isActive flag
// ============================================
export function useSystemStatus() {
  const [isOnline, setIsOnline] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Initializing');

  useEffect(() => {
    if (isActive) {
      setIsOnline(true);
      setConnectionStatus('Connected');
    } else {
      setConnectionStatus('Not Active');
    }
  }, []);

  return { isOnline, connectionStatus };
}

// ============================================
// Crestron Connection Hook — WebXPanel event listeners
// ============================================
export function useCrestronConnection() {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('initializing');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!WebXPanel || typeof WebXPanel.addEventListener !== 'function') {
      setConnectionStatus('not_available');
      setError('WebXPanel not available');
      console.warn('⚠️ WebXPanel not available for connection monitoring');
      return;
    }

    const handleConnect = ({ detail }) => {
      setIsConnected(true);
      setConnectionStatus('connected');
      setError(null);
      console.log('✅ Crestron processor connected:', detail);
    };

    const handleDisconnect = ({ detail }) => {
      setIsConnected(false);
      setConnectionStatus('disconnected');
      console.warn('🔴 Crestron processor disconnected:', detail);
    };

    const handleError = ({ detail }) => {
      setIsConnected(false);
      setConnectionStatus('error');
      setError(detail);
      console.error('❌ Crestron connection error:', detail);
    };

    try {
      WebXPanel.addEventListener('connectwebsocket', handleConnect);
      WebXPanel.addEventListener('disconnectwebsocket', handleDisconnect);
      WebXPanel.addEventListener('error', handleError);

      if (isActive) {
        setIsConnected(true);
        setConnectionStatus('connected');
      }

      return () => {
        WebXPanel.removeEventListener('connectwebsocket', handleConnect);
        WebXPanel.removeEventListener('disconnectwebsocket', handleDisconnect);
        WebXPanel.removeEventListener('error', handleError);
      };
    } catch (err) {
      console.error('❌ Error setting up connection listeners:', err);
      setConnectionStatus('error');
      setError(err.message);
    }
  }, []);

  return { isConnected, connectionStatus, error };
}

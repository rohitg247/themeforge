// src/hooks/useSharedState.js

import { useState, useEffect, useCallback } from 'react';
import { safeSessionStorage } from '../utils/safeStorage';

/**
 * Custom event emitter for cross-component state sync
 * Uses EventTarget API for browser compatibility
 */
class StateEmitter extends EventTarget {
  emit(key, value) {
    this.dispatchEvent(new CustomEvent('stateChange', { detail: { key, value } }));
  }
}

// Global event emitter instance (shared across all components)
const stateEmitter = new StateEmitter();

/**
 * useSharedState Hook
 * 
 * Like useState but synced across all components using the same key.
 * Uses safeSessionStorage for persistence + custom events for instant sync.
 * 
 * @param {string} key - Unique storage key
 * @param {any} initialValue - Default value if no stored value exists
 * @returns {[any, function]} - [state, setState] tuple like useState
 * 
 * @example
 * const [volume, setVolume] = useSharedState('sharedVolume_media', 50);
 */
export function useSharedState(key, initialValue) {
  // Initialize state from storage or use initialValue
  const [state, setState] = useState(() => {
    const stored = safeSessionStorage.getItem(key);
    if (stored !== null) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.warn(`⚠️ Failed to parse stored value for key "${key}":`, e);
        return initialValue;
      }
    }
    return initialValue;
  });

  // Setter function that updates storage and emits event
  const setSharedState = useCallback((value) => {
    const newValue = typeof value === 'function' ? value(state) : value;
    
    // Update state
    setState(newValue);
    
    // Persist to storage
    try {
      safeSessionStorage.setItem(key, JSON.stringify(newValue));
    } catch (e) {
      console.error(`❌ Failed to save to storage for key "${key}":`, e);
    }
    
    // Emit event for other components
    stateEmitter.emit(key, newValue);
    
    console.log(`🔄 SharedState updated: ${key} = ${newValue}`);
  }, [key, state]);

  // Listen for changes from other components
  useEffect(() => {
    const handleStateChange = (event) => {
      const { key: changedKey, value } = event.detail;
      if (changedKey === key) {
        setState(value);
        console.log(`📥 SharedState synced: ${key} = ${value}`);
      }
    };

    stateEmitter.addEventListener('stateChange', handleStateChange);

    return () => {
      stateEmitter.removeEventListener('stateChange', handleStateChange);
    };
  }, [key]);

  return [state, setSharedState];
}

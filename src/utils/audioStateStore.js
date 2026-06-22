import { useState, useEffect } from 'react';
import { safeSessionStorage } from './safeStorage';

const volKey  = (j) => `audioVol_j${j}`;
const muteKey = (j) => `audioMute_j${j}`;

// Module-level singleton — survives route changes within a session, resets on page reload
const _volumes   = {};
const _mutes     = {};
const _listeners = new Map();  // storageKey → Set<fn>

const _notify = (key) => _listeners.get(key)?.forEach(fn => fn());

const _sub = (key, fn) => {
  if (!_listeners.has(key)) _listeners.set(key, new Set());
  _listeners.get(key).add(fn);
  return () => _listeners.get(key).delete(fn);
};

export const audioStore = {
  getVolume(joinNum, defaultVal = 60) {
    if (_volumes[joinNum] !== undefined) return _volumes[joinNum];
    const s = safeSessionStorage.getItem(volKey(joinNum));
    return (_volumes[joinNum] = s !== null ? parseInt(s, 10) : defaultVal);
  },

  setVolume(joinNum, val) {
    _volumes[joinNum] = val;
    safeSessionStorage.setItem(volKey(joinNum), String(val));
    _notify(volKey(joinNum));
  },

  getMute(joinNum, defaultVal = false) {
    if (_mutes[joinNum] !== undefined) return _mutes[joinNum];

    const stored = safeSessionStorage.getItem(muteKey(joinNum));
    if (stored === null) {
      return (_mutes[joinNum] = defaultVal);
    }

    return (_mutes[joinNum] = stored === 'true');
  },

  setMute(joinNum, val) {
    _mutes[joinNum] = Boolean(val);
    safeSessionStorage.setItem(muteKey(joinNum), String(Boolean(val)));
    _notify(muteKey(joinNum));
  },
};

// Subscribes a component to volume for a specific join; re-renders on any setVolume(joinNum)
export function useAudioVolume(joinNum, defaultVal = 60) {
  const [vol, setVol] = useState(() => audioStore.getVolume(joinNum, defaultVal));

  useEffect(() => {
    setVol(audioStore.getVolume(joinNum, defaultVal));
    return _sub(volKey(joinNum), () => setVol(audioStore.getVolume(joinNum, defaultVal)));
  }, [joinNum, defaultVal]);

  return [vol, (v) => audioStore.setVolume(joinNum, v)];
}

// Subscribes a component to mute for a specific join; re-renders on any setMute(joinNum)
export function useAudioMute(joinNum, defaultVal = false) {
  const [muted, setMuted] = useState(() => audioStore.getMute(joinNum, defaultVal));

  useEffect(() => {
    setMuted(audioStore.getMute(joinNum, defaultVal));
    return _sub(muteKey(joinNum), () => setMuted(audioStore.getMute(joinNum, defaultVal)));
  }, [joinNum, defaultVal]);

  return [muted, (v) => audioStore.setMute(joinNum, v)];
}
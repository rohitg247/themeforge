/**
 * Audio Group Manager - Simplified
 * Builds single-device JSON messages for audio controls
 */

import { safeSessionStorage } from './safeStorage';

/**
 * Device definitions for audio controls
 */
export const AUDIO_DEVICES = {
  1: { id: 'Mic1', type: 'mic' },
  2: { id: 'Mic2', type: 'mic' },
  3: { id: 'Media', type: 'speaker' },
  4: { id: 'Call', type: 'speaker' },
};

/**
 * Get device info by channelId
 */
export const getDeviceInfo = (channelId) => {
  return AUDIO_DEVICES[channelId] || null;
};

/**
 * Collect current state for a single device from sessionStorage
 */
export const getDeviceState = (channelId) => {
  const device = getDeviceInfo(channelId);
  if (!device) return null;

  const muteKey = `audioChannel${channelId}Muted`;
  const volumeKey = `audioChannel${channelId}Volume`;

  const isMuted = safeSessionStorage.getItem(muteKey) === 'true';
  const volume = parseInt(safeSessionStorage.getItem(volumeKey) || '50', 10);

  return {
    id: device.id,
    muted: isMuted,
    volume,
  };
};

/**
 * Build JSON message for a single device with action
 * @param {number} channelId - Channel ID (1-4)
 * @param {string} actionName - Action performed ('mute', 'volume+', 'volume-')
 * @returns {object|null} - JSON object for single device
 */
export const buildDeviceJSON = (channelId, actionName) => {
  const deviceState = getDeviceState(channelId);
  if (!deviceState) {
    console.warn(`⚠️ Device with channelId ${channelId} not found`);
    return null;
  }

  return {
    ...deviceState,
    action: actionName,
  };
};

/**
 * Send single device JSON via serial join to backend
 */
export const sendDeviceJSON = (channelId, actionName, sendSerialFunc) => {
  const jsonData = buildDeviceJSON(channelId, actionName);
  if (!jsonData) {
    console.warn(`⚠️ Failed to build JSON for channelId: ${channelId}`);
    return;
  }

  const jsonString = JSON.stringify(jsonData);
  console.log(`📤 Sending audio device JSON (Channel ${channelId}):`, jsonString);
  sendSerialFunc(jsonString);
};

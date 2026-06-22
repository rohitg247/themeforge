import { useState, useEffect } from 'react';
import { Volume2, VolumeX, Plus, Minus } from 'lucide-react';
import { useDigitalJoin, useAnalogJoin } from '../../hooks/useJoin';
import { safeSessionStorage } from '../../utils/safeStorage';
import VolumeSlider from '../ui/VolumeSlider';
import Button from '../ui/Button';

const AudioChannel = ({
  // Legacy digital-mode props (still used by existing pages)
  name,
  muteJoin,
  volUpJoin,
  volDownJoin,
  volumeJoin,
  channelId,
  step = 5,
  // Analog mode — takes priority when provided
  analogLevelJoin,
  analogOnOffJoin,
}) => {
  const useAnalogMode = !!analogLevelJoin;

  // ── Analog mode joins (only active when analogLevelJoin provided) ──
  const [analogLevel, setAnalogLevel] = useAnalogJoin(analogLevelJoin ?? 0, 50);
  const [analogOnOff, setAnalogOnOff] = useAnalogJoin(analogOnOffJoin ?? 0, 1);

  // ── Digital mode state (only used when analogLevelJoin not provided) ──
  const [volumePercent, setVolumePercent] = useState(() => {
    if (useAnalogMode) return 50;
    const saved = safeSessionStorage.getItem(`audioVolume_ch${channelId}`);
    return saved ? parseInt(saved, 10) : 50;
  });

  const [isMuted, setIsMuted] = useState(() => {
    if (useAnalogMode) return false;
    return safeSessionStorage.getItem(`audioMute_ch${channelId}`) === 'true';
  });

  // Persist digital-mode state
  useEffect(() => {
    if (useAnalogMode) return;
    safeSessionStorage.setItem(`audioVolume_ch${channelId}`, String(volumePercent));
  }, [volumePercent, channelId, useAnalogMode]);

  useEffect(() => {
    if (useAnalogMode) return;
    safeSessionStorage.setItem(`audioMute_ch${channelId}`, String(isMuted));
  }, [isMuted, channelId, useAnalogMode]);

  // Digital joins (no-op join=0 when analog mode active)
  const [, , sendMuteToggle] = useDigitalJoin(muteJoin ?? 0);
  const [, , sendVolUp]      = useDigitalJoin(volUpJoin  ?? 0);
  const [, , sendVolDown]    = useDigitalJoin(volDownJoin ?? 0);
  const [, setVolumeLevel]   = useAnalogJoin(volumeJoin  ?? 0, volumePercent);

  const sendPulse = (setFunc) => {
    setFunc(true);
    setTimeout(() => setFunc(false), 100);
  };

  // ── Derived display values ──
  const displayVolume = useAnalogMode ? analogLevel : volumePercent;
  const displayMuted  = useAnalogMode ? analogOnOff === 0 : isMuted;

  // ── Handlers ──
  const applyAnalogLevel = (v) => {
    setAnalogLevel(v);
    if (v <= 0) setAnalogOnOff(0);
    else if (analogOnOff === 0) setAnalogOnOff(1);
  };

  // Digital-mode mute is independent of volume by default — force-unmute on
  // any volume adjustment so behavior matches the analog-mode branch above
  // (applyAnalogLevel already re-enables on raise).
  const ensureOnDigital = () => {
    if (isMuted) {
      setIsMuted(false);
      sendPulse(sendMuteToggle);
    }
  };

  const handleIncrement = () => {
    if (useAnalogMode) {
      applyAnalogLevel(Math.min(100, analogLevel + step));
    } else {
      ensureOnDigital();
      const v = Math.min(100, volumePercent + step);
      setVolumePercent(v); setVolumeLevel(v); sendPulse(sendVolUp);
    }
  };

  const handleDecrement = () => {
    if (useAnalogMode) {
      applyAnalogLevel(Math.max(0, analogLevel - step));
    } else {
      ensureOnDigital();
      const v = Math.max(0, volumePercent - step);
      setVolumePercent(v); setVolumeLevel(v); sendPulse(sendVolDown);
    }
  };

  const handleVolumeChange = (v) => {
    if (useAnalogMode) applyAnalogLevel(v);
    else { ensureOnDigital(); setVolumePercent(v); }
  };

  const handleVolumeChangeComplete = (v) => {
    if (useAnalogMode) applyAnalogLevel(v);
    else { ensureOnDigital(); setVolumePercent(v); setVolumeLevel(v); }
  };

  const handleMuteToggle = () => {
    if (useAnalogMode) {
      setAnalogOnOff(analogOnOff === 1 ? 0 : 1);
    } else {
      setIsMuted(!isMuted);
      sendPulse(sendMuteToggle);
    }
  };

  return (
    <div className="rounded-lg p-4 touchPanel:p-6 bg-white shadow-sm flex flex-col items-center space-y-3 touchPanel:space-y-4 h-full">
      {/* Channel name */}
      {name && (
        <span className="text-sm touchPanel:text-base font-semibold text-theme-text flex-shrink-0">{name}</span>
      )}

      <Button variant="success" size="md" onClick={handleIncrement}
        disabled={displayVolume >= 100}
        className="w-20 touchPanel:w-24 flex items-center justify-center touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg h-auto font-semibold flex-shrink-0"
      >
        <Plus size={20} />
      </Button>

      <div className="flex-1 flex items-center justify-center w-full">
        <VolumeSlider
          value={displayVolume}
          onChange={handleVolumeChange}
          onChangeComplete={handleVolumeChangeComplete}
          min={0} max={100} step={5}
          showValue={true} label="" interactive={true}
          className="flex flex-col items-center justify-center h-full"
        />
      </div>

      <Button variant="primary" size="md" onClick={handleDecrement}
        disabled={displayVolume <= 0}
        className="w-20 touchPanel:w-24 flex items-center justify-center touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg h-auto font-semibold flex-shrink-0"
      >
        <Minus size={20} />
      </Button>

      <div className="border-b border-gray-300 touchPanel:border-b-2 w-full" />

      <Button variant={displayMuted ? 'danger' : 'success'} size="md" onClick={handleMuteToggle}
        className="w-20 touchPanel:w-24 flex items-center justify-center touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg h-auto font-semibold flex-shrink-0"
      >
        {displayMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </Button>
    </div>
  );
};

export default AudioChannel;

import { useRef } from 'react';
import { Volume2, VolumeX, Plus, Minus, RotateCcw } from 'lucide-react';
import { useAnalogJoin } from '../../hooks/useJoin';
import { useAudioVolume, useAudioMute } from '../../utils/audioStateStore';
import VolumeSlider from '../ui/VolumeSlider';
import Button from '../ui/Button';

const AudioChannel = ({
  name,
  muteJoin,
  volumeJoin,
  defaultLevel = 60,
  step = 5,
}) => {
  const [volumePercent, setStoreVolume] = useAudioVolume(volumeJoin, defaultLevel);
  const [isMuted, setStoreMute] = useAudioMute(muteJoin, false);

  const [, setVolumeLevel] = useAnalogJoin(volumeJoin, volumePercent);
  const [, setMuteLevel] = useAnalogJoin(muteJoin);

  const throttleTimerRef = useRef(null);
  const pendingVolumeRef = useRef(volumePercent);

  const ensureChannelOn = () => {
    if (isMuted) {
      setStoreMute(false);
      setMuteLevel(0);
    }
  };

  const handleMuteToggle = () => {
    const next = !isMuted;
    setStoreMute(next);
    setMuteLevel(next ? 1 : 0);
  };

  const handleVolumeChange = (newPercent) => {
    ensureChannelOn();
    setStoreVolume(newPercent);
    pendingVolumeRef.current = newPercent;

    if (!throttleTimerRef.current) {
      throttleTimerRef.current = setTimeout(() => {
        setVolumeLevel(pendingVolumeRef.current);
        throttleTimerRef.current = null;
      }, 100);
    }
  };

  const handleVolumeChangeComplete = (finalPercent) => {
    ensureChannelOn();

    if (throttleTimerRef.current) {
      clearTimeout(throttleTimerRef.current);
      throttleTimerRef.current = null;
    }

    setStoreVolume(finalPercent);
    setVolumeLevel(finalPercent);
  };

  const handleIncrement = () => {
    ensureChannelOn();
    const next = Math.min(100, volumePercent + step);
    setStoreVolume(next);
    setVolumeLevel(next);
  };

  const handleDecrement = () => {
    ensureChannelOn();
    const next = Math.max(0, volumePercent - step);
    setStoreVolume(next);
    setVolumeLevel(next);
  };

  const handleReset = () => {
    ensureChannelOn();
    setStoreVolume(defaultLevel);
    setVolumeLevel(defaultLevel);
  };

  return (
    <div className="rounded-lg p-4 touchPanel:p-6 bg-white shadow-sm flex flex-col items-center space-y-3 touchPanel:space-y-4 h-full">
      <Button
        variant="success"
        size="md"
        onClick={handleIncrement}
        disabled={volumePercent >= 100}
        className="w-20 touchPanel:w-24 flex items-center justify-center space-x-2 touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg h-auto font-semibold flex-shrink-0"
        aria-label="Increase volume"
      >
        <Plus size={20} />
      </Button>

      <div className="flex-1 flex items-center justify-center w-full">
        <VolumeSlider
          value={volumePercent}
          onChange={handleVolumeChange}
          onChangeComplete={handleVolumeChangeComplete}
          min={0}
          max={100}
          step={5}
          showValue={true}
          label=""
          interactive={true}
          className="flex flex-col items-center justify-center h-full"
        />
      </div>

      <Button
        variant="primary"
        size="md"
        onClick={handleDecrement}
        disabled={volumePercent <= 0}
        className="w-20 touchPanel:w-24 flex items-center justify-center space-x-2 touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg h-auto font-semibold flex-shrink-0"
        aria-label="Decrease volume"
      >
        <Minus size={20} />
      </Button>

      <div className="border-b border-gray-300 touchPanel:border-b-2 w-full" />

      <Button
        variant={isMuted ? 'danger' : 'success'}
        size="md"
        onClick={handleMuteToggle}
        className="w-20 touchPanel:w-24 flex items-center justify-center space-x-2 touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg h-auto font-semibold flex-shrink-0"
      >
        {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </Button>

      <Button
        variant="gradient"
        size="sm"
        onClick={handleReset}
        aria-label={`Reset ${name} to default`}
        className="w-full flex items-center justify-center gap-1.5 ipad:gap-2 px-2.5 ipad:px-3 py-2 ipad:py-2.5 text-xs ipad:text-sm font-semibold min-h-10 ipad:min-h-11 flex-shrink-0"
      >
        <RotateCcw className="w-3.5 h-3.5 ipad:w-4 ipad:h-4" />
        <span>Default</span>
      </Button>
    </div>
  );
};

export default AudioChannel;
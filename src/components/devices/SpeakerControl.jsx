// src/components/devices/SpeakerControl.jsx

import { useRef } from 'react';
import { Volume2, VolumeX, Plus, Minus } from 'lucide-react';
import { useAnalogJoin } from '../../hooks/useJoin';
import { ANALOG_JOINS } from '../../crestron/joins';
import { useAudioVolume, useAudioMute } from '../../utils/audioStateStore';
import VolumeSlider from '../ui/VolumeSlider';
import Button from '../ui/Button';

const SpeakerControl = ({
  volumeJoin = ANALOG_JOINS.SPEAKER_VOLUME,
  powerJoin = ANALOG_JOINS.SPEAKER_ON_OFF,
}) => {
  const [volume, setStoreVolume] = useAudioVolume(volumeJoin, 60);
  const [isMuted, setStoreMute] = useAudioMute(powerJoin, false);
  const speakerOn = !isMuted;

  const [, setSpeakerVolume] = useAnalogJoin(volumeJoin);
  const [, setSpeakerPower] = useAnalogJoin(powerJoin);

  const throttleTimerRef = useRef(null);
  const pendingVolumeRef = useRef(volume);

  const ensureSpeakerOn = () => {
    if (isMuted) {
      setStoreMute(false);
      setSpeakerPower(0);
    }
  };

  const sendVolume = (val) => {
    ensureSpeakerOn();
    setStoreVolume(val);
    setSpeakerVolume(val);
  };

  const handleVolUp = () => sendVolume(Math.min(100, volume + 5));
  const handleVolDown = () => sendVolume(Math.max(0, volume - 5));

  const handleSliderChange = (v) => {
    ensureSpeakerOn();
    setStoreVolume(v);
    pendingVolumeRef.current = v;

    if (!throttleTimerRef.current) {
      throttleTimerRef.current = setTimeout(() => {
        setSpeakerVolume(pendingVolumeRef.current);
        throttleTimerRef.current = null;
      }, 100);
    }
  };

  const handleSliderChangeComplete = (v) => {
    ensureSpeakerOn();

    if (throttleTimerRef.current) {
      clearTimeout(throttleTimerRef.current);
      throttleTimerRef.current = null;
    }

    sendVolume(v);
  };

  const handleSpeakerToggle = () => {
    const muted = !isMuted;
    setStoreMute(muted);
    setSpeakerPower(muted ? 1 : 0);
  };

  return (
    <div className="h-full flex flex-col gap-2 ipad:gap-2.5">
      <Button
        variant="success"
        onClick={handleVolUp}
        className="w-full flex items-center justify-center py-2 ipad:py-2.5 flex-shrink-0"
        aria-label="Volume up"
      >
        <Plus className="w-4 h-4 ipad:w-5 ipad:h-5" />
      </Button>

      <div className="flex-1 min-h-0 flex justify-center">
        <VolumeSlider
          value={volume}
          onChange={handleSliderChange}
          onChangeComplete={handleSliderChangeComplete}
          min={0}
          max={100}
          step={1}
          showValue={true}
          label=""
          className="h-full"
        />
      </div>

      <Button
        variant="primary"
        onClick={handleVolDown}
        className="w-full flex items-center justify-center py-2 ipad:py-2.5 flex-shrink-0"
        aria-label="Volume down"
      >
        <Minus className="w-4 h-4 ipad:w-5 ipad:h-5" />
      </Button>

      <button
        type="button"
        onClick={handleSpeakerToggle}
        className={`w-full flex items-center justify-center py-2.5 ipad:py-3 rounded-xl border-2 border-transparent transition-all duration-200 active:scale-[0.97] select-none flex-shrink-0 shadow-md text-white ${
          speakerOn ? 'bg-green-500' : 'bg-danger'
        }`}
        aria-pressed={speakerOn}
      >
        {speakerOn
          ? <Volume2 className="w-4 h-4 ipad:w-5 ipad:h-5" />
          : <VolumeX className="w-4 h-4 ipad:w-5 ipad:h-5" />
        }
      </button>
    </div>
  );
};

export default SpeakerControl;

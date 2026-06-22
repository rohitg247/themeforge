import { Volume2, VolumeX, Plus, Minus } from 'lucide-react';
import { useDigitalJoin, useAnalogJoin } from '../../hooks/useJoin';
import LevelSlider from '../ui/LevelSlider';
import Button from '../ui/Button';

const AudioChannel = ({
  name,
  muteJoin,
  volumeJoin,
  channelId,
  step = 5,
}) => {
  // Volume — hybrid-storage seed + persist owned by the hook; backend pushes are
  // accepted only while connected (synced join). Default 50%.
  const [volumePercent, setAnalog] = useAnalogJoin(
    volumeJoin,
    50,
    null,
    null,
    { storageKey: `audioVolume_ch${channelId}` },
  );

  // Speaker on/off — true = ON/unmuted, false = OFF/muted (maintained boolean).
  // New storage key (do NOT reuse audioMute_* — semantics are inverted).
  const [isOn, , setOnDigital] = useDigitalJoin(
    muteJoin,
    true,
    { storageKey: `audioOn_ch${channelId}` },
  );

  // Adjusting volume always implies intent to be heard — auto-unmute, same
  // convention as AudioChannelV2's ensureChannelOn().
  const ensureOn = () => { if (!isOn) setOnDigital(true); };

  // + button — send new volume as analog join
  const handleIncrement = () => { ensureOn(); setAnalog(Math.min(100, volumePercent + step)); };

  // - button — send new volume as analog join
  const handleDecrement = () => { ensureOn(); setAnalog(Math.max(0, volumePercent - step)); };

  // Slider live drag (no backend send until release)
  const handleVolumeChange = (_newPercent) => { ensureOn(); };

  // Slider release — send analog join
  const handleVolumeChangeComplete = (finalPercent) => { ensureOn(); setAnalog(finalPercent); };

  // Speaker toggle — send maintained boolean (true=on/unmuted, false=off/muted)
  const handleSpeakerToggle = () => setOnDigital(!isOn);

  return (
    <div className="rounded-lg p-4 touchPanel:p-6 bg-white shadow-sm flex flex-col items-center space-y-3 touchPanel:space-y-4 h-full">
      {/* Volume Increase Button */}
      <Button
        variant="success"
        size="md"
        onClick={handleIncrement}
        disabled={volumePercent >= 100}
        className="w-20 touchPanel:w-24 flex items-center justify-center space-x-2
                   touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg
                   h-auto font-semibold flex-shrink-0"
        aria-label="Increase volume"
      >
        <Plus size={20} />
      </Button>

      {/* Volume Slider */}
      <div className="flex-1 flex items-center justify-center w-full">
        <LevelSlider
          value={volumePercent}
          onChange={handleVolumeChange}
          onChangeComplete={handleVolumeChangeComplete}
          min={0}
          max={100}
          step={5}
          showValue={true}
          label=""
          interactive={true}
          colorScheme="audio"
          className="flex flex-col items-center justify-center h-full"
        />
      </div>

      {/* Volume Decrease Button */}
      <Button
        variant="primary"
        size="md"
        onClick={handleDecrement}
        disabled={volumePercent <= 0}
        className="w-20 touchPanel:w-24 flex items-center justify-center space-x-2
                   touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg
                   h-auto font-semibold flex-shrink-0"
        aria-label="Decrease volume"
      >
        <Minus size={20} />
      </Button>

      {/* Divider */}
      <div className="border-b border-gray-300 touchPanel:border-b-2 w-full" />

      {/* Speaker On/Off Toggle — true=on/unmuted (green), false=off/muted (red) */}
      <Button
        variant={isOn ? 'success' : 'danger'}
        size="md"
        onClick={handleSpeakerToggle}
        className="w-20 touchPanel:w-24 flex items-center justify-center space-x-2
                   touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg
                   h-auto font-semibold flex-shrink-0"
        aria-label={isOn ? `Mute ${name}` : `Unmute ${name}`}
      >
        {isOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
      </Button>
    </div>
  );
};

export default AudioChannel;

// src/components/devices/LightingChannel.jsx
//
// Single lighting channel: brightness slider + power toggle.
// Power uses an analog join (0=OFF, 1=ON) — backend echoes on the same join
// so the frontend updates automatically when the processor confirms state.
// Brightness scales UI 0–100 ↔ backend 0–65535 via useAnalogJoin transforms.

import { Power } from 'lucide-react';
import { useAnalogJoin } from '../../hooks/useJoin';
import LevelSlider from '../ui/LevelSlider';
import Button from '../ui/Button';

const LightingChannel = ({
  id,
  label,
  brightnessJoin,
  powerJoin,
  step = 5,
}) => {
  // Brightness — hybrid-storage seed + persist owned by the hook (synced join).
  // UI works 0-100; backend works 0-65535 via the transforms. Default 0%.
  const [brightness, setBrightnessLevel] = useAnalogJoin(
    brightnessJoin,
    0,
    (uiVal) => Math.round((uiVal / 100) * 65535),   // sendTransform: UI 0-100 → backend 0-65535
    (raw)   => Math.round((raw / 65535) * 100),      // receiveTransform: backend 0-65535 → UI 0-100
    { storageKey: `lighting_ch${id}_brightness` },
  );

  // Power — analog 0/1, hybrid-storage seed + persist owned by the hook. Default off.
  const [powerValue, setPowerAnalog] = useAnalogJoin(
    powerJoin,
    0,
    null,
    null,
    { storageKey: `lighting_ch${id}_power` },
  );
  const isOn = powerValue > 0;

  const handleBrightnessChange = (_newPercent) => {};

  const handleBrightnessChangeComplete = (finalPercent) => {
    setBrightnessLevel(finalPercent);
    console.log(`💡 ${label}: Brightness set to ${finalPercent}% (Join: ${brightnessJoin})`);
  };

  // Power toggle — sends 1 (ON) or 0 (OFF) as maintained analog value
  const handlePowerToggle = () => {
    setPowerAnalog(isOn ? 0 : 1);
    console.log(`🔌 ${label}: Power ${isOn ? 'OFF' : 'ON'} → ${isOn ? 0 : 1} (Join: ${powerJoin})`);
  };

  return (
    <div className="rounded-lg p-4 touchPanel:p-6 bg-white shadow-sm flex flex-col items-center space-y-3 touchPanel:space-y-4 h-full">
      {/* Brightness slider */}
      <div className="flex-1 flex items-center justify-center w-full">
        <LevelSlider
          value={brightness}
          onChange={handleBrightnessChange}
          onChangeComplete={handleBrightnessChangeComplete}
          min={0}
          max={100}
          step={step}
          showValue={true}
          label=""
          interactive={true}
          colorScheme="lighting"
          className="flex flex-col items-center justify-center h-full"
        />
      </div>

      {/* Divider */}
      <div className="border-b border-gray-300 touchPanel:border-b-2 w-full" />

      {/* Power toggle */}
      <Button
        variant={isOn ? 'success' : 'secondary'}
        size="md"
        onClick={handlePowerToggle}
        className="w-20 touchPanel:w-24 flex items-center justify-center space-x-2
                   touchPanel:py-4 touchPanel:px-8 touchPanel:text-lg
                   h-auto font-semibold flex-shrink-0"
        aria-label={isOn ? `Turn off ${label}` : `Turn on ${label}`}
      >
        <Power size={20} />
      </Button>
    </div>
  );
};

export default LightingChannel;

import { useCallback } from 'react';
import { Plus, Minus } from 'lucide-react';
import { Volume2, VolumeX } from 'lucide-react';
import { Mic, MicOff } from 'lucide-react';
import Button from '../ui/Button';

const VerticalButtonVolume = ({
  value = 50,
  onChange,
  onChangeComplete,
  step = 5,
  min = 0,
  max = 100,
  className = '',
  isMuted = false,
  onMuteToggle,
  isMicChannel = false,
}) => {
  const clamp = useCallback((v) => Math.min(max, Math.max(min, v)), [min, max]);

  const handleStep = (delta) => {
    const next = clamp(value + delta);
    const isIncrease = delta > 0;
    onChange?.(next, isIncrease);
    onChangeComplete?.(next, isIncrease);
  };

  const percentage = ((value - min) / (max - min)) * 100;

  const getVolumeColor = () => {
    if (percentage <= 70) {
      return 'from-green-500 to-green-600';
    } else if (percentage <= 90) {
      return 'from-yellow-500 to-yellow-600';
    } else {
      return 'from-red-500 to-red-600';
    }
  };

  return (
    <div className={`flex flex-row items-center gap-3 ${className}`}>
      {/* ✅ Reduced slider width by 15% */}
      <div className="flex flex-col items-center gap-2">
        <div className="relative w-10 flex items-center justify-center">
          <div className="relative w-10 h-40 bg-gradient-to-b from-gray-100 to-gray-200 rounded-full shadow-lg border-2 border-gray-300 overflow-hidden">
            {/* Inner highlight */}
            <div className="absolute inset-2 rounded-full bg-white opacity-30" />

            {/* Color-coded fill bar */}
            <div
              className={`absolute bottom-0 left-0 right-0 rounded-full bg-gradient-to-t ${getVolumeColor()} shadow-md transition-all duration-200`}
              style={{
                height: `${percentage}%`,
                opacity: 0.9,
              }}
            />
          </div>
        </div>

        {/* Percentage display */}
        <div className="text-center mt-2">
          <p className="text-xs font-semibold text-primary">{Math.round(percentage)}%</p>
        </div>
      </div>

      {/* ✅ Reduced button width to fixed smaller size */}
      <div className="flex flex-col gap-2">
        {/* Plus button */}
        <Button
          type="button"
          variant="success"
          onClick={() => handleStep(step)}
          className="w-16 h-12 rounded-full flex items-center justify-center !p-1 !py-1 !px-1"
          aria-label="Increase volume"
        >
          <Plus size={20} className="w-5 h-5" strokeWidth={3} />
        </Button>

        {/* Minus button */}
        <Button
          type="button"
          variant="primary"
          onClick={() => handleStep(-step)}
          className="w-16 h-12 rounded-full flex items-center justify-center !p-1 !py-1 !px-1"
          aria-label="Decrease volume"
        >
          <Minus size={20} className="w-5 h-5" strokeWidth={3} />
        </Button>

        {/* Mute button */}
        <Button
          type="button"
          variant={isMuted ? 'danger' : 'success'}
          onClick={onMuteToggle}
          className="w-16 h-12 rounded-full flex items-center justify-center !p-1 !py-1 !px-1"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMicChannel ? (
            isMuted ? (
              <MicOff size={20} className="w-5 h-5" strokeWidth={2.5} />
            ) : (
              <Mic size={20} className="w-5 h-5" strokeWidth={2.5} />
            )
          ) : isMuted ? (
            <VolumeX size={20} className="w-5 h-5" strokeWidth={2.5} />
          ) : (
            <Volume2 size={20} className="w-5 h-5" strokeWidth={2.5} />
          )}
        </Button>
      </div>
    </div>
  );
};

export default VerticalButtonVolume;

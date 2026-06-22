import { useState, useEffect } from 'react';
import { Mic, MicOff, AudioLines, Plus, Minus } from 'lucide-react';
import { useDigitalJoin, useAnalogJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../../crestron/joins';
import { safeSessionStorage } from '../../utils/safeStorage';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import VolumeSlider from '../../components/ui/VolumeSlider';

const TABLE_MIC_BUTTONS = [
  { count: 1, label: '1', joinKey: 'TABLE_MIC_COUNT_1' },
  { count: 2, label: '2', joinKey: 'TABLE_MIC_COUNT_2' },
  { count: 3, label: '3', joinKey: 'TABLE_MIC_COUNT_3' },
  { count: 4, label: '4', joinKey: 'TABLE_MIC_COUNT_4' },
  { count: 5, label: '5', joinKey: 'TABLE_MIC_COUNT_5' },
];

const MicControls = () => {
  // ── Left card: master mic volume ──────────────────────────────────────────
  const [level, setLevel] = useAnalogJoin(ANALOG_JOINS.MIC_1_LEVEL, 50);
  const [onOff, setOnOff] = useAnalogJoin(ANALOG_JOINS.MIC_1_ONOFF, 1);
  const isOn = onOff >= 1;

  const applyLevel = (newLevel) => {
    setLevel(newLevel);
    if (newLevel <= 0) setOnOff(0);
    else if (!isOn) setOnOff(1);
  };

  // ── Right card: table mic count selector ──────────────────────────────────
  const [activeMicCount, setActiveMicCount] = useState(() => {
    const saved = parseInt(safeSessionStorage.getItem('sysTableMicCount'), 10);
    return Number.isFinite(saved) ? Math.min(5, Math.max(0, saved)) : 0;
  });

  const micPulses = TABLE_MIC_BUTTONS.map(({ joinKey }) => {
    const [, , sendJoin] = useDigitalJoin(DIGITAL_JOINS[joinKey]);
    return sendJoin;
  });

  useEffect(() => {
    if (activeMicCount >= 1 && activeMicCount <= 5) {
      micPulses[activeMicCount - 1]?.(true);
      setTimeout(() => micPulses[activeMicCount - 1]?.(false), 100);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSetCount = (count) => {
    setActiveMicCount(count);
    safeSessionStorage.setItem('sysTableMicCount', String(count));
    micPulses[count - 1]?.(true);
    setTimeout(() => micPulses[count - 1]?.(false), 100);
  };

  return (
    <div className="h-full w-full p-5 overflow-hidden flex gap-4">

      {/* Left — Mic Volume (30%) */}
      <Card
        className="basis-[30%] max-w-[30%] flex flex-col gap-3 ipad:gap-4 p-4 ipad:p-5"
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <span
          className="text-sm ipad:text-base font-bold text-center flex-shrink-0"
          style={{ color: 'var(--color-heading)' }}
        >
          Mic Volume
        </span>

        <Button
          variant="success" size="md"
          onClick={() => applyLevel(Math.min(100, level + 5))}
          disabled={level >= 100}
          className="w-full flex items-center justify-center ipad:py-4 flex-shrink-0"
        >
          <Plus size={20} />
        </Button>

        <div className="flex-1 flex items-center justify-center min-h-0">
          <VolumeSlider
            value={level}
            onChange={applyLevel}
            onChangeComplete={applyLevel}
            min={0} max={100} step={5}
            showValue={true} label="" interactive={true}
            className="flex flex-col items-center justify-center h-full"
          />
        </div>

        <Button
          variant="primary" size="md"
          onClick={() => applyLevel(Math.max(0, level - 5))}
          disabled={level <= 0}
          className="w-full flex items-center justify-center ipad:py-4 flex-shrink-0"
        >
          <Minus size={20} />
        </Button>

        <div className="w-full flex-shrink-0 border-b" style={{ borderColor: 'var(--color-border)' }} />

        <Button
          variant={isOn ? 'success' : 'danger'} size="md"
          onClick={() => setOnOff(isOn ? 0 : 1)}
          className="w-full flex items-center justify-center ipad:py-4 flex-shrink-0"
        >
          {isOn ? <Mic size={20} /> : <MicOff size={20} />}
        </Button>

        <Button
          variant="secondary" size="md"
          onClick={() => { applyLevel(50); setOnOff(1); }}
          className="w-full flex items-center justify-center ipad:py-4 flex-shrink-0 text-xs ipad:text-sm font-semibold"
        >
          Default
        </Button>
      </Card>

      {/* Right — Table Mic Count (70%) */}
      <Card
        className="basis-[70%] flex items-center justify-center p-5 ipad:p-8"
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <div className="w-full max-w-xl flex flex-col items-center justify-center gap-8 ipad:gap-10">
          <div className="w-full rounded-[28px] border p-6 ipad:p-8">
            <div className="flex flex-col items-center text-center gap-5">
              <div
                className="relative flex items-center justify-center rounded-full w-24 h-24 ipad:w-28 ipad:h-28"
                style={{
                  background:
                    'radial-gradient(circle at center, color-mix(in srgb, var(--color-primary) 18%, transparent) 0%, color-mix(in srgb, var(--color-primary) 10%, transparent) 45%, transparent 75%)',
                }}
              >
                <div
                  className="absolute inset-3 rounded-full"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--color-bg) 88%, transparent)',
                    border: '1px solid color-mix(in srgb, var(--color-primary) 14%, var(--color-border))',
                  }}
                />
                <div
                  className="relative z-10 w-16 h-16 ipad:w-18 ipad:h-18 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--color-primary) 12%, transparent)',
                    boxShadow: '0 10px 30px color-mix(in srgb, var(--color-primary) 10%, transparent)',
                  }}
                >
                  <Mic className="w-8 h-8 ipad:w-9 ipad:h-9" style={{ color: 'var(--color-primary)' }} />
                </div>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <span
                  className="text-[28px] ipad:text-[32px] font-bold tracking-tight leading-none"
                  style={{ color: 'var(--color-heading)' }}
                >
                  {activeMicCount} Table Mic{activeMicCount !== 1 ? 's' : ''} Active
                </span>
                <span
                  className="text-sm ipad:text-base font-medium"
                  style={{ color: 'var(--color-text-light)' }}
                >
                  Select the number of active microphones for the table
                </span>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                {TABLE_MIC_BUTTONS.map(({ count }) => {
                  const filled = count <= activeMicCount;
                  return (
                    <div
                      key={`meter-${count}`}
                      className="relative h-2.5 w-11 ipad:w-12 rounded-full overflow-hidden transition-all duration-300"
                      style={{
                        backgroundColor: filled
                          ? 'color-mix(in srgb, var(--color-primary) 22%, transparent)'
                          : 'color-mix(in srgb, var(--color-border) 70%, transparent)',
                        boxShadow: filled
                          ? 'inset 0 0 0 1px color-mix(in srgb, var(--color-primary) 24%, transparent)'
                          : 'inset 0 0 0 1px color-mix(in srgb, var(--color-border) 85%, transparent)',
                      }}
                    >
                      {filled && (
                        <div
                          className="absolute inset-y-0 left-0 rounded-full"
                          style={{
                            width: '100%',
                            background:
                              'linear-gradient(90deg, color-mix(in srgb, var(--color-primary) 75%, white), var(--color-primary))',
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--color-bg) 92%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--color-border) 85%, transparent)',
                }}
              >
                <AudioLines className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />
                <span className="text-xs ipad:text-sm font-semibold" style={{ color: 'var(--color-heading)' }}>
                  Active Count: {activeMicCount}
                </span>
              </div>
            </div>
          </div>

          <div
            className="w-full rounded-[24px] border p-2.5"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--color-bg) 96%, transparent)',
              borderColor: 'var(--color-border)',
              boxShadow: '0 8px 24px color-mix(in srgb, black 4%, transparent)',
            }}
            role="group"
            aria-label="Select number of active table microphones"
          >
            <div className="grid grid-cols-5 gap-2">
              {TABLE_MIC_BUTTONS.map(({ count, label }) => {
                const isSelected = activeMicCount === count;
                return (
                  <Button
                    key={count}
                    type="button"
                    variant={isSelected ? 'gradient' : 'secondary'}
                    size="md"
                    onClick={() => handleSetCount(count)}
                    aria-pressed={isSelected}
                    className="min-h-14 ipad:min-h-16 py-4 text-lg ipad:text-xl font-bold rounded-2xl transition-all duration-200"
                  >
                    {label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

    </div>
  );
};

export default MicControls;

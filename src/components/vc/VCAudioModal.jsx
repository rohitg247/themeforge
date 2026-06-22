import { useMemo, useState, useEffect } from 'react';
import { RotateCcw, Plus, Minus, Volume2, VolumeX } from 'lucide-react';
import { useAnalogJoin } from '../../hooks/useJoin';
import { ANALOG_JOINS } from '../../crestron/joins';
import Modal from '../ui/ModalV2';
import VolumeSlider from '../ui/VolumeSliderV2';
import Button from '../ui/Button';

const VC_AUDIO_GROUPS = [
  {
    name: 'Codex 1',
    channels: [
      {
        name: 'From Far',
        levelJoin: ANALOG_JOINS.VC_PRIMARY_FROM_LEVEL,
        onOffJoin: ANALOG_JOINS.VC_PRIMARY_FROM_ONOFF,
        defaultLevel: 55,
      },
      {
        name: 'To Far',
        levelJoin: ANALOG_JOINS.VC_PRIMARY_TO_LEVEL,
        onOffJoin: ANALOG_JOINS.VC_PRIMARY_TO_ONOFF,
        defaultLevel: 55,
      },
    ],
  },
  {
    name: 'Codex 2',
    channels: [
      {
        name: 'From Far',
        levelJoin: ANALOG_JOINS.VC_BACKUP_FROM_LEVEL,
        onOffJoin: ANALOG_JOINS.VC_BACKUP_FROM_ONOFF,
        defaultLevel: 55,
      },
      {
        name: 'To Far',
        levelJoin: ANALOG_JOINS.VC_BACKUP_TO_LEVEL,
        onOffJoin: ANALOG_JOINS.VC_BACKUP_TO_ONOFF,
        defaultLevel: 55,
      },
    ],
  },
  {
    name: 'USB Audio',
    channels: [
      {
        name: 'From Far',
        levelJoin: ANALOG_JOINS.VC_USB_FROM_LEVEL,
        onOffJoin: ANALOG_JOINS.VC_USB_FROM_ONOFF,
        defaultLevel: 55,
      },
      {
        name: 'To Far',
        levelJoin: ANALOG_JOINS.VC_USB_TO_LEVEL,
        onOffJoin: ANALOG_JOINS.VC_USB_TO_ONOFF,
        defaultLevel: 55,
      },
    ],
  },
];

const ALL_CHANNELS = VC_AUDIO_GROUPS.flatMap((g) => g.channels);

const DeviceChannel = ({ name, value, onValueChange, isMuted, onMuteToggle, onDefault }) => {
  return (
    <div
      className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border h-full min-h-0 overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
    >
      <span
        className="text-xs font-semibold text-center leading-tight min-h-[1.5rem] flex items-center"
        style={{ color: 'var(--color-text)' }}
      >
        {name}
      </span>

      <Button
        variant="success"
        size="sm"
        onClick={() => onValueChange(Math.min(100, value + 5))}
        disabled={value >= 100}
        className="w-full flex items-center justify-center flex-shrink-0"
      >
        <Plus size={16} />
      </Button>

      <div className="flex-1 flex items-center justify-center w-full min-h-0">
        <VolumeSlider
          value={value}
          onChange={onValueChange}
          onChangeComplete={onValueChange}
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
        size="sm"
        onClick={() => onValueChange(Math.max(0, value - 5))}
        disabled={value <= 0}
        className="w-full flex items-center justify-center flex-shrink-0"
      >
        <Minus size={16} />
      </Button>

      <div className="w-full border-b flex-shrink-0" style={{ borderColor: 'var(--color-border)' }} />

      <Button
        variant={isMuted ? 'danger' : 'success'}
        size="sm"
        onClick={onMuteToggle}
        className="w-full flex items-center justify-center flex-shrink-0"
      >
        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </Button>

      <Button
        variant="gradient"
        onClick={onDefault}
        className="w-full max-w-[130px] !py-2 !px-3 text-xs flex items-center justify-center gap-1.5"
        aria-label={`Reset ${name} to default`}
      >
        <RotateCcw size={13} strokeWidth={2.5} />
        <span>Default</span>
      </Button>
    </div>
  );
};

const AnalogDeviceBridge = ({ channel, state, setState }) => {
  const [, setLevelJoin] = useAnalogJoin(channel.levelJoin, channel.defaultLevel);
  const [, setOnOffJoin] = useAnalogJoin(channel.onOffJoin, 1);

  useEffect(() => {
    setLevelJoin(state.level);
  }, [state.level, setLevelJoin]);

  useEffect(() => {
    setOnOffJoin(state.onOff);
  }, [state.onOff, setOnOffJoin]);

  return null;
};

const VCAudioModal = ({ isOpen, onClose }) => {
  const initialState = useMemo(
    () =>
      ALL_CHANNELS.reduce((acc, ch) => {
        const key = ch.name + ch.levelJoin;
        acc[key] = {
          level: ch.defaultLevel,
          onOff: 1,
        };
        return acc;
      }, {}),
    []
  );

  const [deviceState, setDeviceState] = useState(initialState);

  const updateDeviceLevel = (channelKey, nextLevel) => {
    setDeviceState((prev) => ({
      ...prev,
      [channelKey]: {
        ...prev[channelKey],
        level: nextLevel,
        onOff: 1,
      },
    }));
  };

  const toggleDeviceMute = (channelKey) => {
    setDeviceState((prev) => {
      const current = prev[channelKey];
      const nextOnOff = current.onOff === 1 ? 0 : 1;

      return {
        ...prev,
        [channelKey]: {
          ...current,
          onOff: nextOnOff,
        },
      };
    });
  };

  const resetDeviceDefault = (channelKey, defaultLevel) => {
    setDeviceState((prev) => ({
      ...prev,
      [channelKey]: {
        level: defaultLevel,
        onOff: 1,
      },
    }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="VC Audio" autoWidth fullHeight>
      {ALL_CHANNELS.map((ch) => {
        const key = ch.name + ch.levelJoin;
        return (
          <AnalogDeviceBridge
            key={`bridge-${key}`}
            channel={ch}
            state={deviceState[key]}
            setState={setDeviceState}
          />
        );
      })}

      <div className="grid grid-cols-6 gap-4 h-full min-h-0">
        {VC_AUDIO_GROUPS.map((group) => (
          <div key={group.name} className="col-span-2 flex flex-col gap-3 min-h-0">
            <h3
              className="text-xs font-semibold uppercase tracking-wide text-center flex-shrink-0"
              style={{ color: '#000000' }}
            >
              {group.name}
            </h3>
            <div className="grid grid-cols-2 gap-3 flex-1 min-h-0">
              {group.channels.map((ch) => {
                const key = ch.name + ch.levelJoin;
                return (
                  <DeviceChannel
                    key={key}
                    name={ch.name}
                    value={deviceState[key].level}
                    onValueChange={(next) => updateDeviceLevel(key, next)}
                    isMuted={deviceState[key].onOff === 0}
                    onMuteToggle={() => toggleDeviceMute(key)}
                    onDefault={() => resetDeviceDefault(key, ch.defaultLevel)}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
};

export default VCAudioModal;

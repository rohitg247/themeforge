import { useMemo, useState, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { useAnalogJoin } from '../../hooks/useJoin';
import { ANALOG_JOINS } from '../../crestron/joins';
import VerticalButtonVolume from '../../components/ui/VerticalButtonVolume';
import Button from '../../components/ui/Button';

// Update defaultLevel here for each channel
const DEVICES = [
  {
    name: 'Handheld 1',
    levelJoin: ANALOG_JOINS.AUDIO_HANDHELD_1_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_HANDHELD_1_ONOFF,
    isMic: true,
    defaultLevel: 55,
  },
  {
    name: 'Handheld 2',
    levelJoin: ANALOG_JOINS.AUDIO_HANDHELD_2_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_HANDHELD_2_ONOFF,
    isMic: true,
    defaultLevel: 55,
  },
  {
    name: 'Handheld 3',
    levelJoin: ANALOG_JOINS.AUDIO_HANDHELD_3_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_HANDHELD_3_ONOFF,
    isMic: true,
    defaultLevel: 55,
  },
  {
    name: 'Lapel 1',
    levelJoin: ANALOG_JOINS.AUDIO_LAPEL_1_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_LAPEL_1_ONOFF,
    isMic: true,
    defaultLevel: 55,
  },
  {
    name: 'Lapel 2',
    levelJoin: ANALOG_JOINS.AUDIO_LAPEL_2_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_LAPEL_2_ONOFF,
    isMic: true,
    defaultLevel: 55,
  },
  {
    name: 'Gooseneck 1',
    levelJoin: ANALOG_JOINS.AUDIO_GOOSENECK_1_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_GOOSENECK_1_ONOFF,
    isMic: true,
    defaultLevel: 55,
  },
  {
    name: 'Gooseneck 2',
    levelJoin: ANALOG_JOINS.AUDIO_GOOSENECK_2_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_GOOSENECK_2_ONOFF,
    isMic: true,
    defaultLevel: 55,
  },
  {
    name: 'Televic',
    levelJoin: ANALOG_JOINS.AUDIO_TELEVIC_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_TELEVIC_ONOFF,
    isMic: true,
    defaultLevel: 55,
  },
  // {
  //   name: 'Switcher',
  //   levelJoin: ANALOG_JOINS.AUDIO_SWITCHER_LEVEL,
  //   onOffJoin: ANALOG_JOINS.AUDIO_SWITCHER_ONOFF,
  //   isMic: false,
  //   defaultLevel: 60,
  // },
  // {
  //   name: 'VC In',
  //   levelJoin: ANALOG_JOINS.AUDIO_FROM_VC_LEVEL,
  //   onOffJoin: ANALOG_JOINS.AUDIO_FROM_VC_ONOFF,
  //   isMic: false,
  //   defaultLevel: 60,
  // },
  // {
  //   name: 'VC Out',
  //   levelJoin: ANALOG_JOINS.AUDIO_TO_VC_LEVEL,
  //   onOffJoin: ANALOG_JOINS.AUDIO_TO_VC_ONOFF,
  //   isMic: false,
  //   defaultLevel: 60,
  // },
];

// const LEFT_GRID_DEVICES = DEVICES.slice(0, 10);
// const SIDE_DEVICE = DEVICES[10];

const DeviceChannel = ({ name, value, onValueChange, isMuted, onMuteToggle, isMic, onDefault }) => {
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

      <VerticalButtonVolume
        value={value}
        onChange={onValueChange}
        onChangeComplete={onValueChange}
        step={5}
        min={0}
        max={100}
        isMuted={isMuted}
        onMuteToggle={onMuteToggle}
        isMicChannel={isMic}
      />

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

const AnalogDeviceBridge = ({ device, state, setState }) => {
  const [, setLevelJoin] = useAnalogJoin(device.levelJoin, device.defaultLevel);
  const [, setOnOffJoin] = useAnalogJoin(device.onOffJoin, 1);

  useEffect(() => {
    setLevelJoin(state.level);
  }, [state.level, setLevelJoin]);

  useEffect(() => {
    setOnOffJoin(state.onOff);
  }, [state.onOff, setOnOffJoin]);

  return null;
};

const AudioControls = () => {
  // const [, , setGlobalDefault] = useDigitalJoin(DIGITAL_JOINS.AUDIO_GLOBAL_DEFAULT);

  const initialState = useMemo(
    () =>
      DEVICES.reduce((acc, device) => {
        acc[device.name] = {
          level: device.defaultLevel,
          onOff: 1,
        };
        return acc;
      }, {}),
    []
  );

  const [deviceState, setDeviceState] = useState(initialState);
  // const [isHoldingDefault, setIsHoldingDefault] = useState(false);
  // const [holdProgress, setHoldProgress] = useState(0);

  // const holdTimeoutRef = useRef(null);
  // const holdIntervalRef = useRef(null);
  // const didTriggerHoldRef = useRef(false);

  // useEffect(() => {
  //   return () => {
  //     if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
  //     if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
  //   };
  // }, []);

  const updateDeviceLevel = (deviceName, nextLevel) => {
    setDeviceState((prev) => ({
      ...prev,
      [deviceName]: {
        ...prev[deviceName],
        level: nextLevel,
        onOff: 1,
      },
    }));
  };

  const resetDeviceDefault = (deviceName) => {
    const device = DEVICES.find((d) => d.name === deviceName);
    if (!device) return;

    // Updating state re-sends the value through AnalogDeviceBridge on the same
    // analog level join the channel already uses.
    setDeviceState((prev) => ({
      ...prev,
      [deviceName]: {
        level: device.defaultLevel,
        onOff: 1,
      },
    }));
  };

  const toggleDeviceMute = (deviceName) => {
    setDeviceState((prev) => {
      const current = prev[deviceName];
      const nextOnOff = current.onOff === 1 ? 0 : 1;

      return {
        ...prev,
        [deviceName]: {
          ...current,
          onOff: nextOnOff,
        },
      };
    });
  };

  // const applyGlobalDefault = () => {
  //   pulse(setGlobalDefault);
  //
  //   setDeviceState(
  //     DEVICES.reduce((acc, device) => {
  //       acc[device.name] = {
  //         level: device.defaultLevel,
  //         onOff: 1,
  //       };
  //       return acc;
  //     }, {})
  //   );
  // };
  //
  // const clearHoldTimers = () => {
  //   if (holdTimeoutRef.current) {
  //     clearTimeout(holdTimeoutRef.current);
  //     holdTimeoutRef.current = null;
  //   }
  //
  //   if (holdIntervalRef.current) {
  //     clearInterval(holdIntervalRef.current);
  //     holdIntervalRef.current = null;
  //   }
  // };
  //
  // const startHold = () => {
  //   if (isHoldingDefault) return;
  //
  //   didTriggerHoldRef.current = false;
  //   setIsHoldingDefault(true);
  //   setHoldProgress(0);
  //
  //   const startedAt = Date.now();
  //
  //   holdIntervalRef.current = setInterval(() => {
  //     const elapsed = Date.now() - startedAt;
  //     const nextProgress = Math.min((elapsed / HOLD_DURATION_MS) * 100, 100);
  //     setHoldProgress(nextProgress);
  //   }, 30);
  //
  //   holdTimeoutRef.current = setTimeout(() => {
  //     didTriggerHoldRef.current = true;
  //     clearHoldTimers();
  //     setHoldProgress(100);
  //     applyGlobalDefault();
  //
  //     setTimeout(() => {
  //       setIsHoldingDefault(false);
  //       setHoldProgress(0);
  //     }, 180);
  //   }, HOLD_DURATION_MS);
  // };
  //
  // const cancelHold = () => {
  //   if (didTriggerHoldRef.current) return;
  //
  //   clearHoldTimers();
  //   setIsHoldingDefault(false);
  //   setHoldProgress(0);
  // };

  return (
    <div className="h-full w-full px-6 py-5 overflow-hidden">
      {DEVICES.map((device) => (
        <AnalogDeviceBridge
          key={`bridge-${device.name}`}
          device={device}
          state={deviceState[device.name]}
          setState={setDeviceState}
        />
      ))}

      <div
        className="grid h-full gap-3 min-h-0"
        style={{
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
        }}
      >
        {DEVICES.map((device) => (
          <DeviceChannel
            key={device.name}
            name={device.name}
            value={deviceState[device.name].level}
            onValueChange={(next) => updateDeviceLevel(device.name, next)}
            isMuted={deviceState[device.name].onOff === 0}
            onMuteToggle={() => toggleDeviceMute(device.name)}
            isMic={device.isMic}
            onDefault={() => resetDeviceDefault(device.name)}
          />
        ))}
      </div>
    </div>
  );
};

export default AudioControls;

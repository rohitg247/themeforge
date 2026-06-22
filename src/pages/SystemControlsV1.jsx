import { useEffect, useRef, useState } from 'react';
import { Monitor, MonitorX, Plug, Play, Power } from 'lucide-react';
import { useDigitalJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
import AudioChannel from '../components/devices/AudioChannelV2'; // forked: 17 Pax variant (VolumeSlider + Default button), unmergeable with base
import Button from '../components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';


// ── Pulse helper ───────────────────────────────────────────────────────────────
const sendPulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};


// ── Audio channel config ───────────────────────────────────────────────────────
// defaultLevel sets the initial volume and the value sent by the Default button (0–100).
const CHANNELS = [
  { name: 'Program Audio', defaultLevel: 60, muteJoin: ANALOG_JOINS.SYSTEM_AUDIO_SWITCHER_MUTE, volumeJoin: ANALOG_JOINS.SYSTEM_AUDIO_SWITCHER_LEVEL },
  { name: 'From Far-end', defaultLevel: 60, muteJoin: ANALOG_JOINS.SYSTEM_AUDIO_FROM_FAR_END_MUTE, volumeJoin: ANALOG_JOINS.SYSTEM_AUDIO_FROM_FAR_END_LEVEL },
  { name: 'To Far-end', defaultLevel: 60, muteJoin: ANALOG_JOINS.SYSTEM_AUDIO_TO_FAR_END_MUTE, volumeJoin: ANALOG_JOINS.SYSTEM_AUDIO_TO_FAR_END_LEVEL },
  { name: 'Front Speakers', defaultLevel: 60, muteJoin: ANALOG_JOINS.SYSTEM_AUDIO_FRONT_SPKRS_MUTE, volumeJoin: ANALOG_JOINS.SYSTEM_AUDIO_FRONT_SPKRS_LEVEL },
  { name: 'Ceiling Speakers', defaultLevel: 60, muteJoin: ANALOG_JOINS.SYSTEM_AUDIO_CEILING_SPKRS_MUTE, volumeJoin: ANALOG_JOINS.SYSTEM_AUDIO_CEILING_SPKRS_LEVEL },
];


// ── DisplayControl ─────────────────────────────────────────────────────────────
const DisplayControl = () => {
  const [powerState, setPowerState] = useState(
    () => safeSessionStorage.getItem('sysDisplayPower') || 'on'
  );
  const [hdmiActive, setHdmiActive] = useState(
    () => safeSessionStorage.getItem('sysDisplayHdmi') === 'true'
  );
  const [isTurningOff, setIsTurningOff] = useState(false);

  const turnOffTimerRef = useRef(null);

  const [, , sendDisplayOn] = useDigitalJoin(DIGITAL_JOINS.SYSTEM_DISPLAY_ON);
  const [, , sendDisplayOff] = useDigitalJoin(DIGITAL_JOINS.SYSTEM_DISPLAY_OFF);
  const [, , sendHdmi] = useDigitalJoin(DIGITAL_JOINS.SYSTEM_HDMI);

  useEffect(() => {
    return () => {
      if (turnOffTimerRef.current) {
        clearTimeout(turnOffTimerRef.current);
      }
    };
  }, []);

  const handlePowerOn = () => {
    if (isTurningOff) return;

    setPowerState('on');
    safeSessionStorage.setItem('sysDisplayPower', 'on');
    sendPulse(sendDisplayOn);
  };

  const handlePowerOff = () => {
    setPowerState('off');
    setIsTurningOff(true);
    safeSessionStorage.setItem('sysDisplayPower', 'off');
    sendPulse(sendDisplayOff);

    if (turnOffTimerRef.current) {
      clearTimeout(turnOffTimerRef.current);
    }

    turnOffTimerRef.current = setTimeout(() => {
      setIsTurningOff(false);
      turnOffTimerRef.current = null;
    }, 4000);
  };

  const handleHdmi = () => {
    setHdmiActive(true);
    safeSessionStorage.setItem('sysDisplayHdmi', 'true');
    sendPulse(sendHdmi);
  };

  const heroConfig = {
    on: {
      icon: Monitor,
      iconColor: 'var(--color-success)',
      glowBg: 'color-mix(in srgb, var(--color-success) 14%, transparent)',
      glowShadow: '0 0 32px color-mix(in srgb, var(--color-success) 22%, transparent)',
    },
    off: {
      icon: MonitorX,
      iconColor: 'var(--color-danger-500)',
      glowBg: 'color-mix(in srgb, var(--color-danger-500) 14%, transparent)',
      glowShadow: '0 0 32px color-mix(in srgb, var(--color-danger-500) 18%, transparent)',
    },
    idle: {
      icon: Monitor,
      iconColor: 'var(--color-text-light)',
      glowBg: 'color-mix(in srgb, var(--color-text-light) 10%, transparent)',
      glowShadow: 'none',
    },
  }[powerState ?? 'idle'];

  const HeroIcon = heroConfig.icon;

  return (
    <div className="flex flex-col gap-2 ipad:gap-3 xl:gap-4 w-full">

      {/* State-driven hero icon */}
      <div className="flex justify-center py-1 ipad:py-2">
        <div
          key={`${powerState}-${isTurningOff ? 'turning-off' : 'steady'}`}
          // className={`p-5 ipad:p-6 rounded-full transition-all duration-500 animate-fadeIn ${
          //   isTurningOff ? 'tracking-panel-on' : 'content-hero-breath'
          // }`}
          className="p-5 ipad:p-6 rounded-full transition-all duration-500 animate-fadeIn"
          style={{ backgroundColor: heroConfig.glowBg, boxShadow: heroConfig.glowShadow }}
        >
          <HeroIcon
            className="w-10 h-10 ipad:w-14 ipad:h-14 transition-all duration-500"
            style={{ color: heroConfig.iconColor }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 ipad:gap-3">
        <Button
          variant={powerState === 'on' ? 'success' : 'secondary'}
          size="md"
          onClick={handlePowerOn}
          disabled={isTurningOff}
          className={`flex items-center justify-center gap-1.5 ipad:gap-2 py-3 ipad:py-4 text-sm ipad:text-base font-semibold min-h-11 ipad:min-h-12 ${
            isTurningOff ? 'tracking-bar-off' : ''
          }`}
        >
          <Play className="w-4 h-4 ipad:w-5 ipad:h-5" />
          <span>{isTurningOff ? 'Wait...' : 'On'}</span>
        </Button>

        <Button
          variant={powerState === 'off' ? 'danger' : 'secondary'}
          size="md"
          onClick={handlePowerOff}
          className="flex items-center justify-center gap-1.5 ipad:gap-2 py-3 ipad:py-4 text-sm ipad:text-base font-semibold min-h-11 ipad:min-h-12"
        >
          <Power className="w-4 h-4 ipad:w-5 ipad:h-5" />
          <span>Off</span>
        </Button>
      </div>

      <Button
        variant={hdmiActive ? 'primary' : 'secondary'}
        size="md"
        onClick={handleHdmi}
        className="w-full flex items-center justify-center gap-1.5 ipad:gap-2 py-3 ipad:py-4 text-sm ipad:text-base font-semibold min-h-11 ipad:min-h-12"
      >
        <Plug className="w-4 h-4 ipad:w-5 ipad:h-5" />
        <span>HDMI 1</span>
      </Button>

      {/* Status indicator */}
      <div className="w-full mt-4">
        <div className="text-xs ipad:text-sm text-gray-600 text-center mb-2">
          {isTurningOff
            ? 'Turning off display...'
            : powerState === 'on'
            ? 'Display On'
            : powerState === 'off'
            ? 'Display Off'
            : 'No Status'}
        </div>

        <div className="flex justify-center w-full">
          <div className="w-1/2 bg-gray-200 rounded-full h-2 ipad:h-3 overflow-hidden">
            <div
              className={`h-2 ipad:h-3 rounded-full transition-all duration-300 content-status-fill ${
                isTurningOff
                  ? 'bg-red-500'
                  : powerState === 'on'
                  ? 'bg-green-500'
                  : powerState === 'off'
                  ? 'bg-red-500'
                  : 'bg-gray-400'
              } ${isTurningOff ? 'content-hero-breath' : ''}`}
              style={{
                width:
                  isTurningOff || powerState === 'on' || powerState === 'off'
                    ? '100%'
                    : '0%',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};


// ── SystemControlsPage ─────────────────────────────────────────────────────────
const SystemControlsPage = () => {
  return (
    <div
      className="h-full w-full flex gap-6 ipad:gap-8 xl:gap-10 p-6 ipad:p-8 xl:p-10 overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >

      {/* ── Left: Display Control ──────────────────────────────────────────── */}
      <div className="w-3/10 flex flex-col gap-4 ipad:gap-5 xl:gap-6" style={{ width: '30%' }}>
        <Card
          className="flex-1 flex flex-col"
          style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
              <Monitor className="w-5 h-5 ipad:w-6 ipad:h-6 xl:w-7 xl:h-7" style={{ color: 'var(--color-primary)' }} />
              <span>Display</span>
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col items-center justify-center gap-3 ipad:gap-4 xl:gap-5">
            <DisplayControl />
          </CardContent>
        </Card>
      </div>

      {/* ── Right: Audio Channels ──────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Card
          className="flex-1 flex flex-col min-h-0 overflow-hidden"
          style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
        >
          <CardHeader>
            <CardTitle style={{ color: 'var(--color-heading)' }}>Audio Channels</CardTitle>
          </CardHeader>

          <CardContent className="flex-1 flex gap-2 ipad:gap-3 xl:gap-4 min-h-0 overflow-hidden">
            {CHANNELS.map((ch) => (
              <div
                key={ch.name}
                className="flex-1 flex flex-col min-h-0 min-w-0 gap-2 ipad:gap-2.5 xl:gap-3 rounded-xl border p-2 ipad:p-2.5 xl:p-3"
                style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
              >
                <div
                  className="flex items-center justify-center pb-1.5 ipad:pb-2 border-b"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <p
                    className="text-[10px] ipad:text-[11px] font-bold text-center uppercase tracking-wide whitespace-nowrap"
                    style={{ color: 'var(--color-heading)' }}
                  >
                    {ch.name}
                  </p>
                </div>

                <div className="flex-1 min-h-0">
                  <AudioChannel
                    name={ch.name}
                    muteJoin={ch.muteJoin}
                    volumeJoin={ch.volumeJoin}
                    defaultLevel={ch.defaultLevel}
                    step={5}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

    </div>
  );
};

export default SystemControlsPage;
// src/pages/RoomControlsV1.jsx — BeFree, 20 Pax Boardroom
import { useState } from 'react';
import { Monitor, MonitorX, Mic } from 'lucide-react';
import { useDigitalJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
import MicControl from '../components/devices/MicControl';
import Button from '../components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';

const sendPulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const DisplayControl = ({
  label,
  onJoin,
  offJoin,
  hdmi1Join,
  hdmi2Join,
  storageKey,
  sourceStorageKey,
  withDivider = false,
}) => {
  const [powerState, setPowerState] = useState(
    () => safeSessionStorage.getItem(storageKey) || 'off'
  );
  const [source, setSource] = useState(
    () => safeSessionStorage.getItem(sourceStorageKey) || 'hdmi1'
  );

  const [, , sendOn] = useDigitalJoin(onJoin);
  const [, , sendOff] = useDigitalJoin(offJoin);
  const [, , sendHdmi1] = useDigitalJoin(hdmi1Join);
  const [, , sendHdmi2] = useDigitalJoin(hdmi2Join);

  const handleOn = () => {
    setPowerState('on');
    safeSessionStorage.setItem(storageKey, 'on');
    sendPulse(sendOn);
  };

  const handleOff = () => {
    setPowerState('off');
    safeSessionStorage.setItem(storageKey, 'off');
    sendPulse(sendOff);
  };

  const handleSource = (value, sendFn) => {
    setSource(value);
    safeSessionStorage.setItem(sourceStorageKey, value);
    sendPulse(sendFn);
  };

  const isOn = powerState === 'on';
  const HeroIcon = isOn ? Monitor : MonitorX;

  return (
    <div
      className={`room-display-block flex-1 min-h-0 flex flex-col justify-between items-center gap-2 ipad:gap-3 px-3 ipad:px-4 py-3 ipad:py-4 ${
        withDivider ? 'room-display-divider' : ''
      }`}
    >
      <div className="w-full flex items-center justify-between gap-3">
        <p
          className="text-xs ipad:text-sm font-semibold uppercase tracking-[0.16em]"
          style={{ color: 'var(--color-text-light)' }}
        >
          {label}
        </p>

        <span className={`room-display-status ${isOn ? 'is-on' : 'is-off'}`}>
          {isOn ? 'Active' : 'Standby'}
        </span>
      </div>

      <div className={`room-display-icon-shell ${isOn ? 'is-on' : 'is-off'}`}>
        <HeroIcon className="room-display-icon content-hero-breath" />
      </div>

      <div className="w-full flex flex-col items-center gap-2">
        <div
          className="room-display-meter"
          aria-hidden="true"
        >
          <div
            className={`room-display-meter-fill ${isOn ? 'is-on' : 'is-off'}`}
            style={{ width: '100%' }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 ipad:gap-3 w-full">
          <Button
            variant={isOn ? 'success' : 'secondary'}
            size="sm"
            onClick={handleOn}
            className="py-2 ipad:py-2.5 text-xs ipad:text-sm font-semibold"
          >
            On
          </Button>

          <Button
            variant={!isOn ? 'danger' : 'secondary'}
            size="sm"
            onClick={handleOff}
            className="py-2 ipad:py-2.5 text-xs ipad:text-sm font-semibold"
          >
            Off
          </Button>

          <Button
            variant={source === 'hdmi1' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleSource('hdmi1', sendHdmi1)}
            className="py-2 ipad:py-2.5 text-xs ipad:text-sm font-semibold"
          >
            HDMI 1
          </Button>

          <Button
            variant={source === 'hdmi2' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleSource('hdmi2', sendHdmi2)}
            className="py-2 ipad:py-2.5 text-xs ipad:text-sm font-semibold"
          >
            HDMI 2
          </Button>
        </div>
      </div>
    </div>
  );
};

const MICS = [
  { name: 'Mic 1', micId: 'mic1', levelJoin: ANALOG_JOINS.MIC_1_LEVEL, toggleJoin: ANALOG_JOINS.MIC_1_TOGGLE, defaultLevel: 70 },
  { name: 'Mic 2', micId: 'mic2', levelJoin: ANALOG_JOINS.MIC_2_LEVEL, toggleJoin: ANALOG_JOINS.MIC_2_TOGGLE, defaultLevel: 70 },
  { name: 'Mic 3', micId: 'mic3', levelJoin: ANALOG_JOINS.MIC_3_LEVEL, toggleJoin: ANALOG_JOINS.MIC_3_TOGGLE, defaultLevel: 70 },
  { name: 'Mic 4', micId: 'mic4', levelJoin: ANALOG_JOINS.MIC_4_LEVEL, toggleJoin: ANALOG_JOINS.MIC_4_TOGGLE, defaultLevel: 70 },
];

const RoomControlsV1 = () => {
  return (
    <div
      className="h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-88px)] w-full flex overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <div className="flex-1 p-6 touchPanel:p-8 flex gap-4 touchPanel:gap-6 overflow-hidden">
        <div className="flex flex-col min-h-0" style={{ width: '30%' }}>
          <Card
            className="flex-1 flex flex-col min-h-0 overflow-hidden room-display-card"
            style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
          >
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
                <Monitor className="w-5 h-5 ipad:w-6 ipad:h-6 room-display-title-icon" />
                <span>Display Controls</span>
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 min-h-0 p-0 flex flex-col">
              <DisplayControl
                label="Display 1"
                onJoin={DIGITAL_JOINS.ROOM_DISPLAY_1_ON}
                offJoin={DIGITAL_JOINS.ROOM_DISPLAY_1_OFF}
                hdmi1Join={DIGITAL_JOINS.ROOM_DISPLAY_1_HDMI_1}
                hdmi2Join={DIGITAL_JOINS.ROOM_DISPLAY_1_HDMI_2}
                storageKey="roomDisplay1Power"
                sourceStorageKey="roomDisplay1Source"
                withDivider={true}
              />
              <DisplayControl
                label="Display 2"
                onJoin={DIGITAL_JOINS.ROOM_DISPLAY_2_ON}
                offJoin={DIGITAL_JOINS.ROOM_DISPLAY_2_OFF}
                hdmi1Join={DIGITAL_JOINS.ROOM_DISPLAY_2_HDMI_1}
                hdmi2Join={DIGITAL_JOINS.ROOM_DISPLAY_2_HDMI_2}
                storageKey="roomDisplay2Power"
                sourceStorageKey="roomDisplay2Source"
              />
            </CardContent>
          </Card>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          <Card
            className="flex-1 flex flex-col min-h-0 overflow-hidden"
            style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
                <Mic className="w-5 h-5 ipad:w-6 ipad:h-6" />
                <span>Mic Controls</span>
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 flex gap-2 ipad:gap-3 xl:gap-4 min-h-0 overflow-hidden">
              {MICS.map((mic) => (
                <div
                  key={mic.micId}
                  className="room-mic-tile flex-1 flex flex-col min-h-0 min-w-0 gap-1 ipad:gap-2 rounded-xl border p-2 ipad:p-2.5 xl:p-3"
                  style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}
                >
                  <div
                    className="flex items-center justify-center pb-1.5 ipad:pb-2 border-b flex-shrink-0 room-mic-tile-header"
                    style={{ borderColor: 'var(--color-border)' }}
                  >
                    <p
                      className="text-[10px] ipad:text-[11px] font-bold text-center uppercase tracking-wide"
                      style={{ color: 'var(--color-heading)' }}
                    >
                      {mic.name}
                    </p>
                  </div>

                  <div className="flex-1 min-h-0">
                    <MicControl
                      name={mic.name}
                      micId={mic.micId}
                      levelJoin={mic.levelJoin}
                      toggleJoin={mic.toggleJoin}
                      defaultLevel={mic.defaultLevel}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RoomControlsV1;

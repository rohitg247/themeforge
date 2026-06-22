import { useState } from 'react';
import { Monitor, MonitorX, Play, Power } from 'lucide-react';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';
import { safeSessionStorage } from '../../utils/safeStorage';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';

const sendPulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const DISPLAY_CONFIGS = [
  {
    key: 'video-wall',
    title: 'Video Wall',
    storageKey: 'videoWallPower',
    onJoinKey: 'VIDEOWALL_ON',
    offJoinKey: 'VIDEOWALL_OFF',
  },
  {
    key: 'confidence-monitor-1',
    title: 'Confidence Monitor 1',
    storageKey: 'confidenceMonitor1Power',
    onJoinKey: 'CONFIDENCE_MONITOR_1_ON',
    offJoinKey: 'CONFIDENCE_MONITOR_1_OFF',
  },
  {
    key: 'confidence-monitor-2',
    title: 'Confidence Monitor 2',
    storageKey: 'confidenceMonitor2Power',
    onJoinKey: 'CONFIDENCE_MONITOR_2_ON',
    offJoinKey: 'CONFIDENCE_MONITOR_2_OFF',
  },
];

function DisplayPowerCard({ title, storageKey, onJoinKey, offJoinKey }) {
  const [powerState, setPowerState] = useState(
    () => safeSessionStorage.getItem(storageKey) || 'off'
  );

  const [, , sendPowerOn] = useDigitalJoin(DIGITAL_JOINS[onJoinKey]);
  const [, , sendPowerOff] = useDigitalJoin(DIGITAL_JOINS[offJoinKey]);

  const isOn = powerState === 'on';

  const handlePowerOn = () => {
    setPowerState('on');
    safeSessionStorage.setItem(storageKey, 'on');
    sendPulse(sendPowerOn);
  };

  const handlePowerOff = () => {
    setPowerState('off');
    safeSessionStorage.setItem(storageKey, 'off');
    sendPulse(sendPowerOff);
  };

  const heroConfig = isOn
    ? {
        icon: Monitor,
        iconColor: 'var(--color-success)',
        glowBg: 'color-mix(in srgb, var(--color-success) 14%, transparent)',
        glowShadow: '0 0 28px color-mix(in srgb, var(--color-success) 22%, transparent)',
        statusText: `${title} On`,
        fillClass: 'bg-green-500',
      }
    : {
        icon: MonitorX,
        iconColor: 'var(--color-danger-500)',
        glowBg: 'color-mix(in srgb, var(--color-danger-500) 14%, transparent)',
        glowShadow: '0 0 28px color-mix(in srgb, var(--color-danger-500) 18%, transparent)',
        statusText: `${title} Off`,
        fillClass: 'bg-red-500',
      };

  const HeroIcon = heroConfig.icon;

  return (
    <Card
      className="h-full flex flex-col min-h-0"
      style={{
        backgroundColor: 'var(--color-bg-secondary)',
        borderColor: 'var(--color-border)',
      }}
    >
      <CardHeader className="pb-3">
        <CardTitle
          className="flex items-center gap-2"
          style={{ color: 'var(--color-heading)' }}
        >
          <Monitor
            className="w-5 h-5 ipad:w-6 ipad:h-6"
            style={{ color: 'var(--color-primary)' }}
          />
          <span>{title}</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col items-center justify-center gap-4 ipad:gap-5 p-6 ipad:p-8">
        <div className="flex justify-center py-1 ipad:py-2">
          <div
            key={powerState}
            className="p-5 ipad:p-6 rounded-full transition-all duration-500 animate-fadeIn content-hero-breath"
            style={{
              backgroundColor: heroConfig.glowBg,
              boxShadow: heroConfig.glowShadow,
            }}
          >
            <HeroIcon
              className="w-10 h-10 ipad:w-14 ipad:h-14 transition-all duration-500"
              style={{ color: heroConfig.iconColor }}
            />
          </div>
        </div>

        <div className="w-full flex flex-col gap-3">
          <Button
            variant={isOn ? 'success' : 'secondary'}
            size="md"
            onClick={handlePowerOn}
            className="w-full flex items-center justify-center gap-2 py-3 ipad:py-4 text-sm ipad:text-base font-semibold min-h-11 ipad:min-h-12"
          >
            <Play className="w-4 h-4 ipad:w-5 ipad:h-5" />
            <span>On</span>
          </Button>

          <Button
            variant={!isOn ? 'danger' : 'secondary'}
            size="md"
            onClick={handlePowerOff}
            className="w-full flex items-center justify-center gap-2 py-3 ipad:py-4 text-sm ipad:text-base font-semibold min-h-11 ipad:min-h-12"
          >
            <Power className="w-4 h-4 ipad:w-5 ipad:h-5" />
            <span>Off</span>
          </Button>
        </div>

        <div className="w-full mt-2">
          <div
            className="text-xs ipad:text-sm text-center mb-2"
            style={{ color: 'var(--color-text-light)' }}
          >
            {heroConfig.statusText}
          </div>

          <div className="flex justify-center w-full">
            <div className="w-1/2 bg-gray-200 rounded-full h-2 ipad:h-3 overflow-hidden">
              <div
                className={`h-2 ipad:h-3 rounded-full transition-all duration-300 content-status-fill ${heroConfig.fillClass} ${
                  isOn ? 'content-hero-breath' : ''
                }`}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const VideoWallControls = () => {
  return (
    <div className="h-full w-full px-6 py-5 overflow-hidden">
      <div className="h-full grid grid-cols-3 gap-4 ipad:gap-5 auto-rows-fr items-stretch">
        {DISPLAY_CONFIGS.map((display) => (
          <div key={display.key} className="h-full min-h-0">
            <DisplayPowerCard
              title={display.title}
              storageKey={display.storageKey}
              onJoinKey={display.onJoinKey}
              offJoinKey={display.offJoinKey}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default VideoWallControls;
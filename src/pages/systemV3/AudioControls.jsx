import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../../crestron/joins';
import AudioChannel from '../../components/devices/AudioChannelV3';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';

const pulse = (setFn) => { setFn(true); setTimeout(() => setFn(false), 100); };

const CHANNELS = [
  {
    name:      'From VC',
    channelId: 'from_vc',
    levelJoin: ANALOG_JOINS.AUDIO_FROM_VC_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_FROM_VC_ONOFF,
  },
  {
    name:      'To VC',
    channelId: 'to_vc',
    levelJoin: ANALOG_JOINS.AUDIO_TO_VC_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_TO_VC_ONOFF,
  },
  {
    name:      'Presentation',
    channelId: 'presentation',
    levelJoin: ANALOG_JOINS.AUDIO_PRESENTATION_LEVEL,
    onOffJoin: ANALOG_JOINS.AUDIO_PRESENTATION_ONOFF,
  },
];

const AudioControls = () => {
  const [, , setGlobalDefault] = useDigitalJoin(DIGITAL_JOINS.AUDIO_GLOBAL_DEFAULT);

  return (
    <div className="flex flex-col h-full w-full gap-4 p-6 touchPanel:p-8 overflow-hidden">

      {/* 3-column channel row */}
      <div className="flex gap-4 flex-1 min-h-0 overflow-hidden">
        {CHANNELS.map(({ name, channelId, levelJoin, onOffJoin }) => (
          <Card
            key={channelId}
            className="flex-1 flex flex-col min-h-0 overflow-hidden p-4 touchPanel:p-6"
            style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
          >
            <CardHeader>
              <div className="flex items-center justify-center gap-2 pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                />
                <CardTitle
                  className="text-sm touchPanel:text-base font-bold text-center uppercase tracking-wide"
                  style={{ color: 'var(--color-heading)' }}
                >
                  {name}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex-1 min-h-0 flex items-center justify-center">
              <AudioChannel
                name=""
                channelId={channelId}
                analogLevelJoin={levelJoin}
                analogOnOffJoin={onOffJoin}
                step={5}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Global Default button */}
      <div className="flex justify-center flex-shrink-0">
        <Button
          variant="secondary"
          size="md"
          onClick={() => pulse(setGlobalDefault)}
          className="px-8 py-3 touchPanel:py-4 text-sm touchPanel:text-base font-semibold"
        >
          Global Default
        </Button>
      </div>

    </div>
  );
};

export default AudioControls;

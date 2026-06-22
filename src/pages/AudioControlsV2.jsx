import { Mic, Volume2 } from 'lucide-react';
import { ANALOG_JOINS } from '../crestron/joins';
import AudioChannel from '../components/devices/AudioChannelV3';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';

const MICS = [
  { name: 'Handheld 1', levelJoin: ANALOG_JOINS.MIC_1_LEVEL, onOffJoin: ANALOG_JOINS.MIC_1_ONOFF },
  { name: 'Handheld 2', levelJoin: ANALOG_JOINS.MIC_2_LEVEL, onOffJoin: ANALOG_JOINS.MIC_2_ONOFF },
  { name: 'Body Pack',  levelJoin: ANALOG_JOINS.MIC_3_LEVEL, onOffJoin: ANALOG_JOINS.MIC_3_ONOFF },
  { name: 'Goose Neck', levelJoin: ANALOG_JOINS.MIC_4_LEVEL, onOffJoin: ANALOG_JOINS.MIC_4_ONOFF },
];

const SPEAKERS = [
  { name: 'Speaker 1', levelJoin: ANALOG_JOINS.SPEAKER_1_LEVEL, onOffJoin: ANALOG_JOINS.SPEAKER_1_ONOFF },
  { name: 'Speaker 2', levelJoin: ANALOG_JOINS.SPEAKER_2_LEVEL, onOffJoin: ANALOG_JOINS.SPEAKER_2_ONOFF },
  { name: 'Speaker 3', levelJoin: ANALOG_JOINS.SPEAKER_3_LEVEL, onOffJoin: ANALOG_JOINS.SPEAKER_3_ONOFF },
  { name: 'Speaker 4', levelJoin: ANALOG_JOINS.SPEAKER_4_LEVEL, onOffJoin: ANALOG_JOINS.SPEAKER_4_ONOFF },
];

const ChannelCard = ({ name, levelJoin, onOffJoin }) => (
  <div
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
        {name}
      </p>
    </div>

    <div className="flex-1 min-h-0">
      <AudioChannel
        name=""
        channelId={`${levelJoin}`}
        analogLevelJoin={levelJoin}
        analogOnOffJoin={onOffJoin}
        step={5}
      />
    </div>
  </div>
);

const AudioControlsPage = () => {
  return (
    <div
      className="h-full w-full flex gap-6 ipad:gap-8 xl:gap-10 p-6 ipad:p-8 xl:p-10 overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* Left — Microphones */}
      <Card
        className="flex-1 flex flex-col min-h-0 overflow-hidden"
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
            <Mic className="w-5 h-5 ipad:w-6 ipad:h-6 xl:w-7 xl:h-7" style={{ color: 'var(--color-primary)' }} />
            <span>Microphones</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 flex gap-2 ipad:gap-3 xl:gap-4 min-h-0 overflow-hidden">
          {MICS.map((ch) => (
            <ChannelCard key={ch.name} {...ch} />
          ))}
        </CardContent>
      </Card>

      {/* Right — Speakers */}
      <Card
        className="flex-1 flex flex-col min-h-0 overflow-hidden"
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
            <Volume2 className="w-5 h-5 ipad:w-6 ipad:h-6 xl:w-7 xl:h-7" style={{ color: 'var(--color-primary)' }} />
            <span>Speakers</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 flex gap-2 ipad:gap-3 xl:gap-4 min-h-0 overflow-hidden">
          {SPEAKERS.map((ch) => (
            <ChannelCard key={ch.name} {...ch} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default AudioControlsPage;

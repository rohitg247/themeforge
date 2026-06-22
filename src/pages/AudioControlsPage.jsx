import { Volume2 } from 'lucide-react';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../crestron/joins';
import AudioChannel from '../components/devices/AudioChannel';
const AudioControlsPage = ({ sidebarEnabled = false }) => {
  // 2 Audio Channels Configuration
  const audioChannels = [
    {
      id: 1,
      name: 'Channel 1',
      muteJoin: DIGITAL_JOINS.AUDIO_CH1_MUTE,
      volumeJoin: ANALOG_JOINS.AUDIO_CH1_VOLUME,
    },
    {
      id: 2,
      name: 'Channel 2',
      muteJoin: DIGITAL_JOINS.AUDIO_CH2_MUTE,
      volumeJoin: ANALOG_JOINS.AUDIO_CH2_VOLUME,
    },
  ];

  return (
    <div className="h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)] w-full bg-theme-bg overflow-hidden">
      <div className="h-full w-full max-w-7xl mx-auto p-6 touchPanel:p-12">
        {/* 2 Column Grid for Audio Channels */}
        <div className="grid grid-cols-2 gap-6 touchPanel:gap-8 h-full">
          {audioChannels.map((channel) => (
            <div 
              key={channel.id}
              className="bg-theme-secondary rounded-xl border border-theme-border shadow-lg hover:shadow-xl transition-shadow duration-200 p-6 touchPanel:p-8 flex flex-col"
            >
              {/* Channel Header */}
              <h2 className="text-2xl touchPanel:text-3xl font-bold mb-4 touchPanel:mb-6 flex items-center justify-center gap-2 text-heading">
                <Volume2 className="text-primary w-6 h-6 touchPanel:w-8 touchPanel:h-8" />
                {channel.name}
              </h2>

              {/* Audio Channel Component */}
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <AudioChannel
                  name={channel.name}
                  muteJoin={channel.muteJoin}
                  volumeJoin={channel.volumeJoin}
                  channelId={channel.id}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AudioControlsPage;

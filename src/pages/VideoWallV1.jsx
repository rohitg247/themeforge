import { Video } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import VideoWallDevice from '../components/devices/VideoWallDeviceV2';
import { DIGITAL_JOINS } from '../crestron/joins';

const VideoWallPage = ({ sidebarEnabled = false }) => {
  return (
    <div className={`h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)] w-full bg-theme-bg overflow-hidden ${
      sidebarEnabled ? 'mr-32 touchPanel:mr-44' : 'mr-0'
    }`}>
      {/* Full width container - similar to AV Matrix */}
      <div className="h-full w-full p-6 touchPanel:p-8 touchPanel:-mt-5">
        
        {/* Pass joins to VideoWallDevice which will render both cards */}
        <VideoWallDevice
          powerOnJoin={DIGITAL_JOINS.VIDEOWALL_ON}
          powerOffJoin={DIGITAL_JOINS.VIDEOWALL_OFF}
          layoutFullJoin={DIGITAL_JOINS.VIDEOWALL_LAYOUT_FULL}
          layoutIndividualJoin={DIGITAL_JOINS.VIDEOWALL_LAYOUT_INDIVIDUAL}
          layout2x2Join={DIGITAL_JOINS.VIDEOWALL_LAYOUT_2X2}
          layout2x2Left4RightJoin={DIGITAL_JOINS.VIDEOWALL_LAYOUT_2X2_LEFT_4_RIGHT}
          layout4Left2x2RightJoin={DIGITAL_JOINS.VIDEOWALL_LAYOUT_4_LEFT_2X2_RIGHT}
          layout2Left2x2Mid2RightJoin={DIGITAL_JOINS.VIDEOWALL_LAYOUT_2_LEFT_2X2_MID_2_RIGHT}
        />

      </div>
    </div>
  );
};

export default VideoWallPage;

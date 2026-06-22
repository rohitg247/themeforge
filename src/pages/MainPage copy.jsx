import { Monitor, Maximize2 } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import DisplayDevice from '../components/devices/DisplayDevice';
import VideoWallDevice from '../components/devices/VideoWallDevice';
import { DIGITAL_JOINS } from '../crestron/joins';

const MainPage = ({ sidebarEnabled = false }) => {
  return (
    <div className="h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)] w-full bg-theme-bg p-6 touchPanel:p-10 overflow-hidden">
      <div className="grid grid-cols-2 gap-6 touchPanel:gap-8 h-full max-w-[1800px] mx-auto">

        {/* CARD 1: Video Wall Control + Layout Selection */}
        <Card className="flex flex-col bg-gradient-to-br from-orange-50 to-white">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-center space-x-2 text-orange-600">
              <Maximize2 className="w-6 h-6 touchPanel:w-7 touchPanel:h-7" />
              <span>Video Wall Control</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center px-6 py-4 touchPanel:px-8 touchPanel:py-6">
            <VideoWallDevice
              powerOnJoin={DIGITAL_JOINS.VIDEOWALL_ON}
              powerOffJoin={DIGITAL_JOINS.VIDEOWALL_OFF}
              layoutFullJoin={DIGITAL_JOINS.VIDEOWALL_LAYOUT_FULL}
              layoutIndividualJoin={DIGITAL_JOINS.VIDEOWALL_LAYOUT_INDIVIDUAL}
            />
          </CardContent>
        </Card>

        {/* CARD 2: Combined Display Controls */}
        <Card className="flex flex-col bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-center space-x-2 text-primary">
              <Monitor className="w-6 h-6 touchPanel:w-7 touchPanel:h-7" />
              <span>Display Controls</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col p-4 touchPanel:p-6">
            
            {/* Display 1 Section */}
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="p-3 bg-blue-500/10 rounded-full mb-3 touchPanel:mb-4">
                <Monitor size={28} className="text-primary touchPanel:w-10 touchPanel:h-10" />
              </div>
              <h3 className="text-base touchPanel:text-lg font-semibold text-heading mb-3 touchPanel:mb-4">
                Display 1
              </h3>
              <div className="grid grid-cols-2 gap-3 touchPanel:gap-4 w-full max-w-md">
                <DisplayDevice
                  displayNumber={1}
                  powerOnJoin={DIGITAL_JOINS.DISPLAY1_ON}
                  powerOffJoin={DIGITAL_JOINS.DISPLAY1_OFF}
                  hdmi1Join={DIGITAL_JOINS.DISPLAY1_HDMI_1}
                  hdmi2Join={DIGITAL_JOINS.DISPLAY1_HDMI_2}
                  compactMode={true}
                />
              </div>
            </div>

            {/* Divider */}
            <div className="border-t-2 border-blue-200 my-4 touchPanel:my-6" />

            {/* Display 2 Section */}
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="p-3 bg-blue-500/10 rounded-full mb-3 touchPanel:mb-4">
                <Monitor size={28} className="text-primary touchPanel:w-10 touchPanel:h-10" />
              </div>
              <h3 className="text-base touchPanel:text-lg font-semibold text-heading mb-3 touchPanel:mb-4">
                Display 2
              </h3>
              <div className="grid grid-cols-2 gap-3 touchPanel:gap-4 w-full max-w-md">
                <DisplayDevice
                  displayNumber={2}
                  powerOnJoin={DIGITAL_JOINS.DISPLAY2_ON}
                  powerOffJoin={DIGITAL_JOINS.DISPLAY2_OFF}
                  hdmi1Join={DIGITAL_JOINS.DISPLAY2_HDMI_1}
                  hdmi2Join={DIGITAL_JOINS.DISPLAY2_HDMI_2}
                  compactMode={true}
                />
              </div>
            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default MainPage;

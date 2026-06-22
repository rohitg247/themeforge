import Card, { CardContent } from '../components/ui/Card';
import DisplayDevice from '../components/devices/DisplayDeviceV2';
import { DIGITAL_JOINS } from '../crestron/joins';

const DisplayControlsPage = ({ sidebarEnabled = false }) => {
  return (
    <div className={`h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)] w-full bg-theme-bg p-6 touchPanel:p-10 overflow-hidden ${
      sidebarEnabled ? 'mr-32 touchPanel:mr-44' : 'mr-0'
    }`}>
      
      {/* 2-Column Grid for 2 Separate Cards */}
      <div className="grid grid-cols-2 gap-6 touchPanel:gap-8 h-full max-w-[1400px] mx-auto">
        
        {/* CARD 1: Display 1 */}
        <Card className="flex flex-col bg-white h-full">
          <CardContent className="flex-1 flex items-center justify-center px-6 py-6 touchPanel:px-8 touchPanel:py-8">
            <DisplayDevice
              displayNumber={1}
              powerOnJoin={DIGITAL_JOINS.DISPLAY1_ON}
              powerOffJoin={DIGITAL_JOINS.DISPLAY1_OFF}
              hdmi1Join={DIGITAL_JOINS.DISPLAY1_HDMI_1}
              hdmi2Join={DIGITAL_JOINS.DISPLAY1_HDMI_2}
              compactMode={false}
            />
          </CardContent>
        </Card>

        {/* CARD 2: Display 2 */}
        <Card className="flex flex-col bg-white h-full">
          <CardContent className="flex-1 flex items-center justify-center px-6 py-6 touchPanel:px-8 touchPanel:py-8">
            <DisplayDevice
              displayNumber={2}
              powerOnJoin={DIGITAL_JOINS.DISPLAY2_ON}
              powerOffJoin={DIGITAL_JOINS.DISPLAY2_OFF}
              hdmi1Join={DIGITAL_JOINS.DISPLAY2_HDMI_1}
              hdmi2Join={DIGITAL_JOINS.DISPLAY2_HDMI_2}
              compactMode={false}
            />
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default DisplayControlsPage;

import { useState, useEffect } from 'react';
import { Monitor, Play, Power } from 'lucide-react';
import { useDigitalJoin } from '../../hooks/useJoin';
import Button from '../ui/Button';


const DisplayDevice = ({ 
  displayNumber = 1,
  powerOnJoin,
  powerOffJoin,
  hdmi1Join,
  hdmi2Join,
  compactMode = false
}) => {
  // State management with persistence
  const [powerState, setPowerState] = useState(() => 
    sessionStorage.getItem(`display${displayNumber}Power`) || null
  );
  const [hdmiState, setHdmiState] = useState(() => 
    sessionStorage.getItem(`display${displayNumber}HDMI`) || null
  );

  // Persist states
  useEffect(() => {
    if (powerState) sessionStorage.setItem(`display${displayNumber}Power`, powerState);
    else sessionStorage.removeItem(`display${displayNumber}Power`);
  }, [powerState, displayNumber]);

  useEffect(() => {
    if (hdmiState) sessionStorage.setItem(`display${displayNumber}HDMI`, hdmiState);
    else sessionStorage.removeItem(`display${displayNumber}HDMI`);
  }, [hdmiState, displayNumber]);

  // Digital joins
  const [, , sendPowerOn] = useDigitalJoin(powerOnJoin);
  const [, , sendPowerOff] = useDigitalJoin(powerOffJoin);
  const [, , sendHDMI1] = useDigitalJoin(hdmi1Join);
  const [, , sendHDMI2] = useDigitalJoin(hdmi2Join);

  // Send pulse helper
  const sendPulse = (setFunc, joinNumber, actionName) => {
    console.log(`📤 Display ${displayNumber}: ${actionName} (Join: ${joinNumber})`);
    setFunc(true);
    setTimeout(() => {
      setFunc(false);
      console.log(`✅ Display ${displayNumber}: Pulse completed`);
    }, 100);
  };

  // Handlers
  const handlePowerOn = () => {
    setPowerState('on');
    sendPulse(sendPowerOn, powerOnJoin, 'Power ON');
  };

  const handlePowerOff = () => {
    setPowerState('off');
    sendPulse(sendPowerOff, powerOffJoin, 'Power OFF');
  };

  const handleHDMI1 = () => {
    setHdmiState('hdmi1');
    sendPulse(sendHDMI1, hdmi1Join, 'HDMI-1');
  };

  const handleHDMI2 = () => {
    setHdmiState('hdmi2');
    sendPulse(sendHDMI2, hdmi2Join, 'HDMI-2');
  };

  // Compact Mode: 2×2 grid layout (for combined display card)
  if (compactMode) {
    return (
      <>
        {/* Row 1: On | Off */}
        <Button
          variant={powerState === 'on' ? 'success' : 'secondary'}
          size="md"
          onClick={handlePowerOn}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4"
        >
          <Play size={16} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">On</span>
        </Button>

        <Button
          variant={powerState === 'off' ? 'danger' : 'secondary'}
          size="md"
          onClick={handlePowerOff}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4"
        >
          <Power size={16} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">Off</span>
        </Button>

        {/* Row 2: HDMI-1 | HDMI-2 */}
        <Button
          variant={hdmiState === 'hdmi1' ? 'primary' : 'secondary'}
          size="md"
          onClick={handleHDMI1}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4"
        >
          <Monitor size={16} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">
            {displayNumber === 1 ? 'Workstation' : 'HDMI-1'}
          </span>
        </Button>

        <Button
          variant={hdmiState === 'hdmi2' ? 'primary' : 'secondary'}
          size="md"
          onClick={handleHDMI2}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4"
        >
          <Monitor size={16} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">
            {displayNumber === 1 ? 'Tata Sky' : 'HDMI-2'}
          </span>
        </Button>
      </>
    );
  }

  // Default Mode: 2×2 Grid Layout with Status Indicator
  return (
    <div className="flex flex-col items-center space-y-4 touchPanel:space-y-6 w-full max-w-md">
      
      {/* Icon with blue background circle */}
      <div className="p-3 bg-blue-500/10 rounded-full">
        <Monitor size={28} className="text-primary touchPanel:w-10 touchPanel:h-10" />
      </div>

      {/* Display Title */}
      <h3 className="text-lg touchPanel:text-xl font-semibold text-heading">
        {displayNumber === 1 ? 'Kiosk Display' : 'Samsung Flip'}
      </h3>

      {/* 2×2 Grid for Buttons */}
      <div className="grid grid-cols-2 gap-3 touchPanel:gap-4 w-full">
        
        {/* Row 1: ON | OFF */}
        <Button
          variant={powerState === 'on' ? 'success' : 'secondary'}
          size="md"
          onClick={handlePowerOn}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4"
        >
          <Play size={18} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">On</span>
        </Button>

        <Button
          variant={powerState === 'off' ? 'danger' : 'secondary'}
          size="md"
          onClick={handlePowerOff}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4"
        >
          <Power size={18} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">Off</span>
        </Button>

        {/* Row 2: HDMI-1 | HDMI-2 */}
        <Button
          variant={hdmiState === 'hdmi1' ? 'primary' : 'secondary'}
          size="md"
          onClick={handleHDMI1}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4"
        >
          <Monitor size={18} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">
            {displayNumber === 1 ? 'Workstation' : 'HDMI-1'}
          </span>
        </Button>

        <Button
          variant={hdmiState === 'hdmi2' ? 'primary' : 'secondary'}
          size="md"
          onClick={handleHDMI2}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4"
        >
          <Monitor size={18} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">
            {displayNumber === 1 ? 'Tata Sky' : 'HDMI-2'}
          </span>
        </Button>

      </div>

      {/* Status Indicator with Progress Bar */}
      <div className="w-full mt-4 touchPanel:mt-6">
        <div className="text-xs md:text-sm touchPanel:text-base text-gray-600 text-center mb-2">
          {powerState === 'on' ? 'Display On' : powerState === 'off' ? 'Display Off' : 'No Status'}
        </div>
        
        {/* Wrapper with flex justify-center */}
        <div className="flex justify-center w-full">
          <div className="w-1/2 bg-gray-200 rounded-full h-2 md:h-3 touchPanel:h-4">
            <div
              className={`h-2 md:h-3 touchPanel:h-4 rounded-full transition-all duration-300 ${
                powerState === 'on' ? 'bg-green-500' : powerState === 'off' ? 'bg-red-500' : 'bg-gray-400'
              }`}
              style={{ width: powerState === 'on' ? '100%' : powerState === 'off' ? '100%' : '0%' }}
            />
          </div>
        </div>
      </div>

    </div>
  );
};

export default DisplayDevice;

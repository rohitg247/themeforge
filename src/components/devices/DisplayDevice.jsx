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

  // Digital joins — capture state for backend receive (rising edge = backend pulse)
  const [powerOnState,  , sendPowerOn]  = useDigitalJoin(powerOnJoin);
  const [powerOffState, , sendPowerOff] = useDigitalJoin(powerOffJoin);
  const [hdmi1State,    , sendHDMI1]    = useDigitalJoin(hdmi1Join);
  const [hdmi2State,    , sendHDMI2]    = useDigitalJoin(hdmi2Join);

  // Backend receive — rising edge of incoming pulse updates local state + sessionStorage
  useEffect(() => { if (powerOnState)  { setPowerState('on');    sessionStorage.setItem(`display${displayNumber}Power`, 'on');    } }, [powerOnState,  displayNumber]);
  useEffect(() => { if (powerOffState) { setPowerState('off');   sessionStorage.setItem(`display${displayNumber}Power`, 'off');   } }, [powerOffState, displayNumber]);
  useEffect(() => { if (hdmi1State)    { setHdmiState('hdmi1'); sessionStorage.setItem(`display${displayNumber}HDMI`,  'hdmi1'); } }, [hdmi1State,    displayNumber]);
  useEffect(() => { if (hdmi2State)    { setHdmiState('hdmi2'); sessionStorage.setItem(`display${displayNumber}HDMI`,  'hdmi2'); } }, [hdmi2State,    displayNumber]);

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
    if (powerState === 'on') return;
    setPowerState('on');
    sessionStorage.setItem(`display${displayNumber}Power`, 'on');
    sendPulse(sendPowerOn, powerOnJoin, 'Power ON');
  };

  const handlePowerOff = () => {
    if (powerState === 'off') return;
    setPowerState('off');
    sessionStorage.setItem(`display${displayNumber}Power`, 'off');
    sendPulse(sendPowerOff, powerOffJoin, 'Power OFF');
  };

  const handleHDMI1 = () => {
    if (hdmiState === 'hdmi1') return;
    setHdmiState('hdmi1');
    sessionStorage.setItem(`display${displayNumber}HDMI`, 'hdmi1');
    sendPulse(sendHDMI1, hdmi1Join, 'HDMI-1');
  };

  const handleHDMI2 = () => {
    if (hdmiState === 'hdmi2') return;
    setHdmiState('hdmi2');
    sessionStorage.setItem(`display${displayNumber}HDMI`, 'hdmi2');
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
          <span className="text-sm touchPanel:text-base">HDMI-1</span>
        </Button>

        <Button
          variant={hdmiState === 'hdmi2' ? 'primary' : 'secondary'}
          size="md"
          onClick={handleHDMI2}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4"
        >
          <Monitor size={16} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">HDMI-2</span>
        </Button>
      </>
    );
  }

  // Default Mode: Vertical layout (original)
  return (
    <div className="flex flex-col items-center space-y-4 touchPanel:space-y-6">
      <div className="p-3 bg-primary/10 rounded-full">
        <Monitor size={28} className="text-primary touchPanel:w-10 touchPanel:h-10" />
      </div>

      <h3 className="text-lg touchPanel:text-xl font-semibold text-heading">
        Display {displayNumber}
      </h3>

      <div className="flex flex-col gap-3 w-full">
        <Button
          variant={powerState === 'on' ? 'success' : 'secondary'}
          size="md"
          onClick={handlePowerOn}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4 w-full"
        >
          <Play size={18} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">On</span>
        </Button>

        <Button
          variant={powerState === 'off' ? 'danger' : 'secondary'}
          size="md"
          onClick={handlePowerOff}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4 w-full"
        >
          <Power size={18} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">Off</span>
        </Button>

        <Button
          variant={hdmiState === 'hdmi1' ? 'primary' : 'secondary'}
          size="md"
          onClick={handleHDMI1}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4 w-full"
        >
          <Monitor size={18} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">HDMI-1</span>
        </Button>

        <Button
          variant={hdmiState === 'hdmi2' ? 'primary' : 'secondary'}
          size="md"
          onClick={handleHDMI2}
          className="flex items-center justify-center gap-2 py-3 touchPanel:py-4 w-full"
        >
          <Monitor size={18} className="touchPanel:w-5 touchPanel:h-5" />
          <span className="text-sm touchPanel:text-base">HDMI-2</span>
        </Button>
      </div>
    </div>
  );
};

export default DisplayDevice;

import { useState, useEffect } from 'react';
import { Maximize2, Grid2X2 } from 'lucide-react';
import { useDigitalJoin } from '../../hooks/useJoin';
import Button from '../ui/Button';

const VideoWallDevice = ({ 
  powerOnJoin,
  powerOffJoin,
  layoutFullJoin,
  layoutIndividualJoin
}) => {
  // Power state
  const [powerState, setPowerState] = useState(() => 
    sessionStorage.getItem('videoWallPower') || null
  );

  // Layout state (full or individual)
  const [layoutState, setLayoutState] = useState(() => 
    sessionStorage.getItem('videoWallLayout') || null
  );

  // Persist states
  useEffect(() => {
    if (powerState) sessionStorage.setItem('videoWallPower', powerState);
    else sessionStorage.removeItem('videoWallPower');
  }, [powerState]);

  useEffect(() => {
    if (layoutState) sessionStorage.setItem('videoWallLayout', layoutState);
    else sessionStorage.removeItem('videoWallLayout');
  }, [layoutState]);

  // Digital joins — capture state for backend receive (rising edge = backend pulse)
  const [powerOnState,       , sendPowerOn]       = useDigitalJoin(powerOnJoin);
  const [powerOffState,      , sendPowerOff]      = useDigitalJoin(powerOffJoin);
  const [layoutFullState,    , sendLayoutFull]    = useDigitalJoin(layoutFullJoin);
  const [layoutIndividState, , sendLayoutIndividual] = useDigitalJoin(layoutIndividualJoin);

  // Backend receive — rising edge of incoming pulse updates local state + sessionStorage
  useEffect(() => { if (powerOnState)       { setPowerState('on');          sessionStorage.setItem('videoWallPower',  'on');          } }, [powerOnState]);
  useEffect(() => { if (powerOffState)      { setPowerState('off');         sessionStorage.setItem('videoWallPower',  'off');         } }, [powerOffState]);
  useEffect(() => { if (layoutFullState)    { setLayoutState('full');       sessionStorage.setItem('videoWallLayout', 'full');       } }, [layoutFullState]);
  useEffect(() => { if (layoutIndividState) { setLayoutState('individual'); sessionStorage.setItem('videoWallLayout', 'individual'); } }, [layoutIndividState]);

  // Send pulse helper
  const sendPulse = (setFunc, joinNumber, actionName) => {
    console.log(`📤 Video Wall: ${actionName} (Join: ${joinNumber})`);
    setFunc(true);
    setTimeout(() => {
      setFunc(false);
      console.log(`✅ Video Wall: Pulse completed`);
    }, 100);
  };

  // Power handlers
  const handlePowerOn = () => {
    if (powerState === 'on') return;
    setPowerState('on');
    sessionStorage.setItem('videoWallPower', 'on');
    sendPulse(sendPowerOn, powerOnJoin, 'Power ON');
  };

  const handlePowerOff = () => {
    if (powerState === 'off') return;
    setPowerState('off');
    sessionStorage.setItem('videoWallPower', 'off');
    sendPulse(sendPowerOff, powerOffJoin, 'Power OFF');
  };

  // Layout handlers
  const handleLayoutFull = () => {
    if (layoutState === 'full') return;
    setLayoutState('full');
    sessionStorage.setItem('videoWallLayout', 'full');
    sendPulse(sendLayoutFull, layoutFullJoin, 'Layout FULL');
  };

  const handleLayoutIndividual = () => {
    if (layoutState === 'individual') return;
    setLayoutState('individual');
    sessionStorage.setItem('videoWallLayout', 'individual');
    sendPulse(sendLayoutIndividual, layoutIndividualJoin, 'Layout INDIVIDUAL');
  };

  return (
    <div className="flex flex-col space-y-6 touchPanel:space-y-8 w-full max-w-sm mx-auto">
      
      {/* Power Control Section */}
      <div className="flex flex-col items-center space-y-4 touchPanel:space-y-5">
        <div className="p-3 bg-orange-500/10 rounded-full">
          <Maximize2 size={28} className="text-orange-500 touchPanel:w-10 touchPanel:h-10" />
        </div>

        <h3 className="text-base touchPanel:text-lg font-semibold text-heading">
          Power Control
        </h3>

        <div className="flex flex-col gap-3 w-full">
          <Button
            variant={powerState === 'on' ? 'success' : 'secondary'}
            size="md"
            onClick={handlePowerOn}
            className="flex items-center justify-center gap-2 py-3 touchPanel:py-4 w-full"
          >
            <Maximize2 size={18} className="touchPanel:w-5 touchPanel:h-5" />
            <span className="text-sm touchPanel:text-base">On</span>
          </Button>

          <Button
            variant={powerState === 'off' ? 'danger' : 'secondary'}
            size="md"
            onClick={handlePowerOff}
            className="flex items-center justify-center gap-2 py-3 touchPanel:py-4 w-full"
          >
            <Maximize2 size={18} className="touchPanel:w-5 touchPanel:h-5 rotate-180" />
            <span className="text-sm touchPanel:text-base">Off</span>
          </Button>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t-2 border-orange-200" />

      {/* Layout Selection Section */}
      <div className="flex flex-col items-center space-y-4 touchPanel:space-y-5">
        <div className="p-3 bg-orange-500/10 rounded-full">
          <Grid2X2 size={28} className="text-orange-500 touchPanel:w-10 touchPanel:h-10" />
        </div>

        <h3 className="text-base touchPanel:text-lg font-semibold text-heading">
          Layout Selection
        </h3>

        <div className="flex flex-col gap-3 w-full">
          <Button
            variant={layoutState === 'full' ? 'primary' : 'secondary'}
            size="md"
            onClick={handleLayoutFull}
            className="flex items-center justify-center gap-2 py-3 touchPanel:py-4 w-full"
          >
            <Maximize2 size={18} className="touchPanel:w-5 touchPanel:h-5" />
            <span className="text-sm touchPanel:text-base">Full</span>
          </Button>

          <Button
            variant={layoutState === 'individual' ? 'primary' : 'secondary'}
            size="md"
            onClick={handleLayoutIndividual}
            className="flex items-center justify-center gap-2 py-3 touchPanel:py-4 w-full"
          >
            <Grid2X2 size={18} className="touchPanel:w-5 touchPanel:h-5" />
            <span className="text-sm touchPanel:text-base">Individual</span>
          </Button>
        </div>
      </div>

    </div>
  );
};

export default VideoWallDevice;

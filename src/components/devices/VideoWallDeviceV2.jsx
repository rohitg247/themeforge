import { useState, useEffect } from 'react';
import { Power, Play, Plug, LayoutGrid } from 'lucide-react';
import { useDigitalJoin } from '../../hooks/useJoin';
import Button from '../ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import { safeSessionStorage } from '../../utils/safeStorage';


const VideoWallDevice = ({ 
  powerOnJoin,
  powerOffJoin,
  layoutFullJoin,
  layoutIndividualJoin,
  layout2x2Join,
  layout2x2Left4RightJoin,
  layout4Left2x2RightJoin,
  layout2Left2x2Mid2RightJoin
}) => {
  // Power state
  const [powerState, setPowerState] = useState(() => 
    safeSessionStorage.getItem('videoWallPower') || null
  );

  // Layout state (preserved across shutdown/startup)
  const [layoutState, setLayoutState] = useState(() => 
    safeSessionStorage.getItem('videoWallLayout') || null
  );

  // Persist states
  useEffect(() => {
    if (powerState) safeSessionStorage.setItem('videoWallPower', powerState);
    else safeSessionStorage.removeItem('videoWallPower');
  }, [powerState]);

  useEffect(() => {
    if (layoutState) safeSessionStorage.setItem('videoWallLayout', layoutState);
    else safeSessionStorage.removeItem('videoWallLayout');
  }, [layoutState]);

  // Digital joins
  const [, , sendPowerOn] = useDigitalJoin(powerOnJoin);
  const [, , sendPowerOff] = useDigitalJoin(powerOffJoin);
  const [, , sendLayoutFull] = useDigitalJoin(layoutFullJoin);
  const [, , sendLayoutIndividual] = useDigitalJoin(layoutIndividualJoin);
  const [, , sendLayout2x2] = useDigitalJoin(layout2x2Join);
  const [, , sendLayout2x2Left4Right] = useDigitalJoin(layout2x2Left4RightJoin);
  const [, , sendLayout4Left2x2Right] = useDigitalJoin(layout4Left2x2RightJoin);
  const [, , sendLayout2Left2x2Mid2Right] = useDigitalJoin(layout2Left2x2Mid2RightJoin);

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
    setPowerState('on');
    sendPulse(sendPowerOn, powerOnJoin, 'Power ON');
  };

  const handlePowerOff = () => {
    setPowerState('off');
    sendPulse(sendPowerOff, powerOffJoin, 'Power OFF');
  };

  // Layout handlers
  const handleLayoutFull = () => {
    if (layoutState === 'full') return;
    setLayoutState('full');
    safeSessionStorage.setItem('videoWallLayout', 'full');
    sendPulse(sendLayoutFull, layoutFullJoin, 'Layout FULL');
  };

  const handleLayoutIndividual = () => {
    if (layoutState === 'individual') return;
    setLayoutState('individual');
    safeSessionStorage.setItem('videoWallLayout', 'individual');
    sendPulse(sendLayoutIndividual, layoutIndividualJoin, 'Layout INDIVIDUAL');
  };

  const handleLayout2x2 = () => {
    if (layoutState === '2x2') return;
    setLayoutState('2x2');
    safeSessionStorage.setItem('videoWallLayout', '2x2');
    sendPulse(sendLayout2x2, layout2x2Join, 'Layout 2×2');
  };

  const handleLayout2x2Left4Right = () => {
    if (layoutState === '2x2_left_4_right') return;
    setLayoutState('2x2_left_4_right');
    safeSessionStorage.setItem('videoWallLayout', '2x2_left_4_right');
    sendPulse(sendLayout2x2Left4Right, layout2x2Left4RightJoin, 'Layout 2×2 Left + 4 Right');
  };

  const handleLayout4Left2x2Right = () => {
    if (layoutState === '4_left_2x2_right') return;
    setLayoutState('4_left_2x2_right');
    safeSessionStorage.setItem('videoWallLayout', '4_left_2x2_right');
    sendPulse(sendLayout4Left2x2Right, layout4Left2x2RightJoin, 'Layout 4 Left + 2×2 Right');
  };

  const handleLayout2Left2x2Mid2Right = () => {
    if (layoutState === '2_left_2x2_mid_2_right') return;
    setLayoutState('2_left_2x2_mid_2_right');
    safeSessionStorage.setItem('videoWallLayout', '2_left_2x2_mid_2_right');
    sendPulse(sendLayout2Left2x2Mid2Right, layout2Left2x2Mid2RightJoin, 'Layout 2 Left + 2×2 Mid + 2 Right');
  };

  // Layout Icons (keeping your current modern vibrant style)
  const FullLayoutIcon = ({ active }) => (
    <div className={`
      relative w-44 h-28 touchPanel:w-56 touchPanel:h-36
      flex items-center justify-center p-3
      rounded-xl
      ${active 
        ? 'bg-gradient-to-br from-blue-50 to-blue-100 ring-2 ring-blue-500 shadow-lg shadow-blue-500/40' 
        : 'bg-gray-50 hover:bg-gray-100'
      }
      transition-all duration-300 transform hover:scale-105
    `}>
      <div className={`
        relative w-full h-full 
        border-[3px] rounded-lg
        ${active 
          ? 'border-blue-600 bg-gradient-to-br from-blue-100 to-blue-200 shadow-inner' 
          : 'border-gray-700 bg-white'
        }
        transition-all duration-300
      `}>
        {active && (
          <div className="absolute inset-0 bg-blue-400/10 rounded-lg animate-pulse" />
        )}
      </div>
    </div>
  );

  const IndividualLayoutIcon = ({ active }) => (
    <div className={`
      relative w-44 h-28 touchPanel:w-56 touchPanel:h-36
      flex items-center justify-center p-3
      rounded-xl
      ${active 
        ? 'bg-gradient-to-br from-blue-50 to-blue-100 ring-2 ring-blue-500 shadow-lg shadow-blue-500/40' 
        : 'bg-gray-50 hover:bg-gray-100'
      }
      transition-all duration-300 transform hover:scale-105
    `}>
      <div className={`
        relative w-full h-full 
        border-[3px] rounded-lg
        ${active 
          ? 'border-blue-600 bg-gradient-to-br from-blue-100 to-blue-200' 
          : 'border-gray-700 bg-white'
        }
        transition-all duration-300
      `}>
        <div className={`absolute left-[25%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute left-[50%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute left-[75%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute top-[50%] left-0 right-0 h-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        {active && (
          <div className="absolute inset-0 bg-blue-400/10 rounded-lg animate-pulse" />
        )}
      </div>
    </div>
  );

  const TwoByTwoIcon = ({ active }) => (
    <div className={`
      relative w-44 h-28 touchPanel:w-56 touchPanel:h-36
      flex items-center justify-center p-3
      rounded-xl
      ${active 
        ? 'bg-gradient-to-br from-blue-50 to-blue-100 ring-2 ring-blue-500 shadow-lg shadow-blue-500/40' 
        : 'bg-gray-50 hover:bg-gray-100'
      }
      transition-all duration-300 transform hover:scale-105
    `}>
      <div className={`
        relative w-full h-full 
        border-[3px] rounded-lg
        ${active 
          ? 'border-blue-600 bg-gradient-to-br from-blue-100 to-blue-200' 
          : 'border-gray-700 bg-white'
        }
        transition-all duration-300
      `}>
        <div className={`absolute left-[50%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        {active && (
          <div className="absolute inset-0 bg-blue-400/10 rounded-lg animate-pulse" />
        )}
      </div>
    </div>
  );

  const TwoByTwoLeftFourRightIcon = ({ active }) => (
    <div className={`
      relative w-44 h-28 touchPanel:w-56 touchPanel:h-36
      flex items-center justify-center p-3
      rounded-xl
      ${active 
        ? 'bg-gradient-to-br from-blue-50 to-blue-100 ring-2 ring-blue-500 shadow-lg shadow-blue-500/40' 
        : 'bg-gray-50 hover:bg-gray-100'
      }
      transition-all duration-300 transform hover:scale-105
    `}>
      <div className={`
        relative w-full h-full 
        border-[3px] rounded-lg
        ${active 
          ? 'border-blue-600 bg-gradient-to-br from-blue-100 to-blue-200' 
          : 'border-gray-700 bg-white'
        }
        transition-all duration-300
      `}>
        <div className={`absolute left-[50%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute left-[25%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute top-[50%] left-0 right-[50%] h-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        {active && (
          <div className="absolute inset-0 bg-blue-400/10 rounded-lg animate-pulse" />
        )}
      </div>
    </div>
  );

  const FourLeftTwoByTwoRightIcon = ({ active }) => (
    <div className={`
      relative w-44 h-28 touchPanel:w-56 touchPanel:h-36
      flex items-center justify-center p-3
      rounded-xl
      ${active 
        ? 'bg-gradient-to-br from-blue-50 to-blue-100 ring-2 ring-blue-500 shadow-lg shadow-blue-500/40' 
        : 'bg-gray-50 hover:bg-gray-100'
      }
      transition-all duration-300 transform hover:scale-105
    `}>
      <div className={`
        relative w-full h-full 
        border-[3px] rounded-lg
        ${active 
          ? 'border-blue-600 bg-gradient-to-br from-blue-100 to-blue-200' 
          : 'border-gray-700 bg-white'
        }
        transition-all duration-300
      `}>
        <div className={`absolute left-[50%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute left-[75%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute top-[50%] left-[50%] right-0 h-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        {active && (
          <div className="absolute inset-0 bg-blue-400/10 rounded-lg animate-pulse" />
        )}
      </div>
    </div>
  );

  const TwoLeftTwoByTwoMidTwoRightIcon = ({ active }) => (
    <div className={`
      relative w-44 h-28 touchPanel:w-56 touchPanel:h-36
      flex items-center justify-center p-3
      rounded-xl
      ${active 
        ? 'bg-gradient-to-br from-blue-50 to-blue-100 ring-2 ring-blue-500 shadow-lg shadow-blue-500/40' 
        : 'bg-gray-50 hover:bg-gray-100'
      }
      transition-all duration-300 transform hover:scale-105
    `}>
      <div className={`
        relative w-full h-full 
        border-[3px] rounded-lg
        ${active 
          ? 'border-blue-600 bg-gradient-to-br from-blue-100 to-blue-200' 
          : 'border-gray-700 bg-white'
        }
        transition-all duration-300
      `}>
        <div className={`absolute left-[25%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute left-[75%] top-0 bottom-0 w-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute top-[50%] left-0 right-[75%] h-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        <div className={`absolute top-[50%] left-[75%] right-0 h-[2.5px] rounded-full ${active ? 'bg-blue-600' : 'bg-gray-700'}`} />
        {active && (
          <div className="absolute inset-0 bg-blue-400/10 rounded-lg animate-pulse" />
        )}
      </div>
    </div>
  );

  return (
    <div className="flex gap-6 touchPanel:gap-8 h-full">

      {/* CARD 1: Power Control (30%) */}
      <div className="flex-[30] h-full">
        <Card className="flex flex-col bg-white h-full">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-center space-x-2 text-primary">
              <Plug className="w-6 h-6 touchPanel:w-7 touchPanel:h-7" />
              <span>Power Control</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center px-6 py-4 touchPanel:px-8 touchPanel:py-6 space-y-4 touchPanel:space-y-6">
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
          </CardContent>
        </Card>
      </div>

      {/* CARD 2: Layout Selection (70%) */}
      <div className="flex-[70] h-full">
        <Card className="flex flex-col bg-white h-full">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-center space-x-2 text-primary">
              <LayoutGrid className="w-6 h-6 touchPanel:w-7 touchPanel:h-7" />
              <span>Layout Selection</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 px-6 py-4 touchPanel:px-8 touchPanel:py-6">

            {/* 3-Column × 2-Row Grid for 6 Layout Buttons */}
            <div className="grid grid-cols-3 gap-4 touchPanel:gap-6 h-full">

              {/* Layout 1: Full */}
              <Button
                variant={layoutState === 'full' ? 'primary' : 'secondary'}
                size="md"
                onClick={handleLayoutFull}
                className="h-full flex flex-col items-center justify-center space-y-2 touchPanel:space-y-3 py-4 touchPanel:py-6 hover:scale-105 transition-transform"
              >
                <FullLayoutIcon active={layoutState === 'full'} />
                <span className="text-sm touchPanel:text-base font-semibold">Full</span>
              </Button>

              {/* Layout 2: Individual */}
              <Button
                variant={layoutState === 'individual' ? 'primary' : 'secondary'}
                size="md"
                onClick={handleLayoutIndividual}
                className="h-full flex flex-col items-center justify-center space-y-2 touchPanel:space-y-3 py-4 touchPanel:py-6 hover:scale-105 transition-transform"
              >
                <IndividualLayoutIcon active={layoutState === 'individual'} />
                <span className="text-sm touchPanel:text-base font-semibold">Individual</span>
              </Button>

              {/* Layout 3: 2×2 */}
              <Button
                variant={layoutState === '2x2' ? 'primary' : 'secondary'}
                size="md"
                onClick={handleLayout2x2}
                className="h-full flex flex-col items-center justify-center space-y-2 touchPanel:space-y-3 py-4 touchPanel:py-6 hover:scale-105 transition-transform"
              >
                <TwoByTwoIcon active={layoutState === '2x2'} />
                <span className="text-sm touchPanel:text-base font-semibold">2×2</span>
              </Button>

              {/* Layout 4: 2×2 Left + 4 Right */}
              <Button
                variant={layoutState === '2x2_left_4_right' ? 'primary' : 'secondary'}
                size="md"
                onClick={handleLayout2x2Left4Right}
                className="h-full flex flex-col items-center justify-center space-y-2 touchPanel:space-y-3 py-4 touchPanel:py-6 hover:scale-105 transition-transform"
              >
                <TwoByTwoLeftFourRightIcon active={layoutState === '2x2_left_4_right'} />
                <span className="text-sm touchPanel:text-base font-semibold">4 L + 2×2 R</span>
              </Button>

              {/* Layout 5: 4 Left + 2×2 Right */}
              <Button
                variant={layoutState === '4_left_2x2_right' ? 'primary' : 'secondary'}
                size="md"
                onClick={handleLayout4Left2x2Right}
                className="h-full flex flex-col items-center justify-center space-y-2 touchPanel:space-y-3 py-4 touchPanel:py-6 hover:scale-105 transition-transform"
              >
                <FourLeftTwoByTwoRightIcon active={layoutState === '4_left_2x2_right'} />
                <span className="text-sm touchPanel:text-base font-semibold">2×2 L + 4 R</span>
              </Button>

              {/* Layout 6: 2 Left + 2×2 Mid + 2 Right */}
              <Button
                variant={layoutState === '2_left_2x2_mid_2_right' ? 'primary' : 'secondary'}
                size="md"
                onClick={handleLayout2Left2x2Mid2Right}
                className="h-full flex flex-col items-center justify-center space-y-2 touchPanel:space-y-3 py-4 touchPanel:py-6 hover:scale-105 transition-transform"
              >
                <TwoLeftTwoByTwoMidTwoRightIcon active={layoutState === '2_left_2x2_mid_2_right'} />
                <span className="text-sm touchPanel:text-base font-semibold">2 + 2×2 + 2</span>
              </Button>

            </div>

          </CardContent>
        </Card>
      </div>

    </div>
  );
};

export default VideoWallDevice;

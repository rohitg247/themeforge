import { useState, useEffect, useRef, useMemo } from 'react';
import { Volume2, Mic } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import AudioChannel from '../components/devices/AudioChannelV4';
import Button from '../components/ui/Button';
import { useDigitalJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';


// 8 Audio Inputs Configuration (moved outside component for stable reference)
// Matching AV Matrix inputs - excluding Air Media at index 8
const AUDIO_INPUTS = [
  { id: 1, label: 'Operator 1', join: DIGITAL_JOINS.AUDIO_INPUT_1 },
  { id: 2, label: 'Operator 2', join: DIGITAL_JOINS.AUDIO_INPUT_2 },
  { id: 3, label: 'Operator 3', join: DIGITAL_JOINS.AUDIO_INPUT_3 },
  { id: 4, label: 'Operator 4', join: DIGITAL_JOINS.AUDIO_INPUT_4 },
  { id: 5, label: 'Operator 5', join: DIGITAL_JOINS.AUDIO_INPUT_5 },
  { id: 6, label: 'Operator 6', join: DIGITAL_JOINS.AUDIO_INPUT_6 },
  { id: 7, label: 'Operator 7', join: DIGITAL_JOINS.AUDIO_INPUT_7 },
  { id: 8, label: 'Operator 8', join: DIGITAL_JOINS.AUDIO_INPUT_8 },
];


const AudioControlsPage = ({ sidebarEnabled = false }) => {
  // 2 Audio Channels Configuration
  const audioChannels = [
    {
      id: 1,
      name: 'Channel 1',
      muteJoin: DIGITAL_JOINS.AUDIO_CH1_MUTE,
      volUpJoin: DIGITAL_JOINS.AUDIO_CH1_VOL_UP,
      volDownJoin: DIGITAL_JOINS.AUDIO_CH1_VOL_DOWN,
      volumeJoin: ANALOG_JOINS.AUDIO_CH1_VOLUME,
    },
    // {
    //   id: 2,
    //   name: 'Channel 2',
    //   muteJoin: DIGITAL_JOINS.AUDIO_CH2_MUTE,
    //   volUpJoin: DIGITAL_JOINS.AUDIO_CH2_VOL_UP,
    //   volDownJoin: DIGITAL_JOINS.AUDIO_CH2_VOL_DOWN,
    //   volumeJoin: ANALOG_JOINS.AUDIO_CH2_VOLUME,
    // },
  ];


  // Active input state (parse as number for consistent type comparison)
  const [activeInput, setActiveInput] = useState(() => {
    const stored = safeSessionStorage.getItem('audioActiveInput');
    return stored ? parseInt(stored, 10) : null;
  });

  // 🆕 Track if manual control is active (prevents AV Matrix override)
  const manualControlActive = useRef(false);


  // Persist active input
  useEffect(() => {
    if (activeInput) safeSessionStorage.setItem('audioActiveInput', activeInput);
    else safeSessionStorage.removeItem('audioActiveInput');
  }, [activeInput]);


  // Digital joins for inputs
  const [, , sendInput1] = useDigitalJoin(DIGITAL_JOINS.AUDIO_INPUT_1);
  const [, , sendInput2] = useDigitalJoin(DIGITAL_JOINS.AUDIO_INPUT_2);
  const [, , sendInput3] = useDigitalJoin(DIGITAL_JOINS.AUDIO_INPUT_3);
  const [, , sendInput4] = useDigitalJoin(DIGITAL_JOINS.AUDIO_INPUT_4);
  const [, , sendInput5] = useDigitalJoin(DIGITAL_JOINS.AUDIO_INPUT_5);
  const [, , sendInput6] = useDigitalJoin(DIGITAL_JOINS.AUDIO_INPUT_6);
  const [, , sendInput7] = useDigitalJoin(DIGITAL_JOINS.AUDIO_INPUT_7);
  const [, , sendInput8] = useDigitalJoin(DIGITAL_JOINS.AUDIO_INPUT_8);


  const sendFunctions = useMemo(() => ({
    1: sendInput1,
    2: sendInput2,
    3: sendInput3,
    4: sendInput4,
    5: sendInput5,
    6: sendInput6,
    7: sendInput7,
    8: sendInput8,
  }), [sendInput1, sendInput2, sendInput3, sendInput4, sendInput5, sendInput6, sendInput7, sendInput8]);


  // Send pulse helper
  const sendPulse = (setFunc, joinNumber, actionName) => {
    console.log(`📤 Audio Input: ${actionName} (Join: ${joinNumber})`);
    setFunc(true);
    setTimeout(() => {
      setFunc(false);
      console.log(`✅ Audio Input: Pulse completed`);
    }, 100);
  };


  // 🆕 Handle input selection (manual click) - Takes priority over AV Matrix sync
  const handleInputSelect = (inputId) => {
    if (activeInput === inputId) return;

    console.log(`🎛️ Audio Page: MANUAL input selection - Input ${inputId}`);

    // 🆕 Set manual control flag to block AV Matrix sync temporarily
    manualControlActive.current = true;

    // Clear the AV Matrix control flag in storage
    safeSessionStorage.removeItem('avMatrixControlActive');

    setActiveInput(inputId);

    const sendFunc = sendFunctions[inputId];
    const input = AUDIO_INPUTS.find(inp => inp.id === inputId);
    if (sendFunc && input) {
      sendPulse(sendFunc, input.join, input.label);
    }

    // 🆕 Reset manual control flag after 1 second (allows future AV Matrix sync)
    setTimeout(() => {
      manualControlActive.current = false;
      console.log('✅ Audio Page: Manual control window expired, AV Matrix sync re-enabled');
    }, 1000);
  };


  // 🆕 Listen for AV Matrix routing changes and sync audio input
  useEffect(() => {
    let lastProcessedTimestamp = null;

    const checkAVMatrixSync = () => {
      // 🆕 SKIP if manual control is active
      if (manualControlActive.current) {
        console.log('⏸️ Audio Sync: Manual control active, skipping AV Matrix sync');
        return;
      }

      const lastRoutedInput = safeSessionStorage.getItem('lastRoutedAVInput');
      const timestamp = safeSessionStorage.getItem('lastRoutedAVInputTimestamp');
      const avMatrixControl = safeSessionStorage.getItem('avMatrixControlActive');

      // Skip if no routing data, already processed, or not from AV Matrix
      if (!lastRoutedInput || !timestamp || avMatrixControl !== 'true') return;
      if (lastProcessedTimestamp === timestamp) return;

      // 🆕 Check for specific input clear signal format: "clear:X"
      if (lastRoutedInput.startsWith('clear:')) {
        const clearedInputIdx = parseInt(lastRoutedInput.split(':')[1], 10);
        const clearedInputId = clearedInputIdx + 1; // Convert to 1-based ID

        console.log(`🗑️ Audio Sync: Clear signal for Input ${clearedInputId} from AV Matrix`);

        // 🆕 Only clear if the currently active input matches the cleared input
        if (activeInput === clearedInputId) {
          console.log(`✅ Audio Sync: Clearing active input (was Input ${clearedInputId})`);
          setActiveInput(null);
        } else {
          console.log(`⏭️ Audio Sync: Active input (${activeInput}) doesn't match cleared input (${clearedInputId}), no action`);
        }

        lastProcessedTimestamp = timestamp;
        // Clear the control flag after processing
        safeSessionStorage.removeItem('avMatrixControlActive');
        return;
      }

      const inputIdx = parseInt(lastRoutedInput, 10);

      // Validate input index (0-7 for Input 1-8, skip Air Media at index 8)
      if (isNaN(inputIdx) || inputIdx < 0 || inputIdx > 7) {
        console.warn('⚠️ Audio Sync: Invalid input index from AV Matrix', inputIdx);
        return;
      }

      const inputId = inputIdx + 1; // Convert 0-based index to 1-based ID

      // Update active input and send pulse
      console.log(`🔗 Audio Sync: Received routing from AV Matrix - Input ${inputId}`);
      setActiveInput(inputId);

      const sendFunc = sendFunctions[inputId];
      const input = AUDIO_INPUTS.find(inp => inp.id === inputId);

      if (sendFunc && input) {
        console.log(`🎯 Audio Sync: Sending pulse for ${input.label}`);
        sendPulse(sendFunc, input.join, input.label);
      }

      // Mark this timestamp as processed
      lastProcessedTimestamp = timestamp;

      // Clear the control flag after processing
      safeSessionStorage.removeItem('avMatrixControlActive');
    };

    // Check immediately on mount
    checkAVMatrixSync();

    // Poll every 300ms for changes
    const interval = setInterval(checkAVMatrixSync, 300);

    return () => clearInterval(interval);
  }, [sendFunctions]); // Only depend on sendFunctions - activeInput is not needed (reads from sessionStorage)


  return (
    <div className={`h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)] w-full bg-theme-bg p-6 touchPanel:p-10 overflow-hidden ${
      sidebarEnabled ? 'mr-32 touchPanel:mr-44' : 'mr-0'
    }`}>

      {/* 2-Card Layout: 35% Left + 65% Right */}
      <div className="flex gap-6 touchPanel:gap-8 h-full max-w-[1800px] mx-auto">

        {/* CARD 1: Audio Channels (35%) */}
        <div className="flex-[35] h-full">
          <Card className="flex flex-col bg-white h-full">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-center space-x-2 text-primary">
                <Volume2 className="w-6 h-6 touchPanel:w-7 touchPanel:h-7" />
                <span>Audio Channels</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 px-6 py-4 touchPanel:px-8 touchPanel:py-6 overflow-hidden">

              {/* 2-Column Grid for Audio Channels (side by side) */}
              <div className="grid gap-4 touchPanel:gap-6 h-full">
              {/* <div className="grid grid-cols-2 gap-4 touchPanel:gap-6 h-full"> */}

                {audioChannels.map((channel) => (
                  <div key={channel.id} className="flex flex-col h-full">
                    {/* Channel Header */}
                    <h3 className="text-base touchPanel:text-lg font-bold mb-3 touchPanel:mb-4 text-center text-heading">
                      {channel.name}
                    </h3>

                    {/* Audio Channel Component */}
                    <div className="flex-1 flex items-center justify-center">
                      <AudioChannel
                        name={channel.name}
                        muteJoin={channel.muteJoin}
                        volUpJoin={channel.volUpJoin}
                        volDownJoin={channel.volDownJoin}
                        volumeJoin={channel.volumeJoin}
                        channelId={channel.id}
                      />
                    </div>
                  </div>
                ))}

              </div>

            </CardContent>
          </Card>
        </div>


        {/* CARD 2: Input Selection (65%) */}
        <div className="flex-[65] h-full">
          <Card className="flex flex-col bg-white h-full">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-center space-x-2 text-primary">
                <Mic className="w-6 h-6 touchPanel:w-7 touchPanel:h-7" />
                <span>Input Selection</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 px-6 py-4 touchPanel:px-8 touchPanel:py-6 overflow-hidden">

              {/* Custom Grid: 3+3+2 Layout */}
              <div className="flex flex-col gap-4 touchPanel:gap-6 h-full">

                {/* Row 1: Input 1, 2, 3 */}
                <div className="flex-1 grid grid-cols-3 gap-4 touchPanel:gap-6">
                  {AUDIO_INPUTS.slice(0, 3).map((input) => (
                    <Button
                      key={input.id}
                      variant={activeInput === input.id ? 'primary' : 'secondary'}
                      size="md"
                      onClick={() => handleInputSelect(input.id)}
                      className="h-full flex flex-col items-center justify-center space-y-2 touchPanel:space-y-3 py-6 touchPanel:py-8"
                    >
                      <Mic size={24} className="touchPanel:w-8 touchPanel:h-8" />
                      <span className="text-base touchPanel:text-xl font-semibold">
                        {input.label}
                      </span>
                    </Button>
                  ))}
                </div>

                {/* Row 2: Input 4, 5, 6 */}
                <div className="flex-1 grid grid-cols-3 gap-4 touchPanel:gap-6">
                  {AUDIO_INPUTS.slice(3, 6).map((input) => (
                    <Button
                      key={input.id}
                      variant={activeInput === input.id ? 'primary' : 'secondary'}
                      size="md"
                      onClick={() => handleInputSelect(input.id)}
                      className="h-full flex flex-col items-center justify-center space-y-2 touchPanel:space-y-3 py-6 touchPanel:py-8"
                    >
                      <Mic size={24} className="touchPanel:w-8 touchPanel:h-8" />
                      <span className="text-base touchPanel:text-xl font-semibold">
                        {input.label}
                      </span>
                    </Button>
                  ))}
                </div>

                {/* Row 3: Input 7, 8 (Centered) */}
                <div className="flex-1 flex justify-center items-center gap-4 touchPanel:gap-6">
                  {AUDIO_INPUTS.slice(6, 8).map((input) => (
                    <Button
                      key={input.id}
                      variant={activeInput === input.id ? 'primary' : 'secondary'}
                      size="md"
                      onClick={() => handleInputSelect(input.id)}
                      className="h-full w-full max-w-[calc(33.333%-0.5rem)] flex flex-col items-center justify-center space-y-2 touchPanel:space-y-3 py-6 touchPanel:py-8"
                    >
                      <Mic size={24} className="touchPanel:w-8 touchPanel:h-8" />
                      <span className="text-base touchPanel:text-xl font-semibold">
                        {input.label}
                      </span>
                    </Button>
                  ))}
                </div>

              </div>

            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};


export default AudioControlsPage;
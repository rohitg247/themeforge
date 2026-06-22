// src/components/devices/SpeakerControl.jsx

import { useState, useEffect } from 'react';
import { Volume2, Mic, MicOff } from 'lucide-react';
import { useDigitalJoin, useAnalogJoin } from '../../hooks/useJoin';
import { useAudioContext } from '../../context/AudioContext';
import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import LevelSlider from '../ui/LevelSlider';

// Join numbers are passed as props from Sidebar.jsx — component is join-agnostic
const SpeakerControl = ({ speakerJoin, micJoin, volumeJoin }) => {
  // Get master mic state from context (shared across components)
  const { masterMicOn, setMasterMicOn } = useAudioContext();

  // Local states with persistence (independent of backend) - with validation
  const [speakerOnLocal, setSpeakerOnLocal] = useState(() => {
    try {
      const saved = sessionStorage.getItem('speakerOnLocal');
      if (saved === null) return true; // default true (on)

      const parsed = saved === 'true';
      return typeof parsed === 'boolean' ? parsed : true;
    } catch (error) {
      console.error('❌ Failed to restore speaker state from session storage:', error);
      sessionStorage.removeItem('speakerOnLocal');
      return true;
    }
  });

  const [volumePercent, setVolumePercent] = useState(() => {
    try {
      const saved = sessionStorage.getItem('speakerVolume');
      if (!saved) return 50; // default 50%

      const parsed = parseInt(saved, 10);
      if (isNaN(parsed) || parsed < 0 || parsed > 100) {
        console.warn('⚠️ Invalid volume value in storage, using default');
        sessionStorage.removeItem('speakerVolume');
        return 50;
      }

      return parsed;
    } catch (error) {
      console.error('❌ Failed to restore volume from session storage:', error);
      sessionStorage.removeItem('speakerVolume');
      return 50;
    }
  });

  // Analog join for volume — sends 0–100%, hook maps to 0–65535 on the wire
  const [, setVolumeLevel] = useAnalogJoin(volumeJoin, volumePercent);

  // Persist states to sessionStorage
  useEffect(() => {
    sessionStorage.setItem('speakerOnLocal', speakerOnLocal);
  }, [speakerOnLocal]);

  useEffect(() => {
    sessionStorage.setItem('speakerVolume', volumePercent);
  }, [volumePercent]);

  // Digital join for speaker toggle — sends 100ms pulse (join 20 by default from Sidebar)
  const [, , sendSpeakerToggle] = useDigitalJoin(speakerJoin);

  // Alternative: if the processor exposes this as an analog join (0=OFF, 1=ON) instead:
  //   const [, setSpeakerAnalog] = useAnalogJoin(speakerJoin);
  //   setSpeakerAnalog(newState ? 1 : 0);

  // Digital join for mic toggle — same pulse pattern (join 21 by default from Sidebar)
  const [, , sendMasterMicToggle] = useDigitalJoin(micJoin);

  // Send momentary pulse (true → false) helper
  const sendPulse = (setter, joinNumber, name) => {
    console.log(`📤 Sending pulse to ${name} (Join: ${joinNumber})`);
    setter(true);
    setTimeout(() => {
      setter(false);
      console.log(`✅ Pulse completed for ${name} (Join: ${joinNumber})`);
    }, 100);
  };

  // Button handlers
  const handleSpeakerToggle = () => {
    const newState = !speakerOnLocal;
    setSpeakerOnLocal(newState);
    sendPulse(sendSpeakerToggle, speakerJoin, `Speaker Toggle ${newState ? 'ON' : 'OFF'}`);
  };

  const handleMasterMicToggle = () => {
    const newState = !masterMicOn;
    setMasterMicOn(newState); // Update context (automatically shared with other components)
    sendPulse(sendMasterMicToggle, micJoin, `Master Mic Toggle ${newState ? 'ON' : 'OFF'}`);
  };

  // Slider change handlers
  // Update local slider value on drag
  const handleVolumeChange = (newPercent) => {
    setVolumePercent(newPercent);
    console.log(`🎚️ Volume slider changed to: ${newPercent}% (not sent to backend yet)`);
  };

  // Send updated volume to backend only on slider release
  const handleVolumeChangeComplete = (finalPercent) => {
    setVolumePercent(finalPercent);
    setVolumeLevel(finalPercent);
    console.log(`📤 Volume RELEASED at: ${finalPercent}% (Analog Join: ${volumeJoin})`);
  };

  return (
    <Card className="device-card h-full flex flex-col !bg-white">
      <CardHeader>
        <CardTitle className="flex items-center justify-center space-x-2 text-center">
          {/* <Volume2 size={20} /> */}
          <span>Speaker</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 flex-1 flex flex-col items-center justify-between">
        <LevelSlider
          value={volumePercent}
          onChange={handleVolumeChange}
          onChangeComplete={handleVolumeChangeComplete}
          min={0}
          max={100}
          step={1}
          showValue={true}
          label="Volume"
          colorScheme="audio"
          className="flex-1 flex flex-col items-center justify-center"
        />

        <div className="border-b border-gray-300 w-full" />

        <Button
          variant={speakerOnLocal ? 'success' : 'danger'}
          size="sm"
          onClick={handleSpeakerToggle}
          className="min-w-[40px] flex items-center justify-center space-x-2 py-2 h-auto font-semibold flex-shrink-0"
        >
          <Volume2 size={20} />
        </Button>

        <Button
          variant={masterMicOn ? 'success' : 'danger'}
          size="sm"
          onClick={handleMasterMicToggle}
          className="min-w-[40px] flex items-center justify-center space-x-2 py-2 h-auto font-semibold flex-shrink-0"
        >
          {masterMicOn ? <Mic size={20} /> : <MicOff size={20} />}
        </Button>
        {/* <Button
          variant={speakerOnLocal ? 'success' : 'danger'}
          size="sm"
          onClick={handleSpeakerToggle}
          className="small-screen-tight w-full flex items-center justify-center space-x-2 py-1 h-auto font-semibold flex-shrink-0"
        >
          <Volume2 size={20} />
        </Button>

        <Button
          variant={masterMicOnLocal ? 'success' : 'danger'}
          size="sm"
          onClick={handleMasterMicToggle}
          className="small-screen-tight w-full flex items-center justify-center space-x-2 py-1 h-auto font-semibold flex-shrink-0"
        >
          {masterMicOnLocal ? <Mic size={20} /> : <MicOff size={20} />}
        </Button> */}
      </CardContent>
    </Card>
  );
};

export default SpeakerControl;

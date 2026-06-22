import { createContext, useContext, useState, useEffect } from 'react';

const AudioContext = createContext(null);

export function AudioProvider({ children }) {
  const [masterMicOn, setMasterMicOn] = useState(() => {
    const saved = sessionStorage.getItem('masterMicOnGlobal');
    return saved !== null ? saved === 'true' : false;
  });

  useEffect(() => {
    sessionStorage.setItem('masterMicOnGlobal', masterMicOn);
  }, [masterMicOn]);

  return (
    <AudioContext.Provider value={{ masterMicOn, setMasterMicOn }}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudioContext() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudioContext must be used within AudioProvider');
  }
  return context;
}

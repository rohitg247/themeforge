import React, { useState, useEffect } from 'react';
import { Power } from 'lucide-react';

const ShutdownScreen = ({ isVisible, onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setProgress(0);
      return;
    }

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => onComplete(), 500);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
  <>
    {/* Background Layer with 30% Opacity */}
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-primary via-primary/90 to-black opacity-95"></div>
    
    {/* Content Layer at Full Opacity */}
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className="text-center space-y-8 touchPanel:space-y-16 animate-fadeIn pointer-events-auto">
        {/* Logo/Icon */}
        <div className="relative">
          <div className="w-24 h-24 touchPanel:w-40 touchPanel:h-40 bg-danger rounded-full flex items-center justify-center mx-auto mb-8 touchPanel:mb-16 shadow-2xl">
            <Power className="w-12 h-12 touchPanel:w-24 touchPanel:h-24 text-white" />
          </div>

          {/* Progress Circle */}
          <div className="relative w-32 h-32 touchPanel:w-64 touchPanel:h-64 mx-auto">
            <svg className="w-32 h-32 touchPanel:w-64 touchPanel:h-64 transform -rotate-90" viewBox="0 0 100 100">
              {/* Background Circle */}
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="8"
                fill="none"
                className="touchPanel:stroke-[11.2]"
              />
              {/* Progress Circle */}
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#f21212"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${progress * 2.51} 251`}
                className="transition-all duration-300 ease-out touchPanel:stroke-[11.2]"
              />
            </svg>
            
            {/* Progress Text */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl touchPanel:text-5xl font-bold text-white">{progress}%</span>
            </div>
          </div>
        </div>

        {/* Status Text */}
        <div className="space-y-4 touchPanel:space-y-8">
          <h2 className="text-4xl touchPanel:text-7xl font-bold text-white">Putting on standby...</h2>
          <p className="text-xl touchPanel:text-3xl text-gray-200">
            Shutting down all systems and devices
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-80 touchPanel:w-[40rem] mx-auto">
          <div className="w-full bg-white/20 rounded-full h-3 touchPanel:h-6">
            <div
              className="bg-danger h-3 touchPanel:h-6 rounded-full transition-all duration-300 ease-out shadow-lg"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  </>

  );
};

export default ShutdownScreen;
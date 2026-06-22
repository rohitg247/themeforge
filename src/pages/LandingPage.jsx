import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, ArrowRight, Power } from "lucide-react";
import Button from "../components/ui/Button";
import { useDigitalJoin } from "../hooks/useJoin";
import { DIGITAL_JOINS } from "../crestron/joins";

const LandingPage = () => {
  const navigate = useNavigate();
  const [isEntering, setIsEntering] = useState(false);

  // Get set function for sending startup pulse to processor
  const [, , sendStartup] = useDigitalJoin(DIGITAL_JOINS.SYSTEM_STARTUP);

  // Send momentary pulse (true → false) on join
  const sendPulse = (setFunction, joinNumber, name) => {
    console.log(`📤 Sending pulse to ${name} (Join: ${joinNumber})`);
    setFunction(true);
    setTimeout(() => {
      setFunction(false);
      console.log(`✅ Pulse completed for ${name} (Join: ${joinNumber})`);
    }, 100);
  };

  const handleEnterSystem = () => {
    setIsEntering(true);

    // 🔥 Send startup pulse to processor (join 11)
    sendPulse(sendStartup, DIGITAL_JOINS.SYSTEM_STARTUP, 'SYSTEM_STARTUP');

    setTimeout(() => {
      navigate("/main-page");
    }, 800);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-700 to-primary-500">
      {/* Animated Grid Background */}
      <div className="absolute inset-0 opacity-20">
        <div 
          className="absolute inset-0" 
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
            backgroundSize: '50px 50px'
          }}
        ></div>
      </div>

      {/* Floating orbs */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Landing Content */}
      <div
        className={`relative z-10 flex items-center justify-center min-h-screen px-6 touchPanel:px-12 transition-all duration-800 ${
          isEntering ? "opacity-0 scale-95" : "opacity-100 scale-100"
        }`}
      >
        <div className="bg-white/10 backdrop-blur-xl rounded-[3rem] touchPanel:rounded-[4rem] p-12 touchPanel:p-24 shadow-2xl border border-white/20 max-w-3xl touchPanel:max-w-5xl w-full animate-fadeIn">
          
          {/* Logo with glow effect */}
          <div className="relative mb-8 touchPanel:mb-16">
            <div className="absolute inset-0 bg-white/30 blur-3xl rounded-full"></div>
            <div className="relative w-32 h-32 touchPanel:w-48 touchPanel:h-48 bg-white/20 rounded-3xl touchPanel:rounded-[2.5rem] flex items-center justify-center mx-auto shadow-xl">
              <Building2 className="w-16 h-16 touchPanel:w-24 touchPanel:h-24 text-white drop-shadow-lg" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-6xl touchPanel:text-8xl font-semibold text-white mb-6 touchPanel:mb-12 text-center animate-slideUp">
            Boardroom
          </h1>

          {/* Subtitle */}
          <p className="text-xl touchPanel:text-3xl text-white/80 text-center mb-10 touchPanel:mb-16">
            Intelligent Control System
          </p>

          {/* Enter Button */}
          <div className="animate-slideUp flex justify-center">
            <Button
              variant="outline"
              size="lg"
              onClick={handleEnterSystem}
              className="bg-white/20 backdrop-blur-sm border-2 touchPanel:border-4 border-white/40 text-white text-xl touchPanel:text-3xl px-12 touchPanel:px-24 py-6 touchPanel:py-12 rounded-2xl touchPanel:rounded-3xl shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-white/30"
              disabled={isEntering}
            >
              <div className="flex items-center gap-4 touchPanel:gap-8">
                <Power className="w-6 h-6 touchPanel:w-12 touchPanel:h-12" />
                <span>Enter Control System</span>
                <ArrowRight
                  className={`w-6 h-6 touchPanel:w-12 touchPanel:h-12 transition-transform duration-300 ${
                    isEntering ? "translate-x-2" : ""
                  }`}
                />
              </div>
            </Button>
          </div>

          {/* Status Indicator */}
          <div className="mt-10 touchPanel:mt-16 flex items-center justify-center gap-3 touchPanel:gap-6 text-white animate-slideUp">
            <div className="w-3 h-3 touchPanel:w-6 touchPanel:h-6 bg-success rounded-full animate-pulse shadow-lg shadow-success/50"></div>
            <span className="text-lg touchPanel:text-2xl">System ready for control</span>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {isEntering && (
        <div className="fixed inset-0 z-20 bg-primary/90 flex items-center justify-center backdrop-blur-sm">
          <div className="text-center text-white">
            <div className="w-16 h-16 touchPanel:w-32 touchPanel:h-32 border-4 touchPanel:border-8 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4 touchPanel:mb-8"></div>
            <p className="text-xl touchPanel:text-3xl font-semibold">Initializing system...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;

import { useState } from 'react';
import { Monitor, MonitorX, Laptop, Cast } from 'lucide-react';
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';
import { safeSessionStorage } from '../../utils/safeStorage';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import DisplayHeroControl from '../../components/ui/DisplayHeroControl';

const pulse = (setFn) => { setFn(true); setTimeout(() => setFn(false), 100); };

const SOURCES = [
  { key: 'laptop1',  label: 'Laptop 1',  icon: Laptop, join: DIGITAL_JOINS.VC_PC_SOURCE_LAPTOP1  },
  { key: 'laptop2',  label: 'Laptop 2',  icon: Laptop, join: DIGITAL_JOINS.VC_PC_SOURCE_LAPTOP2  },
  { key: 'wireless', label: 'Wireless',  icon: Cast,   join: DIGITAL_JOINS.VC_PC_SOURCE_WIRELESS },
];

const VCPCPage = () => {
  const [activeSource, setActiveSource] = useState(
    () => safeSessionStorage.getItem('vcPCSource') || null
  );
  const [displayState, setDisplayState] = useState(
    () => safeSessionStorage.getItem('vcPCDisplay') || null
  );

  const [, , setDisplayOnJoin]  = useDigitalJoin(DIGITAL_JOINS.VC_PC_DISPLAY_ON);
  const [, , setDisplayOffJoin] = useDigitalJoin(DIGITAL_JOINS.VC_PC_DISPLAY_OFF);
  const [, , setLaptop1]        = useDigitalJoin(DIGITAL_JOINS.VC_PC_SOURCE_LAPTOP1);
  const [, , setLaptop2]        = useDigitalJoin(DIGITAL_JOINS.VC_PC_SOURCE_LAPTOP2);
  const [, , setWireless]       = useDigitalJoin(DIGITAL_JOINS.VC_PC_SOURCE_WIRELESS);

  const setterMap = {
    laptop1: setLaptop1, laptop2: setLaptop2, wireless: setWireless,
  };

  const handleSource = (key, joinSetter) => {
    setActiveSource(key);
    safeSessionStorage.setItem('vcPCSource', key);
    pulse(joinSetter);
  };

  const handleDisplayOn  = () => { setDisplayState('on');  safeSessionStorage.setItem('vcPCDisplay', 'on');  pulse(setDisplayOnJoin);  };
  const handleDisplayOff = () => { setDisplayState('off'); safeSessionStorage.setItem('vcPCDisplay', 'off'); pulse(setDisplayOffJoin); };

  return (
    <div className="flex h-full w-full gap-4 p-6 touchPanel:p-8 overflow-hidden">

      {/* Left — Display control */}
      <Card className="w-1/3 flex flex-col gap-3 touchPanel:gap-4 p-4 touchPanel:p-6">
        <span className="text-sm touchPanel:text-base font-bold text-heading flex-shrink-0">Display</span>
        <div className="flex-1 flex items-center justify-center min-h-0">
          <DisplayHeroControl
            powerState={displayState}
            onPowerOn={handleDisplayOn}
            onPowerOff={handleDisplayOff}
            IconOn={Monitor}
            IconOff={MonitorX}
            size="lg"
          />
        </div>
      </Card>

      {/* Right — Source select */}
      <Card className="flex-1 flex flex-col gap-3 touchPanel:gap-4 p-4 touchPanel:p-6">
        <span className="text-sm touchPanel:text-base font-bold text-heading flex-shrink-0">Source</span>
        <div className="flex-1 flex flex-col justify-evenly items-center min-h-0">
          {SOURCES.map(({ key, label, icon: Icon }) => (
            <Button
              key={key}
              variant={activeSource === key ? 'primary' : 'secondary'}
              size="md"
              onClick={() => handleSource(key, setterMap[key])}
              className="w-full flex items-center justify-center gap-3 py-5 touchPanel:py-7 text-base touchPanel:text-xl font-semibold"
            >
              <Icon className="w-6 h-6 touchPanel:w-8 touchPanel:h-8" strokeWidth={2} />
              <span>{label}</span>
            </Button>
          ))}
        </div>
      </Card>

    </div>
  );
};

export default VCPCPage;

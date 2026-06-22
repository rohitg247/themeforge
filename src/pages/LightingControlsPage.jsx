// src/pages/LightingControlsPage.jsx
//
// Lighting control page — 3 channels in a responsive grid.
// Channels are declared as a config array so the same page scales to N lights
// just by adding entries to LIGHT_CHANNELS — see DEVELOPER_GUIDE.md.

import { Lightbulb } from 'lucide-react';
import LightingChannel from '../components/devices/LightingChannel';
import { ANALOG_JOINS } from '../crestron/joins';

// Declare lighting channels here — add/remove entries to scale the page.
// Each entry needs: id (unique key), label (display name), brightnessJoin (analog), powerJoin (analog 0/1).
const LIGHT_CHANNELS = [
  {
    id: 1,
    label: 'Ceiling',
    brightnessJoin: ANALOG_JOINS.LIGHT_CH1_BRIGHTNESS,
    powerJoin: ANALOG_JOINS.LIGHT_CH1_POWER,
  },
  {
    id: 2,
    label: 'Accent',
    brightnessJoin: ANALOG_JOINS.LIGHT_CH2_BRIGHTNESS,
    powerJoin: ANALOG_JOINS.LIGHT_CH2_POWER,
  },
  {
    id: 3,
    label: 'Pendant',
    brightnessJoin: ANALOG_JOINS.LIGHT_CH3_BRIGHTNESS,
    powerJoin: ANALOG_JOINS.LIGHT_CH3_POWER,
  },
];

const LightingControlsPage = ({ sidebarEnabled = false }) => {
  return (
    <div className="h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)] w-full bg-theme-bg overflow-hidden">
      <div className="h-full w-full max-w-7xl mx-auto p-6 touchPanel:p-12">
        <div
          className="grid gap-6 touchPanel:gap-8 h-full"
          style={{ gridTemplateColumns: `repeat(${LIGHT_CHANNELS.length}, minmax(0, 1fr))` }}
        >
          {LIGHT_CHANNELS.map((channel) => (
            <div
              key={channel.id}
              className="bg-theme-secondary rounded-xl border border-theme-border shadow-lg hover:shadow-xl transition-shadow duration-200 p-6 touchPanel:p-8 flex flex-col"
            >
              <h2 className="text-2xl touchPanel:text-3xl font-bold mb-4 touchPanel:mb-6 flex items-center justify-center gap-2 text-heading">
                <Lightbulb className="text-primary w-6 h-6 touchPanel:w-8 touchPanel:h-8" />
                {channel.label}
              </h2>
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <LightingChannel {...channel} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LightingControlsPage;

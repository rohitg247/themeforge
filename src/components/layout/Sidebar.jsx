// src/components/layout/Sidebar.jsx

import { AudioProvider } from '../../context/AudioContext';
import SpeakerControl from '../devices/SpeakerControl';
import { DIGITAL_JOINS, ANALOG_JOINS } from '../../crestron/joins';

const Sidebar = ({ className = '' }) => {
  return (
    <aside
      className={`
        fixed top-[72px] touchPanel:top-[110px] right-0
        h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)]
        w-40 touchPanel:w-52 p-6 touchPanel:p-8
        z-40
        ${className}
      `}
    >
      <AudioProvider>
        <SpeakerControl
          speakerJoin={DIGITAL_JOINS.SPEAKER_ON_OFF}
          micJoin={DIGITAL_JOINS.MIC_MASTER_TOGGLE}
          volumeJoin={ANALOG_JOINS.SPEAKER_VOLUME}
        />
      </AudioProvider>
    </aside>
  );
};

export default Sidebar;

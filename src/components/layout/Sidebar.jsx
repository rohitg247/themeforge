// src/components/layout/Sidebar.jsx

import { useLocation } from 'react-router-dom';
import SpeakerControl from '../devices/SpeakerControl';
import { ANALOG_JOINS } from '../../crestron/joins';

const Sidebar = ({ className = '' }) => {
  const { pathname } = useLocation();

  // ── Theme Lib (this project) — catalog routing: /view/<TypeId>/<version> ──
  // .startsWith matches every version (V1, V2, V3...) since only the prefix
  // is checked — e.g. /view/Presentation/1, /view/Presentation/2, etc. all match.
  const speakerProps =
    pathname.startsWith('/view/Presentation')
      ? { volumeJoin: ANALOG_JOINS.SYSTEM_AUDIO_SWITCHER_LEVEL,     powerJoin: ANALOG_JOINS.SYSTEM_AUDIO_SWITCHER_MUTE }
    : pathname.startsWith('/view/VC')
      ? { volumeJoin: ANALOG_JOINS.SYSTEM_AUDIO_FROM_FAR_END_LEVEL, powerJoin: ANALOG_JOINS.SYSTEM_AUDIO_FROM_FAR_END_MUTE }
    : {};

  // ── Fixed-route project (e.g. 17 Pax Boardroom, Base Project for development) ──
  // No catalog.js there — pages live at fixed paths instead of /view/:typeId/:version.
  // To reuse this file in that kind of project: comment out the block above,
  // uncomment the block below (and adjust the path strings if they differ).
  // const speakerProps =
  //   pathname === '/presentation'
  //     ? { volumeJoin: ANALOG_JOINS.SYSTEM_AUDIO_SWITCHER_LEVEL,     powerJoin: ANALOG_JOINS.SYSTEM_AUDIO_SWITCHER_MUTE }
  //   : pathname === '/video-call'
  //     ? { volumeJoin: ANALOG_JOINS.SYSTEM_AUDIO_FROM_FAR_END_LEVEL, powerJoin: ANALOG_JOINS.SYSTEM_AUDIO_FROM_FAR_END_MUTE }
  //   : {};

  return (
    <aside
      className={`
        flex-shrink-0
        w-36 ipad:w-40 xl:w-44
        flex flex-col
        pl-2
        pr-4 ipad:pr-6 xl:pr-8
        pt-6 ipad:pt-8 xl:pt-10
        pb-6 ipad:pb-8 xl:pb-10
        ${className}
      `}
    >
      <div
        className="flex-1 flex flex-col min-h-0 rounded-xl border overflow-hidden p-3 ipad:p-4"
        style={{
          backgroundColor: 'var(--color-bg-secondary)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex-1 flex flex-col min-h-0">
          <SpeakerControl {...speakerProps} />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

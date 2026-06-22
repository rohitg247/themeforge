/**
 * ============================================
 * CRESTRON JOIN DEFINITIONS
 * ============================================
 *
 * JOIN TYPE LEGEND:
 * [PULSE]    - Send momentary 100ms pulse (true→false)
 * [TOGGLE]   - Send maintained state (toggle true/false)
 * [FEEDBACK] - Read-only, processor sends updates
 * [ANALOG]   - Numeric value (0-65535 or 0-100%)
 * [SERIAL]   - String/JSON data
 * [SYNC — echo required] - Bidirectional state join; see BACKEND ECHO CONTRACT
 *
 * CrComLib Signal Types:
 * - Digital: 'b' (boolean)
 * - Analog:  'n' (numeric, 0-65535)
 * - Serial:  's' (string)
 * - Object:  'o' (press-and-hold {repeatdigital}, Ramp Control Block {rcb})
 *
 * ============================================
 * ⚠️ BACKEND ECHO CONTRACT (for the SIMPL programmer)
 * ============================================
 * For EVERY join tagged [SYNC — echo required], after processing a command
 * from the panel, the backend MUST set/echo the authoritative value back on
 * the SAME join number — even if it equals what the panel just sent.
 *
 * WHY (verified against CrComLib source + Crestron join semantics):
 * 1. Control-system joins are LEVEL-based: the processor transmits a join to
 *    the panel only when ITS OWN output value CHANGES. A panel command does
 *    not change the CS output join — so if the backend later re-asserts the
 *    old value (e.g. panel sent 1, backend re-sends 0 while its output is
 *    already 0), NO packet is transmitted and the panel can never see it.
 * 2. CrComLib additionally dedups consecutive identical values against its
 *    signal cache (fromSignalBridge → getValue() !== e check).
 *
 * With the echo in place, the CS output join always tracks true state, every
 * real change is a transition, and the panel UI updates on every backend send.
 *
 * Example (lighting power, analog join 101):
 *   Panel sends 1  → backend turns light on  → backend SETS analog 101 = 1 (echo)
 *   Backend turns light off (any reason)     → backend SETS analog 101 = 0
 *   Panel UI updates on every transition. ✅
 */

// Centralized join number mappings
export const DIGITAL_JOINS = {
  // ============================================
  // SYSTEM CONTROLS
  // ============================================
  SYSTEM_STARTUP: 10,            // [PULSE] LandingPage.jsx - Send pulse on app start
  SYSTEM_SHUTDOWN: 11,           // [PULSE] ShutdownModal.jsx - Send pulse on shutdown
  SYSTEM_HEARTBEAT_SEND: 12,     // [PULSE] ProcessorConnectionContext - frontend → processor ping
  SYSTEM_HEARTBEAT_RECEIVE: 13,  // [FEEDBACK] ProcessorConnectionContext - processor → frontend pong (backend: pulse 13 on rising edge of 12)

  // ============================================
  // SPEAKER / MIC CONTROLS
  // ============================================
  SPEAKER_ON_OFF: 20,          // [PULSE] SpeakerControl.jsx - Toggle speaker power
  MIC_MASTER_TOGGLE: 21,       // [PULSE] SpeakerControl.jsx - Toggle master mic

  // ============================================
  // VIDEO WALL CONTROLS
  // [SYNC — echo required]: backend pulses the SAME join back when the action
  // is confirmed (frontend updates on the rising edge of the returned pulse).
  // ============================================
  VIDEOWALL_ON: 30,           // [PULSE] VideoWallDevice.jsx - Video wall power on
  VIDEOWALL_OFF: 31,          // [PULSE] VideoWallDevice.jsx - Video wall power off
  VIDEOWALL_LAYOUT_FULL: 32,  // [PULSE] VideoWallDevice.jsx - Layout full mode
  VIDEOWALL_LAYOUT_INDIVIDUAL: 33, // [PULSE] VideoWallDevice.jsx - Layout individual mode

  // ============================================
  // DISPLAY 1 CONTROLS
  // [SYNC — echo required]: backend pulses the SAME join back on confirmation.
  // ============================================
  DISPLAY1_ON: 40,            // [PULSE] DisplayDevice.jsx - Display 1 power on
  DISPLAY1_OFF: 41,           // [PULSE] DisplayDevice.jsx - Display 1 power off
  DISPLAY1_HDMI_1: 42,        // [PULSE] DisplayDevice.jsx - Display 1 HDMI-1 input
  DISPLAY1_HDMI_2: 43,        // [PULSE] DisplayDevice.jsx - Display 1 HDMI-2 input

  // ============================================
  // DISPLAY 2 CONTROLS
  // [SYNC — echo required]: backend pulses the SAME join back on confirmation.
  // ============================================
  DISPLAY2_ON: 50,            // [PULSE] DisplayDevice.jsx - Display 2 power on
  DISPLAY2_OFF: 51,           // [PULSE] DisplayDevice.jsx - Display 2 power off
  DISPLAY2_HDMI_1: 52,        // [PULSE] DisplayDevice.jsx - Display 2 HDMI-1 input
  DISPLAY2_HDMI_2: 53,        // [PULSE] DisplayDevice.jsx - Display 2 HDMI-2 input

  // ============================================
  // AUDIO CHANNEL 1 CONTROLS
  // ============================================
  AUDIO_CH1_MUTE: 60,         // [TOGGLE][SYNC — echo required] AudioChannel.jsx - Ch1 speaker (true=on/unmuted, false=off/muted)

  // ============================================
  // AUDIO CHANNEL 2 CONTROLS
  // ============================================
  AUDIO_CH2_MUTE: 70,         // [TOGGLE][SYNC — echo required] AudioChannel.jsx - Ch2 speaker (true=on/unmuted, false=off/muted)

  // ============================================
  // DEVICE STATUS
  // ============================================
  DEVICE_STATUS_REFRESH: 80,  // [PULSE] SettingsPage.jsx - Refresh device status
};

export const ANALOG_JOINS = {
  // ============================================
  // SYSTEM CONTROLS — AUDIO (Sidebar: Presentation / VC) — ported from 17 Pax Boardroom
  // ============================================
  SYSTEM_AUDIO_SWITCHER_LEVEL:     10, // [ANALOG 0-100%] Sidebar/SpeakerControl — Presentation volume
  SYSTEM_AUDIO_FROM_FAR_END_LEVEL: 11, // [ANALOG 0-100%] Sidebar/SpeakerControl — VC volume
  SYSTEM_AUDIO_SWITCHER_MUTE:      15, // [ANALOG 0 or 1] Sidebar/SpeakerControl — Presentation mute
  SYSTEM_AUDIO_FROM_FAR_END_MUTE:  16, // [ANALOG 0 or 1] Sidebar/SpeakerControl — VC mute
  SPEAKER_ON_OFF:                  21, // [LEGACY][ANALOG 0 or 1] SpeakerControl.jsx default powerJoin fallback

  // ============================================
  // LIGHTING POWER (100–102) — 0=OFF, 1=ON
  // ============================================
  LIGHT_CH1_POWER: 100,       // [ANALOG][SYNC — echo required] LightingChannel.jsx - Light 1 power (0=off, 1=on)
  LIGHT_CH2_POWER: 101,       // [ANALOG][SYNC — echo required] LightingChannel.jsx - Light 2 power (0=off, 1=on)
  LIGHT_CH3_POWER: 102,       // [ANALOG][SYNC — echo required] LightingChannel.jsx - Light 3 power (0=off, 1=on)

  // ============================================
  // SPEAKER VOLUME (ANALOG)
  // ============================================
  SPEAKER_VOLUME: 22,         // [ANALOG 0-100%] SpeakerControl.jsx - Master volume level

  // ============================================
  // AUDIO CHANNEL VOLUMES
  // ============================================
  AUDIO_CH1_VOLUME: 63,       // [ANALOG 0-100%][SYNC — echo required] AudioChannel.jsx - Channel 1 volume
  AUDIO_CH2_VOLUME: 73,       // [ANALOG 0-100%][SYNC — echo required] AudioChannel.jsx - Channel 2 volume

  // ============================================
  // LIGHTING BRIGHTNESS (110-112) - 3 CHANNELS
  // ============================================
  LIGHT_CH1_BRIGHTNESS: 110,  // [ANALOG 0-100% -> 0-65535][SYNC — echo required] LightingChannel.jsx - Light 1 brightness
  LIGHT_CH2_BRIGHTNESS: 111,  // [ANALOG 0-100% -> 0-65535][SYNC — echo required] LightingChannel.jsx - Light 2 brightness
  LIGHT_CH3_BRIGHTNESS: 112,  // [ANALOG 0-100% -> 0-65535][SYNC — echo required] LightingChannel.jsx - Light 3 brightness

  // ============================================
  // VC AUDIO MODAL (VC V2) — placeholders, rewire per project
  // ============================================
  VC_PRIMARY_FROM_LEVEL: 200, // [ANALOG 0-100%] VCAudioModal — Codex 1 from far level
  VC_PRIMARY_FROM_ONOFF: 201, // [ANALOG 0/1]    VCAudioModal — Codex 1 from far on/off
  VC_PRIMARY_TO_LEVEL:   202, // [ANALOG 0-100%] VCAudioModal — Codex 1 to far level
  VC_PRIMARY_TO_ONOFF:   203, // [ANALOG 0/1]    VCAudioModal — Codex 1 to far on/off
  VC_BACKUP_FROM_LEVEL:  204, // [ANALOG 0-100%] VCAudioModal — Codex 2 from far level
  VC_BACKUP_FROM_ONOFF:  205, // [ANALOG 0/1]    VCAudioModal — Codex 2 from far on/off
  VC_BACKUP_TO_LEVEL:    206, // [ANALOG 0-100%] VCAudioModal — Codex 2 to far level
  VC_BACKUP_TO_ONOFF:    207, // [ANALOG 0/1]    VCAudioModal — Codex 2 to far on/off
  VC_USB_FROM_LEVEL:     208, // [ANALOG 0-100%] VCAudioModal — USB Audio from far level
  VC_USB_FROM_ONOFF:     209, // [ANALOG 0/1]    VCAudioModal — USB Audio from far on/off
  VC_USB_TO_LEVEL:       210, // [ANALOG 0-100%] VCAudioModal — USB Audio to far level
  VC_USB_TO_ONOFF:       211, // [ANALOG 0/1]    VCAudioModal — USB Audio to far on/off
};

export const SERIAL_JOINS = {
  // ============================================
  // AV MATRIX
  // ============================================
  AVMATRIX_ROUTING: 231,    // [SERIAL][SYNC — echo required] AVMatrixPage.jsx - Format: "input:output" (1-based), e.g. "1:2"

  // ============================================
  // DEVICE STATUS
  // ============================================
  DEVICE_STATUS_LIST: 232,  // [SERIAL JSON] DeviceStatusPage.jsx - Device status array

  // ============================================
  // SETTINGS DEBUG SERIAL CONSOLE
  // ============================================
  SETTINGS_SERIAL_CONSOLE: 233,  // [SERIAL] SettingsPage.jsx - bidirectional string debug console
};

# Developer Guide

Onboarding reference for the AV Control Panel — React + Crestron WebXPanel. Assumes you know React; explains the Crestron-specific bits.

---

## 1. WebXPanel boot (`src/main.jsx`)

`main.jsx` runs **before** React mounts. Do not modify it. It does five load-bearing things in order:

1. Extracts `WebXPanel`, `isActive`, `WebXPanelEvents` from `@crestron/ch5-webxpanel` and `CrComLib` from `@crestron/ch5-crcomlib` (the latter has three possible export shapes — the fallback chain handles all of them).
2. **Attaches `window.CrComLib` + four `bridgeReceive*FromNative` functions.** These globals are MANDATORY for Crestron ONE mobile and native containers — the native bridge writes join values by calling those exact functions on `window`. Missing them = silent receive failure.
3. Branches on environment: dev (`127.0.0.1` / `localhost:3000` / `file:`) → skip WebXPanel init; container app → skip; production → call `WebXPanel.initialize({ipId: '0x03', domain: '*'})` with a 10-second timeout that resolves anyway so the app boots into an error screen rather than a white screen.
4. Gates `ReactDOM.createRoot().render(<App/>)` behind `await initializeWebXPanelAsync()` — React mounts AFTER `window.CrComLib` exists.
5. Wraps the bootstrap in `DOMContentLoaded` so it can't race the DOM.

If you change anything here, you break joins on at least one deploy target. Don't.

`ErrorBoundary` wraps the whole app in `App.jsx` and catches render-phase exceptions, displaying the stack on-screen + a "Restart" button — this is your only diagnostic surface on a deployed touch panel since there's no DevTools. Don't remove it.

---

## 2. Frontend-first architecture (the guiding principle)

**The UI owns its state. The backend is a transport.**

- Local UI state (mute, brightness, selected input, slider position, page) lives in React `useState` and persists via `safeStorage` (Section 3).
- Sends are **optimistic**: `setState(newValue)` first, then `publish(...)`. Panel feels instant.
- We never wait for a backend echo to update the UI.
- External overrides still work: the subscription handler updates React state when an external SIMPL change arrives. Both directions function.
- Clearing/resetting state (shutdown, "back to main") is a frontend operation against `safeStorage` and React state — no backend round-trip required.

Why: AV panels must stay responsive when the processor is busy, disconnected, or rebooting. Frontend-first means the operator never sees a dead UI.

---

## 3. `safeStorage` utility (`src/utils/safeStorage.js`)

Drop-in wrapper around `localStorage` / `sessionStorage` with an in-memory `Map`-backed fallback for Crestron panels that don't expose Web Storage APIs.

```js
import { safeSessionStorage } from '../../utils/safeStorage';

// Read with default
const [brightness, setBrightness] = useState(() => {
  const saved = safeSessionStorage.getItem('light_ch1_brightness');
  return saved !== null ? parseInt(saved, 10) : 50;
});

// Persist on change
useEffect(() => {
  safeSessionStorage.setItem('light_ch1_brightness', String(brightness));
}, [brightness]);

// Clear (e.g. on shutdown)
safeSessionStorage.removeItem('light_ch1_brightness');
```

Use `safeSessionStorage` for per-launch UI state (default). Use `safeLocalStorage` for things that survive a panel reboot (theme, language).

**Always import from `safeStorage`** in new code. Older components (`AudioChannel`, `DisplayDevice`, `AVMatrixPage`, `AudioContext`) call raw `sessionStorage` directly — they work on web/dev but would crash on a panel without Web Storage. Migrating them is a follow-up.

API matches Web Storage: `getItem(key)`, `setItem(key, val)`, `removeItem(key)`, `clear()`, `length`, `key(i)`.

---

## 4. Adding a new device

1. Pick join numbers (see Section 7) and add them to `src/crestron/joins.js` under `DIGITAL_JOINS`, `ANALOG_JOINS`, or `SERIAL_JOINS` with a `[TAG]` comment.
2. Create the component under `src/components/devices/<DeviceName>.jsx`.
3. Import the hooks you need:
   ```js
   import { useDigitalJoin, useAnalogJoin, useSerialJoin, useObjectJoin } from '../../hooks/useJoin';
   import { DIGITAL_JOINS, ANALOG_JOINS } from '../../crestron/joins';
   import { safeSessionStorage } from '../../utils/safeStorage';
   ```
4. Hold UI state in `useState` with `safeSessionStorage` persistence. Use the established patterns from `AudioChannel.jsx` (audio device) or `LightingChannel.jsx` (lighting device).
5. Wrap rendering in `<Card>` from `../ui/Card` for consistency.

---

## 5. Creating or importing a page version (library model)

This project is now a **browsable Theme Component Library**, not a fixed set of routes. Pages are versioned per page type (Presentation, System Controls, VC, Audio Controls, AV Matrix, Camera Controls, Display, Video Wall, Device Status, Lighting) and **auto-discovered** — there is no manual page registration or navbar editing. Full detail: [`THEME_LIB_GUIDE.md`](./THEME_LIB_GUIDE.md).

1. File goes in `src/pages/<TypeId>V<n>.jsx` (e.g. `PresentationV4.jsx`) — `TypeId` must match an `id` in `PAGE_TYPES` at the top of `src/pages/catalog.js`. A page with its own co-located subpage folder (rare — only when genuinely needed, e.g. `vc/`, `system/`) goes in as `<TypeId>V<n>/index.jsx` + a renamed subfolder (`vcV3/`, `systemV3/`, …) instead.
2. `src/pages/catalog.js` finds it automatically via `import.meta.glob("./*[0-9].jsx")` (+ the `/index.jsx` variant) — **nothing to register, no route to add, no navbar button to write.** It appears as a new `V<n>` button under its page type in the Main page browser.
3. For each component the page imports: reuse the base component if it exists and matches; add it once to base if base lacks it entirely (room-unique); fork it as `<Name>V<n>.jsx` **only if a direct diff against existing forks of that component shows real divergence** (different props, different behavior, different join wiring) — not just reformatting. See [`THEME_LIB_GUIDE.md`](./THEME_LIB_GUIDE.md) for the full rule and the mistakes already made (and corrected) by skipping this diff step.
4. `npm run build` to confirm imports resolve, then diff the rendered page against its source room app at desktop + ipad.

**Importing a page from another project**: copy the file in, then prune any imports that don't exist here (framer-motion is NOT in this project — strip it). Replace project-specific UI primitives with ours (`Button`, `Card`, `VolumeSlider`). Replace raw `sessionStorage` with `safeSessionStorage`. Convert any direct `window.CrComLib` calls to the appropriate `useDigitalJoin / useAnalogJoin / useSerialJoin / useObjectJoin` hook unless you have a specific reason to keep it raw. `main.jsx` and `hooks/useJoin.js` are never copied or edited — always the base's.

---

## 6. The Navbar (contextual, not manually edited)

`src/components/layout/Navbar.jsx` has no hardcoded per-page buttons anymore. It reads the current route and renders one of three states:
- **On `/main-page`** (the library browser): just a title.
- **On `/view/:typeId/:version`**: a Back-to-Library button + that page type's `V1 V2 V3…` buttons, generated from `getVersions(typeId)` in `catalog.js` — adding a new versioned page file is enough to make its button appear, no Navbar edit needed.
- **On `/settings`**: a Back-to-Library button + "Settings" title.

The only fixed, non-contextual buttons are on the right: Info, the Settings gear (global shell utility, not a library page), and Shutdown.

---

## 7. Join numbers (`src/crestron/joins.js`)

Three exports, grouped by device, tagged by type:

| Tag | Meaning |
|---|---|
| `[PULSE]` | Send a momentary 100ms `true → false` |
| `[TOGGLE]` | Send maintained boolean state |
| `[FEEDBACK]` | Read-only, processor pushes updates |
| `[ANALOG]` | Numeric, 0–65535 on the wire (0–100% in UI) |
| `[SERIAL]` | String/JSON |
| `[OBJECT]` | Object (press-and-hold or Ramp Control Block) |

Always tag a new join. The tag is documentation — the implementation just uses the type prefix (Section 8).

Ranges in current use:
- System: 10–11
- Speaker/Mic: 20–22
- Video Wall: 30–33
- Displays: 40–53
- Audio Channels: 60–73 + 63/73 analog
- Device Status: 80, 232
- Lighting: 100–102 digital, 110–112 analog
- AV Matrix: 500–508 inputs, 550–557 outputs, 231 serial

---

## 8. Choosing join type

**CrComLib type prefixes (verified against [Crestron CH5 docs](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Advanced/Events-Joins-CS.htm)):**

| Type | Prefix | Use for |
|---|---|---|
| Digital | `'b'` or `'boolean'` | Buttons, toggles, on/off, feedback flags |
| Analog | `'n'` or `'numeric'` or `'number'` | Sliders, levels, brightness, volume — 0–65535 on wire |
| Serial | `'s'` or `'string'` | JSON payloads, identifiers, text |
| Object | `'o'` or `'object'` | Press-and-hold, Ramp Control Block |

**CRITICAL: subscribe AND publish must use the SAME prefix on a given join.** Subscribing to `'a'` while publishing to `'n'` (a real bug we fixed) means feedback is silently dropped.

`'a'` is NOT a documented prefix. Use `'n'` for analog.

---

## 9. Dynamic UI from joins

When you have N devices with parallel structure, declare them as a config array and `.map()`:

```jsx
const LIGHT_CHANNELS = [
  { id: 1, label: 'Ceiling',  brightnessJoin: ANALOG_JOINS.LIGHT_CH1_BRIGHTNESS, powerJoin: DIGITAL_JOINS.LIGHT_CH1_POWER },
  { id: 2, label: 'Accent',   brightnessJoin: ANALOG_JOINS.LIGHT_CH2_BRIGHTNESS, powerJoin: DIGITAL_JOINS.LIGHT_CH2_POWER },
  { id: 3, label: 'Pendant',  brightnessJoin: ANALOG_JOINS.LIGHT_CH3_BRIGHTNESS, powerJoin: DIGITAL_JOINS.LIGHT_CH3_POWER },
];

{LIGHT_CHANNELS.map(c => (
  <LightingChannel key={c.id} {...c} />
))}
```

Adding a 4th channel is one line in the config plus three lines in `joins.js`. See `src/pages/LightingV1.jsx` for the full pattern.

---

## 10. Object joins in practice

The `'o'` type carries arbitrary objects. Two canonical Crestron patterns the project supports via `useObjectJoin`:

### 10a. Press-and-hold (publish `'o'`)

From [Events-Joins-CS](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Advanced/Events-Joins-CS.htm). Holding a button auto-repeats:

```jsx
const [, sendVolHold] = useObjectJoin(DIGITAL_JOINS.VOL_UP_HOLD);

<button
  onMouseDown={() => sendVolHold({ repeatdigital: true })}
  onMouseUp={() =>   sendVolHold({ repeatdigital: false })}
  onTouchStart={() => sendVolHold({ repeatdigital: true })}
  onTouchEnd={() =>   sendVolHold({ repeatdigital: false })}
>
  Vol +
</button>
```

The processor treats each pulse as a separate button press, so volume steps repeatedly while held.

### 10b. Ramp Control Block (subscribe `'o'`)

From [Joins-Received-CS](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Advanced/Joins-Received-CS.htm). When the processor ramps an analog value, it emits `{ rcb: { time, value, startt?, startv? } }`:

```jsx
const [rcbState] = useObjectJoin(ANALOG_JOINS.LIGHT_CH1_RAMP);

const transitionMs = rcbState?.rcb?.time ?? 0;
const targetPct = rcbState?.rcb?.value != null
  ? rcbState.rcb.value / 655.35
  : currentBrightness;

<div style={{
  transition: `transform ${transitionMs}ms linear`,
  transform: `scaleY(${targetPct / 100})`,
}}>
  {/* animated lighting fill */}
</div>
```

Use `time` (ms) to drive a CSS transition that matches the processor's actual ramp duration. Canonical for dimming, motorized shades, amplifier sweeps.

**Status in this project:** `useObjectJoin` is implemented and ready. Not wired into Lighting or AV Matrix by default — requires a matching backend join. Add the join number to `joins.js` under the appropriate section and call the hook from the consumer.

---

## 11. Useful logs on a deployed panel

All four hooks emit console logs with emoji prefixes:

- `📡 Subscribing to <type> join <N>` — at effect mount
- `📥 <type> join <N> received: <value>` — every incoming value
- `📤 Setting/sending <type> join <N> to: <value>` — every outbound publish
- `🔌 Unsubscribed from <type> join <N>` — at effect cleanup

The Settings page Debug Panel tabs (Device List / Heartbeat / Viewport / VC Sim) surface these in-panel since there's no DevTools on touch hardware.

---

## 12. Quick reference: file map

```
src/
  main.jsx                              [DO NOT MODIFY] — Crestron boot
  App.jsx                               — routes + ProcessorConnectionProvider
  components/
    ErrorBoundary.jsx                   [DO NOT MODIFY] — render-error fallback
    layout/Navbar.jsx                   — contextual top nav (library title / version buttons / settings)
    devices/
      AudioChannel.jsx                  — audio device pattern
      LightingChannel.jsx               — lighting device pattern
      SpeakerControl.jsx, DisplayDevice.jsx, VideoWallDevice.jsx
    ui/
      LevelSlider.jsx                   — shared production slider (audio + lighting)
      Button.jsx, Card.jsx, Modal.jsx, Select.jsx, Toggle.jsx, Toast.jsx
  context/
    ProcessorConnectionContext.jsx      — owns CrComLib + heartbeat + subscribe/publish
    AudioContext.jsx                    — shared audio state
  crestron/
    joins.js                            — all join numbers
    webxpanel.js                        — WebXPanel status helper
  hooks/
    useJoin.js                          — useDigital/useAnalog/useSerial/useObject + helpers
  pages/
    catalog.js                           — auto-discovers <TypeId>V<n>.jsx via import.meta.glob
    LandingPage, MainPage (library browser), SettingsPage
    <TypeId>V<n>.jsx                     — one file per page version, e.g. PresentationV1.jsx
  utils/
    safeStorage.js                      — Web Storage with in-memory fallback
    crestronInitManager.js              — boot state machine
    audioGroupManager.js                — audio group helpers
```

# CHANGES — Production Pass (2026-05-28)

Multi-part hardening + feature pass for the AV Control Panel. All changes verified against official Crestron CH5 documentation and the real codebase before implementation.

> **Hard constraints respected:** `src/main.jsx` and `src/components/ErrorBoundary.jsx` were NOT modified (load-bearing files per user). `src/pages/SettingsPage.jsx` was preserved 100% — only its route binding changed.

---

## Files modified (8)

### `src/App.jsx`
- Removed `import DeviceStatusPage`; added `import LightingControlsPage` and `import SettingsPage`.
- Added `import { ProcessorConnectionProvider } from './context/ProcessorConnectionContext'` and `import { CallProvider } from './context/CallContext'`.
- Wrapped the app tree with `<ProcessorConnectionProvider><CallProvider>` between `<ErrorBoundary>` and `<MemoryRouter>` — required so the new context-backed join hooks can subscribe/publish, and so SettingsPage's `useCall()` works.
- `showNavbar` array: `/device-status` → `/settings`, added `/lighting`.
- `showSidebar` array: same updates.
- Routes: removed `/device-status` → `<DeviceStatusPage/>`, added `/lighting` → `<LightingControlsPage/>` and `/settings` → `<SettingsPage/>`.

### `src/components/layout/Navbar.jsx`
- Imports: dropped `Monitor`, added `Lightbulb` and `Settings as SettingsIcon`.
- `isDeviceStatusPage` → replaced with `isLightingPage` and `isSettingsPage`.
- **Center section:** Device Status button → Lighting button (Lightbulb icon, navigates to `/lighting`).
- **Right section:** new icon-only Settings button (SettingsIcon, navigates to `/settings`, `title="Settings"`, no text label) inserted between Info and Shutdown.
- Final layout: Center = AV Matrix · Audio Controls · Lighting; Right = Back (conditional) · Info · ⚙ Settings · Shutdown.

### `src/hooks/useJoin.js` (full rewrite)
- All hooks now consume `useProcessorConnection()` from the context instead of calling `window.CrComLib` directly.
- **Stale-closure fix:** every hook stores its setter/transform/callback in a `useRef` updated each render. The subscription callback reads from the ref. Pattern verified against React community sources; previously only `useSerialJoinCallback` did this.
- **Subscription IDs captured + passed to unsubscribe** on cleanup — the old hooks did not, which could clobber other subscribers on shared joins.
- `useDigitalJoin(joinNumber)` — returns `[state, toggle, setDigital]`. Subscribe `'b'`, publish `'b'`. ✅
- `useAnalogJoin(joinNumber, initialValue, sendTransform?, receiveTransform?)` — **4-arg signature restored** so consumers can scale 0–100 ↔ 0–65535. Subscribe `'n'`, publish `'n'`. **Fixes the silent-receive bug**: old hook subscribed `'a'` and published `'n'`, so feedback was dropped.
- `useSerialJoin(joinNumber, initialValue)` — returns `[text, sendText]`. Subscribe `'s'`, publish `'s'`. ✅
- `useObjectJoin(joinNumber)` — **NEW.** Returns `[value, sendObject]`. Subscribe `'o'`, publish `'o'`. Covers Crestron's two object-join patterns: press-and-hold (`{repeatdigital}`) and Ramp Control Block (`{rcb: {time, value}}`).
- `useSerialJoinCallback(joinNumber, callback)` — kept (now also goes through context).
- `useSystemStatus()` and `useCrestronConnection()` — unchanged.
- **Public API of the existing three hooks preserved** — all existing consumers (`SpeakerControl`, `AudioChannel`, `DisplayDevice`, `VideoWallDevice`, `LandingPage`, `ShutdownModal`, `AVMatrixPage`, `SettingsPage`) work without changes.

### `src/context/ProcessorConnectionContext.jsx` (extended)
- Heartbeat behavior preserved (10s ping on `SYSTEM_HEARTBEAT_SEND`, listen on `SYSTEM_HEARTBEAT_RECEIVE`, 2-miss timeout = DISCONNECTED).
- **New: handles the CrComLib race condition.** Provider polls `window.CrComLib` every 200ms for up to 10s on mount. When located, stores it in `crRef.current` and sets `isReady=true`. Heartbeat + hook subscriptions are gated on `isReady`.
- **New exposed methods** via context value (all wrapped in `useCallback` for stable identity):
  - `subscribe(type, joinNumber, callback)` → returns subId
  - `unsubscribe(type, joinNumber, subId)`
  - `publish(type, joinNumber, value)`
  - `isReady: boolean`
- All four CrComLib prefixes supported: `b / n / s / o`.

### `src/crestron/joins.js` (additive)
- Added lighting joins:
  - `DIGITAL_JOINS.LIGHT_CH1_POWER = 100`, `LIGHT_CH2_POWER = 101`, `LIGHT_CH3_POWER = 102` `[TOGGLE]`
  - `ANALOG_JOINS.LIGHT_CH1_BRIGHTNESS = 110`, `LIGHT_CH2_BRIGHTNESS = 111`, `LIGHT_CH3_BRIGHTNESS = 112` `[ANALOG 0-100% → 0-65535]`
- Updated `DEVICE_STATUS_REFRESH` comment from `DeviceStatusPage.jsx` to `SettingsPage.jsx`.

### `src/components/devices/AudioChannel.jsx`
- `VolumeSlider` import → `LevelSlider`.
- Slider usage: added `colorScheme="audio"` (preserves the green→yellow→red gradient bit-for-bit).
- All other behavior unchanged.

### `src/components/devices/SpeakerControl.jsx`
- `VolumeSlider` import → `LevelSlider`.
- Slider usage: added `colorScheme="audio"`.
- All other behavior unchanged.

### `package.json` (additive)
- Added `deploy:touchscreen` (`-t touchscreen`) + `deploytouchscreen:onestep`.
- Added `deploy:controlsystem` (`-t controlsystem`) + `deploycontrolsystem:onestep`.
- All target `10.1.1.40` for parity with existing scripts. `webxpanel` was NOT added — it's not a valid CH5 CLI target (verified against Crestron docs).

---

## Files added (6)

### `src/components/ui/LevelSlider.jsx`
Consolidated production slider replacing `VolumeSlider`. Same `onChange` / `onChangeComplete` backend-aware API (per-tick UI updates, single send on release). New `colorScheme` prop:
- `"audio"` — green/yellow/red gradient (existing audio look)
- `"lighting"` — amber gradient
- `"default"` — solid primary

Used by AudioChannel, SpeakerControl, and the new LightingChannel.

### `src/components/devices/LightingChannel.jsx`
Single-light card with brightness slider + power toggle. Mirrors AudioChannel's pattern (separate power button beside slider, not integrated). Uses `useAnalogJoin` with 0–100 ↔ 0–65535 transforms and `useDigitalJoin` for power. State persisted via `safeSessionStorage` so navigation doesn't reset the UI.

### `src/pages/LightingControlsPage.jsx`
Lighting page with 3 channels in a responsive grid. Channels declared as a config array (`LIGHT_CHANNELS`) so the page scales by adding entries — demonstrates the dynamic-render pattern. Mirrors `AudioControlsPage` layout and theme tokens.

### `docs/DEVELOPER_GUIDE.md`
Onboarding reference for new developers. Sections cover: WebXPanel boot, frontend-first architecture, `safeStorage`, adding a device/page/navbar item, join number conventions, type-prefix rules, dynamic rendering, object joins (press-and-hold + RCB), useful console logs, file map.

### `docs/DEPLOYMENT.md`
CLI deployment reference. Covers prerequisites, valid `-t` targets per official Crestron docs (with the explicit note that `webxpanel` is NOT a target — `web` is the WebXPanel deploy), one-step scripts, individual scripts, troubleshooting, and links to every Crestron doc consulted.

### `src/context/CallContext.jsx`
Minimal context for `SettingsPage`'s "VC Sim" debug tab. SettingsPage imported `useCall` from `'../context/CallContext'` but the file didn't exist — broke the build the moment SettingsPage entered the live route tree. Created with `incomingVCCall: {isActive, callerName, timestamp}` + `startIncomingVCCall(name)` + `endIncomingVCCall()` (purely frontend state, no backend). `CallProvider` wired in `App.jsx` inside `ProcessorConnectionProvider`.

### `CHANGES.md`
This file.

---

## Files deleted (10)

Duplicate / backup files:
- `src/pages/DeviceStatusPage_without_footer.jsx`
- `src/pages/MainPage copy.jsx`
- `src/pages/AVMatrixPage copy.jsx`
- `src/pages/AVMatrixPage copy 2.jsx`
- `src/crestron/joins copy.js`
- `src/crestron/joins copy 2.js`
- `src/components/devices/DisplayDevice copy.jsx`
- `src/components/devices/VideoWallDevice copy.jsx`

Replaced files:
- `src/pages/DeviceStatusPage.jsx` — replaced by SettingsPage at `/settings`
- `src/components/ui/VolumeSlider.jsx` — replaced by LevelSlider

---

## Files locked / not modified

- `src/main.jsx` — load-bearing boot order (env detection → `window.CrComLib` + bridge attachment → `WebXPanel.initialize` → gated React render). Verified untouched.
- `src/components/ErrorBoundary.jsx` — already wrapped at `App.jsx:177-181`. Catches render-phase exceptions, shows the stack on-screen, recovers via hard `window.location.href = '/'` to re-run the WebXPanel handshake. Verified untouched.
- `src/pages/SettingsPage.jsx` — preserved 100%. Only its route binding changed (from being unreached to mounting at `/settings`). All four debug panel tabs (Device List / Heartbeat / Viewport / VC Sim) intact.

---

## Files kept as reference (not imported by live code)

- `src/components/devices/LightsDevice.jsx`
- `src/components/ui/LightSlider.jsx`

These are framer-motion + dark-amber lighting components from another project, kept per user direction. They are not in the production route tree.

`src/components/ui/Slider.jsx` is also unused (no imports anywhere) but is a small harmless project primitive — left alone.

---

## Verified findings

| Question | Source | Resolution |
|---|---|---|
| Is `'a'` a valid CrComLib prefix? | [Crestron Events-Joins-CS](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Advanced/Events-Joins-CS.htm), [Joins-Received-CS](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Advanced/Joins-Received-CS.htm) | NO. Valid analog prefixes are `'n'`, `'numeric'`, `'number'`. Bug fixed. |
| Is `webxpanel` a valid `-t` target? | [Crestron UI-CH5-Archives](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/UI-CH5-Archives.htm), [@crestron/ch5-utilities-cli](https://www.npmjs.com/package/@crestron/ch5-utilities-cli) | NO. Valid targets: `web`, `mobile`, `touchscreen`, `controlsystem`. Plan corrected to drop `webxpanel`. |
| Does subscribe/publish prefix have to match? | Same Crestron docs (all examples use matching prefixes) | Yes — implicit requirement. Every hook now uses the same prefix on both sides. |
| Is `useRef` the right stale-closure fix? | [Peter Kellner — useEffectEvent vs useRef](https://peterkellner.net/2026/01/09/understanding-react-useeffectevent-vs-useeffect/), [CoreUI — Fix Stale Closures](https://coreui.io/answers/how-to-fix-stale-closures-in-react-hooks/), [4markdown — React useEffectEvent](https://4markdown.com/react-useeffectevent-a-new-dimension-for-reusable-hooks/) | Yes. React 19.2's `useEffectEvent` is the modern equivalent; project is on React 18.3.1, so `useRef` is the correct tool. Pattern already proven in this codebase at `useSerialJoinCallback`. |
| Should we keep LightSlider or VolumeSlider, or consolidate? | Real codebase audit (grep of imports) | Consolidate. VolumeSlider had 2 production consumers (AudioChannel, SpeakerControl), LightSlider had 0 in live code. Promoted VolumeSlider's design into `LevelSlider` with a `colorScheme` prop. |

---

## Assumptions Log

- **Power join treated as `[TOGGLE]`** in `joins.js` comments for lighting (sends maintained boolean). If the backend expects momentary pulses, `LightingChannel`'s `handlePowerToggle` already pulses (sets true then false after 100ms) — works either way. Tag the join `[PULSE]` if pulse semantics are confirmed.
- **`controlsystem` script behavior** — included per user request, documented in `DEPLOYMENT.md` as functionally equivalent to `web` for WebXPanel use, based on Crestron docs saying both target the control system for HTML5 Web XPanel. Not tested against a real processor in this pass.
- **`mobile` deploy target** — Crestron docs explicitly mark this as "coming soon" but the user has been using `deploy:mobile` in practice. Kept the script as-is.
- **Migration of legacy raw `sessionStorage` callers** — `AudioChannel`, `DisplayDevice`, `AVMatrixPage`, `AudioContext` still use raw `sessionStorage` (work on web/dev but would crash on panels without Web Storage). Flagged as a follow-up in `DEVELOPER_GUIDE.md` — out of scope for this pass to keep changes surgical.
- **Backend `ch5-react.ch5z` filename** — the new deploy scripts reuse this name. If you rename the archive in `build:archive`, update all four deploy scripts.
- **Light channel labels** — `Ceiling / Accent / Pendant` are placeholder demo names. Edit `LIGHT_CHANNELS` in `LightingControlsPage.jsx` for the real room.

---

## Remaining risks / follow-ups

1. **First-time backend wiring for lighting joins (100–102, 110–112) on the processor side** — these joins are now declared in the frontend but the SIMPL Windows / processor program needs matching definitions.
2. **`AVMatrixPage` and `AudioChannel` still call raw `sessionStorage`** — migrate to `safeSessionStorage` when convenient.
3. **`useObjectJoin` is implemented but not wired anywhere** — ready for press-and-hold (vol up/down) and Ramp Control Block (lighting fade animation) when the backend supports them.
4. **`Slider.jsx` is unused** — could be deleted in a future cleanup pass.

---

## Verification (run before demo)

```bash
npm run lint              # must pass
npm run build             # must succeed with no missing-import warnings
npm run dev               # open in browser
```

Smoke-test:
- Landing → Enter → Main page loads with new Navbar.
- Center nav: AV Matrix · Audio Controls · Lighting (all reachable). Right: Back · Info · ⚙ Settings · Shutdown.
- Click ⚙ Settings (gear) → full Settings page with debug panel (Device List / Heartbeat / Viewport / VC Sim tabs).
- Click Lighting → 3 channel cards, sliders drag smoothly, power toggles persist across nav.
- Audio Controls + AV Matrix still work unchanged.
- Console shows `📡 Subscribing` / `📥 received` / `📤 Setting/sending` logs for every join interaction.

For backend-paired verification: from SIMPL Windows force analog 22 to 65535 → Speaker volume hits 100% (proves the `'n'` subscribe fix). Force digital 100 high → Lighting CH1 Power button reflects the new state.

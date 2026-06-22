# AV Control Panel — Project Overview

Quick-start reference for React developers new to this codebase. For deeper technical detail, see [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md).

---

## What This Project Is

A **touchscreen AV control panel** that runs inside a Crestron WebXPanel container. It controls physical AV equipment in a room — displays, video walls, audio channels, drapes, and lighting — by communicating with a Crestron processor over a WebSocket bridge called CrComLib.

Think of it as a React web app where instead of calling a REST API, you send and receive **join numbers** that map to signals in the Crestron processor program.

---

## Project Stack

| Library / Tool | What it does here |
|---|---|
| **React 18** | UI framework — components, state, hooks |
| **Vite 5** | Build tool — fast dev server + production build |
| **Tailwind CSS 3** | Utility-class styling; custom breakpoint `ipad:` (1180–1280×≤820) |
| **react-router-dom v7** | Page routing via `MemoryRouter` (no browser URL history) |
| **lucide-react** | Icon library — all icons in the UI come from here |
| **@crestron/ch5-webxpanel** | WebXPanel: connects the browser app to the Crestron processor over WebSocket |
| **@crestron/ch5-crcomlib** | CrComLib: the low-level bridge — `subscribeState` / `publishEvent` calls |
| **@crestron/ch5-utilities-cli** | CLI tools — packages the build into a `.ch5z` file for deployment |
| **@dnd-kit** | Drag-and-drop — used in AV Matrix page for routing assignments |

---

## How Data Flows

```
User taps button
       ↓
  Component calls setDigital(true) / setAnalog(50) / sendText("...") via hook
       ↓
  Hook calls context.publish(type, joinNumber, value)
       ↓
  ProcessorConnectionContext calls CrComLib.publishEvent(type, joinNumber, value)
       ↓
  Crestron processor receives the value on that join
       ↓
  Processor logic runs, sends updated state back on the same (or a related) join
       ↓
  CrComLib fires the subscribeState callback
       ↓
  Hook callback calls setState(newValue) → React re-renders → UI updates
```

**Key point:** Sends are *optimistic* — the UI updates immediately on tap, before the processor confirms. When the processor echoes back, the hook updates again. This makes the UI feel instant.

---

## Join Types

Crestron uses "joins" — numbered signals between the panel and the processor. There are four types:

| Type | CrComLib prefix | Value | Example in this project |
|---|---|---|---|
| **Digital** | `'b'` | true / false | Button presses, on/off toggles |
| **Analog** | `'n'` | 0 – 65535 | Volume slider, light brightness, drape position |
| **Serial** | `'s'` | string | AV matrix routing JSON, device status list |
| **Object** | `'o'` | `{repeatdigital}` or `{rcb:{...}}` | Press-and-hold buttons, ramp control |

All join numbers for this project are defined in `src/crestron/joins.js`.

**Important:** Use the same join type prefix for both subscribe and publish on any given join — mixing types causes CrComLib to silently drop the message.

---

## Custom Hooks

These are the hooks you'll use most often when adding device controls:

| Hook | What it returns | Use it when |
|---|---|---|
| `useDigitalJoin(join)` | `[state, toggle, setDigital]` | Button that sends a boolean or 100ms pulse |
| `useAnalogJoin(join, init)` | `[value, setValue]` | Slider, level control, receiving position feedback |
| `useSerialJoin(join)` | `[text, sendText]` | Sending/receiving a string or JSON command |
| `useSerialJoinCallback(join, cb)` | (none — fires callback) | Receiving serial data without maintaining state |
| `useProcessorConnection()` | `{isConnected, subscribe, publish, ...}` | Reading connection status; the context itself |
| `useAudioContext()` | `{masterMicOn, setMasterMicOn}` | Mic state shared across all pages |

### Built-in React hooks used in this project

- `useState` — local component state (on/off, slider value, etc.)
- `useEffect` — subscribe/unsubscribe on mount/unmount; persist state to sessionStorage
- `useRef` — buffer refs (chunked serial data), stale-closure fix in hook subscriptions
- `useCallback` — stable function references in hooks to avoid re-subscribing on every render
- `useContext` — consume ProcessorConnectionContext and AudioContext

---

## The 100ms Pulse Pattern

Crestron digital joins are often triggered by a *momentary* pulse — set true, wait 100ms, set false. This is how physical button presses work in Crestron SIMPL programs.

```js
// Send a 100ms digital pulse to join 200
const [, , setDigital] = useDigitalJoin(200);

setDigital(true);
setTimeout(() => setDigital(false), 100);
```

All device components in this project use this pattern for power buttons, shade controls, and input selections.

---

## Stale Closure Bug — Simple Explanation

**What it is:** A function "remembers" the values that existed when it was created. If you create a function inside a `useEffect` (like a CrComLib subscription callback), it captures the state values at that moment. Later, when the processor sends a value and the callback fires, it still sees the *old* captured state — not the current one. This is a stale closure.

**Why subscriptions are vulnerable:** The subscription callback is created once when the component mounts. It runs later when data arrives. By then, state has changed — but the callback doesn't know.

**How this project avoids it:** Every hook in `useJoin.js` stores the latest setter or callback in a `useRef`. The subscription callback reads from the ref instead of capturing the value directly:

```js
const stateRef = useRef(state);
stateRef.current = state; // updated every render

// Subscription callback reads from ref — always gets latest value
const subId = subscribe('b', joinNumber, (value) => {
  setState(Boolean(value)); // setState is stable — no stale closure issue
});
```

This is the standard React 18 pattern for subscriptions that need current state without re-subscribing on every render.

---

## Why This Architecture

**Single CrComLib owner (`ProcessorConnectionContext`):**
CrComLib is a global singleton. If two parts of the app initialize it separately, joins stop working. The context owns the single instance and exposes `subscribe` / `publish` / `isReady` to all hooks.

**Custom join hooks:**
Each page and component uses `useDigitalJoin`, `useAnalogJoin`, etc. instead of calling CrComLib directly. This keeps join wiring consistent, testable, and decoupled from the transport layer.

**`useRef` for callbacks:**
Prevents stale closure bugs (see above). All hooks in `useJoin.js` use this pattern.

**Environment detection (in `main.jsx`):**
- `localhost` / `127.0.0.1` → skip WebXPanel init (dev browser)
- Crestron container app → skip init (bridge is already provided by the native shell)
- Production → call `WebXPanel.initialize(...)` to connect to the processor

**Do not modify `src/main.jsx`** — it wires all three environments. Breaking it breaks the app on at least one deploy target.

---

## SessionStorage Persistence

Components persist their UI state (slider value, power state, selected input) to `sessionStorage`. This means the panel survives a page refresh without losing its last-known state, even if the processor has not sent a fresh update yet.

State is restored on mount (via `useState` initializer) and saved via `useEffect` whenever it changes.

---

## Deploy Commands

```bash
npm run dev                    # Local dev server (browser, no Crestron connection)
npm run build                  # Production build → dist/
npm run build:archive          # Package dist/ → ch5-react.ch5z
npm run deploy                 # Push .ch5z to panel at 10.1.1.40 (web target)
npm run deploy:onestep         # build + archive + deploy in one command
npm run deploy:touchscreen     # deploy to touchscreen target
npm run deploy:controlsystem   # deploy to control system target
```

---

## Key Files at a Glance

| File | Purpose |
|---|---|
| `src/main.jsx` | Bootstrap — do not modify |
| `src/App.jsx` | Routing, layout, page registration |
| `src/crestron/joins.js` | All join number definitions |
| `src/hooks/useJoin.js` | useDigitalJoin, useAnalogJoin, useSerialJoin, etc. |
| `src/context/ProcessorConnectionContext.jsx` | CrComLib owner, heartbeat, subscribe/publish |
| `src/context/AudioContext.jsx` | Global mic state shared across pages |
| `src/components/layout/Navbar.jsx` | Top navigation bar — contextual: library title + version buttons when previewing a page type, gear icon to Settings |
| `src/pages/catalog.js` | Auto-discovers page versions (`import.meta.glob`) — no manual registry |
| `src/pages/` | One file per page version, named `<TypeId>V<n>.jsx` |
| `src/components/devices/` | Reusable device control components |
| `src/components/ui/` | Generic UI primitives (Button, Card, Modal, etc.) |

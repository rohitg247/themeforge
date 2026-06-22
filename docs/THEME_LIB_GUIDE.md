# Theme Component Library — Developer Guide

> **Updated:** 2026-06-22 · See also [`plan.md`](./plan.md) · [`changes.md`](./changes.md) · [`summaryhandoff.md`](./summaryhandoff.md)

This base project is a **browsable library of Crestron touch-panel page designs**. Every page type (Presentation, System Controls, VC, Audio Controls, AV Matrix, Camera, Display, Video Wall, Device Status, Lighting) has one or more **versions** taken from real room projects. Browse them, pick one, and copy it into your own project.

---

## How to browse
1. `npm run dev` → open the app → **Enter Control System** (landing) → the **Main page is the Library Browser**.
2. Each **card** = a page type, showing how many versions exist (e.g. "Presentation — 3 versions").
3. Click a card → the **navbar** shows that type's version buttons **`V1 V2 V3 …`** + **Back to Library**.
4. Click a version to preview it. Switch themes anytime with **Alt+1/2/3/4**.

## How the catalog works (no manual registry)
- `src/pages/catalog.js` auto-discovers pages with `import.meta.glob`. **Drop a correctly-named file in `src/pages/` and it appears automatically.**
- Naming: **`<TypeId>V<n>.jsx`** (e.g. `PresentationV5.jsx`). `TypeId` must match an `id` in `PAGE_TYPES` (top of `catalog.js`).
- A page that needs its own **subpage folder** is added as **`<TypeId>V<n>/index.jsx`** + its subfolder (e.g. `SystemControlsV2/` … actually subpages live in sibling folders like `systemV2/` — see existing examples).
- The 10 page-type cards (label + icon) are defined in `PAGE_TYPES` in `catalog.js`. Add a new page type there if needed.

---

## Architecture rules (how versions share code)

**Base is the single source of truth. Reuse it; only fork what genuinely differs.**

| Thing | Rule |
|---|---|
| `main.jsx`, `hooks/useJoin.js`, `utils/*`, `crestron/joins.js`, React **contexts** | **Always reused from base, never edited, never duplicated.** |
| **UI primitives** (`Button`, `Card`, `Toggle`, `Toast`) | Reused from base (room diffs were just formatting / removed `touchPanel:` classes). |
| **Room-unique** components the base lacked (`Dialer`, `VerticalButtonVolume`, `DisplayHeroControl`, `PinModal`, `useChunkedSerialJson`, the `vc/` modals) | **Added once to base** as shared primitives. |
| **Genuinely different** components — **device components** (`AudioChannel`, `DisplayDevice`, `VideoWallDevice`), **`DPad`**, **`Dialer`**, and `Modal`/`VolumeSlider` (only inside MC Hall's `vc/` modal set) | Kept as **versioned forks** `<Name>V<n>.jsx` in the same base folder, confirmed via direct diff against each room's actual source (not just visual similarity). The file is version-named but still `export default <Name>`, so the page just does `import DPad from '../components/ui/DPadV2'`. |
| **Joins** (`crestron/joins.js`) | Left as the base's. Pages may reference **undefined** join constants — usually harmless (wire real numbers per project at deploy time). **Exception:** if a component derives a state key from a join constant (e.g. `name + joinNumber`), multiple undefined joins can collide into the same key and visibly merge unrelated UI state — that's a real bug, not a "wire it later" situation. |

**Current forks present (exactly 2 designs each, verified via diff — don't add more without diffing first):**
- `components/ui/DPadV2.jsx` (cross/square design — 17 Pax = MC Hall, byte-identical) vs `components/ui/DPadV3.jsx` (circular-plate design — 21 Pac only; depends on 9 `--color-dpad-*`/`--color-glow-primary` CSS variables in base `global.css`). There is no plain base `DPad.jsx` anymore — it was unused and removed.
- `components/ui/Dialer.jsx` (17 Pax — call-tracking disabled) / `DialerV2.jsx` (MC Hall — call-tracking active, per-digit backend pulses, "Dial"/"Hang Up") / `DialerV3.jsx` (21 Pac + MPR, identical — call-tracking active, visual-only keypad, "Connect"/"Disconnect").
- `components/devices/AudioChannelV2/V3/V4.jsx` — 17 Pax / Indore (21 Pac+MPR, identical) / SOC audio-channel variants.
- `components/devices/DisplayDeviceV2.jsx`, `VideoWallDeviceV2.jsx` — SOC variants.
- `components/vc/VCLeftSidebar.jsx` + `VCLeftSidebarV3.jsx` — MC Hall / Indore.
- `components/ui/ModalV2.jsx` + `VolumeSliderV2.jsx` — MC Hall-specific, used only by `components/vc/*` (MC Hall's VC V2 modal set) so they render with MC Hall's exact look, not base's generic 17-Pax-derived `Modal`/`VolumeSlider`.

---

## Add a new page version (library maintainer)
1. Copy the source page → `src/pages/<TypeId>V<n>.jsx` **verbatim** (or `<TypeId>V<n>/index.jsx` + its subpage folder).
2. For each component it imports:
   - **reuse base** (default — UI primitives, contexts, utils);
   - **add to base** if base lacks it (room-unique → goes in `components/ui|devices|modals/`, `hooks/`, …);
   - **versioned fork** `<Name>V<n>.jsx` only for components that genuinely differ → then repoint just that import in the page.
   - **Before adding a new version file, diff the candidate directly against every existing fork of that component first** (whitespace-stripped, not just visual similarity) — both directions of mistake have happened in this library: forking something that was really identical (VC V4 turned out byte-identical to VC V3 and was deleted), and deleting something that was really different (a circular-plate DPad design got wrongly merged away as "styling drift" and had to be restored). Diff before you fork, and diff before you delete.
   - **Reuse an existing fork** if your variant is byte-identical (e.g. MPR reuses 21 Pac's `AudioChannelV3` and `DialerV3`).
3. `npm run build` to confirm imports resolve. Diff against the source app at **desktop + ipad** (1180–1280×≤820).

## Use a version in YOUR project (library consumer)
1. Browse, pick the version (e.g. **VC V2**).
2. Copy its **page file** (`src/pages/VCV2.jsx`) — plus any **subpage folder** it imports and any **forked/room-unique components** it references (e.g. `DialerV2`, `vc/` modals, `DPadV2`).
3. Your project already has `useJoin`, `main.jsx`, contexts, and the UI primitives — reuse them.
4. Wire the Crestron join numbers in your project's `crestron/joins.js` (the page tolerates undefined joins until you do).

---

## Notes
- **Breakpoints:** the library uses `ipad` (1180–1280×≤820). The old `touchPanel` (1920×1200) breakpoint was removed because it never fires on the deployed hardware; leftover `touchPanel:` classes simply no-op.
- **OrientationGate:** portrait shows a "Please Rotate" overlay (pure-CSS, MC Hall design); children stay mounted so the Crestron connection never drops.
- **Build warning** "chunk >500 kB" is the Crestron libraries — pre-existing and harmless.

## Sidebar pattern (Presentation / VC)

`components/layout/Sidebar.jsx` (speaker volume/mute, via `components/devices/SpeakerControl.jsx`) renders only for the `Presentation` and `VC` page types — controlled by **one array in `App.jsx`**, not `catalog.js`:

```js
const SIDEBAR_ENABLED = true;
const SHOW_SIDEBAR_ON = ["/view/Presentation", "/view/VC"];
```

This is deliberate: the real paste-target for this pattern is `Base Project for development` (no catalog file there — pages are wired directly in `App.jsx`), so the enable-list lives where it'll still make sense after a copy-paste. `ContentWrapper` lays out `[content][Sidebar]` as a flex row — `Sidebar` is a normal flex child (not `position: fixed`), so the content area shrinks automatically; no per-page margin classes to maintain. `Sidebar.jsx` itself ships the fixed-route equivalent (`pathname === '/presentation'`, matching 17 Pax Boardroom's actual source) as a commented-out block in the same file, for a 2-line swap when reused in a non-catalog project. Full rationale and decision trail: [`changes.md`](./changes.md#2026-06-22--sidebar-speaker-volumemute-wired-into-presentation--vc).

`SpeakerControl` and the `AudioChannel*` device forks now share one auto-unmute-on-volume-adjust convention (adjusting volume always re-enables a muted channel) — see the same `changes.md` entry for which files needed the fix vs. which already had it.

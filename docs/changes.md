# Theme Component Library — Changelog

> Running log of concrete changes. Newest first. Companion: [`plan.md`](./plan.md) · [`summaryhandoff.md`](./summaryhandoff.md) · [`THEME_LIB_GUIDE.md`](./THEME_LIB_GUIDE.md)

---

## 2026-06-22 — Sidebar (speaker volume/mute) wired into Presentation + VC

- **`Sidebar`/`SpeakerControl` were dead code (zero importers) and the wrong lineage.** Theme Lib's existing `components/layout/Sidebar.jsx` and `components/devices/SpeakerControl.jsx` were never wired into `App.jsx` and used an older digital-pulse (`speakerJoin`/`micJoin`) + `AudioContext` + `LevelSlider` design — the same lineage still live in `D:\Rohit\Prod UI Projects\Base Project for development` (the real paste-target base template), not the evolved pattern used by the deployed `Infosys\Hyderabad (Completed)\17 Pax Boardroom` fork. Replaced both files with a verbatim port of 17pax's version: `{ volumeJoin, powerJoin }` (both analog, with `ANALOG_JOINS.SPEAKER_VOLUME`/`SPEAKER_ON_OFF` defaults — kept deliberately, see below), `VolumeSlider`, `utils/audioStateStore.js` (`useAudioVolume`/`useAudioMute`, already present in base from the earlier migration — keys state by join number, so Presentation and VC never collide), +5/−5 buttons, auto-unmute-on-adjust (`ensureSpeakerOn`). `AudioContext`/`AudioProvider` now has no consumer in `src/` — left in place, not deleted.
- **Enable-list lives in `App.jsx`, not `catalog.js`.** Added `SIDEBAR_ENABLED` + `SHOW_SIDEBAR_ON = ["/view/Presentation", "/view/VC"]` directly in `App.jsx`'s `ContentWrapper` (mirrors the `showSidebar` pathname-array pattern already used in both 17pax's and Base Project's own `App.jsx`) — deliberately *not* exported from `catalog.js`, since the real paste-target (`Base Project for development`) has no catalog file and wires pages directly in `App.jsx`. Matched by `.startsWith()` since catalog routes are `/view/<TypeId>/<version>` — covers every version of a page type from one entry.
- **Layout is flex-sibling, not fixed+padding.** `Sidebar` is a normal flex child (no `position: fixed`); `ContentWrapper` lays out `[content][Sidebar]` as a flex row so the content area shrinks automatically — no per-page margin classes, and no second width number to keep in sync (unlike Base Project's current `fixed` + manually-matched `pr-40/pr-52` pattern). Migrating Base Project to this CSS mechanism is noted as a small future follow-up, not done this pass.
- **`Sidebar.jsx` ships its fixed-route equivalent inline as a commented-out block** (`pathname === '/presentation'` / `'/video-call'`, the exact 17pax-style check) so pasting this file into a non-catalog project is a 2-line comment/uncomment swap, not a rewrite.
- **Added 4 placeholder `ANALOG_JOINS`** reusing 17pax's real numbers: `SYSTEM_AUDIO_SWITCHER_LEVEL` (10), `SYSTEM_AUDIO_FROM_FAR_END_LEVEL` (11), `SYSTEM_AUDIO_SWITCHER_MUTE` (15), `SYSTEM_AUDIO_FROM_FAR_END_MUTE` (16) — plus `SPEAKER_ON_OFF` (21, `[LEGACY]`) as `SpeakerControl`'s default `powerJoin`. Kept the defaults deliberately: if a future page type is added to `SHOW_SIDEBAR_ON` without a matching branch in `Sidebar`'s ternary, props fall through to `{}` and `SpeakerControl` would receive `undefined` joins — `audioStateStore`'s keys are template strings (`` `audioVol_j${joinNum}` ``), so `undefined` would collapse to the literal key `"audioVol_jundefined"` and silently share state across unrelated pages. This is the same failure mode as the VC Audio modal bug above, not a hypothetical — the defaults prevent it from recurring here.
- **Auto-unmute-on-volume-adjust made consistent across every audio control**, not just the new `SpeakerControl` (`AudioChannelV2.jsx`'s `ensureChannelOn()` already did this; it wasn't consistent elsewhere). Fixed `AudioChannel.jsx` (base/V1 — added `ensureOn()`, called from increment/decrement/change/changeComplete), `AudioChannelV4.jsx` (SOC — added `ensureOn()` using its own `isMuted`/`sendMuteToggle`; this file is single-mode digital-only, not dual-mode as initially assumed during planning), and `AudioChannelV3.jsx` (21 Pac/MPR — added `ensureOnDigital()` to its **digital-mode branch only**; the analog-mode branch already auto-unmutes via `applyAnalogLevel`, and digital mode is currently unused by any live page but fixed for consistency). No change needed to `AudioChannelV2.jsx`, `systemV3/MicControls.jsx`, `VCAudioModal.jsx`, or `systemV2/AudioControls.jsx` — already consistent.

## 2026-06-22 — Post-migration fixes

- **DPad consolidation was over-aggressive — a real 2nd design got deleted.** Earlier "DPadV3/V4 are identical to V2" consolidation was wrong: 21 Pac's actual `DPad.jsx` is a genuinely different circular-plate design (CSS-var driven: `--color-dpad-plate`, `--color-dpad-btn-bg`, `--color-dpad-arrow`, etc. — not present in base `global.css` since the merge script skips `:root`/foundation blocks), not the cross design used by 17 Pax/MC Hall/MPR. Re-created it as `components/ui/DPadV3.jsx` (circular-plate); added its 9 missing CSS variables to base `global.css` `:root` (additive — none existed before, no conflicts). Repointed `systemV3/CameraControls.jsx` → `DPadV3` (confirmed broken/fixed). `vcV3/BasicControls.jsx` and `vcV3/CameraPage.jsx` intentionally left on `DPadV2` per explicit instruction (not changed). Also added a `showCenter` prop (default `true`) to `DPadV2.jsx` — `CameraControlsV1.jsx` (MPR) was passing `showCenter={false}` which `DPadV2` silently ignored. Deleted the original unused base `DPad.jsx` (simple click-only API) — confirmed via grep it was imported nowhere; exactly 2 DPad designs remain in use (`DPadV2` cross, `DPadV3` circular-plate).
- **VC Audio modal: "From Far"/"To Far" sliders moved together across Codex 1/2/USB Audio.** Root cause: `VCAudioModal.jsx` derives its React state key as `ch.name + ch.levelJoin`. The 12 `VC_PRIMARY_*`/`VC_BACKUP_*`/`VC_USB_*` analog join constants it references didn't exist in this project's `joins.js` (all `undefined`), so all three "From Far" channels collapsed to the same key (and likewise all three "To Far" channels) — moving one slider moved its siblings. Fixed by adding the 12 missing constants to `ANALOG_JOINS` in `crestron/joins.js` (placeholder numbers 200–211, not MC Hall's real numbers — dev rewires per project). No component code changed.
- **Settings page restored to the navbar (gear icon).** It was dropped when the navbar became contextual. Re-wired as a global shell utility: `App.jsx` adds the `/settings` route (base `SettingsPage`) + includes it in `showNavbar`; `Navbar.jsx` adds the gear button (right side, active-highlighted) and a ← Library + "Settings" title on the settings view.
- **VC modals matched to MC Hall reference.** `VCAudioModal` (and the other VC modals) resolved to the base `Modal`/`VolumeSlider` (17 Pax) and looked/behaved different. Added MC Hall forks `ui/ModalV2.jsx` + `ui/VolumeSliderV2.jsx`; repointed all `components/vc/*` modals → `ModalV2`, and `VCAudioModal` → `VolumeSliderV2`. (`components/vc/` is exclusively MC Hall's VC V2, so this is isolated.)

- **VC pages crashed** (`Cannot read properties of undefined (reading 'isActive')`): base `CallContext` only exposed `{ incomingVCCall, startIncomingVCCall, endIncomingVCCall }`, but VC pages/Dialers read `outgoingCall`, `incomingVCCall`, `formatTime`. **Upgraded base `src/context/CallContext.jsx`** to the richer room version (21 Pac/MPR), which is a superset (react-only imports, same `CallProvider`/`useCall` exports). Base-native pages don't use `useCall`, so this is safe.
- **Missing page CSS** (e.g. Presentation V3 "Video Wall Power" / `presentation-power-strip`): the rooms' page-specific custom classes were never ported. **Merged the unique page CSS from every room's `global.css` into base `src/styles/global.css`** via `scripts/merge-global-css.cjs` (dedups identical blocks; **skips foundation blocks** `:root`/`[data-theme]`/`@font-face`/`@tailwind`/`@import` so theme tokens are untouched). Added: 17 Pax 60 blocks, MC Hall 55, 21 Pac 2 (MPR/SOC deduped as forks).
- **Removed Presentation V4** (MPR) — near-identical to V3 (21 Pac), differing only in join numbers. Presentation now has V1/V2/V3.
- **Removed VC V4** (MPR) — confirmed via `diff -rq` an exact byte-for-byte duplicate of VC V3's (21 Pac) `vcV3/` folder and `VCV3.jsx` (only the subfolder import path differed). Deleted `VCV4.jsx` + `vcV4/`; VC now has V1/V2/V3.
- **Flattened `PresentationV2`** from `PresentationV2/index.jsx` (folder) to a plain `PresentationV2.jsx` for consistency (its `../../` imports → `../`).

---

## 2026-06-22 — Phase 3 & 4: all page versions migrated (base-canonical)

**Final approach:** reuse base for everything (UI primitives, `useJoin`, `main.jsx`, contexts, utils — never duplicated/edited); add room-unique components to base once; fork only **device components + DPad** as versioned files `<Name>V<n>.jsx`. No `src/library/` bundles. `npm run build` passes; all 21 page versions emit as lazy chunks; exactly one `main.jsx` and one `useJoin.js`.

### Pages added (in `src/pages/`)
- **Presentation:** `PresentationV1.jsx` (17 Pax), `PresentationV2/index.jsx` (MC Hall), `PresentationV3.jsx` (21 Pac), `PresentationV4.jsx` (MPR).
- **System Controls:** `SystemControlsV1.jsx` (17 Pax), `SystemControlsV2.jsx` + `systemV2/` (MC Hall), `SystemControlsV3.jsx` + `systemV3/` (21 Pac).
- **VC:** `VCV1.jsx` (17 Pax), `VCV2.jsx` (MC Hall), `VCV3.jsx` + `vcV3/` (21 Pac), `VCV4.jsx` + `vcV4/` (MPR).
- **Audio Controls:** `AudioControlsV1.jsx` (base), `AudioControlsV2.jsx` (MPR), `AudioControlsV3.jsx` (SOC).
- **AV Matrix:** `AVMatrixV1.jsx` (base), `AVMatrixV2.jsx` (SOC).
- **Singles:** `CameraControlsV1.jsx` (MPR), `DisplayControlsV1.jsx` (SOC), `VideoWallV1.jsx` (SOC), `DeviceStatusV1.jsx` (SOC), `LightingV1.jsx` (base).

### Components added to base (shared, room-unique)
- `components/ui/VerticalButtonVolume.jsx`, `DisplayHeroControl.jsx`, `VolumeSlider.jsx`
- `components/ui/Dialer.jsx` (17 Pax) + `DialerV2.jsx` (MC Hall) + `DialerV3.jsx` (21 Pac/MPR)
- `components/vc/*` (MC Hall set) + `VCLeftSidebarV3.jsx` (21 Pac/MPR)
- `components/modals/PinModal.jsx`, `VCLayoutModal.jsx`
- `hooks/useSharedState.js`, `hooks/useChunkedSerialJson.js`
- `utils/audioStateStore.js`

### Versioned forks (device components + DPad)
- `components/ui/DPadV2.jsx` — the extended DPad (used by all rooms). **Consolidated:** initial DPadV3/DPadV4 were found to be the same API as V2 (only styling drift) and were deleted; all room pages point to `DPadV2`. Base `DPad.jsx` (simple variant) kept.
- `components/devices/AudioChannelV2.jsx` (17 Pax), `AudioChannelV3.jsx` (21 Pac + MPR, identical), `AudioChannelV4.jsx` (SOC).
- `components/devices/DisplayDeviceV2.jsx`, `VideoWallDeviceV2.jsx` (SOC).

### Additive merge
- `components/ui/Button.jsx` — added `gradient` variant (used by some channels' "Default" button); base behavior unchanged.

### Notes
- Page edits limited to import-path repoints (forked component) + renamed subpage-folder imports (`./system/` → `./systemV2/`, `./vc/` → `./vcV3/`, etc.). No logic/markup/style changes.
- VCV3 and VCV4 build to an identical chunk (21 Pac & MPR VC pages are identical) — Rollup dedups automatically.

---

## 2026-06-21 — Phase 1: Library shell + Phase 2 pilot (17 Pax)
- `src/pages/catalog.js` — `PAGE_TYPES` (10 cards) + `import.meta.glob` auto-discovery (`./*[0-9].jsx` + `./*[0-9]/index.jsx`); `getType/getVersions/findVersion`; lazy components.
- `src/pages/MainPage.jsx` — rewritten as the **Library Browser** (type cards + version counts).
- `src/components/layout/Navbar.jsx` — **contextual** (library title vs `V1…Vn` + Back).
- `src/App.jsx` — `/main-page` → browser, `/view/:typeId/:version` → catalog-resolved page; wrapped app in `OrientationGate`; kept Alt+1–4 theming + shutdown flow; removed old hardcoded feature routes.
- `src/components/OrientationGate.jsx` — replaced stale framer-motion version with **MC Hall pure-CSS** gate.
- *(A trial per-room bundle approach `src/library/<room>/` was explored and then removed in favor of base-canonical.)*

## 2026-06-20 — Phase 0: Tailwind
- `tailwind.config.js` — added `ipad` screen; removed `touchPanel`; merged `page-enter` / `modal-*` / `toast-exit` + MC Hall `gate-*` animations.

## Docs
- Added `docs/plan.md`, `docs/changes.md`, `docs/summaryhandoff.md`, `docs/THEME_LIB_GUIDE.md`.

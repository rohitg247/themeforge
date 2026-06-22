# Theme Component Library — Session Summary & Handoff

> **Last updated:** 2026-06-22
> Companion: [`plan.md`](./plan.md) (original plan/audit, frozen) · [`changes.md`](./changes.md) (chronological changelog) · [`THEME_LIB_GUIDE.md`](./THEME_LIB_GUIDE.md) (developer-facing usage guide)
>
> **Read this file first in a new session.** It captures not just *what* exists but *why* — the reasoning, the constraints, the mistakes already made and corrected, so you don't re-derive or re-break any of it.

---

## 1. What this is and why it exists

The base project (`Theme 2 (Dynamic CSS)/Theme Lib`) is a Crestron CH5 + React/Vite/Tailwind touch-panel app. A sibling `../Infosys/` folder holds **5 real deployed room apps** (Hyderabad: `17 Pax Boardroom`, `MC Hall` · Indore: `21 Pac Boardroom`, `MPR` · Pune: `SOC`) — each one is a **fork of the same base skeleton**, diverging only in which navbar pages it exposes and how those pages/devices are implemented.

**Goal:** turn the base into a browsable **Theme Component Library** — a single app where a developer can:
1. Open the Main page → see a **card per page type** (Presentation, System Controls, VC, Audio Controls, AV Matrix, Camera Controls, Display, Video Wall, Device Status, Lighting), each showing how many versions exist.
2. Click a card → the navbar becomes contextual, showing that type's **`V1 V2 V3…`** buttons + a Back-to-Library button.
3. Preview a version, then **copy that one page file** (+ whatever room-unique/forked component it needs) into their own project.

There is **no manual registry**. Pages are auto-discovered by filename pattern via Vite's `import.meta.glob`.

## 2. The core architectural rule (do not violate)

This was arrived at after multiple false starts (see §5). The rule, in the user's own words and intent:

> **"The UI components and the base architecture should be the same."** Reuse base for everything possible. Only **PAGES** and **DEVICE components** (+ the rare UI component with a genuinely different prop/API signature, like `DPad`) get versioned forks (`<Name>V<n>.jsx`).

Concretely:
- **Never duplicated, never edited, used exactly as-is from base:** `src/main.jsx`, `src/hooks/useJoin.js`. This was said explicitly and repeatedly — these two files are the most-updated/authoritative versions and must stay singular.
- **Reused from base as-is:** `utils/*`, `crestron/joins.js` (never renumbered), React contexts, UI primitives (`Button`, `Card`, `Modal`, `Toast`, `Toggle`...). Per-room diffs in these were verified to be *only* formatting/whitespace + dead `touchPanel:` classes — not real divergence.
- **Added once to base** (room-unique components the base lacked entirely): becomes a shared primitive, used by whichever pages need it. Not a per-room copy.
- **Additive merge** (base has it, just needs one more variant/prop): merge in, don't fork. E.g. `Button` got a `gradient` variant added.
- **Versioned fork** (`<Name>V<n>.jsx`, still `export default <Name>`): reserved for **device components** and **DPad** — things verified to be genuinely different in props/behavior/visual design, not just reformatted. A page imports the fork under the generic name: `import DPad from '../components/ui/DPadV2'`.
- **Joins are left alone.** `crestron/joins.js` is never renumbered. Undefined join constants in a copied page are normally fine — the dev wires real numbers per project later. *(Exception found this session — see §4.)*
- **No per-page folders/registries.** Pages are flat files `src/pages/<TypeId>V<n>.jsx`. A page only gets a folder (`<TypeId>V<n>/`) if it has a genuine co-located subpage folder (e.g. `vc/`, `system/`) — and even then, flatten if the folder serves no real purpose (see `PresentationV2` fix in §4).

### Mistakes already made against this rule — don't repeat them
- **Don't fork based on raw `diff` line counts.** An early pass created `DPadV3`/`DPadV4` from diff output that was mostly reformatting noise, not real divergence. Always diff with whitespace stripped, and compare actual prop signatures, before deciding two components differ.
- **Don't assume "near-identical → same design."** The inverse mistake also happened: `DPadV3`/`DPadV4` were deleted as "just styling drift," but one of them (21 Pac's circular-plate DPad) was a genuinely different visual design driven by its own CSS custom properties. The fix: diff the *actual two candidate files directly against each other*, not just against a single reference — and check for custom CSS variables the design depends on.
- **Diff before creating a version, not after.** VC V4 (MPR) was created as a separate version during migration without first checking it against VC V3 (21 Pac) — it turned out to be a byte-for-byte duplicate (`diff -rq` found zero differences). It was deleted only after the user caught it. The correct order is: diff candidate sources against each other *before* adding a new version file.
- **A CSS-merge script that skips foundation blocks (`:root`, `[data-theme]`, etc.) to protect theme tokens also means any *new, non-conflicting* CSS variables defined inside those foundation blocks get silently dropped.** This caused the DPadV3 circular-plate design to render with no plate/glow colors at all (undefined CSS vars) until those specific 9 variables were manually added to base `:root`.

## 3. Current state (as of 2026-06-22)

`npm run build` passes. **19 page versions** (was 21 at first pass; two exact/near-duplicates removed — see §4):

| Page type | Versions |
|---|---|
| Presentation | V1 (17 Pax) · V2 (MC Hall) · V3 (21 Pac) |
| System Controls | V1 (17 Pax) · V2 (MC Hall) · V3 (21 Pac) |
| VC / Teams / Webex | V1 (17 Pax) · V2 (MC Hall) · V3 (21 Pac) |
| Audio Controls | V1 (base) · V2 (MPR) · V3 (SOC) |
| AV Matrix | V1 (base) · V2 (SOC) |
| Camera Controls | V1 (MPR) |
| Display | V1 (SOC) |
| Video Wall | V1 (SOC) |
| Device Status | V1 (SOC) |
| Lighting | V1 (base) |

**Removed during this session** (both confirmed via direct diff before deletion, not assumption):
- `PresentationV4` (MPR) — near-duplicate of V3 (21 Pac), differed only in join numbers.
- `VCV4` (MPR) — exact byte-for-byte duplicate of V3 (21 Pac): `diff -rq vcV3 vcV4` returned zero differences; `VCV3.jsx`/`VCV4.jsx` differed only in which subfolder they imported.

### Versioned forks currently in use
- **DPad — exactly 2 real designs**, confirmed via direct source diffs:
  - `components/ui/DPadV2.jsx` — **cross/square design** (17 Pax = MC Hall, byte-identical). Used by `VCV1`, `VCV2`, `systemV2/CameraControls`, `vcV3/BasicControls`, `vcV3/CameraPage`, `VCCameraControlsModal` (MC Hall's vc/ set), and `CameraControlsV1` (MPR — MPR's own DPad.jsx is also cross-design, just with an extra `showCenter` prop, which was additively merged into `DPadV2`).
  - `components/ui/DPadV3.jsx` — **circular-plate design** (21 Pac only). Depends on 9 CSS custom properties (`--color-dpad-plate`, `--color-dpad-btn-bg`, `--color-dpad-arrow`, `--color-glow-primary`, etc.) added to base `global.css` `:root`. Currently used only by `systemV3/CameraControls.jsx`.
  - The original base `DPad.jsx` (simple click-only API, no maintained-press support) was **deleted** — confirmed via grep it was imported nowhere.
  - **Note — `vcV3/BasicControls.jsx` and `vcV3/CameraPage.jsx` still import `DPadV2` (cross), not `DPadV3`, even though their 21 Pac source uses the circular-plate design.** This was an explicit user instruction ("no need to update these... keep these as it is") — left as-is, not yet matching the source. If asked to make VC V3's camera DPad match 21 Pac exactly, repoint those two files to `DPadV3`.
- `components/devices/AudioChannelV2.jsx` (17 Pax), `AudioChannelV3.jsx` (21 Pac + MPR, identical), `AudioChannelV4.jsx` (SOC).
- `components/devices/DisplayDeviceV2.jsx`, `VideoWallDeviceV2.jsx` (SOC).
- `components/ui/DialerV2.jsx` (MC Hall), `DialerV3.jsx` (21 Pac/MPR) — base `Dialer.jsx` (17 Pax) also kept.
- `components/ui/ModalV2.jsx`, `VolumeSliderV2.jsx` (MC Hall) — needed because `components/vc/*` modals are exclusively MC Hall's VC V2 set and must render with MC Hall's exact Modal/VolumeSlider, not base's generic ones.
- `components/vc/VCLeftSidebarV3.jsx` (21 Pac/MPR) alongside base `VCLeftSidebar.jsx` (MC Hall).

### Components added once to base (shared, not forked)
`VerticalButtonVolume`, `DisplayHeroControl`, `VolumeSlider`, `Dialer`, `vc/VCAudioModal`/`VCCameraControlsModal`/`VCContentModal`/`VCLayoutModal`/`VCScheduleMeetingModal`/`vcLayouts`, `modals/PinModal`, `modals/VCLayoutModal`, `hooks/useSharedState`, `hooks/useChunkedSerialJson`, `utils/audioStateStore`.

### Subpage folders (only where genuinely needed)
`pages/systemV2/`, `pages/systemV3/`, `pages/vcV3/`. (`PresentationV2` was originally a folder too — flattened to a plain file since it had no real need for one.)

### Known dead/leftover files (pre-migration, not part of the catalog, safe to ignore or clean up later)
`pages/MainPage copy.jsx`, `pages/AVMatrixPage copy.jsx`, `pages/AVMatrixPage.jsx`, `pages/AudioControlsPage.jsx`, `pages/LightingControlsPage.jsx`, `pages/SettingsPage New.jsx`, `pages/UnderDevelopment.jsx`. None match the catalog's `*[0-9].jsx` glob pattern, so they're invisible to the library browser — just clutter.

## 4. Bugs found and fixed this session (root cause, not just symptom)

These were all found by the user doing manual visual verification and reporting symptoms — each one required tracing to a root cause rather than patching the symptom:

1. **VC pages crashed** (`Cannot read properties of undefined (reading 'isActive')`). Root cause: base `CallContext` only exposed `{ incomingVCCall, startIncomingVCCall, endIncomingVCCall }`; VC pages/Dialers needed `outgoingCall`, `formatTime` too. Fixed by replacing base `CallContext.jsx` with 21 Pac/MPR's superset version (verified safe: react-only imports, same exports).
2. **Presentation V3's "Video Wall Power" styling missing** (`.presentation-power-strip` etc.). Root cause: room-specific custom CSS classes were never ported from room `global.css` files into base. Fixed with a one-off merge script (`scripts/merge-global-css.cjs`) that dedups identical top-level CSS blocks and explicitly skips foundation blocks (`:root`, `[data-theme]`, `@font-face`, `@tailwind`, `@import`) to protect theme tokens.
3. **Presentation V4 removed** — confirmed near-duplicate of V3 by the user, then verified.
4. **`PresentationV2` was an unnecessary folder** (`PresentationV2/index.jsx`) — flattened to `PresentationV2.jsx`.
5. **Settings page disappeared from the navbar.** It was a global shell utility (gear icon), not a library page — got dropped when the navbar became contextual. Restored: `App.jsx` adds `/settings` route + includes it in `showNavbar`; `Navbar.jsx` adds a gear button + "← Library / Settings" header on that view.
6. **VC Audio modal (and sibling VC modals) looked/behaved different from the MC Hall reference.** Root cause: `components/vc/*` is exclusively MC Hall's VC V2 code, but it imported base's generic `ui/Modal`/`ui/VolumeSlider` (17 Pax-derived) instead of MC Hall's own. Fixed by forking `ui/ModalV2.jsx` + `ui/VolumeSliderV2.jsx` (MC Hall) and repointing all `components/vc/*` imports.
7. **VC V4 removed** — confirmed exact duplicate of VC V3 via `diff -rq`.
8. **VC Audio modal: all "From Far" sliders moved together, all "To Far" sliders moved together** (across Codex 1, Codex 2, USB Audio). This was *not* a layout bug. Root cause: `VCAudioModal.jsx` derives its React state key as `ch.name + ch.levelJoin`. The 12 join constants it references (`VC_PRIMARY_FROM_LEVEL`, `VC_BACKUP_TO_ONOFF`, etc.) didn't exist in this project's `joins.js` — all `undefined` — so e.g. all three "From Far" channels collapsed onto the identical key `"From Farundefined"` and shared one piece of state. This is a different category from "joins left undefined is fine" (§2): undefined-ness here actively merged unrelated UI state, not just left a backend wire unconnected. Fixed by adding the 12 missing constants to `ANALOG_JOINS` with placeholder numbers (200–211, per the user's choice — not MC Hall's real numbers, since the dev rewires those per deployment anyway).
9. **DPad over-consolidation discovered and partially reverted** (see §2's "mistakes" and §3's current fork list) — `DPadV3.jsx` (circular-plate) was wrongly deleted earlier in the session as "just styling drift" from `DPadV2`; it's a genuinely different design (21 Pac) requiring its own CSS variables. Restored as `DPadV3.jsx`; added the 9 missing `--color-dpad-*`/`--color-glow-primary` CSS variables to base `global.css` (additive — none of these names existed in base before, so no risk of clobbering existing theme tokens); added a `showCenter` prop to `DPadV2` (default `true`) since `CameraControlsV1.jsx` (MPR) was passing `showCenter={false}` that `DPadV2` was silently ignoring. Also deleted the now-confirmed-unused original base `DPad.jsx`.

## 5. How we got to the base-canonical approach (context for "why this and not X")

Earlier in the session, two other architectures were tried and explicitly rejected by the user before landing on the current one:
- **A full per-room bundle** (`src/library/17pax/` etc., duplicating `main.jsx`, hooks, components, context per room) — rejected: violates "don't duplicate main/useJoin," and duplicates UI that should be shared.
- **Forking UI primitives per room** "just in case" — rejected once it was shown the actual diffs were just formatting/dead-class noise, not real divergence. The user's reasoning: *"why do we need different versions for the UI component, they can just make use of their own variant... the UI components and the base architecture should be the same."*

The current rule (§2) is the result of narrowing scope down repeatedly: first to "reuse unless truly different," then refined again mid-execution (DPad) to "verify via real diffs/prop signatures, not raw line counts, before forking anything."

## 6. Pending / outstanding work

1. **Visual verification is still the user's primary outstanding task** — comparing each version against its source room app at desktop + ipad viewports (1180–1280×≤820), checking layout/controls/colors/animations/theme-switching. This is how every bug in §4 was found; expect more of the same pattern (report symptom → trace to root cause → fix narrowly → confirm before any edit, per explicit standing instruction to not make changes without asking).
2. **Open question, not yet resolved:** should `vcV3/BasicControls.jsx`/`vcV3/CameraPage.jsx` be repointed from `DPadV2` to `DPadV3` to match 21 Pac's actual circular-plate camera DPad? User explicitly said leave as-is for now — revisit if asked.
3. **`THEME_LIB_GUIDE.md` is stale** (says "Presentation — 4 versions" in its example, lists `DPadV2 used by all rooms / base DPad.jsx = simple variant` which is no longer accurate) — not yet updated, pending user confirmation.
4. **Dead leftover page files** (§3) could be deleted for cleanliness — not yet asked about.

## 7. Standing process rules for this session (how the user wants to work)

- **Never make a code/doc change without asking first and getting explicit confirmation** — this was stated directly and is now the default mode. Investigate, report findings, propose the fix, then wait.
- **Investigate root cause, not just symptom** — when the user reports something "looks different" or "behaves wrong," diff against the actual source room file before touching anything; explain *why* before proposing *what*.
- **Before adding any new versioned fork, diff the candidate against existing forks of the same component first** — don't assume per-room mapping requires a new file.
- Keep `docs/changes.md` updated after every concrete fix (chronological, newest first, root-cause explanations) — this has been done consistently and should continue.

## 9. Addendum (2026-06-22) — Sidebar speaker volume/mute control

Separate piece of work from the page-migration above: wired `components/layout/Sidebar.jsx` (speaker volume/mute, via `components/devices/SpeakerControl.jsx`) into the `Presentation` and `VC` page types. Full step-by-step: [`changes.md`](./changes.md#2026-06-22--sidebar-speaker-volumemute-wired-into-presentation--vc); usage-facing summary: [`THEME_LIB_GUIDE.md`](./THEME_LIB_GUIDE.md#sidebar-pattern-presentation--vc).

**Why this took real investigation, not just a code change:** `Sidebar.jsx`/`SpeakerControl.jsx` already existed in base but were dead code (zero importers) and the *wrong* lineage — they matched the older digital-pulse/`AudioContext` design still live in `D:\Rohit\Prod UI Projects\Base Project for development` (the actual paste-target base template all room projects fork from), not the evolved analog/`audioStateStore` design used by the deployed `Infosys\Hyderabad (Completed)\17 Pax Boardroom` fork. Both real projects were read directly before deciding anything — this matters because the two use genuinely different CSS mechanisms for the sidebar slot (Base Project: `position: fixed` + manually-matched `pr-40/pr-52` padding + `cloneElement`-threaded `sidebarEnabled` prop; 17pax: flex-sibling, no fixed positioning, no prop threading).

**Decisions, in case they need revisiting:**
- Enable-list (`SIDEBAR_ENABLED` + `SHOW_SIDEBAR_ON`) lives in `App.jsx`, not `catalog.js` — explicit user correction, since the real paste-target has no catalog file and wires pages directly in `App.jsx`.
- Layout: flex-sibling (matches 17pax), not Base Project's current fixed+padding — no per-page margin classes, no second width number to keep in sync. Base Project itself was *not* touched this session (kept compatible for a future small CSS-only migration, by user decision).
- `SpeakerControl`'s default join props (`ANALOG_JOINS.SPEAKER_VOLUME`/`SPEAKER_ON_OFF`) were kept, not dropped, despite being unreachable under current usage — because the failure mode if they're ever needed (an unmapped route's props falling through to `undefined`, colliding in `audioStateStore`'s template-string keys) is the *same* root cause as the VC Audio modal bug in §4 item 8, not a hypothetical.
- Auto-unmute-on-volume-adjust was made consistent across **every** existing audio control, not just the new `SpeakerControl` — `AudioChannelV2.jsx` already had this (`ensureChannelOn()`); `AudioChannel.jsx`, `AudioChannelV3.jsx` (digital-mode branch only — its analog branch already had it), and `AudioChannelV4.jsx` did not, and were fixed to match.

## 8. Gotchas (mechanical, still true)

- Page filenames **must end in the version digit** (`<Type>V<n>.jsx`) or `catalog.js`'s `import.meta.glob` pattern won't list them.
- Forked component files are version-named but still `export default <Name>` — pages import `from '.../DPadV2'` and use it as `DPad`.
- Subpage folders are renamed per version (`systemV2/`, `systemV3/`, `vcV3/`) to avoid collisions; the page's `./sub/` import is repointed accordingly.
- Build emits a harmless "chunk >500 kB" warning (Crestron libs) — pre-existing, not a regression.
- `src/main.jsx` and `src/hooks/useJoin.js` must always remain singular — grep for `import.*from.*main\.jsx` / duplicate `useJoin.js` files if anything ever looks off.

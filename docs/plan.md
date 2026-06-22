# Theme Component Library — Migration Plan

> **Created:** 2026-06-20 15:13 IST · **Last updated:** 2026-06-22
> **Status:** ✅ Migration complete (all 21 page versions build). Final approach = base-canonical (see [`summaryhandoff.md`](./summaryhandoff.md) and [`THEME_LIB_GUIDE.md`](./THEME_LIB_GUIDE.md) for the authoritative current-state docs; sections below are the original plan/audit).
> **Canonical copy:** `C:\Users\rohitgupta\.claude\plans\i-have-a-base-wondrous-lecun.md`
> **Addendum (2026-06-22):** Sidebar speaker control wired into Presentation/VC — see [Addendum section](#addendum-2026-06-22--sidebar-speaker-volumemute-control) below. Canonical plan copy: `C:\Users\rohitgupta\.claude\plans\fizzy-fluttering-sketch.md`.
> Companion docs: [`changes.md`](./changes.md) · [`summaryhandoff.md`](./summaryhandoff.md)

---

## Context

One **base project** (`Theme 2 (Dynamic CSS)/Theme Lib`) + an **Infosys** folder with 3 projects (Hyderabad, Indore, Pune) made of **5 room apps**. Every room is its own Crestron CH5 + React/Vite + Tailwind touch-panel app, **forked from the same skeleton** as the base — same `src/` layout and relative imports, diverging only in *which pages* their navbars expose.

**Goal:** turn the base into a developer-friendly **Theme Component Library** that a dev can **browse** to find every page type and all its versions, then **copy the page file they want into their own project**. Duplicate page names across rooms (Presentation, System Controls, VC…) are kept as separate versions (V1/V2/V3…), no merging.

### Navigation model — Main page = the Library Browser
- **Main page becomes the library browser.** A **card per page type** — Presentation, System Controls, VC/Teams/Webex, Audio Controls, AV Matrix, Camera Controls, Display, Video Wall, Device Status, Lighting — each showing its **version count** (e.g. "Presentation — 4 versions").
- **Click a card → the Navbar switches** to that type's **version buttons** (`V1 V2 V3 V4 …`) + a **Back** button to the library. Clicking a version renders that version's page.
- **No registry, no config file, no "activate a page" step.** The browser derives the catalog by scanning `src/pages/` (Vite `import.meta.glob`) and grouping by page type; the 10 type cards' label + icon live in the browser UI.
- **Dev workflow:** browse → open a page type → preview a version → **copy that page file into your own project**.

### Page handling rules
- **Pages are plain files in `src/pages/`** — copied **verbatim**, no per-page folders/meta.
- **Joins: left alone.** `src/crestron/joins.js` is untouched. Undefined join constants in a copied page are harmless (page still renders; dev sets numbers per project). Duplicate join numbers across pages are fine.
- **Components/CSS: fill only if missing.** Page imports a device/ui/modal the base lacks → copy that file into the matching `src/components/...`; missing CSS rule → add to `src/styles/global.css`. Page code otherwise unchanged.
- **Subpages copied too:** a page's `pages/<sub>/` folder (MC Hall `presentation/`,`system/`,`vc/`; 21 Pac `system/`,`vc/`; MPR `vc/`) is copied alongside the page so `./sub/...` imports resolve unchanged.
- **Scope:** active navbar feature pages of all 5 rooms (skip dead `copy`/`Ref`/`New`) + base's own pages. **MPR** (Indore's 2nd room app) pages all included, incl. its VC page.

---

## Master inventory + versioning

| Page type | Versions (source) |
|---|---|
| **Presentation** | V1 17 Pax · V2 MC Hall · V3 21 Pac · V4 MPR — 4 |
| **System Controls** | V1 17 Pax · V2 MC Hall · V3 21 Pac — 3 |
| **VC / Teams / Webex** | V1 17 Pax · V2 MC Hall · V3 21 Pac · V4 MPR — 4 |
| **Audio Controls** | V1 base · V2 MPR · V3 SOC — 3 |
| **AV Matrix** | V1 base · V2 SOC — 2 |
| **Camera Controls** | MPR — 1 |
| **Display** | SOC — 1 |
| **Video Wall** | SOC — 1 |
| **Device Status** | SOC — 1 |
| **Lighting** | base — 1 |

Source rooms: Hyderabad (`17 Pax Boardroom`, `MC Hall`), Indore (`21 Pac Boardroom`, `MPR`), Pune (`SOC`).
Versioning = filename suffix `<Type>V<n>.jsx`, shown as "V<n>". Same name across rooms ⇒ separate files, never merged.

## Design tokens / responsive / animations

- Tokens, 4 themes (Alt+1–4, default Infosys Blue `#007CC3`), fonts, spacing, shadows — identical across rooms + base; already in base `styles/global.css`.
- **Breakpoints:** add `ipad` (`(min-width:1180px) and (max-width:1280px) and (max-height:820px)`); **remove `touchPanel`** (never applies on hardware; leftover `touchPanel:` classes no-op).
- **Animations** merged into root `tailwind.config.js`: `page-enter`, `modal-*`, `toast-exit`, and `gate-*` standardized on **MC Hall** timings.
- **OrientationGate:** base's is stale (framer-motion). Adopt the **MC Hall pure-CSS** gate + MC Hall `gate-*` timings; wrap the app in `App.jsx`. No framer-motion anywhere.

## Architecture (base structure unchanged — only additions)

```
src/
├─ pages/catalog.js        ← NEW: PAGE_TYPES meta + import.meta.glob version discovery
├─ pages/MainPage.jsx      ← REWRITE: library browser (type cards + version counts)
├─ pages/<Type>V<n>.jsx    ← copied page files (+ pages/<sub>/ subfolders where needed)
├─ components/layout/Navbar.jsx  ← contextual: library title on /main; version buttons + Back in a type
├─ components/OrientationGate.jsx ← REPLACE with MC Hall pure-CSS version
├─ App.jsx                 ← /main → browser; dynamic /view/:type/:version route; wrap in OrientationGate
├─ crestron/joins.js       ← LEFT ALONE (undefined joins fine)
├─ hooks/ utils/ context/ components/ui|devices|modals  ← shared, reused as-is
└─ styles/global.css       ← add a page's CSS here only if missing
```

## Phases

- **Phase 0** — Tailwind (ipad/touchPanel/animations). ✅ done
- **Phase 1** — `catalog.js`; rewrite MainPage as browser; contextual Navbar; App `/view` route + OrientationGate.
- **Phase 2** — Pilot: System Controls V1 (17 Pax).
- **Phase 3** — Remaining versioned pages.
- **Phase 4** — Base's own pages (AV Matrix V1, Audio V1, Lighting) as version files.
- **Phase 5** — `docs/THEME_LIB_GUIDE.md` (browse → pick → copy file).

## Per-page recipe

1. Copy source page → `src/pages/<Type>V<n>.jsx` verbatim (+ its `pages/<sub>/` folder if any) → auto-listed by the browser.
2. Copy any missing component/device/modal into `src/components/...`; missing CSS → `styles/global.css`. Joins: do nothing.
3. Diff vs the source app at desktop + ipad. Net change to page code = none.

## Verification

- `npm run dev`; Landing → Main shows browser with correct version counts; no import errors.
- Click a type card → navbar shows `V1…Vn` + Back; each version matches its source app at desktop + ipad.
- Copy-a-page drill: copy one untouched page file into a separate project → renders identically.

---

## Addendum (2026-06-22) — Sidebar speaker volume/mute control

> Separate from the page-migration work above — this addendum covers wiring a `Sidebar` (speaker volume/mute) into the `Presentation` and `VC` page types. Full reasoning and decision trail: [`changes.md`](./changes.md#2026-06-22--sidebar-speaker-volumemute-wired-into-presentation--vc). Canonical plan file for this addendum: `C:\Users\rohitgupta\.claude\plans\fizzy-fluttering-sketch.md`.

**Why:** the existing `Sidebar.jsx`/`SpeakerControl.jsx` in base were dead code (never imported by `App.jsx`) and matched the *wrong* lineage — the older digital-pulse/`AudioContext` design still live in the real paste-target, `D:\Rohit\Prod UI Projects\Base Project for development`, rather than the evolved analog/`audioStateStore` design used by the deployed `17 Pax Boardroom` fork. Both real projects were read directly to settle this rather than guessing.

**Key decisions (see `changes.md` for full rationale):**
- Enable-list (`SIDEBAR_ENABLED` + `SHOW_SIDEBAR_ON`) lives in `App.jsx`, **not** `catalog.js` — the real paste-target has no catalog file.
- `Sidebar`/`SpeakerControl` are a verbatim port of 17pax's version (`{ volumeJoin, powerJoin }`, `VolumeSlider`, `utils/audioStateStore.js`, auto-unmute-on-adjust), including its default join props (kept deliberately as a guard against an unmapped route falling through to `undefined` joins — a failure mode already proven in this codebase, see the VC Audio modal bug in `changes.md`).
- Layout is flex-sibling (`Sidebar` as a normal flex child), not `Base Project`'s current fixed+padding-right mechanism — no per-page margin classes, no second width number to keep in sync. `Sidebar.jsx` ships the fixed-route (non-catalog) equivalent as a commented-out block in the same file for a 2-line swap when copied elsewhere.
- Auto-unmute-on-volume-adjust was made consistent across **every** existing audio control (`AudioChannel.jsx`, `AudioChannelV3.jsx`'s digital branch, `AudioChannelV4.jsx`), not just the new `SpeakerControl`.

**Explicitly deferred:** `Base Project for development` itself is not edited — kept compatible for a future copy-paste, with a small noted CSS migration (drop `fixed`, adopt the flex-row wrapper) when the user is ready.



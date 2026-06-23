// ============================================================
// THEME LIBRARY — PAGE CATALOG (auto-discovered, no manual registry)
// ============================================================
// The library browser, the contextual navbar, and the page-view route all read
// from here. There is NOTHING to hand-edit to "activate" a page:
//
//   To add a page version → drop a file named  <TypeId>V<n>.jsx  into src/pages/
//   (e.g. PresentationV2.jsx). It is auto-listed under its type card with the
//   right version number. Copy a missing component/CSS into the shared folders
//   if the page needs one; leave joins alone (undefined joins are harmless).
//
// The only hand-authored data is PAGE_TYPES below: the display label + icon for
// each of the 10 page-type cards (the browser UI's own metadata).
// ============================================================

import { lazy } from "react";
import {
  MonitorPlay,
  SlidersHorizontal,
  Video,
  Volume2,
  Network,
  Camera,
  Monitor,
  LayoutGrid,
  Activity,
  Lightbulb,
  LayoutDashboard,
} from "lucide-react";

// Page-type cards shown on the Main library page (order = display order).
// `id` MUST match the filename prefix:  <id>V<n>.jsx
export const PAGE_TYPES = [
  { id: "Presentation",    label: "Presentation",       icon: MonitorPlay },
  { id: "SystemControls",  label: "System Controls",    icon: SlidersHorizontal },
  { id: "VC",              label: "VC / Teams / Webex", icon: Video },
  { id: "AudioControls",   label: "Audio Controls",     icon: Volume2 },
  { id: "AVMatrix",        label: "AV Matrix",          icon: Network },
  { id: "CameraControls",  label: "Camera Controls",    icon: Camera },
  { id: "DisplayControls", label: "Display",            icon: Monitor },
  { id: "VideoWall",       label: "Video Wall",         icon: LayoutGrid },
  { id: "DeviceStatus",    label: "Device Status",      icon: Activity },
  { id: "Lighting",        label: "Lighting",           icon: Lightbulb },
  { id: "RoomControls",    label: "Room Controls",      icon: LayoutDashboard },
];

const KNOWN_IDS = new Set(PAGE_TYPES.map((t) => t.id));

// Auto-discover version files in src/pages/. Two shapes:
//   • simple page:           ./<Type>V<n>.jsx          (e.g. PresentationV1.jsx)
//   • page with a subfolder:  ./<Type>V<n>/index.jsx    (e.g. SystemControlsV2/index.jsx)
// The version token is `<Type>V<n>` (ends in a digit), so shell pages
// (MainPage/LandingPage/…) are never picked up.
// Lazy (not eager) so a single page with a missing import only fails when opened,
// never breaks the whole library browser.
const modules = {
  ...import.meta.glob("./*[0-9].jsx"),
  ...import.meta.glob("./*[0-9]/index.jsx"),
};

// Build: { [typeId]: [ { version, Component }, ... ] }  sorted by version
function buildCatalog() {
  const byType = {};
  for (const path in modules) {
    const parts = path.split("/");
    const file = parts.pop().replace(/\.jsx$/, "");
    // For `<Type>V<n>/index.jsx`, the version token is the folder name, not "index".
    const token = file === "index" ? parts.pop() : file; // e.g. "PresentationV2"
    const match = token.match(/^(.+?)V(\d+)$/);
    if (!match) continue; // skip LandingPage, MainPage, copies, etc.
    const typeId = match[1];
    const version = Number(match[2]);
    if (!KNOWN_IDS.has(typeId)) continue; // only known page types
    (byType[typeId] ||= []).push({ version, Component: lazy(modules[path]) });
  }
  for (const id in byType) byType[id].sort((a, b) => a.version - b.version);
  return byType;
}

export const CATALOG = buildCatalog();

export const getType = (typeId) => PAGE_TYPES.find((t) => t.id === typeId);
export const getVersions = (typeId) => CATALOG[typeId] || [];
export const findVersion = (typeId, version) =>
  getVersions(typeId).find((v) => v.version === Number(version));

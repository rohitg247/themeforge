# OrientationGate — Final Portable Reference

> The definitive guide for locking a Crestron / WKWebView / WebXPanel React app
> to landscape orientation on iPad without flashing, blank screens, cropping,
> or breaking `vh` / `vw` units.
>
> **Drop `OrientationGate.jsx` into any new project + paste the base CSS into
> `global.css` + wrap the app + meta-tag `index.html`. Done.**

This consolidates and replaces:
- `ipad-landscape-lock.md` (v1, deprecated — CSS-transform approach)
- `orientation-refactor.md` (v2 — what was changed)
- `production-reference.md` (v2 — production checklist)

---

## TL;DR — 5-step copy-paste setup

1. **Paste** `OrientationGate.jsx` into `src/components/` (full or standalone variant — pick one below)
2. **Paste** the base resets into the top of `global.css`
3. **Add** the meta tags to `index.html`
4. **Wrap** the app inside `ThemeProvider` (full variant) or directly (standalone variant)
5. **Use** `h-full w-full` on room/page containers (not `h-screen w-screen`)

That's it. No `useEffect` on `<html>`, no `--lw` / `--lh` CSS vars, no `position: fixed` on `<html>`, no rotation transforms.

---

## Why this approach exists

### What was tried and failed (DEPRECATED — DO NOT REPEAT)

| Failed approach | Symptom in WKWebView |
|-----------------|----------------------|
| `position: fixed` + `--lw` / `--lh` pixel-clamp on `<html>` | Layout flashes on app-switch; WebView reflows independently of CSS |
| CSS `transform: rotate(90deg)` on `<html>` for portrait | Double-rotation, blank screens, content cropping |
| `visibilitychange` + `.layout-frozen` 300 ms unfreeze timer | Races with WKWebView's own re-layout |
| `overflow: hidden !important` on `<html>` | Blocks safe-area inset reporting |
| Pixel-locking width/height on `<html>` | Breaks `vh` / `vw` units across the whole app |
| `screen.orientation.lock('landscape')` alone | Inconsistent WKWebView support; advisory at best |

### What works

**Never fight the WebView's viewport.** Let it reflow naturally. Detect portrait via `matchMedia`, render a polished "Please Rotate" overlay on top while `children` stays mounted. The processor / WebSocket connection never drops, vh/vw works, no transforms anywhere.

---

## Architecture (one picture)

```
ThemeProvider                   ← outermost; required by full variant for useTheme()
  └── OrientationGate           ← always renders children; overlay is purely visual
        └── ProcessorConnectionProvider   ← stays mounted on tilt
              └── RoomStateProvider       ← stays mounted on tilt
                    └── MemoryRouter / Routes / Pages
```

**The golden rule:** anything that must survive an accidental tilt goes *inside* `OrientationGate`'s `children`. The overlay is `position: fixed; z-index: 99999` on top — it does not unmount anything.

---

## 1. OrientationGate.jsx — Full Premium Variant

> Use this when the host project already has the dark-mode TOD design system
> (`useTheme`, `computeTod`, `CURTAIN_TOD`) — gives a fully TOD-aware glass overlay
> matching `RoomGlassCurtain`.

**Dependencies:**
- `framer-motion`
- `../context/ThemeContext` exporting `useTheme()` → `{ isDarkMode }`
- `../utils/tod` exporting `computeTod()` → `'dawn' | 'day' | 'dusk' | 'night'`
- `../utils/todCurtain` exporting `CURTAIN_TOD[tod].{dark,light}.{base,shimmer}`

```jsx
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { computeTod } from "../utils/tod";
import { CURTAIN_TOD } from "../utils/todCurtain";

const EASE = [0.22, 1, 0.36, 1];

export default function OrientationGate({ children }) {
  const { isDarkMode } = useTheme();

  const [isPortrait, setIsPortrait] = useState(
    () => window.matchMedia("(orientation: portrait)").matches
  );
  const [tod, setTod] = useState(computeTod);

  useEffect(() => {
    try { screen?.orientation?.lock("landscape").catch(() => {}); } catch {}

    const mq = window.matchMedia("(orientation: portrait)");
    const handler = (e) => setIsPortrait(e.matches);
    mq.addEventListener("change", handler);

    const todTimer = setInterval(() => setTod(computeTod()), 60_000);

    return () => {
      mq.removeEventListener("change", handler);
      clearInterval(todTimer);
    };
  }, []);

  const palette    = CURTAIN_TOD[tod];
  const todBase    = isDarkMode ? palette.dark.base    : palette.light.base;
  const todShimmer = isDarkMode ? palette.dark.shimmer : palette.light.shimmer;

  const glowColor = isDarkMode
    ? { dawn: 'rgba(200,110,130,0.18)', day: 'rgba(90,130,220,0.18)', dusk: 'rgba(190,100,160,0.18)', night: 'rgba(90,110,230,0.20)' }[tod]
    : { dawn: 'rgba(255,160,180,0.22)', day: 'rgba(140,190,255,0.22)', dusk: 'rgba(230,160,220,0.22)', night: 'rgba(160,180,255,0.22)' }[tod];

  const accentColor = isDarkMode
    ? { dawn: 'rgba(220,160,180,0.90)', day: 'rgba(140,170,230,0.90)', dusk: 'rgba(210,160,210,0.90)', night: 'rgba(150,170,240,0.90)' }[tod]
    : { dawn: 'rgba(180,80,120,0.88)',  day: 'rgba(60,100,200,0.88)',  dusk: 'rgba(160,80,180,0.88)',  night: 'rgba(80,90,200,0.88)'  }[tod];

  const badgeBorder  = isDarkMode ? 'rgba(180,180,220,0.16)' : 'rgba(140,120,200,0.22)';
  const badgeBg      = isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.48)';
  const labelColor   = isDarkMode ? 'rgba(200,200,230,0.58)' : 'rgba(80,60,140,0.62)';
  const headingColor = isDarkMode ? 'rgba(232,232,252,0.93)' : 'rgba(28,22,58,0.86)';
  const subColor     = isDarkMode ? 'rgba(200,200,230,0.40)' : 'rgba(80,60,140,0.44)';

  return (
    <>
      {children}

      <AnimatePresence>
        {isPortrait && (
          <motion.div
            key="orientation-gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{
              position:      "fixed",
              inset:         0,
              zIndex:        99999,
              overflow:      "hidden",
              display:       "flex",
              flexDirection: "column",
              alignItems:    "center",
              justifyContent:"center",
              gap:           28,
            }}
          >
            {/* L1 — TOD base gradient */}
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: isDarkMode ? 0.58 : 0.48 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              style={{ background: todBase }}
            />

            {/* L2 — Vertical density mask */}
            <div
              className="absolute inset-0"
              style={{
                background: isDarkMode
                  ? "linear-gradient(to bottom, rgba(14,16,26,0.60) 0%, rgba(14,16,26,0.94) 100%)"
                  : "linear-gradient(to bottom, rgba(255,248,250,0.38) 0%, rgba(255,238,250,0.90) 100%)",
              }}
            />

            {/* L3 — Frost blur */}
            <div
              className="absolute inset-0"
              style={{
                backdropFilter:       "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
              }}
            />

            {/* L4 — Shimmer sweep */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              initial={{ opacity: 0, x: "-100%" }}
              animate={{
                opacity: [0, 0.75, 0.75, 0],
                x:       ["-100%", "-100%", "100%", "100%"],
              }}
              transition={{
                duration:    4.2,
                delay:       0.8,
                ease:        [0.32, 0, 0.68, 1],
                repeat:      Infinity,
                repeatDelay: 9,
              }}
              style={{ background: todShimmer, mixBlendMode: "overlay" }}
            />

            {/* L5 — Edge vignette */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                opacity:    isDarkMode ? 0.60 : 0.32,
                background: isDarkMode
                  ? "radial-gradient(ellipse 88% 88% at 50% 50%, transparent 38%, rgba(6,4,12,0.70) 100%)"
                  : "radial-gradient(ellipse 88% 88% at 50% 50%, transparent 38%, rgba(50,40,90,0.18) 100%)",
              }}
            />

            {/* L6 — Content */}
            <motion.div
              className="relative z-10 flex flex-col items-center select-none"
              style={{ gap: 26 }}
              initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.52, delay: 0.16, ease: EASE }}
            >
              {/* Status badge */}
              <div style={{
                display:             "flex",
                alignItems:          "center",
                gap:                 7,
                padding:             "5px 14px 5px 10px",
                borderRadius:        100,
                border:              `1px solid ${badgeBorder}`,
                background:          badgeBg,
                backdropFilter:      "blur(12px)",
                WebkitBackdropFilter:"blur(12px)",
                boxShadow:           isDarkMode
                  ? "0 1px 12px rgba(0,0,0,0.22)"
                  : "0 1px 12px rgba(100,80,180,0.08)",
              }}>
                <motion.span
                  style={{
                    width: 6, height: 6, borderRadius: "50%",
                    background: accentColor, display: "block", flexShrink: 0,
                  }}
                  animate={{ opacity: [1, 0.3, 1], scale: [1, 0.72, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                />
                <span style={{
                  fontSize: 10, fontWeight: 600,
                  letterSpacing: "0.28em", textTransform: "uppercase",
                  color: labelColor,
                }}>
                  Landscape Required
                </span>
              </div>

              {/* Rotate icon with ambient halo */}
              <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    width: 116, height: 116,
                    background: `radial-gradient(circle, ${glowColor} 0%, transparent 72%)`,
                    filter: "blur(16px)",
                  }}
                />
                <motion.div
                  animate={{ rotate: [0, 90, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: EASE, repeatDelay: 2 }}
                  style={{ color: accentColor }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={64} height={64}
                    fill="none" viewBox="0 0 24 24"
                    stroke="currentColor" strokeWidth={1.2}
                    strokeLinecap="round" strokeLinejoin="round"
                  >
                    <rect x={5} y={2} width={14} height={20} rx={2} />
                    <path d="M17.5 2.5 A11 11 0 0 1 21 12" />
                    <polyline points="20,8.5 21,12 17.5,12" />
                  </svg>
                </motion.div>
              </div>

              {/* Heading */}
              <h2 style={{
                fontSize:      "clamp(1.5rem, 4vw, 2.4rem)",
                fontWeight:    200,
                letterSpacing: "-0.025em",
                color:         headingColor,
                lineHeight:    1,
                margin:        0,
                textShadow:    isDarkMode
                  ? "0 2px 28px rgba(0,0,0,0.35), 0 0 80px rgba(100,110,200,0.14)"
                  : "0 2px 22px rgba(120,100,180,0.18)",
              }}>
                Please Rotate Your Device
              </h2>

              {/* Divider */}
              <div style={{
                width: 52, height: 1,
                background: isDarkMode
                  ? "linear-gradient(90deg, transparent, rgba(180,180,220,0.22), transparent)"
                  : "linear-gradient(90deg, transparent, rgba(140,120,200,0.32), transparent)",
              }} />

              {/* Sub-label */}
              <p style={{
                fontSize: 10, fontWeight: 500,
                letterSpacing: "0.30em", textTransform: "uppercase",
                color: subColor, margin: 0,
              }}>
                Rotate to landscape to continue
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
```

---

## 2. OrientationGate.jsx — Standalone Variant (zero project deps)

> Use this for a fresh project that doesn't have `useTheme` / TOD utilities yet.
> Only needs `framer-motion`. The visuals are a tasteful default — adjust colours later if you want.

```jsx
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// Defaults — replace with your design tokens if you have them.
const COLORS = {
  baseGradient:   "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(90,130,220,0.22) 0%, transparent 62%), linear-gradient(160deg, rgba(14,18,28,0.96) 0%, rgba(18,24,38,0.94) 44%, rgba(14,18,32,0.96) 100%)",
  densityMask:    "linear-gradient(to bottom, rgba(14,16,26,0.60) 0%, rgba(14,16,26,0.94) 100%)",
  vignette:       "radial-gradient(ellipse 88% 88% at 50% 50%, transparent 38%, rgba(6,4,12,0.70) 100%)",
  shimmer:        "linear-gradient(105deg, transparent 28%, rgba(80,120,200,0.07) 46%, rgba(120,100,200,0.09) 52%, transparent 72%)",
  accent:         "rgba(140,170,230,0.90)",
  glow:           "rgba(90,130,220,0.20)",
  badgeBorder:    "rgba(180,180,220,0.16)",
  badgeBg:        "rgba(255,255,255,0.05)",
  label:          "rgba(200,200,230,0.58)",
  heading:        "rgba(232,232,252,0.93)",
  sub:            "rgba(200,200,230,0.40)",
};

export default function OrientationGate({ children }) {
  const [isPortrait, setIsPortrait] = useState(
    () => window.matchMedia("(orientation: portrait)").matches
  );

  useEffect(() => {
    try { screen?.orientation?.lock("landscape").catch(() => {}); } catch {}
    const mq = window.matchMedia("(orientation: portrait)");
    const handler = (e) => setIsPortrait(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <>
      {children}
      <AnimatePresence>
        {isPortrait && (
          <motion.div
            key="orientation-gate"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{
              position: "fixed", inset: 0, zIndex: 99999, overflow: "hidden",
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: 28,
            }}
          >
            <div style={{ position: "absolute", inset: 0, background: COLORS.baseGradient, opacity: 0.58 }} />
            <div style={{ position: "absolute", inset: 0, background: COLORS.densityMask }} />
            <div style={{ position: "absolute", inset: 0, backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)" }} />
            <motion.div
              style={{ position: "absolute", inset: 0, pointerEvents: "none", background: COLORS.shimmer, mixBlendMode: "overlay" }}
              initial={{ opacity: 0, x: "-100%" }}
              animate={{ opacity: [0, 0.75, 0.75, 0], x: ["-100%", "-100%", "100%", "100%"] }}
              transition={{ duration: 4.2, delay: 0.8, ease: [0.32, 0, 0.68, 1], repeat: Infinity, repeatDelay: 9 }}
            />
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.60, background: COLORS.vignette }} />

            <motion.div
              style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", userSelect: "none", gap: 26 }}
              initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.52, delay: 0.16, ease: EASE }}
            >
              <div style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "5px 14px 5px 10px", borderRadius: 100,
                border: `1px solid ${COLORS.badgeBorder}`, background: COLORS.badgeBg,
                backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
                boxShadow: "0 1px 12px rgba(0,0,0,0.22)",
              }}>
                <motion.span
                  style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.accent, display: "block", flexShrink: 0 }}
                  animate={{ opacity: [1, 0.3, 1], scale: [1, 0.72, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                />
                <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.28em", textTransform: "uppercase", color: COLORS.label }}>
                  Landscape Required
                </span>
              </div>

              <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{
                  position: "absolute", width: 116, height: 116, borderRadius: "50%", pointerEvents: "none",
                  background: `radial-gradient(circle, ${COLORS.glow} 0%, transparent 72%)`, filter: "blur(16px)",
                }} />
                <motion.div
                  animate={{ rotate: [0, 90, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: EASE, repeatDelay: 2 }}
                  style={{ color: COLORS.accent }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width={64} height={64}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                    strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round">
                    <rect x={5} y={2} width={14} height={20} rx={2} />
                    <path d="M17.5 2.5 A11 11 0 0 1 21 12" />
                    <polyline points="20,8.5 21,12 17.5,12" />
                  </svg>
                </motion.div>
              </div>

              <h2 style={{
                fontSize: "clamp(1.5rem, 4vw, 2.4rem)", fontWeight: 200,
                letterSpacing: "-0.025em", color: COLORS.heading,
                lineHeight: 1, margin: 0,
                textShadow: "0 2px 28px rgba(0,0,0,0.35), 0 0 80px rgba(100,110,200,0.14)",
              }}>
                Please Rotate Your Device
              </h2>

              <div style={{
                width: 52, height: 1,
                background: "linear-gradient(90deg, transparent, rgba(180,180,220,0.22), transparent)",
              }} />

              <p style={{
                fontSize: 10, fontWeight: 500, letterSpacing: "0.30em",
                textTransform: "uppercase", color: COLORS.sub, margin: 0,
              }}>
                Rotate to landscape to continue
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
```

---

## 3. global.css — Required Base Resets

> **Important:** OrientationGate's visuals are 100% inline-styled inside the component.
> There are **no OrientationGate-specific CSS rules** in `global.css`.
> What `global.css` contributes are two small generic blocks the gate depends on:
> (a) base resets at the top, and (b) `overflow: hidden` on `html/body/#root` inside `@layer base`
> so the overlay fully covers a non-scrolling page.

### 3a — Paste at the very top of `global.css`, **before** `@tailwind base`

```css
/* ============================================
   ORIENTATION-GATE BASE RESETS — required
   No !important. No fixed positioning on html.
   No width/height pinning. No transforms.
   ============================================ */

html, body, #root {
  margin: 0;
  padding: 0;
  height: 100%;
}

body {
  overscroll-behavior: none;
  touch-action: manipulation;
}

@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 3b — Inside `@layer base`, after Tailwind imports

```css
@layer base {
  body {
    background-color: var(--color-bg);
    color: var(--color-text);
    font-family: 'Inter', -apple-system, system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow: hidden;                       /* ⬅ required — page must not scroll */
    transition: background-color 0.3s ease, color 0.3s ease;
  }

  html, body, #root {
    overflow: hidden;                       /* ⬅ required — overlay covers full viewport */
  }
}
```

> The `overflow: hidden` on `html, body, #root` is what guarantees the
> `position: fixed; inset: 0` overlay actually fills the screen without the
> document scrolling out from under it. Without this rule the gate still works
> but the underlying app can scroll behind the overlay during rotation.

If the project is **non-Tailwind**, also paste these helper utilities — they replicate the four Tailwind utility classes that the full variant uses (`absolute`, `inset-0`, `pointer-events-none`, `rounded-full`, `relative`, `z-10`, `flex`, `flex-col`, `items-center`, `select-none`):

```css
/* Drop-in equivalents — only needed if NOT using Tailwind */
.absolute            { position: absolute; }
.relative            { position: relative; }
.inset-0             { top: 0; right: 0; bottom: 0; left: 0; }
.pointer-events-none { pointer-events: none; }
.rounded-full        { border-radius: 9999px; }
.z-10                { z-index: 10; }
.flex                { display: flex; }
.flex-col            { flex-direction: column; }
.items-center        { align-items: center; }
.select-none         { user-select: none; -webkit-user-select: none; }
```

> The **standalone variant** in section 2 uses no `className` utilities — only inline `style` — so non-Tailwind projects can skip the helper utilities and use that variant directly.

### What MUST NOT be in global.css

| Declaration | Why to avoid |
|-------------|-------------|
| `position: fixed` on `html` or `body` | Causes WKWebView reflow on app-switch |
| `overflow: hidden !important` on `html` | Blocks safe-area inset reporting |
| `width / height: Xpx !important` on `html` | Breaks `vh` / `vw` everywhere |
| `transform: rotate()` on `html` | Conflicts with WKWebView compositor |
| `backface-visibility: hidden` on `html` | Unnecessary without 3D transforms |
| `.layout-frozen`, `.rotated-landscape`, `.portrait-cw/ccw` | Old v1 CSS — must be absent |
| `--lw` / `--lh` CSS custom properties on `html` | Old v1 vars — must be absent |

> If you copied an older project, **strip every one of the above** before going to prod.

---

## 4. index.html — Required Meta Tags

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />

    <!-- Locks scale, prevents user zoom, enables safe-area insets -->
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0, maximum-scale=1.0,
               user-scalable=no, viewport-fit=cover"
    />

    <!-- Full-screen WKWebView -->
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />

    <!-- Advisory landscape hint (Crestron WKWebView may ignore — gate enforces) -->
    <meta name="screen-orientation" content="landscape" />
    <meta name="orientation" content="landscape" />

    <title>Your App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

`viewport-fit=cover` is required for safe-area insets.
`maximum-scale=1.0, user-scalable=no` prevents zoom on input focus.

---

## 5. App.jsx — Provider Wiring

```jsx
import { useEffect } from "react";
import { MemoryRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { ProcessorConnectionProvider } from "./context/ProcessorConnectionContext";
import { RoomStateProvider } from "./context/RoomStateContext";
import OrientationGate from "./components/OrientationGate";

import roomHero1 from "./assets/images/room1.jpg";
import roomHero2 from "./assets/images/room2.jpg";

function App() {
  // Pre-decode all hero images so backdrop-filter has real content to sample
  useEffect(() => {
    [roomHero1, roomHero2].forEach((src) => {
      const img = new Image();
      img.src = src;
      if (typeof img.decode === "function") img.decode().catch(() => {});
    });
  }, []);

  return (
    <ThemeProvider>
      <OrientationGate>
        <ProcessorConnectionProvider>
          <RoomStateProvider>
            <MemoryRouter initialEntries={["/dashboard"]}>
              <div
                className="app-root w-full h-full overflow-hidden flex flex-col"
                style={{ background: "var(--color-bg)" }}
              >
                <Routes>{/* … your routes … */}</Routes>
              </div>
            </MemoryRouter>
          </RoomStateProvider>
        </ProcessorConnectionProvider>
      </OrientationGate>
    </ThemeProvider>
  );
}
export default App;
```

**Rules:**
- `ThemeProvider` **above** `OrientationGate` — full variant calls `useTheme()`.
- `ProcessorConnectionProvider` + `RoomStateProvider` **inside** `OrientationGate`'s children — they stay mounted forever; the overlay never tears them down.
- Standalone variant: drop `ThemeProvider` if you don't need it.

---

## 6. Page-Level Conventions

### Room pages — use `h-full w-full`

```jsx
<div
  className="h-full w-full overflow-hidden relative page-room"
  style={{ background: isDarkMode ? TOD_ROOM[tod].dark : TOD_ROOM[tod].light }}
>
  {/* hero, controls, RoomGlassCurtain, FloatingDock */}
</div>
```

`h-full w-full` correctly inherits the document's natural dimensions. No vh/vw fighting.

### Dashboard / Settings — `min-h-screen` is fine

```jsx
<div
  className="min-h-screen relative overflow-hidden page-dashboard"
  data-tod={tod}
  style={{ background: "var(--color-bg)" }}
>
```

These pages use viewport-relative units because there is no longer a CSS lock to clash with them. Without the v1 `position: fixed` on `html`, `vh`/`vw` work normally inside WKWebView.

### Synchronous initial state — kills the flash frame

```jsx
const [tod, setTod] = useState(computeTodRoom);   //  ✅  sync init
// NOT:  const [tod, setTod] = useState();         //  ❌  undefined first frame
```

### Hero as CSS background-image (not `<img>`)

```jsx
<div
  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
  style={{ backgroundImage: `url(${roomHeroImg})` }}
/>
```

Combined with `image.decode()` preload in `App.jsx`, the JPEG bitmap is in the decode cache before any room navigation — `backdrop-filter` samples a fully-textured hero from frame zero. No `imageLoaded` state. No opacity ramps.

---

## 7. Why each piece is the way it is

| Piece | Reason |
|-------|--------|
| `window.matchMedia("(orientation: portrait)")` | Reliable in WKWebView; doesn't race with the WebView's own viewport reporting |
| `useState(() => mq.matches)` synchronous init | No portrait-flash frame on landscape boot |
| `mq.addEventListener("change", …)` + cleanup | Event-driven, no polling, no leaks |
| `screen.orientation.lock("landscape")` in try/catch | Best-effort native hint; silently ignored if unsupported |
| Always render `children` | Crestron WS / processor connection never drops on tilt |
| Overlay via `position: fixed; zIndex: 99999` | Covers the app visually; never unmounts anything |
| `framer-motion` + `AnimatePresence` | Smooth fade in/out, matches the rest of the app's animation grammar |
| TOD palette in full variant | Visual continuity with `RoomGlassCurtain` — overlay feels like part of the app, not an error screen |
| `image.decode()` preload in `App.jsx` mount | Forces hero JPEGs into decode cache, eliminates backdrop-filter flash on room navigation |
| `h-full w-full` on room pages | Inherits natural dims; no vh/vw fighting |
| `min-h-screen` on dashboard / settings | Fine without v1 CSS lock — vh/vw work normally |
| Synchronous `useState(computeTodRoom)` | Page renders with correct TOD from frame zero |

---

## 8. Production Checklist

### Orientation
- [ ] `OrientationGate.jsx` exists in `src/components/`
- [ ] `OrientationGate` wraps connection providers and routes
- [ ] `OrientationGate` is **inside** `ThemeProvider` (full variant only)
- [ ] `window.matchMedia("(orientation: portrait)")` used — not `innerWidth/Height`
- [ ] `mq.removeEventListener` in `useEffect` cleanup
- [ ] `screen.orientation.lock()` wrapped in `try { … } catch {}`

### Global CSS hygiene
- [ ] Base resets (section 3a) at the top, **before** `@tailwind base`
- [ ] `overflow: hidden` on `html, body, #root` inside `@layer base` (section 3b)
- [ ] No `position: fixed` on `html` / `body`
- [ ] No `transform: rotate()` on `html`
- [ ] No `--lw` / `--lh` custom properties on `html`
- [ ] No `.layout-frozen`, `.rotated-landscape`, `.portrait-cw`, `.portrait-ccw` rules
- [ ] No `width / height: Xpx !important` on `html`
- [ ] No CSS rule in `global.css` references `OrientationGate` — component is self-contained

### index.html
- [ ] `viewport-fit=cover` present
- [ ] `maximum-scale=1.0, user-scalable=no` present
- [ ] `apple-mobile-web-app-capable` present
- [ ] `apple-mobile-web-app-status-bar-style` present

### Pages
- [ ] Room pages use `h-full w-full overflow-hidden relative page-room`
- [ ] Room pages set TOD background on root `<div>` — no `background: 'transparent'`
- [ ] Hero loaded as CSS `background-image`, not `<img>`
- [ ] No `imageLoaded` state that starts `false`
- [ ] `useState(computeTodRoom)` synchronous initialiser
- [ ] Gradient overlays render at full opacity from frame zero

### Boot
- [ ] All hero images preloaded with `new Image() + img.src + img.decode()` in `App.jsx` mount
- [ ] App root `<div>` has `var(--color-bg)` background, not transparent

---

## 9. Known gotchas

| Gotcha | Why |
|--------|-----|
| Removing the v1 CSS lock from existing project | Strip **all** `--lw`, `--lh`, `.layout-frozen`, `.portrait-cw/ccw`, `.rotated-landscape`, `position: fixed` on `html` — they will silently conflict |
| `screen.orientation.lock()` may throw synchronously | Hence the `try { … } catch {}` — never let it bubble |
| Initial render mismatch on landscape boot | Use **synchronous** `useState` initialiser (`() => mq.matches`) — not `useState(false)` + `useEffect` |
| TOD timer not cleaned up | Always `clearInterval(todTimer)` in cleanup (full variant) |
| Children not mounted = connection drops | Never conditionally render `children` — overlay must be *above*, not *instead* |
| `h-screen` / `w-screen` on room pages | Use `h-full` / `w-full` to inherit document dims naturally |
| `screen.orientation.lock` requires fullscreen on some platforms | Treat as bonus; gate handles real enforcement |

---

## 10. Migration checklist (copy from old project)

1. Open old project's `App.jsx` — **delete** any `useEffect` containing `--lw`, `--lh`, `applyOrientation`, `layout-frozen`, `screen.orientation.angle`. Keep only the `image.decode()` preload.
2. Open old project's `global.css` — **delete** the entire `/* LANDSCAPE ORIENTATION LOCK */` block. Replace with the section 3 base resets.
3. Open old project's `index.html` — keep the meta tags from section 4. Strip any `<style>` blocks that pin html dimensions.
4. Drop in `src/components/OrientationGate.jsx` (full or standalone).
5. Wire it in `App.jsx` per section 5.
6. Pages: replace `h-screen w-screen` → `h-full w-full` on room roots. Set TOD background on root `<div>` directly. Remove `imageLoaded` state. Use synchronous `useState(computeTodRoom)`.
7. Boot: verify hero `image.decode()` preload in `App.jsx` mount effect.
8. Test: rotate device to portrait → overlay shows. Rotate back → overlay fades out. App-switch away and back → no flash, no reflow, processor stays connected.

---

## Appendix A — Verbatim file map for *this* project

- Component: [src/components/OrientationGate.jsx](src/components/OrientationGate.jsx)
- App wiring: [src/App.jsx](src/App.jsx)
- Base CSS resets: [src/styles/global.css:1-14](src/styles/global.css#L1-L14)
- `@layer base` overflow rules: [src/styles/global.css:656-678](src/styles/global.css#L656-L678)
- Meta tags: [index.html](index.html)
- TOD utilities (full variant deps): [src/utils/tod.js](src/utils/tod.js), [src/utils/todCurtain.js](src/utils/todCurtain.js)
- Room page reference: [src/pages/HomeCinemaPage.jsx:261](src/pages/HomeCinemaPage.jsx#L261), [src/pages/LivingRoomPage.jsx:254](src/pages/LivingRoomPage.jsx#L254), [src/pages/HomeCinemaExpPage.jsx:445](src/pages/HomeCinemaExpPage.jsx#L445)
- Dashboard/Settings reference: [src/pages/DashboardPage.jsx:498](src/pages/DashboardPage.jsx#L498), [src/pages/SettingsPage.jsx:345](src/pages/SettingsPage.jsx#L345)

---

## Appendix B — Everything OrientationGate touches (cheat sheet)

| Concern | Where it lives | Status in `global.css` |
|---------|---------------|------------------------|
| Overlay visuals | Inline `style` inside `OrientationGate.jsx` | none required |
| Tailwind utilities used | `absolute`, `inset-0`, `pointer-events-none`, `rounded-full`, `relative`, `z-10`, `flex`, `flex-col`, `items-center`, `select-none` | provided by `@tailwind utilities` |
| Page-fills-viewport behaviour | `html, body, #root { overflow: hidden; height: 100%; }` | section 3a + 3b |
| Reset margins / paddings | Top of `global.css` | section 3a |
| iOS rubber-band scroll | `overscroll-behavior: none; touch-action: manipulation;` on body | section 3a |
| Safe-area insets | `viewport-fit=cover` meta | section 4 |
| Native lock hint | `screen.orientation.lock("landscape")` inside the component | none required |
| Connection persistence | Provider order in `App.jsx` | none required |

**Net CSS additions specifically for OrientationGate: zero rules in `global.css`.** Sections 3a + 3b are generic full-screen-app resets that any iPad WKWebView project would want anyway — OrientationGate just depends on them being present.

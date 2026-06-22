# Deployment Guide

How to build and deploy the AV Control Panel to a Crestron processor or touch screen via `ch5-cli`.

---

## Prerequisites

- Node ≥ 18, npm.
- Project dependencies installed: `npm install`.
- `@crestron/ch5-utilities-cli` is included as a project dependency, so the `ch5-cli` binary is available via npm scripts. (For ad-hoc use: `npx ch5-cli ...`.)
- Network access to the target processor (default IP `10.1.1.40` — change with the `-H` flag).
- Credentials for the device (the `-p` flag in our scripts prompts for them).

---

## Valid `-t` deploy targets

Per [Crestron's official CH5 docs](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/UI-CH5-Archives.htm):

| Target | Destination | What it produces |
|---|---|---|
| `web` | control system | HTML5 Web XPanel project (browser-served) — **this IS the WebXPanel deployment target** |
| `mobile` | control system | Packaged for the Crestron ONE mobile app (docs flag this as "coming soon" but works in practice) |
| `touchscreen` | touch panel | Native UI deployed directly onto the panel |
| `controlsystem` | control system | Documented as producing the WebXPanel result — functionally redundant with `web` |

> **Note:** `webxpanel` is NOT a `-t` target. `web` is the WebXPanel deploy. The `controlsystem` script in this project is kept for parity with the official documentation but produces the same result as `web` for our use case.

---

## Build + archive (`ch5-cli archive`)

Vite builds the React app to `dist/`, then `ch5-cli archive` packages it into a `.ch5z` file at the project root:

```bash
npm run build            # vite build → dist/
npm run build:archive    # ch5-cli archive -p ch5-react -d dist -o .
```

`build:archive` produces `ch5-react.ch5z` — that's the artifact every `deploy:*` script consumes.

---

## One-step build + archive + deploy

Each target has a `*:onestep` script that runs build → archive → deploy in sequence:

```bash
# HTML5 Web XPanel (default — browser + WebXPanel clients)
npm run deploy:onestep

# Crestron ONE mobile app
npm run deploymobile:onestep

# Touch panel (native on-panel UI)
npm run deploytouchscreen:onestep

# controlsystem (functionally equivalent to deploy:onestep for WebXPanel)
npm run deploycontrolsystem:onestep
```

The one-step scripts are the safest demo flow — you always ship a fresh build.

---

## Individual deploy scripts

If the build is already fresh and you just want to push:

```bash
npm run deploy              # -t web
npm run deploy:mobile       # -t mobile
npm run deploy:touchscreen  # -t touchscreen
npm run deploy:controlsystem # -t controlsystem
```

All four target `10.1.1.40` and prompt for credentials (`-p` flag).

---

## Changing the processor IP

Edit the `-H` flag in `package.json`. For ad-hoc use:

```bash
npx ch5-cli deploy -p -H 192.168.1.50 -t web ch5-react.ch5z
```

---

## Underlying `ch5-cli` commands

The scripts wrap two CLI commands. Common flags:

**Archive:**
```bash
ch5-cli archive -p <project-name> -d <build-dir> -o <output-dir>
# -p  project name (also the .ch5z filename)
# -d  source directory (Vite's dist/)
# -o  output directory (. = project root)
```

**Deploy:**
```bash
ch5-cli deploy -p -H <ip-or-host> -t <target> <archive>.ch5z
# -p  prompt for user/password
# -H  device IP or hostname
# -t  target type: web | mobile | touchscreen | controlsystem
```

Run `npx ch5-cli archive --help` or `npx ch5-cli deploy --help` for the full option list.

---

## Pre-demo deploy checklist

For a live demo to web/WebXPanel target:

```bash
npm run lint              # catch issues early
npm run deploy:onestep    # build + archive + deploy
```

Open the WebXPanel URL on the processor (`http://10.1.1.40/...` — check the processor's web admin for the exact path) and verify:
- Landing → Enter → Main loads.
- All four nav buttons reach their pages.
- Settings page shows a green processor connection (heartbeat 10s interval).
- Sliders update, joins fire (visible in console: `📤` send / `📥` receive).

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `ch5-cli: command not found` | Dependency not installed | `npm install` |
| `Cannot find module 'dist/...'` during archive | Build never ran | Use `*:onestep` scripts |
| `Could not connect to <IP>` during deploy | Processor unreachable / wrong IP | Ping it; check `-H` flag |
| Deploy succeeds, panel shows blank | WebXPanel handshake failing | Check Settings page heartbeat tab; verify `ipId` in `main.jsx` matches processor config |
| Joins send but don't receive | Subscription dropped (rare with new hooks) | Check console for `📡 Subscribing` / `📥 received` logs |

---

## References

- [Create and Deploy CH5 Archives (Crestron)](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/UI-CH5-Archives.htm) — official `-t` target list
- [Deploy the Project (Crestron)](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Platforms/X-Deploy.htm)
- [Touch Screen Deployment (Crestron)](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Platforms/Touch-Screen-Deploy.htm)
- [HTML5 Web XPanel Deployment (Crestron)](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Platforms/Web-XPanel.htm)
- [@crestron/ch5-utilities-cli on npm](https://www.npmjs.com/package/@crestron/ch5-utilities-cli)

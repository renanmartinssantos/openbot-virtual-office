# OpenBot Virtual Office (OVO)

<p align="center">
  <img src="docs/assets/logo.png" alt="OpenBot Virtual Office (OVO) logo" width="50%">
</p>

<!-- Badges built with https://github.com/ileriayo/markdown-badges (shields.io) -->
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge&logo=open-source-initiative&logoColor=white)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg?style=for-the-badge)](package.json)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522.18-339933.svg?style=for-the-badge&logo=nodedotjs&logoColor=white)](package.json)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)](package.json)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)](package.json)
[![PixiJS](https://img.shields.io/badge/PixiJS-8-FF4DB8.svg?style=for-the-badge&logo=pixijs&logoColor=white)](package.json)
[![Zustand](https://img.shields.io/badge/Zustand-5-2D3748.svg?style=for-the-badge)](package.json)
[![SQLite: read-only](https://img.shields.io/badge/SQLite-read--only-003B57.svg?style=for-the-badge&logo=sqlite&logoColor=white)](docs/OPENBOT_OFFICE_API.md)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=for-the-badge)](#license)

💙 **Support OVO:** If you find this project useful, you can support its maintenance and future development with a voluntary donation.

### Crypto donations

| Network | Address |
|---|---|
|[![Bitcoin](https://img.shields.io/badge/bitcoin-%23F7931A.svg?style=for-the-badge&logo=bitcoin&logoColor=white)](#crypto-donations) | `bc1qp9qsdgnwfpce307crhguhjvvq8hdlcjwn4260c` |
|[![Ethers](https://img.shields.io/badge/ethers-%232535A0.svg?style=for-the-badge&logo=ethers&logoColor=white)](#crypto-donations) | `0xec37d1638Bcb0241eB2e9e5bE98983e91aa3bE45` |
|[![Solana](https://img.shields.io/badge/solana-%239945FF.svg?style=for-the-badge&logo=solana&logoColor=white)](#crypto-donations) | `DLmb29BaPDGZk3iSv3enaLiHRFjQ1mvwdjk4mNkfLjXM` |
|[![Polygon](https://img.shields.io/badge/polygon-%238247E5.svg?style=for-the-badge&logo=polygon&logoColor=white)](#crypto-donations) | `0xec37d1638Bcb0241eB2e9e5bE98983e91aa3bE45` |

> USDT transfers can go via ERC-20, SPL, or Polygon. BTC is native. Verify the address before sending.

**PayPal:** [paypal.me/abewisnu](https://paypal.me/abewisnu)

**OpenBot Virtual Office** — **OVO** for short — is a *visualisation* of the work running inside
OpenBot, rendered as a 2D / 2.5D isometric pixel-art virtual office. Its role is **observe only**:
OVO has no chat, no command box, and cannot send instructions to an agent. Instructions stay in
OpenBot itself; OVO shows the consequences — who is working, who is idle, who is waiting for an
answer, and who has unread messages.

Switch live between an *Elevated Top-Down Orthographic (2D)* view and a *2:1 Pixel-Art Isometric
(3D)* perspective (`Settings → Perspective`) that you can pan and zoom. Every asset — from dark-mode
IDE monitors, keyboards, compact desk lamps, and sculpted botanical planters to architectural room
plates and four selectable character styles — is generated programmatically (no external image files).

The office canvas fills the viewport; the sidebar is a **floating panel** laid over it —
fixed with a 16 px gap from the top, left and bottom edges, an all-round 1 px border and a
layered drop shadow, and square corners throughout (matching the pixel look). No layout space is
reserved for it, so hiding the sidebar leaves the canvas exactly as it was.

The panel is **frosted glass**: `rgba(25, 21, 32, 0.55)` over
`backdrop-filter: blur(20px) saturate(135%)`, so the office reads through it while the text keeps
its contrast. Inner cards, notices and the font picker use thinner translucent layers instead of
opaque fills, and the reopen handle gets the same treatment. Browsers without `backdrop-filter`
fall back to `rgba(25, 21, 32, 0.94)` via `@supports not (...)`, so the panel never turns into
translucent text over sprites.

**Team activity** lists one row per phase with its count. Clicking a non-empty row expands the
agents in that phase (alphabetical, real `name` from the roster); clicking a name focuses that agent
in the office and opens its info panel. Empty phases are disabled — nothing to list.

The data is **not mock**: the app reads OpenBot's SQLite database **read-only** through
`GET /api/agents` and renders each agent's `phase` + `activity`. The mock roster is a
**last resort**: the board opens empty with a grey `Connecting` badge, fills from the
first successful fetch, and only falls back to mock when a fetch actually fails on a board
that never loaded live. A polling error on a working board keeps the last live snapshot.

Start here:
- [`docs/OPENBOT_OFFICE_API.md`](docs/OPENBOT_OFFICE_API.md) — data contract (wire shape, fields, windows)
- [`docs/OPENBOT_OFFICE_RUNTIME.md`](docs/OPENBOT_OFFICE_RUNTIME.md) — runtime & operations
- [`docs/OPENBOT_OFFICE_GUIDE.md`](docs/OPENBOT_OFFICE_GUIDE.md) — implementation map (file by file)
- [`docs/OVO_OFFICE_LAYOUT.md`](docs/OVO_OFFICE_LAYOUT.md) — rooms, tile coordinates, dressing
- [`docs/OVO_ART_STYLE.md`](docs/OVO_ART_STYLE.md) — pixel-art spec, depth pass, motion & performance
- [`docs/OVO_THEME.md`](docs/OVO_THEME.md) — sidebar font and UI theme
- [`docs/OVO_AVATARS.md`](docs/OVO_AVATARS.md) — avatar recipe, info-card chrome, workspace footprint
- [`docs/OVO_PHASES.md`](docs/OVO_PHASES.md) — phase / activity rules and per-phase office effects

## Screenshots

Every shot in `docs/assets/` came from the running app in a **1600 × 1000** viewport (`1×`, dark
theme) fed by a **dummy roster of 11 agents** served on `/api/agents` (same field set as the real
endpoint, so the sidebar badge reads `Live`). Two panels (`sidebar.png`, `info-panel.png`) are
crops; the rest are full **1600 × 1000** captures across Day, Dusk, and Night atmospheres:

| File | Pixels | Frame |
|---|---|---|
| `office-overview.png` | 1600 × 1000 | Top-Down (2D), full viewport, sidebar hidden, Day + Warm Oak |
| `isometric-overview.png` | 1600 × 1000 | Isometric (3D), full floorplate at 60% zoom, architectural room plates |
| `sidebar.png` | 304 × 968 | crop of the floating sidebar (`Working` expanded) |
| `info-panel.png` | 746 × 92 | crop of the selected-agent info card (`Follow` toggle) |
| `agent-panel.png` | 1600 × 1000 | full viewport with selected agent & info strip open |
| `night-moody-lighting.png` | 1600 × 1000 | Isometric Night + Moody night lighting (Low-Key + Pools of Light) |
| `settings-customization.png` | 1600 × 1000 | Settings open (Dusk, Herringbone floor, Assorted Mix plants, Executive Suit, Isometric 3D, Geist Pixel) |
| `room-navigation.png` | 1600 × 1000 | Top-right `Meeting` quick-jump (`125%` zoom + `3 s` highlight box) |
| `office-activity.gif` | 640 × 400 | 10 s isometric timelapse clip, 10 fps (`ffmpeg`) |

The workspace identity is
a demo one — name **Virtual Office**, custom circular profile avatar via `/api/office-avatar` — so
the documentation never shows a real account name or avatar. No mock lives in a component: the
world, the sidebar and the info card all read the same store shape they read in production.

<!-- Side-by-side on GitHub, stacked on narrow screens: two cells, one image each. -->
| <img src="docs/assets/office-overview.png" alt="Full office canvas with the sidebar hidden (Top-Down 2D)" width="100%"> | <img src="docs/assets/isometric-overview.png" alt="Full Isometric 3D office perspective with room plates" width="100%"> |
|:--:|:--:|
| **1 · Top-Down (2D), sidebar hidden** — workstation block on the right (dark-mode IDE monitors, keyboards, compact outer-corner desk lamps), 2.5D glass Meeting Room, Lounge, Pantry & Storage (vertical carpet-edge nameplate), organic botanical planters, and the foreground-labeled raised-floor NOC on the left, plus the top-right room/zoom bar (`50%–300%`). | **2 · Isometric (3D) perspective** — live-switchable 2:1 pixel-art isometric mode (`Isometric.ts` & `IsometricAssets.ts`) with full topological depth sorting (`sortIsoOrder`), isometric sit/walk/idle animations, and flush wall/floor architectural room plates across all five zones. |

| <img src="docs/assets/sidebar.png" alt="Floating sidebar with the team activity list" width="55%"> | <img src="docs/assets/agent-panel.png" alt="Office with an agent selected and its info strip open" width="100%"> |
|:--:|:--:|
| **3 · Sidebar** — frosted panel floating 16 px from every edge, showing **Virtual Office** with its circular profile avatar, `Live` source badge, clock, expandable phase rows, updates feed, **Settings**, and footer links. | **4 · Agent selected in the office** — clicking an agent or workstation outlines it (`Follow` toggle on the bottom glass info strip) while keeping the roster visible in the sidebar. |

<img src="docs/assets/info-panel.png" alt="Info panel for the selected agent" width="100%">

**5 · Info panel** — close-up of the card: the agent's name and role, live `phase` badge,
interactive **Follow** lock toggle (`Following`), highest-priority `activity` note, placement
(`Zone`, workstation id), workspace footprint on disk, world `Position` and `Unread` count. The pixel
face is drawn from `avatarSeed`, so the same agent keeps the same face on every reload.

| <img src="docs/assets/night-moody-lighting.png" alt="Isometric Night atmosphere with Moody night lighting pools of light" width="100%"> | <img src="docs/assets/settings-customization.png" alt="Settings panel showing floor, plant, character, perspective, atmosphere and font options" width="100%"> |
|:--:|:--:|
| **6 · Moody night lighting (Isometric)** — Night mode with **Moody night lighting** enabled (default on): Low-Key dark ambient layer with warm Pool-of-Light cutouts around floor lamps and wall sconces, per-desk outer-corner lamps for seated `ready`/`working` agents, monitors, Lounge and Pantry, plus NOC rack LED halos. | **7 · Settings customisation** — Dusk atmosphere with **Herringbone** floor tiles, **Assorted Mix** botanical planters, **Executive Suit** characters, **Isometric (3D)** perspective, and **Geist Pixel** sidebar typography (`localStorage` persisted). |

<img src="docs/assets/room-navigation.png" alt="Meeting Room quick-jump at 125% zoom with slow-flashing outline box" width="100%">

**8 · Room quick-jump & highlight** — clicking any room chip (`Lounge`, `Meeting`, `Pantry`,
`NOC`, `Desks`) in the top-right toolbar glides the camera to `125%` zoom and draws a `3 s`
slow-flashing outline box around the destination room (note the centred `MEETING ROOM` plate below
the glass partition).

<img src="docs/assets/office-activity.gif" alt="Ten seconds of isometric office activity" width="100%">

**9 · Ten seconds of activity** — `docs/assets/office-activity.gif`: 10 s, 10 fps, 640 × 400,
looped in Isometric (3D). Agents walk to their desks with relaxed, desynchronized typing rhythms
when `Working`, pair up on Lounge sofas, the Meeting Room, and Pantry when idle (`ovo-agent-poses`),
while lounge coffee steam and window motes animate continuously.

> Regenerating these: start `npm run dev`, answer `/api/agents` with a fixture array matching the real
> field set, answer `/api/office-avatar` and `/api/office-profile` with the demo identity, let agents
> settle, then capture the Day Top-Down & Isometric overviews, sidebar, `aside.info` card, selected
> agent, Night Moody lighting, Settings customisation, `Meeting` quick-jump (`125%` + highlight box),
> and 10 s GIF (`ffmpeg -ss 2 -t 10 -i capture.webm -vf "fps=10,scale=640:400:flags=neighbor,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=none" office-activity.gif`).

## Video

A short clip of OVO in motion — agents moving, working, and taking breaks in the pixel-art office. Click the thumbnail to watch on YouTube:

[![OpenBot Virtual Office video](docs/assets/thumbnail-youtube.jpg)](https://www.youtube.com/watch?v=qDa3PjnVw4o)

## Integration with OpenBot

<img src="https://avatars.githubusercontent.com/u/100160810?s=60&v=4" alt="nightly-labs logo" width="28">

OVO is a companion viewer for **[OpenBot](https://github.com/nightly-labs/openbot)** — the local-first
desktop workspace for persistent AI teammates, built by
**[nightly-labs](https://github.com/nightly-labs)** ([openbot.run](https://openbot.run/)). OpenBot does
the work: it runs the agents, their workspaces, the task queue and the conversation. OVO never
duplicates that — it only **reads** the SQLite database OpenBot already writes (a handful of tables
per request, `readonly: true`, no writes, no calls back into OpenBot) and turns the result into a room
you can watch.

> **This is not the CopilotKit project.** OVO integrates with `nightly-labs/openbot`. It is unrelated
> to [`CopilotKit/OpenBot`](https://github.com/CopilotKit/openbot) ([open.bot](https://open.bot)), a
> different product from CopilotKit. Both happen to share the name "OpenBot"; only
> `nightly-labs/openbot` is the application this office visualises.

## Prerequisites

- **Node.js 22.18+** (tested on Node 22/24) and npm (or **Docker** / **Docker Compose** for containerized runs). The `npm run verify` scripts and `server.ts` import `.ts` modules directly and need Node's unflagged type stripping.
- OpenBot installed on the same machine, because OVO reads OpenBot's `openbot.db` in read-only mode.
  Default per-OS locations are listed in
  [`docs/OPENBOT_OFFICE_RUNTIME.md`](docs/OPENBOT_OFFICE_RUNTIME.md); override with
  `OPENBOT_DB_PATH` in `.env`.
- Without OpenBot/DB the app still runs, but falls back to mock data (source badge in the sidebar).
  The mock roster is shown only after a fetch fails; before the first reply the badge reads
  `Connecting` and the list is empty.

## Running
```bash
cp .env.example .env   # optional: set PORT (default 3000), OPENBOT_DB_PATH, ALLOWED_HOSTS
npm install
npm run dev            # Vite dev server + OpenBot API (default http://localhost:3000)
npm run build          # type-check + production build into dist/
npm start              # production Node server (dist/ + /api/* + /healthz on PORT)
npm run preview        # Vite preview server (also mounts OpenBot API on PORT)
npm run verify         # every gate below, in one run; exits 1 on the first failure
```

### Docker Compose
```bash
cp .env.example .env   # change PORT (default 3000) or ALLOWED_HOSTS if needed
docker compose up -d --build
```

The multi-stage `Dockerfile` builds on `node:22-alpine`, bundles the server into a single minified ESM file (`dist-server/server.mjs`), strips `better-sqlite3` to its runtime binary only, and runs as non-root `USER node` with a `/healthz` health check.

### Remote deployment (VPS, relay mode)
When OpenBot runs on a laptop and the office should live on a server, run the office with
`OFFICE_MODE=relay` and push snapshots from the laptop with `npm run sync` (outbound HTTPS +
bearer token, the database never leaves the laptop). Optional `OFFICE_BASIC_AUTH=user:password`
puts a login in front of the office. Step-by-step for Coolify + Windows:
[`docs/DEPLOY_VPS.md`](docs/DEPLOY_VPS.md).

### Individual verification gates
```bash
node scripts/verify-monitor.mjs        # phase × seated matrix + monitor source guards
node scripts/verify-openbot-source.mjs # check the SQL queries stay read-only
node scripts/verify-lounge.mjs         # `starting`/`restarting` agents stay inside the Lounge room
node scripts/verify-store.mjs          # roster source states: never mock before a failed fetch
node scripts/verify-workspace.mjs      # workspace-folder size walker + no path leak to the browser
node scripts/verify-avatar.mjs         # per-theme tint contrast on both avatar surfaces
node --import ./scripts/register-ts.mjs scripts/verify-chairs.mjs  # chair collision + meeting chat + 24 desks
node --import ./scripts/register-ts.mjs scripts/verify-rooms.mjs  # pantry spacing, NOC server-room dressing, carpet
node --import ./scripts/register-ts.mjs scripts/verify-idle.mjs  # standby agents sit and chat in the social rooms
node --import ./scripts/register-ts.mjs scripts/verify-rack-leds.mjs # rack LED blink rate table
node scripts/verify-labels.mjs         # agent name plate + status dot size and seated height
node scripts/verify-lamps.mjs          # per-desk lamp lighting gate for seated ready/working agents
```

Note: static-only hosts without Node/API return `index.html` (`200 text/html`) for `/api/agents`, so the client falls back to mock data. Check `Content-Type`, do not trust the status code alone.

GitHub Actions runs the same gates on every push and pull request: `.github/workflows/gates.yml`
installs with `npm ci`, runs `npm run typecheck` (browser **and** Node side), then `npm run verify`
and a throwaway `vite build` into `$RUNNER_TEMP`, so CI never writes `dist/`. A second workflow,
`.github/workflows/pages.yml`, uploads `docs/` to GitHub Pages when anything under `docs/` changes.

## Controls
WASD / arrow keys / drag = camera · scroll, `+`/`−`, or top-right zoom bar = zoom (`0.50x`–`3x`, starts at `0.75x`, click readout to reset) · top-right room bar (`Lounge`, `Meeting`, `Pantry`, `NOC`, `Desks`) = glide camera to the room at `125%` with a `3 s` slow-flashing outline box · hover a character **or its workstation** = highlight ring + cursor `pointer` + live tooltip · click a character **or its workstation computer** = info panel (with **Follow** toggle) · `E` = randomise simulation status (mock mode only) · `Esc` = close panel.

Camera pan + zoom (`ovo-view`), idle/lounge agent poses (`ovo-agent-poses`), visual environment preferences (`ovo-floor`, `ovo-plant`, `ovo-character`, `ovo-perspective`, `ovo-moody-lighting`), and the selected agent (`?agent=<id>`) persist across reloads. Display toggles (`Theme`, `Atmosphere`, `Sidebar font`, `Show names & status`) reset on reload.

URL `?props=<n>` scales props by `n` (0.5–4, default `2`); the floor, glass partitions and doors stay on the tile grid so nothing overshoots. A door opening is `DOOR_SPAN` tiles wide (`src/constants.ts`, 3) and its leaf is one sprite centred on the opening.

### Rooms

Five zones share one floor plate: Meeting, Workstations, Lounge, Pantry & Storage, and NOC —
only the Meeting Room is enclosed with 2.5D glass partitions. `zoneName()` in `src/office/Layout.ts`
returns the name the HUD shows for the tile under the pointer. Tile coordinates, architectural wall
and floor nameplates, the meeting-room whiteboard, centered Pantry dining rug, floor/desk lamps,
sculpted botanical planters and the NOC rack / CRAC / UPS dressing live in
[`docs/OVO_OFFICE_LAYOUT.md`](docs/OVO_OFFICE_LAYOUT.md).

## Architecture

| File | Role |
|---|---|
| `src/office/AssetGenerator.ts` | 2D pixel art drawn on Canvas 2D → `Texture` (`nearest` filter): 5 floor variants, 6 botanical plant variants, 4 character styles, workstation keyboards/monitors/lamps, `lampOn`/`lampOff` fixtures, 2.5D glass partitions, walls, windows, furniture. |
| `src/office/Isometric.ts` | 2:1 pixel-art isometric geometry (`toIso`, `toIsoWall`, `fromIso`), prop bounding footprints, topological DAG depth sorting (`sortIsoOrder`), and `PerspectiveMode`. |
| `src/office/IsometricAssets.ts` | Dedicated 2:1 isometric sprites, tiles, walls, partitions, planters, workstations, sit/walk/idle character frames, and rack LEDs. |
| `src/office/Layout.ts` | `buildLayout(deskCount)`: rooms, collision grid, seats `WS-NN`, chat spots, lamp/plant placement. |
| `src/office/Pathfinder.ts` | BFS over the tile grid. |
| `src/office/Character.ts` | Sprite, relaxed desynchronized typing/idle cadence, walk/sit frames (2D & Isometric), speech bubble, name label, status dot. |
| `src/office/Monitor.ts` | Pure `monitorStateFor(phase, seated)` → `off`/`still`/`moving`/`waiting`. |
| `src/office/Lamp.ts` | Pure `deskLampLitFor(phase, seated)` — workstation desk lamp glows only for seated `ready`/`working` agents. |
| `src/office/DayCycle.ts` | Pure daylight curve & atmosphere presets (`clock`, `dawn`, `day`, `dusk`, `night`), seven keyframes → tint, ray strength & ambient darkness. |
| `src/office/Particles.ts` | Dust motes in window shafts; steam / air emitters aligned to lounge coffee cups, pantry dispensers and CRACs. |
| `src/office/Atmosphere.ts` | Bayer-dithered god rays, floor light pools, Low-Key dark ambient lighting with warm Pool-of-Light cutouts (`moodyLighting`), no vignette. |
| `src/office/Lounge.ts` | Pure Lounge box + `staysInLounge(phase)` (`starting`, `restarting`). |
| `src/office/Idle.ts` | Pure standby rules: `isSocialZone()`, `pickIdleSeat()`, `visAVis()`. |
| `src/office/Avatar.ts` | Pure avatar recipe: `stableIndex()` + `avatarSpec()` with per-theme contrast clamps. |
| `src/office/World.ts` | Pixi scene, dual perspective (`topdown` / `isometric`), Y/DAG sorting, camera (`50%`–`300%`), room quick-jump + `3 s` flash box, persistent idle poses, hover tooltip, follow lock, monitor state. |
| `src/store/useStore.ts` | Zustand: employees, selection, persisted settings (`floorStyle`, `plantStyle`, `characterStyle`, `perspective`, `moodyLighting`), notifications, 3 s polling. |
| `src/store/sourcePolicy.ts` | Pure roster-source policy: `pending` → `openbot` → `mock`. |
| `src/data/openbotSource.node.ts` | Node side: SQLite `readonly`, 11 queries, derives `phase` + `activity`. |
| `src/data/workspaceSize.node.ts` | Measures an agent's workspace folder (server-side only). |
| `src/data/openbotSource.ts` | Type contract, Zod schema, fetch client. |
| `vite-plugin-openbot.ts` | Dev-only middleware: `/api/agents`, `/api/office-avatar`, `/api/office-profile`. |
| `server.ts` | Production Node server (`npm start` / Docker): static `dist/`, `/api/*`, and `/healthz`. |
| `src/components/*` | HUD (sidebar, Settings, top-right room/zoom bar, hover tooltip, footer links), info panel (`Follow` toggle), canvas host. |

Per-file detail (geometry, pixel-art recipe, pure-module contracts) lives in the `docs/OVO_*.md` docs; file-by-file ownership is in [`docs/OPENBOT_OFFICE_GUIDE.md`](docs/OPENBOT_OFFICE_GUIDE.md) §2.

## Phases and activity

Two independent signals describe an agent: **`phase`** (what the runtime is doing — decides where
the character sits and what its desk screen shows) and **`activity`** (the single highest-priority
event attached to it — the note printed beside the phase label, and the reason `waiting` /
`unread` pull the agent to its own desk). Both are re-derived from `openbot.db` on every request.

Full rules — activity kinds + weights, the seven phases with triggers and office effects, and the
per-phase × per-activity matrix — live in
[`docs/OVO_PHASES.md`](docs/OVO_PHASES.md).

## Typography

The sidebar font is picked in **Settings → Sidebar font**: `mono` (default, system monospace) or
**Geist Pixel** (self-hosted pixel face, SIL OFL 1.1). Display toggles (`Sidebar font`, `Theme`,
`Atmosphere`) reset on reload, while visual environment choices (`Floor style`, `Plant style`,
`Character`, `Perspective`, `Moody night lighting`) persist in `localStorage`. The static `docs/`
site uses Geist Pixel for all text and loads nothing from a third party.

Full spec — typeface table, self-hosting details, OFL licence, the `docs/site.css` setup, and the
two deliberate exceptions — lives in [`docs/OVO_THEME.md`](docs/OVO_THEME.md).

## Theme

The UI chrome has three modes, picked in **Settings → Theme**: `system` (default, follows the OS
and keeps following it live), `light`, `dark`. The canvas office art is **not** themed — it is
pixel art drawn once into textures, so it keeps its own day/night look (though **Settings → Atmosphere**
lets you preview `Clock`, `Dawn`, `Day`, `Dusk`, or `Night`, and toggle **Moody night lighting**);
the light palette is a warm paper tone chosen so the frosted sidebar still reads as an overlay.

`src/theme.ts` resolves the mode to a palette and writes two attributes on `<html>`
(`data-theme`, `data-theme-mode`); while the mode is `system`, a live `prefers-color-scheme`
listener re-applies on change. Full spec — the CSS custom-property palette, the inline script in
`index.html` that sets `data-theme` before React mounts, and the per-`prefers-color-scheme`
`theme-color` metas — lives in [`docs/OVO_THEME.md`](docs/OVO_THEME.md).

## Art style

The office is **32-bit high-resolution pixel art** — every tone is a literal `#rrggbb` written
into an RGBA canvas, nothing is indexed. Detail comes from 2× texture density, multi-step shading
ramps, dithered gradients, contact shadows (AO) and an atmospheric runtime layer. Edges stay hard:
the art is drawn once into textures with `nearest` sampling and `roundPixels: true`, then scaled
by whole numbers only.

| Measure | Value |
|---|---|
| Base tile | 16×16 art px (`TILE = 32` screen px at `ART = 2`) |
| Floor plate | 960×640 art px = 60×40 tiles (`COLS × ROWS`) |
| Texture density | `DENSITY = 2` texels per art px |
| Upscale | props at 4 screen px per art px (`PROP_SCALE 2`); floor stays at 2 (`ART`) |

Full spec — the measure table, why 32-bit rather than 16-bit, the depth pass (prop detail, day
cycle, atmosphere, particles, hover/selection), and the motion & performance budget — lives in
[`docs/OVO_ART_STYLE.md`](docs/OVO_ART_STYLE.md).

## Avatars

The info panel draws each agent's face from its **seed**, not from a picture. OpenBot keeps no
avatar image in `openbot.db`: `projection_agents.agent_json` carries `avatarSeed` (always set),
`avatarHue` and `avatarColor` (sometimes `null`), and those three alone decide the face.
`src/office/Avatar.ts` is the whole recipe — FNV-1a + murmur3-style avalanche into a stable index,
then per-theme tint clamps that guarantee 3:1 contrast on both the avatar tile and the panel
gutter, on both palettes.

The info card is square-cornered glass like the sidebar: `border-radius: 0`, `backdrop-filter:
blur(18px) saturate(135%)`, anchored to the bottom centre, collapsing from a horizontal row on
desktop to a stacked card on mobile. `src/components/Avatar.tsx` draws the face as a 12×12 SVG with
`shapeRendering="crispEdges"` — zero network requests, zero new dependencies.

Each agent's **workspace footprint** (the `Disk` row on the card) is measured server-side in
`src/data/workspaceSize.node.ts` from `projection_agents.agent_json.workspacePath`, bounded and
read-only; the path never reaches the browser — `/api/agents` forwards only `workspaceBytes`, an
integer or `null`.

Full recipe — the hash, the per-theme contrast table with the worst-case ratios on the real
16-agent roster, the card chrome, and the workspace-footprint walk — lives in
[`docs/OVO_AVATARS.md`](docs/OVO_AVATARS.md).

## Ground rules
- **Name**: OpenBot Virtual Office, **OVO** for short.
- **Purpose**: a 2D pixel-art visualisation of the work already happening in OpenBot — not a work app.
- **Boundary**: no chat, no instructions, no task submission. Instructions are written in OpenBot.
- **Data source**: OpenBot's `openbot.db`, opened with `readonly: true`, `fileMustExist: true`.
- **No database of its own**: OVO reads OpenBot's `openbot.db` read-only and writes no rows. The
  only things it stores are its own view state — the camera in `localStorage` and the selected
  agent in the URL — so a reload reopens where the visitor left off.
- **Truth**: the code is the source of truth; the docs describe the code that exists, and designs
  that are not built yet are clearly marked *not implemented*.
- **Supported modes**: Vite dev/preview (`npm run dev`, `npm run preview`) and the production Node server (`npm start` / Docker Compose) — all three serve `/api/agents`.

## Notes
- **Identity & boundary**: OVO = OpenBot Virtual Office, a 2D pixel-art visualisation of OpenBot work.
  It is not a control surface: no chat, no instruction box, no way to send a task from the office. The
  only I/O to the server is read-only: `GET /api/agents` for the agent snapshot and
  `GET /api/office-avatar` for the profile avatar bytes and `GET /api/office-profile` for
  the OpenBot profile name (`grep 'fetch(' src` = 3 hits, no `POST`).
- Perspective: selectable live between **Top-Down (2D)** (orthographic Y-sorted) and **Isometric (3D)** (2:1 pixel-art diamond grid with topological DAG depth sorting), without perspective vanishing distortion.
- Room layout (lounge, pantry, NOC, sitters, name plates, room plates, rack LEDs, monitor rules)
  — see [`docs/OVO_OFFICE_LAYOUT.md`](docs/OVO_OFFICE_LAYOUT.md).
- Simulated positions, phase rules and activity notes — see
  [`docs/OVO_PHASES.md`](docs/OVO_PHASES.md).
- `phase` is recomputed from the database on every request. An agent with no traffic for > 30 minutes
  drops to `idle` (Standby) — a quiet board is correct, not a bug.
- Canvas window scenery follows the local clock (night 19:30–06:00); this is pixel art, unrelated to
  the UI **Settings → Theme** mode.
- Size/speed/colour constants live in `src/constants.ts`, including `DOOR_SPAN` (door opening in tiles, 3) and `PROP_SCALE` (`?props=` default 2).
- `dist/` is immutable per build; never edit build output, rebuild instead.

## License

MIT — see [`LICENSE`](LICENSE). © 2026 Abe Wisnu.

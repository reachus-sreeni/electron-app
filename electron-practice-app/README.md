# Electron + React + TypeScript app

## Setup

```bash
npm install
```

### Run in the browser first (fastest way to see it)

```bash
npm run dev:renderer
```

Open the printed `localhost` URL. This runs just the React UI — useful for
fast iteration on layout/styling without an Electron window.

### Run as the actual desktop app

```bash
npm run dev:renderer        # terminal 1 \u2014 leave running
npm run dev:electron        # terminal 2
```

Either way, it boots against the **mock backend** automatically and loops
through every state (asking → listening → hint → review unlocked) so you can
see the whole flow with no server running.

## Using the UI

- **Layout selector** (small pill in the header): toggles Vertical/Horizontal.
- **Hint button**: requests the next tier of hint (capped at 3).
- **Submit for feedback**: sends the current live answer for review, which
  unlocks the tips and model-answer cards.

## Pointing it at a real backend

In `src/App.tsx`:
```ts
function createBackend(): IBackendClient {
  return new HttpBackendClient("http://127.0.0.1:8000"); // was MockBackendClient
}
```
That's the only change needed — see `BACKEND_CONTRACT.md` for what
a real backend needs to expose.

## Building a distributable

```bash
npm run build:renderer    # bundles React app into dist/
npm run build:electron    # compiles electron/main.ts into dist-electron/
```
(Packaging into a signed `.exe`/`.dmg` installer is a further step with
`electron-builder`, not included yet — see LEARNING_GUIDE.md for where that
fits in.)

## Project layout

```
.
├── electron/
│   ├── main.ts              creates the frameless BrowserWindow
│   └── preload.ts           contextBridge boundary (empty for now)
├── src/
│   ├── main.tsx              React entry point
│   ├── App.tsx                state + wiring to the backend client
│   ├── backendClient.ts       IBackendClient + Http/Mock implementations
│   ├── types.ts                shared TS types mirroring the contract
│   └── components/
│       ├── LevelMeter.tsx
│       ├── StatusPill.tsx
│       ├── TranscriptCard.tsx
│       ├── QACard.tsx
│       ├── LockedCard.tsx
│       ├── LayoutSelector.tsx
│       ├── VerticalDashboard.tsx
│       └── HorizontalToolbar.tsx
├── tailwind.config.cjs        design tokens for the dark theme
└── vite.config.ts
```

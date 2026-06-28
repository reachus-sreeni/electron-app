# Learning Guide

This maps every concept used in this codebase to the file that uses it, with
a suggested learning order and hands-on exercises. Reading explains *what*
the code does; the exercises at the end are what actually teach *why* it's
built this way — do at least a few of them.

---

## 1. The big-picture ideas (learn these before the React-specific syntax)

### a) Programming to an interface, not an implementation
`IBackendClient` (`src/backendClient.ts`) is the whole reason you can swap a
mock for a real backend without touching any component. Every component only
ever calls methods on "something that satisfies this interface" — it never
knows or cares whether that's `MockBackendClient` faking data with a timer,
or `HttpBackendClient` actually hitting a server. This pattern is called
**dependency inversion**, and it's one of the most reusable ideas in
software design. Once you see it here, you'll start noticing where *not*
using it causes pain elsewhere (`fetch` calls hardcoded and scattered
through component code, impossible to test or swap).

*Learn:* "dependency inversion principle", "interface vs implementation",
"mocking in software testing".

### b) Event-driven UI: state changes, the UI reacts
Nothing in this app says "now draw the green bars." A backend event arrives
→ some piece of *state* updates (`aiLevel` in `App.tsx`) → React re-renders
the components that depend on it. You trigger state changes; you don't
manually touch the DOM. This is true of most modern UI frameworks, React
included.

*Learn:* "declarative UI vs imperative UI", "observer pattern".

### c) A contract as the seam between two systems
`BACKEND_CONTRACT.md` exists so that "what this UI expects" and "what a
backend provides" can be designed once and implemented by any backend,
written in any language, without drifting apart. Same idea as an OpenAPI
spec, a GraphQL schema, or a protobuf file.

*Learn:* "API contract", "OpenAPI specification".

### d) The state machine behind the UI
Every screen you see is one node in a state machine, and `status_changed`,
`volume`, `transcription`, `hint_used`, `review_ready` are the *transitions*.
Once you can read a UI this way, debugging gets easier — when something
looks wrong, ask "which state is it actually in, and which transition should
have fired but didn't?"

*Learn:* "finite state machines", "state charts".

---

## 2. File-by-file concept map

| Concept | Where it's used | Why it's there |
|---|---|---|
| TypeScript interfaces & types | `types.ts`, every component's props | Catches "you passed the wrong shape of data" at compile time instead of as a runtime crash |
| Functional components + props | every file in `components/` | A component is a function; props are its arguments. `<QACard question={...} />` is just calling a function with named arguments |
| `useState` | `App.tsx` | React's basic unit of "state that, when changed, triggers a re-render" — the concrete mechanism behind §1b |
| `useEffect` | `App.tsx` | Code that runs on mount (here: starting the session + connecting the stream) — React's way of handling anything that isn't pure rendering |
| `useRef` | `App.tsx` (`backendRef`) | A box that holds a value across re-renders *without* triggering a re-render when it changes — used here so the backend client instance is created exactly once |
| Lifting state up | `App.tsx` owns all state, both layouts are "dumb" | Both layouts receive the same `viewProps` and render it differently — neither one owns any state itself, which is why adding a third layout later is cheap |
| Tailwind utility classes | every component's `className` | Instead of separate CSS files, styles are utility classes composed inline (`bg-card`, `text-text-muted`, etc.) — `tailwind.config.cjs` defines the custom palette |
| `fetch` + `WebSocket` (browser APIs, not a library) | `backendClient.ts` (`HttpBackendClient`) | The real client uses nothing but built-in browser APIs — no axios/socket.io needed for this contract |
| `async`/`await` + Promises | `backendClient.ts`, `App.tsx` | How JS handles "this will finish later" — every backend call returns a Promise that resolves with the response |
| Vite | `vite.config.ts` | The dev server (instant reload while you edit) and production bundler (turns all the `.tsx` files into the few files browsers actually load) |
| Electron's two-process model | `electron/main.ts` vs everything in `src/` | `main.ts` runs in Node.js and owns the OS window; everything in `src/` runs inside that window like a webpage. They're separate processes that can't directly touch each other's variables |
| `contextBridge` / preload scripts | `electron/preload.ts` | The (currently empty) safe channel for the renderer to ever need something from Node/the OS — e.g. real microphone device access later |

**Suggested order:** plain JS functions → TypeScript interfaces → React
function components + props (build a static one with no state first) →
`useState` → `useEffect` → re-read `App.tsx` end to end → Tailwind (mostly
vocabulary, fastest part) → Electron's process model last, since it only
matters once you understand the React app it's hosting.

**Resources:** the official React docs' "Learn React" tutorial (search
"react.dev learn") is built exactly around `useState`/`useEffect`/props in
that order. For TypeScript, "TypeScript Handbook basics" covers everything
used here and then some. For Electron, the official "Electron quick start"
walks through exactly the main/renderer/preload split used here.

---

## 3. Exercises to make it your own (easy → hard)

1. **Change the accent color.** Swap indigo (`#6366f1`) for something else
   in `tailwind.config.cjs`. *Teaches:* where styling lives in this app.
2. **Add a 4th hint tier.** Add one more string to `MockBackendClient.HINTS`
   and change the cap from 3 to 4 everywhere it's checked. *Teaches:* tracing
   one piece of data from the mock through to the UI.
3. **Add a visible hint counter** ("2/3 hints used") next to the hint button.
   *Teaches:* adding new state and wiring it to new UI — the most common
   kind of real-world change.
4. **Add a third layout mode** (e.g. a minimal "just the question" view).
   *Teaches:* the value of lifting state up — if you did #3 right, you'll be
   passing the same `viewProps` into a new component with almost no other
   changes.
5. **Replace the mock's scripted loop with real keyboard-triggered events** —
   pressing a key calls `requestHint` for real instead of waiting for the
   timer. *Teaches:* the difference between "demo data on a timer" and "data
   driven by real user actions," which is the actual gap between this
   scaffold and a finished app.
6. **Build a real FastAPI (or any) backend** implementing
   `BACKEND_CONTRACT.md`, even with fake/random responses at first, and swap
   `createBackend()` in `App.tsx` to return `HttpBackendClient`. *Teaches:*
   the contract is real, not just documentation — your first end-to-end
   client/server feature to debug.
7. **Add local session history** as a JSON file via Node's `fs` module,
   reached through `electron/preload.ts`. *Teaches:* local persistence
   without accounts, and your first real use of the main/renderer split,
   since file access has to happen in `main.ts`, not in `src/`.

By the time you've done #6 and #7, you're no longer reading this codebase —
you're extending it the same way its original author would, which is the
actual definition of "understanding the code."

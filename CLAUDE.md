# CLAUDE.md

Guidance for Claude Code (or any agent) working in this repository.

## What this is

A single-page React app that visually simulates one elevator car serving an
8-floor building — floor landings with call buttons, an animated car with
sliding doors, and an in-car destination panel. No backend, no persistence,
no routing. See `README.md` for user-facing docs and architecture notes.

## Stack

- React 19 + TypeScript, Vite 6 (esbuild — **not** Vite 8/Rolldown, see
  below), Tailwind CSS v4 via `@tailwindcss/vite`.
- No test runner, no state management library, no router — deliberately
  minimal for a single-view simulator.

## Commands

```bash
npm install
npm run dev       # dev server with HMR, default http://localhost:5173
npm run build     # tsc -b && vite build — must pass with zero errors
npm run preview   # serve the production build locally
npm run lint       # oxlint
```

Always run `npm run build` (not just `dev`) before considering a change
done — it runs the TypeScript project build (`tsc -b`) and will catch type
errors that HMR silently tolerates.

## Environment gotchas

- **Node 20.12 / npm 8.19.4 in this environment cannot install Vite 8's
  Rolldown bundler** — its platform-specific optional dependency
  (`@rolldown/binding-win32-x64-msvc` etc.) fails to resolve
  (`Cannot find native binding`, npm optional-deps bug
  npm/cli#4828). The project is pinned to `vite@^6.3.5` and
  `@vitejs/plugin-react@^4.3.4`, which do not have this problem. **Do not
  bump Vite to 8.x** without first confirming the target environment's npm
  can resolve Rolldown's native bindings (`npm install`, then `npm run dev`
  — if you see "Cannot find native binding", revert).
- `tsconfig.app.json` / `tsconfig.node.json` had `erasableSyntaxOnly`
  removed — that compiler option needs TypeScript ≥5.8, and this project
  pins `typescript: ~5.7.2` for compatibility with Vite 6. Don't re-add it
  unless you also bump TypeScript.
- This project runs on Windows. Prefer the `PowerShell` tool over `Bash`
  for anything that spawns a long-lived process (dev server) — native
  Windows npm avoids path/binary-resolution mismatches that Git Bash's npm
  can hit on this machine. `Bash` (Git Bash) is fine for file/text
  operations.
- To free port 5173 after a background dev server: find the PID with
  `netstat -ano | findstr :5173` (look for the `LISTENING` row) and
  `Stop-Process -Id <pid> -Force`. `npm run dev` uses `--strictPort`-style
  behavior is *not* set by default here — pass `-- --port 5173 --strictPort`
  explicitly if you need a guaranteed port for scripted verification.

## Architecture notes

- **State machine lives outside React state.** `src/useElevator.ts` keeps
  all simulation state in a `useRef` (plain mutable object with `Set`s for
  the call/stop queues), not `useState`. An async loop (`runLoop`) mutates
  the ref directly and calls a `forceRender` after every step. This is
  intentional — the loop needs `await`-based timing (movement delay, door
  hold) interleaved with reads of the *current* state, which doesn't mix
  well with React's functional `setState` updates and closures. If you
  touch this file, keep that pattern: mutate `engine.current`, then call
  `sync()`; don't reintroduce `useState` for the simulation fields.
- **Single source of truth for dispatch order**: `pendingStops` is one
  `Set<number>` shared by landing calls and car button presses — there's no
  separate "car requests" vs "hall requests" queue. `upCalls` / `downCalls`
  exist only to drive the call-button lamps, not for dispatch decisions.
- **Component split**: `App.tsx` owns layout and the `useElevator` hook
  instance; `FloorRow`, `ElevatorCar`, `CarPanel` are presentational and
  take primitives/callbacks as props — no component below `App` reads the
  engine ref or hook directly.
- **Positioning math**: `ElevatorCar` computes its vertical offset from
  `floorCount`, `bottomFloor`, `currentFloor`, and `floorHeight` (passed
  down from `App.tsx`'s constants) rather than reading DOM layout. If you
  change `FLOOR_HEIGHT` or `FLOOR_COUNT` in `App.tsx`, the car position
  updates automatically — no other file needs touching.

## Styling conventions

- Tailwind utility classes only — no CSS modules, no styled-components.
  `src/index.css` just imports Tailwind and defines two font tokens
  (`--font-display` = Orbitron, `--font-sans` = Inter) plus a subtle noise
  background.
- **Orbitron (the `font-display` / digital-readout font) is reserved for
  large text only** — the big LED floor numbers (car panel, ≥24px). Its
  stylized digit glyphs (particularly `2` and `7`) become ambiguous at
  small sizes; floor badges, call buttons, and the small in-car readout use
  the default sans font instead. Don't apply `font-display` to text smaller
  than ~20px.
- Dark theme only — no light-mode variant exists or is expected.
- Google Fonts (Orbitron, Inter) are loaded via `<link>` tags in
  `index.html`, not npm packages or `@font-face` data URIs.

## Verifying changes visually

There's no test suite. To confirm a UI/behavior change actually works:

1. Start the dev server (PowerShell, background) and poll until it
   responds (`curl`/`Invoke-WebRequest`), don't just `sleep`.
2. Drive it with Playwright (not installed in this project itself — install
   ad hoc in a scratch directory, e.g. `npm install playwright` +
   `npx playwright install chromium`, and run a throwaway `.mjs` script) or
   the `chromium-cli` tool if available.
3. At minimum: load the page, call the elevator to a floor, wait for it to
   arrive and open its doors, press a different floor from the car panel,
   and screenshot each stage. Check `console --errors` / page console for
   thrown errors.
4. Actually look at the screenshots — don't just check for zero console
   errors. Small-text legibility issues (like the Orbitron digit problem
   above) won't throw errors but are real visual bugs.
5. Kill the dev server / free the port when done.

## What not to add

- No backend, no API calls, no persistence (localStorage, etc.) — it's a
  pure client-side simulation. If a feature seems to need persistence,
  confirm with the user before adding it.
- No routing library — this is and should stay a single view.
- No test framework has been set up; don't silently introduce one (Jest,
  Vitest, etc.) as a side effect of an unrelated change.

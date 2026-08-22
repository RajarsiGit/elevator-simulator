# Elevator Simulator

A visual, interactive simulation of a single-car elevator serving an 8-floor
building. Built with React, TypeScript, Vite, and Tailwind CSS.

![Elevator Simulator](image.png)

## Features

- **Building view** — 8 floor landings stacked in a shaft, each with its own
  up/down call buttons and an "arriving" indicator that lights up when the
  car's doors are open at that floor.
- **Animated car** — the elevator car slides smoothly between floors, with
  sliding doors, a glowing floor readout, and a direction arrow.
- **In-car control panel** — a separate panel (like the button panel inside a
  real elevator) with a large LED floor display, direction indicators, a
  door-status readout, and 8 destination buttons.
- **Realistic dispatch logic** — the car uses a SCAN-style algorithm: it
  keeps moving in its current direction, picking up any further requests
  along the way, before reversing to serve requests behind it. Landing calls
  (up/down) and in-car floor selections share one request queue.

## Getting started

Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Then open the printed local URL (default [http://localhost:5173](http://localhost:5173)) in your browser.

### Other scripts

| Command           | Description                                   |
| ------------------ | ---------------------------------------------- |
| `npm run dev`       | Start the Vite dev server with HMR             |
| `npm run build`     | Type-check (`tsc -b`) and build for production |
| `npm run preview`   | Preview the production build locally           |
| `npm run lint`      | Run Oxlint                                     |

## How to use it

- Click an **▲** or **▼** button next to a floor to call the elevator to that
  landing, as if you were standing in the corridor.
- Click a numbered button on the **car panel** to select a destination, as if
  you were riding inside the car.
- Watch the car travel, doors open (with a short dwell time), then close
  before it continues to the next stop.
- You can queue up multiple requests at once — landing calls and car
  selections — and the car will service them in a sensible order rather than
  one-at-a-time.

## Project structure

```
src/
  useElevator.ts   Elevator state machine / dispatch logic (framework-agnostic)
  App.tsx          Page layout: building + shaft + car panel
  FloorRow.tsx      One floor landing: label, call buttons, arrival indicator
  ElevatorCar.tsx   The animated car (position, doors, floor readout)
  CarPanel.tsx      The in-car button panel (LED display, destination buttons)
  index.css         Tailwind entry point + font tokens
```

### The elevator engine (`useElevator.ts`)

All simulation state lives in a `useRef`-held mutable object (`currentFloor`,
`doorState`, `direction`, `pendingStops`, `upCalls`, `downCalls`, `moving`),
not in `useState`. An async loop (`runLoop`) reads and mutates that ref
directly, calling a `sync()` (`forceRender`) after each state change so React
re-renders. This sidesteps stale-closure problems that come from mixing
`await`-based timing with React's functional `setState` updates — the ref is
always the single source of truth, and the render tree is just a snapshot of
it.

Two public actions feed the queue:

- `callFloor(floor, 'up' | 'down')` — a landing call.
- `pressFloor(floor)` — a car button press.

Both add the floor to `pendingStops` and (re)start `runLoop`, which:

1. Picks a direction if idle (nearest pending stop).
2. Picks the next stop in that direction (SCAN), falling back to the
   farthest/nearest stop if none remain ahead.
3. If already at the target floor: opens the doors, clears that floor's
   pending/call flags, holds, then closes the doors.
4. Otherwise moves one floor at a time toward the target.
5. Repeats until `pendingStops` is empty, then goes idle.

Timing constants (`MOVE_MS`, `DOOR_ANIM_MS`, `DOOR_HOLD_MS`) are defined at
the top of the file if you want to tune the pacing.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 6](https://vitejs.dev/) (esbuild-based — see note below)
- [Tailwind CSS v4](https://tailwindcss.com/) via `@tailwindcss/vite`
- [Orbitron](https://fonts.google.com/specimen/Orbitron) (Google Fonts) for
  the LED-style digital displays; Inter for body text

### Why Vite 6, not Vite 8

The project was scaffolded with the latest Vite (8.x, which defaults to the
Rolldown-based bundler). On this environment's npm version, Rolldown's
platform-specific native binding failed to resolve
(`Cannot find native binding` / npm optional-dependencies bug). The project
was pinned to Vite 6 (classic esbuild bundler) and `@vitejs/plugin-react` 4,
which install and run reliably. If your environment doesn't hit that npm
bug, upgrading back to Vite 8 should work fine.

## Customizing

- **Floor count / starting floor** — change `FLOOR_COUNT` and `BOTTOM_FLOOR`
  in `App.tsx`.
- **Row height** — change `FLOOR_HEIGHT` in `App.tsx` (also used by
  `ElevatorCar` to compute its vertical position).
- **Timing** — adjust `MOVE_MS`, `DOOR_ANIM_MS`, `DOOR_HOLD_MS` in
  `useElevator.ts`.

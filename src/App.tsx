import { useElevator } from './useElevator'
import ElevatorCar from './ElevatorCar'
import FloorRow from './FloorRow'
import CarPanel from './CarPanel'

const FLOOR_COUNT = 8
const BOTTOM_FLOOR = 1
const FLOOR_HEIGHT = 72

function App() {
  const { state, pressFloor, callFloor } = useElevator(FLOOR_COUNT, BOTTOM_FLOOR)

  const floors = Array.from({ length: FLOOR_COUNT }, (_, i) => BOTTOM_FLOOR + FLOOR_COUNT - 1 - i)
  const allFloors = [...floors].reverse()

  return (
    <div className="bg-noise min-h-screen px-4 py-10 text-slate-100 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 text-center">
          <img
            src="/favicon.svg"
            alt=""
            className="mx-auto mb-3 h-12 w-12 rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.5)]"
          />
          <h1 className="bg-gradient-to-b from-white to-slate-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
            Elevator Simulator
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            Call the elevator from a floor landing, or press a destination button on the car
            panel — the car follows the nearest-stop-in-direction algorithm.
          </p>
        </header>

        <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:justify-center">
          {/* Building + shaft */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-900/80 to-zinc-950/80 shadow-[0_25px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Building
              </span>
              <span className="font-display text-[10px] uppercase tracking-[0.2em] text-slate-600">
                {FLOOR_COUNT} floors
              </span>
            </div>
            <div className="flex">
              <div className="flex flex-col">
                {floors.map((floor) => (
                  <FloorRow
                    key={floor}
                    floor={floor}
                    floorHeight={FLOOR_HEIGHT}
                    isTop={floor === BOTTOM_FLOOR + FLOOR_COUNT - 1}
                    isBottom={floor === BOTTOM_FLOOR}
                    isCurrent={floor === state.currentFloor}
                    doorsOpenHere={floor === state.currentFloor && state.doorState !== 'closed'}
                    upActive={state.upCalls.includes(floor)}
                    downActive={state.downCalls.includes(floor)}
                    onCallUp={() => callFloor(floor, 'up')}
                    onCallDown={() => callFloor(floor, 'down')}
                  />
                ))}
              </div>

              {/* shaft */}
              <div
                className="relative w-24 flex-none border-l border-white/5 bg-gradient-to-b from-black/40 to-black/60"
                style={{ height: FLOOR_HEIGHT * FLOOR_COUNT }}
              >
                <div className="absolute inset-0 bg-[repeating-linear-gradient(180deg,rgba(255,255,255,0.025)_0px,rgba(255,255,255,0.025)_1px,transparent_1px,transparent_72px)]" />
                <div className="absolute inset-y-0 left-3 w-px bg-white/10" />
                <div className="absolute inset-y-0 right-3 w-px bg-white/10" />

                <ElevatorCar
                  currentFloor={state.currentFloor}
                  bottomFloor={BOTTOM_FLOOR}
                  floorCount={FLOOR_COUNT}
                  floorHeight={FLOOR_HEIGHT}
                  doorState={state.doorState}
                  direction={state.direction}
                />
              </div>
            </div>
          </div>

          {/* In-car control panel */}
          <CarPanel
            floors={allFloors}
            currentFloor={state.currentFloor}
            pendingStops={state.pendingStops}
            direction={state.direction}
            doorState={state.doorState}
            onPress={pressFloor}
          />
        </div>
      </div>
    </div>
  )
}

export default App

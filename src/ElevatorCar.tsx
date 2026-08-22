import type { DoorState, Direction } from './useElevator'

interface Props {
  currentFloor: number
  bottomFloor: number
  floorCount: number
  floorHeight: number
  doorState: DoorState
  direction: Direction
}

export default function ElevatorCar({
  currentFloor,
  bottomFloor,
  floorCount,
  floorHeight,
  doorState,
  direction,
}: Props) {
  const indexFromTop = floorCount - 1 - (currentFloor - bottomFloor)
  const translateY = indexFromTop * floorHeight
  const doorsAjar = doorState === 'open' || doorState === 'opening'
  const doorOpenPct = doorsAjar ? 48 : 0
  const doorAnimating = doorState === 'opening' || doorState === 'closing'

  return (
    <div
      className="absolute left-1 right-1 rounded-md transition-transform ease-in-out"
      style={{
        height: floorHeight - 10,
        transform: `translateY(${translateY}px)`,
        transitionDuration: '900ms',
        top: 5,
      }}
    >
      {/* ambient glow trailing the car */}
      <div
        className={`absolute -inset-2 rounded-lg blur-md transition-opacity duration-500 ${
          doorsAjar ? 'bg-amber-400/25 opacity-100' : 'bg-sky-400/10 opacity-70'
        }`}
      />

      <div className="relative h-full w-full overflow-hidden rounded-md border border-amber-300/30 bg-gradient-to-b from-zinc-600 via-zinc-700 to-zinc-800 shadow-[0_6px_20px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.15)]">
        {/* brushed metal texture */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.05)_0px,rgba(255,255,255,0.05)_1px,transparent_1px,transparent_5px)] opacity-40" />
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent" />

        {/* status readout */}
        <div className="absolute inset-x-0 top-0.5 z-10 flex items-center justify-center gap-1.5">
          <span
            className={`font-display text-[10px] leading-none ${
              direction === 'up'
                ? 'text-amber-300'
                : direction === 'down'
                  ? 'text-amber-300'
                  : 'text-zinc-500'
            }`}
          >
            {direction === 'up' ? '▲' : direction === 'down' ? '▼' : '●'}
          </span>
          <span className="text-[11px] font-bold tracking-wide text-amber-300 drop-shadow-[0_0_4px_rgba(251,191,36,0.6)]">
            {currentFloor}
          </span>
        </div>

        {/* doors */}
        <div className="absolute inset-x-0 bottom-0 top-4">
          <div className="relative h-full w-full overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 w-1/2 border-r border-black/40 bg-gradient-to-b from-zinc-300 via-zinc-400 to-zinc-500 shadow-[inset_-2px_0_4px_rgba(0,0,0,0.25)] transition-transform ease-in-out"
              style={{
                transform: `translateX(-${doorOpenPct}%)`,
                transitionDuration: doorAnimating ? '500ms' : '0ms',
              }}
            >
              <div className="ml-auto h-full w-[3px] bg-zinc-950/50" />
            </div>
            <div
              className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-b from-zinc-300 via-zinc-400 to-zinc-500 shadow-[inset_2px_0_4px_rgba(0,0,0,0.25)] transition-transform ease-in-out"
              style={{
                transform: `translateX(${doorOpenPct}%)`,
                transitionDuration: doorAnimating ? '500ms' : '0ms',
              }}
            >
              <div className="h-full w-[3px] bg-zinc-950/50" />
            </div>
            {doorsAjar && (
              <div className="absolute inset-0 bg-gradient-to-b from-amber-200/40 via-amber-100/10 to-transparent" />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

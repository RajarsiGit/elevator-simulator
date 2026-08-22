import type { DoorState, Direction } from './useElevator'

interface Props {
  floors: number[]
  currentFloor: number
  pendingStops: number[]
  direction: Direction
  doorState: DoorState
  onPress: (floor: number) => void
}

export default function CarPanel({
  floors,
  currentFloor,
  pendingStops,
  direction,
  doorState,
  onPress,
}: Props) {
  return (
    <div className="w-full max-w-[240px] rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-800/90 to-zinc-900/90 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur">
      <div className="mb-4 flex items-center justify-between">
        <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Car Panel
        </span>
        <div className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              doorState === 'open'
                ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]'
                : 'bg-zinc-700'
            }`}
          />
          <span className="font-display text-[9px] uppercase tracking-wide text-slate-500">
            {doorState}
          </span>
        </div>
      </div>

      {/* LED display */}
      <div className="mb-5 flex items-center justify-between rounded-lg border border-black/60 bg-gradient-to-b from-black to-zinc-950 px-4 py-3 shadow-[inset_0_2px_6px_rgba(0,0,0,0.8)]">
        <span className="font-display text-3xl font-bold text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.7)]">
          {currentFloor}
        </span>
        <div className="flex flex-col items-center gap-0.5 leading-none">
          <span
            className={`text-base transition-colors ${
              direction === 'up' ? 'text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]' : 'text-zinc-800'
            }`}
          >
            ▲
          </span>
          <span
            className={`text-base transition-colors ${
              direction === 'down' ? 'text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]' : 'text-zinc-800'
            }`}
          >
            ▼
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {[...floors].reverse().map((floor) => {
          const active = pendingStops.includes(floor)
          return (
            <button
              key={floor}
              type="button"
              onClick={() => onPress(floor)}
              aria-label={`Select floor ${floor}`}
              className={`relative aspect-square rounded-full border text-sm font-bold shadow-inner transition-all duration-200 active:scale-90 ${
                active
                  ? 'border-amber-300 bg-gradient-to-b from-amber-300 to-amber-500 text-zinc-900 shadow-[0_0_14px_rgba(251,191,36,0.8)]'
                  : 'border-white/10 bg-gradient-to-b from-zinc-700 to-zinc-800 text-slate-300 hover:border-amber-400/60 hover:text-amber-300'
              }`}
            >
              {floor}
            </button>
          )
        })}
      </div>
    </div>
  )
}

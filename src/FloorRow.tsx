interface Props {
  floor: number
  isTop: boolean
  isBottom: boolean
  isCurrent: boolean
  doorsOpenHere: boolean
  upActive: boolean
  downActive: boolean
  onCallUp: () => void
  onCallDown: () => void
  floorHeight: number
}

export default function FloorRow({
  floor,
  isTop,
  isBottom,
  isCurrent,
  doorsOpenHere,
  upActive,
  downActive,
  onCallUp,
  onCallDown,
  floorHeight,
}: Props) {
  return (
    <div
      className={`group flex items-stretch border-b border-white/5 last:border-b-0 transition-colors duration-300 ${
        isCurrent ? 'bg-amber-400/[0.04]' : 'odd:bg-white/[0.015]'
      }`}
      style={{ height: floorHeight }}
    >
      {/* floor label */}
      <div className="flex w-16 flex-none items-center justify-center border-r border-white/5">
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ring-1 transition-all duration-300 ${
            isCurrent
              ? 'bg-amber-400/15 text-amber-300 ring-amber-400/50 shadow-[0_0_12px_rgba(251,191,36,0.35)]'
              : 'text-slate-500 ring-white/10'
          }`}
        >
          {floor}
        </span>
      </div>

      {/* call panel */}
      <div className="flex w-14 flex-none flex-col items-center justify-center gap-2 border-r border-white/5">
        {!isTop && (
          <button
            type="button"
            onClick={onCallUp}
            aria-label={`Call elevator up from floor ${floor}`}
            className={`flex h-6 w-6 items-center justify-center rounded-md border text-[10px] leading-none shadow-inner transition-all duration-200 active:scale-90 ${
              upActive
                ? 'border-amber-300 bg-gradient-to-b from-amber-300 to-amber-500 text-zinc-900 shadow-[0_0_10px_rgba(251,191,36,0.85)]'
                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-amber-400/60 hover:text-amber-300'
            }`}
          >
            ▲
          </button>
        )}
        {!isBottom && (
          <button
            type="button"
            onClick={onCallDown}
            aria-label={`Call elevator down from floor ${floor}`}
            className={`flex h-6 w-6 items-center justify-center rounded-md border text-[10px] leading-none shadow-inner transition-all duration-200 active:scale-90 ${
              downActive
                ? 'border-amber-300 bg-gradient-to-b from-amber-300 to-amber-500 text-zinc-900 shadow-[0_0_10px_rgba(251,191,36,0.85)]'
                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-amber-400/60 hover:text-amber-300'
            }`}
          >
            ▼
          </button>
        )}
      </div>

      {/* corridor slot */}
      <div className="relative flex-1">
        {doorsOpenHere && (
          <div className="absolute inset-0 flex items-center gap-1.5 px-3">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
            <span className="font-display text-[10px] uppercase tracking-[0.15em] text-emerald-300/90">
              doors open
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

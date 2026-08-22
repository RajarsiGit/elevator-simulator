import { useCallback, useReducer, useRef } from 'react'

export type Direction = 'up' | 'down' | 'idle'
export type DoorState = 'open' | 'opening' | 'closing' | 'closed'

export interface ElevatorSnapshot {
  currentFloor: number
  displayFloor: number
  doorState: DoorState
  direction: Direction
  pendingStops: number[]
  upCalls: number[]
  downCalls: number[]
  moving: boolean
}

interface EngineState {
  currentFloor: number
  doorState: DoorState
  direction: Direction
  pendingStops: Set<number>
  upCalls: Set<number>
  downCalls: Set<number>
  moving: boolean
}

const MOVE_MS = 900
const DOOR_ANIM_MS = 500
const DOOR_HOLD_MS = 1600

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function snapshot(e: EngineState): ElevatorSnapshot {
  return {
    currentFloor: e.currentFloor,
    displayFloor: e.currentFloor,
    doorState: e.doorState,
    direction: e.direction,
    pendingStops: Array.from(e.pendingStops).sort((a, b) => a - b),
    upCalls: Array.from(e.upCalls).sort((a, b) => a - b),
    downCalls: Array.from(e.downCalls).sort((a, b) => a - b),
    moving: e.moving,
  }
}

function pickNextStop(e: EngineState): number | null {
  if (e.pendingStops.size === 0) return null
  const stops = Array.from(e.pendingStops)

  if (e.direction === 'up') {
    const above = stops.filter((f) => f >= e.currentFloor).sort((a, b) => a - b)
    if (above.length) return above[0]
    return stops.sort((a, b) => b - a)[0]
  }
  if (e.direction === 'down') {
    const below = stops.filter((f) => f <= e.currentFloor).sort((a, b) => b - a)
    if (below.length) return below[0]
    return stops.sort((a, b) => a - b)[0]
  }
  // idle: go to nearest
  return stops.sort((a, b) => Math.abs(a - e.currentFloor) - Math.abs(b - e.currentFloor))[0]
}

export function useElevator(floorCount: number, bottomFloor = 1) {
  const engine = useRef<EngineState>({
    currentFloor: bottomFloor,
    doorState: 'closed',
    direction: 'idle',
    pendingStops: new Set(),
    upCalls: new Set(),
    downCalls: new Set(),
    moving: false,
  })

  const [, forceRender] = useReducer((n: number) => n + 1, 0)
  const sync = () => forceRender()

  const runLoop = useCallback(async () => {
    const e = engine.current
    if (e.moving) return
    e.moving = true
    sync()

    while (e.pendingStops.size > 0) {
      if (e.direction === 'idle') {
        const next = pickNextStop(e)
        if (next === null) break
        e.direction = next > e.currentFloor ? 'up' : next < e.currentFloor ? 'down' : e.direction
        sync()
      }

      const target = pickNextStop(e)
      if (target === null) break

      if (target === e.currentFloor) {
        e.doorState = 'opening'
        sync()
        await wait(DOOR_ANIM_MS)

        e.doorState = 'open'
        e.pendingStops.delete(target)
        e.upCalls.delete(target)
        e.downCalls.delete(target)
        sync()
        await wait(DOOR_HOLD_MS)

        e.doorState = 'closing'
        sync()
        await wait(DOOR_ANIM_MS)

        e.doorState = 'closed'
        sync()
        continue
      }

      await wait(MOVE_MS)
      e.currentFloor += target > e.currentFloor ? 1 : -1
      sync()
    }

    e.direction = 'idle'
    e.moving = false
    sync()
  }, [])

  const pressFloor = useCallback(
    (floor: number) => {
      const e = engine.current
      if (floor < bottomFloor || floor > bottomFloor + floorCount - 1) return
      e.pendingStops.add(floor)
      sync()
      void runLoop()
    },
    [bottomFloor, floorCount, runLoop],
  )

  const callFloor = useCallback(
    (floor: number, dir: 'up' | 'down') => {
      const e = engine.current
      e.pendingStops.add(floor)
      if (dir === 'up') e.upCalls.add(floor)
      else e.downCalls.add(floor)
      sync()
      void runLoop()
    },
    [runLoop],
  )

  return {
    state: snapshot(engine.current),
    pressFloor,
    callFloor,
    floorCount,
    bottomFloor,
  }
}

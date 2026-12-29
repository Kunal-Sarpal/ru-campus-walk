import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { Batch, BatchMesh } from '../../kit'
import { useInteractable } from '../../player'
import { useZone } from '../../stage'
import { BLOCK_B, type Building } from '../../world/buildings'
import { useLift, type LiftStop } from '../../world/lift'
import { Atlas } from './atlas'
import { buildCore, coreCells, corePlan, liftStops, type CoreDoor } from './core'
import { ArtMesh } from './pieces'
import { Y } from './shared'
import { CEILING } from './sizes'

/** Registers the lift of a building and makes its door usable on every open level. */
export function LiftDoors({ building, stops }: { building: Building; stops: LiftStop[] }) {
  useEffect(() => useLift.getState().register(building.id, stops), [building, stops])
  return <>{stops.map((s) => <LiftDoor key={s.level} building={building} stop={s} />)}</>
}
function LiftDoor({ building, stop }: { building: Building; stop: LiftStop }) {
  const p = corePlan(building)
  useInteractable({
    id: `lift-${building.id}-${stop.level}`, position: [p.front - 0.2, stop.spawn[1] + 1, p.lift], radius: 1.6, label: 'Call the lift',
    onInteract: () => useLift.getState().show(building.id),
  })
  return null
}

const FLOORS = [['0', 'Auditorium'], ['1', 'Closed'], ['2', 'Library'], ['3', 'Library']] as const
export const B_DOORS: CoreDoor[] = [
  { level: 0, z: 126, width: 2.2, height: 2.4, open: true },
  { level: 1, z: 126, width: 2, height: 2.1, open: false },
  { level: 2, z: 125.4, width: 2, height: 2.4, open: true },
  { level: 3, z: 125.4, width: 2, height: 2.4, open: true },
]
const STOPS = liftStops(BLOCK_B, [[0, 'Auditorium'], [2, 'Ashok Goel Library'], [3, 'Library, upper floor']])
const atlas = new Atlas(1024, 1024, coreCells('b', FLOORS))
export const buildCoreB = () => {
  const batch = new Batch(), art = new Batch()
  buildCore(batch, art, atlas, 'b', BLOCK_B, B_DOORS)
  return { batch, art }
}

function Core() {
  const { batch, art } = useMemo(buildCoreB, [])
  const { x0, x1, z0, z1 } = BLOCK_B.core
  useZone({ min: [x0 - 0.1, Y[0], z0], max: [x1, CEILING[3], z1] })
  return (
    <>
      <BatchMesh batch={batch} castShadow={false} />
      <ArtMesh batch={art} atlas={atlas} />
      <LiftDoors building={BLOCK_B} stops={STOPS} />
    </>
  )
}

/**
 * Block B's stair serves both the auditorium and the library. Each asks for it, so each works alone;
 * the first one mounted draws it, and hands it over when it leaves.
 */
const askers: symbol[] = []
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((f) => f())
const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}
export function CoreB() {
  const me = useMemo(() => Symbol('core'), [])
  useEffect(() => {
    askers.push(me)
    tell()
    return () => {
      askers.splice(askers.indexOf(me), 1)
      tell()
    }
  }, [me])
  return useSyncExternalStore(subscribe, () => askers[0] === me) ? <Core /> : null
}

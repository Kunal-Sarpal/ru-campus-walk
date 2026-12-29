import { useEffect, useMemo } from 'react'
import { registerInteractable, sitAt } from '../../../player'
import { useZone } from '../../../stage'
import type { P3 } from '../../../types'
import { floorY, inner } from '../../../world/buildings'
import { useLift, type LiftStop } from '../../../world/lift'
import { Scenery } from '../common/scenery'
import { SceneryMesh, Storey } from '../common/SceneryMesh'
import { buildCore } from './core'
import { buildLobby, lobbySofa } from './lobby'
import { PLANS, R1_CORE, TYPICAL, coreLayout, liftSpot, type HostelPlan, type Style } from './plan'
import { commonOldSeats, roomBSeats, roomSeats, slabSeats } from './rooms'
import { buildStorey, eastRoom, slabWall } from './storey'

const EAST = -Math.PI / 2
export const liftStops = (p: HostelPlan): LiftStop[] => [
  { level: 0, label: 'Ground floor: lobby and laundry', spawn: liftSpot(p.b, 0), heading: p.style === 'r1' ? Math.PI : EAST },
  { level: TYPICAL, label: 'Level 3: a typical floor', spawn: liftSpot(p.b, TYPICAL), heading: EAST },
]
const scene = (p: HostelPlan, build: (s: Scenery, p: HostelPlan) => void) => {
  const s = new Scenery()
  build(s, p)
  return s
}
export const hostelScenes = (p: HostelPlan) => ({ core: scene(p, buildCore), lobby: scene(p, buildLobby), storey: scene(p, buildStorey) })

/** Things to use inside a hostel: the lift on both floors and a few seats. */
export function hostelUses(p: HostelPlan) {
  const { b, style } = p, id = b.id, c = coreLayout(b), at = style === 'r1' ? [R1_CORE.lift.x, R1_CORE.lift.z + 0.5] : [c.face + 0.5, c.lift.z], out: { id: string; position: P3; radius: number; label: string; onInteract: () => void }[] = []
  for (const level of b.open) out.push({ id: `${id}-lift-${level}`, position: [at[0], floorY(b, level), at[1]], radius: 1.3, label: 'Use the lift', onInteract: () => useLift.getState().show(id) })
  const sit = (key: string, seat: P3, heading: number, label: string) => out.push({ id: `${id}-${key}`, position: [seat[0], seat[1] - 0.44, seat[2]], radius: 1.15, label, onInteract: () => sitAt(seat, heading) })
  const sofa = lobbySofa(p)
  sit('lobby-sofa', [sofa.p[0] - Math.sin(sofa.r) * 0.05, sofa.p[1] + 0.44, sofa.p[2] - Math.cos(sofa.r) * 0.05], sofa.r, 'Sit on the sofa')
  // Rooms are built facing -z; on the east side of the corridor they are turned to face east.
  const local = (box: typeof p.room, seats: ReturnType<typeof roomSeats>, key: string) => {
    const { origin: [x, y, z] } = eastRoom(p, box)
    seats.forEach((q, i) => sit(`${key}-${i}`, [x - q.p[2], y + q.p[1], z + q.p[0]], q.r + EAST, q.label))
  }
  local(p.room, roomSeats(style, eastRoom(p, p.room).frame), 'bed')
  if (p.roomB) local(p.roomB, roomBSeats(eastRoom(p, p.roomB).frame), 'bed-b')
  const cf = eastRoom(p, p.common).frame
  local(p.common, style === 'old' ? commonOldSeats(cf) : slabSeats(cf, slabWall(p)), 'common')
  return out
}

/** Lobby with laundry counter, lift and stairs, and one typical floor. World coordinates, no position of its own. */
export function Hostel({ style }: { style: Style }) {
  const plan = PLANS[style], { b } = plan, i = inner(b)
  const s = useMemo(() => hostelScenes(plan), [plan])
  // R1 stands over the dining hall: downstairs only the strip with the lobby and core is ours.
  const r1 = style === 'r1', { lobby } = plan, low = r1 ? floorY(b, 2) : 0
  useZone({ min: [i.x0, low, i.z0], max: [i.x1, floorY(b, TYPICAL + 1), i.z1] })
  useZone({ min: r1 ? [lobby.x0, 0, R1_CORE.shaft.z0] : [i.x0, 0, i.z0], max: r1 ? [lobby.x1, low, lobby.z1] : [i.x1, floorY(b, 1), i.z1] })
  useEffect(() => useLift.getState().register(b.id, liftStops(plan)), [b, plan])
  useEffect(() => {
    const off = hostelUses(plan).map(registerInteractable)
    return () => off.forEach((f) => f())
  }, [plan])
  return (
    <>
      <SceneryMesh scenery={s.core} />
      <Storey to={floorY(b, 2)}><SceneryMesh scenery={s.lobby} /></Storey>
      <Storey from={floorY(b, 2) - 1.2}><SceneryMesh scenery={s.storey} /></Storey>
    </>
  )
}

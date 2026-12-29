import { useEffect, useMemo } from 'react'
import { registerInteractable, sitAt } from '../../player'
import { useZone } from '../../stage'
import type { P3 } from '../../types'
import { ARENA } from '../../world/buildings'
import { useLift } from '../../world/lift'
import { TUCK, buildTuckSolids } from '../../world/residential/chai'
import { Shade, ShadeSheets } from '../Shade'
import { Scenery } from './common/scenery'
import { SceneryMesh, Storey } from './common/SceneryMesh'
import { CAFE_CHAIRS, LOBBY_CHAIRS, WARD_BEDS, buildCore, buildLobby } from './arena/ground'
import { buildGym } from './arena/gym'
import { buildHall } from './arena/hall'
import { LOUNGE_SEATS, buildLounge, buildUpper } from './arena/lounge'
import { BLOCKS, CAFE, GYM, HALL, LIFT, LIFT_STOPS, LOBBY, NORTH, PLATFORM, POOL, SALON, SOUTH, SQUASH, STEPS, UPPER, WALL_X, WELLNESS, Y0, Y1 } from './arena/plan'
import { buildPool } from './arena/pool'
import { GROUND_SIGNS, Signs, UPPER_SIGNS } from './arena/signs'
import { PoolWater } from './arena/water'
import { Chairs } from './dining/Chairs'

/** Batches split by room, so whatever is behind the camera costs nothing. */
const PARTS = { core: (s: Scenery) => { buildCore(s); buildTuckSolids(s) }, lobby: buildLobby, pool: buildPool, hall: buildHall, gym: buildGym, upper: (s: Scenery) => { buildUpper(s); buildLounge(s) } }
type Part = keyof typeof PARTS
export const arenaScenes = () => Object.fromEntries(Object.entries(PARTS).map(([k, build]) => {
  const s = new Scenery()
  build(s)
  return [k, s]
})) as Record<Part, Scenery>

/** The courts above let the sun through their floor in the shadow map, so a sheet between the storeys stops it. */
const below = new ShadeSheets()
for (const [x0, x1, z0, z1] of [
  [LOBBY.x0, POOL.x1, POOL.z0 + 0.02, NORTH.end], [LOBBY.x0, LIFT.x0, NORTH.end, UPPER.z0], [WALL_X, POOL.x1, NORTH.end, UPPER.z0],
  [LOBBY.x0, POOL.x1, UPPER.z0, SOUTH.foot], [LOBBY.x0, SOUTH.up[0], SOUTH.foot, POOL.z1], [WALL_X, POOL.x1, SOUTH.foot, POOL.z1],
]) below.top(Y1 - 0.12, x0, x1, z0, z1)

const E = -Math.PI / 2
const CHAIRS = [...LOBBY_CHAIRS, ...CAFE_CHAIRS]
/** Where one may sit: seat height above the floor `p` stands on, and which way one looks. */
const SEATS: { p: P3; r: number; h: number; label: string }[] = [
  ...CHAIRS.map(({ p, r }) => ({ p, r, h: 0.45, label: 'Sit down' })),
  ...LOUNGE_SEATS.map(({ p, r }) => ({ p, r, h: 0.47, label: 'Sit down' })),
  ...[75.28, 76.72].map((x) => ({ p: [x, Y0, SALON.z0 + 1.1] as P3, r: 0, h: 0.5, label: 'Sit in the salon chair' })),
  ...WARD_BEDS.map((x) => ({ p: [x + 0.35, Y0, -23.6] as P3, r: E, h: 0.58, label: 'Sit on the bed' })),
  // On the granite: the pool steps, and the big blocks beside them.
  ...[-39.4, -34.6].map((z) => ({ p: [STEPS.x0 + 1.1, Y0 - 0.6, z] as P3, r: E, h: 0.3, label: 'Sit on the steps' })),
  ...[-46, -44.6, -43.2, -41.8, -32.9, -31.6, -30.5].map((z, i) => ({ p: [PLATFORM.x1 + BLOCKS.depth * (i % 2 ? 0.98 : 1.98) - 0.25, (i % 2 ? Y0 : Y0 - BLOCKS.drop) - BLOCKS.drop - 0.36, z] as P3, r: E, h: 0.36, label: 'Sit by the pool' })),
  ...[-46.4, -30.4].map((z) => ({ p: [HALL.x1 - 0.55, Y1, z] as P3, r: Math.PI / 2, h: 0.465, label: 'Watch the game' })),
]

/** Learners Arena: lobby, wellness centre, salon and pool below; hall, gym, squash court and Learners Lounge above. */
export default function Arena() {
  const s = useMemo(arenaScenes, [])
  useZone({ min: [LOBBY.x0, 0, CAFE.z0], max: [WALL_X, Y1 - 0.3, LOBBY.z1] })
  useZone({ min: [LIFT.x0, 0, NORTH.end], max: [WALL_X, Y1 - 0.3, CAFE.z0] })
  useZone({ min: [WELLNESS.x0, 0, LOBBY.z1], max: [WALL_X, Y1 - 0.3, POOL.z1] })
  useZone({ min: [WALL_X, -3, POOL.z0], max: [POOL.x1, Y1 - 0.3, POOL.z1] })
  useZone({ min: [HALL.x0 - 0.1, Y1 - 0.3, HALL.z0], max: [HALL.x1, ARENA.height, HALL.z1], surface: 'wood' })
  useZone({ min: [UPPER.x0 - 0.1, Y1 - 0.3, UPPER.z0], max: [HALL.x0 - 0.1, ARENA.height, UPPER.z1] })
  useZone({ min: [LOBBY.x0, Y1 - 0.3, UPPER.z0], max: [UPPER.x0 - 0.1, ARENA.height, POOL.z1], surface: 'wood' })
  useZone({ min: [UPPER.x0 - 0.1, Y1 - 0.3, UPPER.z1], max: [SQUASH.x1, ARENA.height, SQUASH.z1], surface: 'wood' })
  useZone({ min: [SQUASH.x1, Y1 - 0.3, UPPER.z1], max: [HALL.x0 - 0.1, ARENA.height, SQUASH.z1] })
  useZone({ min: [GYM.x0, Y1 - 0.3, GYM.z0], max: [GYM.x1, ARENA.height, GYM.z1], surface: 'carpet' })
  useZone({ min: [GYM.x1, Y1 - 0.3, GYM.z0], max: [HALL.x0 - 0.1, ARENA.height, UPPER.z0] })
  useZone({ min: [TUCK.x0, 0, TUCK.z0], max: [TUCK.x1, TUCK.top, TUCK.z1] })
  useEffect(() => useLift.getState().register(ARENA.id, LIFT_STOPS), [])
  useEffect(() => {
    const off = [
      ...[Y0, Y1].map((y, i) => registerInteractable({ id: `arena-lift-${i}`, position: [LIFT.x, y, LIFT.z + 0.6], radius: 1.4, label: 'Use the lift', onInteract: () => useLift.getState().show(ARENA.id) })),
      ...SEATS.map(({ p, r, h, label }, i) => registerInteractable({ id: `arena-seat-${i}`, position: p, radius: 1.15, label, onInteract: () => sitAt([p[0], p[1] + h, p[2]], r) })),
    ]
    return () => off.forEach((f) => f())
  }, [])
  return (
    <>
      <SceneryMesh scenery={s.core} />
      <Shade points={below.points} />
      <Storey to={Y1 + 1.2}>
        <SceneryMesh scenery={s.lobby} />
        <SceneryMesh scenery={s.pool} />
        <Chairs items={CHAIRS} />
        <Signs list={GROUND_SIGNS} />
        <PoolWater />
      </Storey>
      <Storey from={Y1 - 1}>
        <SceneryMesh scenery={s.hall} />
        <SceneryMesh scenery={s.gym} />
        <SceneryMesh scenery={s.upper} />
        <Signs list={UPPER_SIGNS} />
      </Storey>
    </>
  )
}

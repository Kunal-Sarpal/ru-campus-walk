import RAPIER from '@dimforge/rapier3d-compat'
import { beforeAll, describe, expect, test } from 'vitest'
import type { BoxCollider } from '../src/kit'
import { arenaScenes } from '../src/interiors/living/Arena'
import { BASIN, BOTTOM, DECK, GYM_DOOR, LIFT_STOPS as ARENA_STOPS, NORTH, SALON_DOOR, SOUTH, SQUASH_WAY, STEPS, WARD_DOOR, WELL_DOORS } from '../src/interiors/living/arena/plan'
import type { Scenery } from '../src/interiors/living/common/scenery'
import { buildHall } from '../src/interiors/living/dining/hall'
import { buildNorth } from '../src/interiors/living/dining/north'
import { BOOTHS, SERVED } from '../src/interiors/living/dining/plan'
import { hostelScenes, hostelUses, liftStops } from '../src/interiors/living/hostel/Hostel'
import { PLANS, R1_CORE, TYPICAL, coreLayout, type Style } from '../src/interiors/living/hostel/plan'
import { Scenery as Scene } from '../src/interiors/living/common/scenery'
import { ARENA, POOL, PUSHPA_DEVI, floorY, inner, type Building } from '../src/world/buildings'
import { useLift } from '../src/world/lift'
import { FLIGHTS, ROOMS } from '../src/world/rooms'
import type { P3 } from '../src/types'

type P2 = [x: number, z: number]
beforeAll(() => RAPIER.init())

const styles = Object.keys(PLANS) as Style[]
const solids = (scenes: Record<string, Scenery>) => Object.values(scenes).flatMap((s) => s.colliders)
const once = <T,>(make: () => T) => { let v: T | undefined; return () => (v ??= make()) }
const hostel = Object.fromEntries(styles.map((k) => [k, once(() => hostelScenes(PLANS[k]))])) as Record<Style, () => ReturnType<typeof hostelScenes>>
const arena = once(arenaScenes)
const dining = once(() => { const hall = new Scene(), north = new Scene(); buildHall(hall); buildNorth(north); return { hall, north } })

/** Walks the player's capsule along a path with the same controller settings as the game. No ground under it but ours. */
function walk(cs: readonly BoxCollider[], from: P3, path: P2[]) {
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
  for (const c of cs) {
    const d = RAPIER.ColliderDesc.cuboid(...c.h).setTranslation(...c.p)
    if (c.q) d.setRotation({ x: c.q[0], y: c.q[1], z: c.q[2], w: c.q[3] })
    world.createCollider(d)
  }
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(from[0], from[1] + 0.87, from[2]))
  const col = world.createCollider(RAPIER.ColliderDesc.capsule(0.55, 0.3), body)
  const ctl = world.createCharacterController(0.02)
  ctl.enableSnapToGround(0.3)
  ctl.enableAutostep(0.26, 0.15, false)
  ctl.setMaxSlopeClimbAngle((50 * Math.PI) / 180)
  world.step()
  for (const [x, z] of path) for (let i = 0; i < 900; i++) {
    const p = body.translation(), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz)
    if (d < 0.08) break
    const s = Math.min(0.05, d)
    ctl.computeColliderMovement(col, { x: (dx / d) * s, y: -0.06, z: (dz / d) * s })
    const m = ctl.computedMovement()
    body.setNextKinematicTranslation({ x: p.x + m.x, y: p.y + m.y, z: p.z + m.z })
    world.step()
  }
  const e = body.translation(), out: P3 = [e.x, e.y - 0.85, e.z]
  world.free()
  return out
}
function arrives(cs: readonly BoxCollider[], from: P3, path: P2[], y: number) {
  const e = walk(cs, from, path), [x, z] = path.at(-1)!
  expect(Math.hypot(e[0] - x, e[2] - z), `stopped at ${e.map((v) => v.toFixed(2))}`).toBeLessThan(0.15)
  expect(e[1]).toBeCloseTo(y, 1)
}
/** Something solid within a hand of the feet, and nothing solid where the body stands. */
function standable(cs: readonly BoxCollider[], [x, y, z]: P3) {
  const hit = (py: number, r: number) => cs.some((c) => !c.q && Math.abs(x - c.p[0]) < c.h[0] + r && Math.abs(z - c.p[2]) < c.h[2] + r && Math.abs(py - c.p[1]) < c.h[1])
  return { floor: hit(y - 0.05, 0), free: ![0.3, 0.6, 1, 1.4, 1.65].some((k) => hit(y + k, 0.28)) }
}
function audit(scenes: Record<string, Scenery>, limit: number) {
  let tris = 0
  for (const [name, s] of Object.entries(scenes)) {
    tris += s.allTriangles
    for (const m of s.materials) {
      const p = s.toGeometry(m)!.getAttribute('position').array
      for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) throw new Error(`${name}/${m} has a bad number`)
    }
    for (const c of s.colliders) for (const v of [...c.p, ...c.h]) expect(Number.isFinite(v)).toBe(true)
  }
  expect(tris).toBeLessThan(limit)
}
function insideOf(b: Building, scenes: Record<string, Scenery>, slack = 0.35) {
  const i = inner(b)
  for (const s of Object.values(scenes)) for (const c of s.colliders) {
    if (c.q) continue
    expect(c.p[0] - c.h[0]).toBeGreaterThan(i.x0 - slack)
    expect(c.p[0] + c.h[0]).toBeLessThan(i.x1 + slack)
    expect(c.p[2] - c.h[2]).toBeGreaterThan(i.z0 - slack)
    expect(c.p[2] + c.h[2]).toBeLessThan(i.z1 + slack)
  }
}
const spawnsIn = (id: string) => ROOMS.filter((r) => r.building === id)

describe.each(styles)('%s hostel', (style) => {
  const plan = PLANS[style], { b } = plan, c = coreLayout(b), y3 = floorY(b, TYPICAL), y0 = floorY(b, 0)
  test('is finite, light and inside its envelope', () => {
    audit(hostel[style](), 60_000)
    insideOf(b, hostel[style]())
  })
  test('room spawns and lift stops stand on our floor with nothing in the way', () => {
    const cs = solids(hostel[style]())
    for (const p of [...spawnsIn(b.id).map((r) => r.spawn), ...liftStops(plan).map((q) => q.spawn)]) expect(standable(cs, p), String(p)).toEqual({ floor: true, free: true })
  })
  test('the stairs lead from the lobby to the typical floor, into the room and the common area', () => {
    const cs = solids(hostel[style]()), mid = (plan.corridor.west + plan.corridor.east) / 2
    if (style === 'r1') {
      // Its own core: in from the lobby on the south, up along the west glass, out to the corridor on the east.
      const { shaft, strip, half, lobby, out } = R1_CORE, m = (shaft.x0 + shaft.x1) / 2, foot = strip.z0 + 1
      const [up, back, far]: number[] = [(shaft.x0 + m) / 2, (shaft.x1 + m) / 2, (shaft.z0 + half) / 2 - 0.05]
      const loop: P2[] = [[up, foot], [up, far], [back, far], [back, foot]]
      arrives(cs, [-55, y0, b.doors[0].p[2]], [[lobby.x, 49], [lobby.x, foot]], y0)
      arrives(cs, [lobby.x, y0, foot], [...loop, ...loop, ...loop, [strip.x1 - 1, out.z], [mid, out.z]], y3)
      for (const box of [plan.room, plan.roomB!, plan.common]) {
        // The second room's own corner is its bathroom: its door is halfway along, like the others.
        const z = (box.z0 + box.z1) / 2
        arrives(cs, [mid, y3, out.z], [[mid, z], [box.x0 + 1.2, z]], y3)
      }
      return
    }
    const m = (c.shaft.x0 + c.shaft.x1) / 2, o = c.width / 2 + 0.06, far = c.shaft.z1 - 0.65, out: P2 = [c.face + 1.1, c.door]
    const loop: P2[] = [[m + o, c.door], [m - o, c.door], [m - o, far], [m + o, far]]
    const up: P2[] = [...loop, ...loop, ...loop, [m + o, c.door], out]
    arrives(cs, [out[0], y0, out[1]], up, y3)
    for (const box of [plan.room, plan.common]) {
      const z = style === 'old' && box === plan.common ? -131.25 : (box.z0 + box.z1) / 2
      arrives(cs, [out[0], y3, out[1]], [[mid, c.door], [mid, z], [box.x0 + 1.2, z]], y3)
    }
  })
  test('every use has its own id, and the lift opens this building\'s menu', () => {
    const uses = hostelUses(plan), ids = uses.map((u) => u.id)
    expect(new Set(ids).size).toBe(ids.length)
    uses.find((u) => u.id === `${b.id}-lift-0`)!.onInteract()
    expect(useLift.getState().open).toBe(b.id)
    useLift.getState().show(null)
  })
})

describe('Pushpa Devi', () => {
  test('is finite, light and inside the room', () => audit(dining(), 60_000))
  test('one can walk from the door to the counter and stand there', () => {
    const cs = solids(dining()), y = floorY(PUSHPA_DEVI, 0)
    for (const r of spawnsIn(PUSHPA_DEVI.id)) expect(standable(cs, r.spawn), r.id).toEqual({ floor: true, free: true })
    arrives(cs, [-37, y, 56], [[-46.9, 56], [SERVED.p[0], SERVED.p[2]]], y)
  })
  test('the south door leads through its glass lobby to the hall, the counter and a booth', () => {
    const cs = solids(dining()), y = floorY(PUSHPA_DEVI, 0), [bx, , bz] = BOOTHS[0]
    arrives(cs, [-40.6, y, 65.4], [[-40.6, 62], [-40.6, 56], [-46.9, 56], [SERVED.p[0], SERVED.p[2]]], y)
    arrives(cs, [SERVED.p[0], y, SERVED.p[2]], [[-47.2, 54], [-47.2, bz], [bx + 1.35, bz]], y)
  })
  test('the north hall leads from the recess door through to the west road door', () => {
    const cs = solids(dining()), y = floorY(PUSHPA_DEVI, 0), [dx, , dz] = PUSHPA_DEVI.doors.find((d) => d.id === 'pd-north')!.p
    arrives(cs, [dx - 0.8, y, dz], [[-44, -8], [-46, -3], [-55.8, -3]], y)
  })
})

describe('Learners Arena', () => {
  test('is finite, light and inside its envelope', () => {
    audit(arena(), 160_000)
    insideOf(ARENA, arena())
  })
  test('room spawns and lift stops are clear', () => {
    const cs = solids(arena())
    for (const p of [...spawnsIn(ARENA.id).map((r) => r.spawn), ...ARENA_STOPS.map((q) => q.spawn)]) expect(standable(cs, p), String(p)).toEqual({ floor: true, free: true })
  })
  test('one can wade into the pool, and climb out at every corner step', () => {
    const cs = solids(arena()), y = floorY(ARENA, 0)
    // Down from the lobby by the granite steps, round the basin to its south-west corner, and in.
    arrives(cs, [82, y, -37], [[STEPS.x1 + 0.6, -37], [89.4, -24.6], [91, -24.6], [91, -30]], BOTTOM)
    for (const x of [BASIN.x0 + 0.62, BASIN.x1 - 0.62]) arrives(cs, [97, BOTTOM, -33], [[x, -30], [x, -24.4]], DECK)
    arrives(cs, [STEPS.x1 + 0.6, DECK, -37], [[82, -37]], y)
  })
  test('there is solid floor under the whole basin', () => {
    const cs = solids(arena())
    for (let x = BASIN.x0 + 0.5; x < BASIN.x1; x += 1) for (let z = BASIN.z0 + 0.5; z < BASIN.z1; z += 1) {
      expect(cs.some((c) => !c.q && Math.abs(x - c.p[0]) <= c.h[0] && Math.abs(z - c.p[2]) <= c.h[2] && c.p[1] + c.h[1] >= BOTTOM - 0.01 && c.p[1] - c.h[1] < BOTTOM), `${x}, ${z}`).toBe(true)
    }
  })
  test('wellness centre, salon and pool front join up on the ground floor', () => {
    const cs = solids(arena()), y = floorY(ARENA, 0), [west, east] = WELL_DOORS
    arrives(cs, [66, y, -37], [[west, -32], [west, -28.6], [east, -28.6], [east, -32], [82, -37]], y)
    arrives(cs, [west, y, -28.6], [[WARD_DOOR, -28.6], [WARD_DOOR, -26.4]], y)
    arrives(cs, [75, y, -37], [[SALON_DOOR.x, -39.5], [SALON_DOOR.x, -41.6]], y)
  })
  test('stairs, lounge, hall, gym and squash court join up', () => {
    const cs = solids(arena()), y = floorY(ARENA, 0), up = floorY(ARENA, 1)
    const mid = ([a, b]: readonly [number, number]) => (a + b) / 2, lobby: P3 = [80.4, up, -36.4]
    for (const d of [SOUTH, NORTH]) {
      // Foot of the first flight, half landing, second flight, and out to the upper lobby.
      const foot = d.foot - d.dir * 0.7, turn = d.foot + d.dir * (d.run + 0.7)
      arrives(cs, [mid(d.up), y, foot], [[mid(d.up), turn], [mid(d.back), turn], [mid(d.back), foot], [mid(d.back), -36.4]], up)
    }
    arrives(cs, lobby, [[81.6, -33.2], [84.8, -33.2], [95.7, -37.8]], up)
    arrives(cs, lobby, [[SQUASH_WAY.x, -33.2], [SQUASH_WAY.x, -30], [75, -25]], up)
    arrives(cs, lobby, [[GYM_DOOR.x, -39.6], [GYM_DOOR.x, -42.4]], up)
    // Down the lounge between the carrom and chess tables, then beside the table tennis.
    arrives(cs, lobby, [[73, -36.4], [70.3, -36.4], [70.3, -33.6], [67.95, -33.4], [67.95, -30.4], [70.6, -29.8], [70.8, -24]], up)
  })
  test('stairs and pool levels are those of the contract', () => {
    for (const [d, id] of [[SOUTH, 'south'], [NORTH, 'north']] as const) for (const [part, x] of [['a', d.up], ['b', d.back]] as const) {
      const f = FLIGHTS.find((q) => q.id === `arena-${id}-${part}`)!
      expect([f.x0, f.x1], f.id).toEqual([...x])
      expect(Math.min(d.foot, d.foot + d.dir * d.run)).toBeCloseTo(f.z0)
      expect(Math.max(d.foot, d.foot + d.dir * d.run)).toBeCloseTo(f.z1)
    }
    expect([DECK, BOTTOM]).toEqual([POOL.deck, POOL.floor])
  })
})

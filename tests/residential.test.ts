import RAPIER from '@dimforge/rapier3d-compat'
import { beforeAll, describe, expect, test } from 'vitest'
import { Batch } from '../src/kit'
import { ARENA, BASE, BUILDINGS, NEW_HOSTEL, OLD_HOSTEL, PODIUM, PUSHPA_DEVI, R1, floorY, inner } from '../src/world/buildings'
import { FLIGHTS, PLACES, ROOMS, roomById } from '../src/world/rooms'
import type { P3 } from '../src/types'
import { hostelScenes } from '../src/interiors/living/hostel/Hostel'
import { laundrySpot } from '../src/interiors/living/hostel/lobby'
import { PLANS, R1_CORE } from '../src/interiors/living/hostel/plan'
import { buildArena } from '../src/world/residential/arena'
import { buildChai, CHAIRS } from '../src/world/residential/chai'
import { buildNewHostel, buildOldHostel } from '../src/world/residential/hostels'
import { openings, slabBays, wallLength, windowsOf, worldAt } from '../src/world/residential/layout'
import { letters, lettersWidth } from '../src/world/residential/letters'
import { buildR1 } from '../src/world/residential/r1'

beforeAll(() => RAPIER.init())

const SIDES = ['n', 's', 'e', 'w'] as const
const SHELLS = [R1, OLD_HOSTEL, NEW_HOSTEL, ARENA]
const batchOf = (...f: ((b: Batch) => void)[]) => {
  const b = new Batch()
  f.forEach((x) => x(b))
  return b
}
const all = { r1: batchOf(buildR1), old: batchOf(buildOldHostel), fresh: batchOf(buildNewHostel), arena: batchOf(buildArena, buildChai) }
const colliders = Object.values(all).flatMap((b) => b.colliders)
/** Solid at a point? Rotated colliders are only the entrance ramps, checked by walking. */
const blocked = (x: number, y: number, z: number, pad = 0) => colliders.some((c) => {
  const turned = c.q && Math.abs(c.q[1]) > 0.5 && Math.abs(c.q[1]) < 0.9
  if (c.q && (Math.abs(c.q[0]) > 0.01 || Math.abs(c.q[2]) > 0.01)) return false
  const [hx, hz] = turned ? [c.h[2], c.h[0]] : [c.h[0], c.h[2]]
  return Math.abs(c.p[0] - x) < hx + pad && Math.abs(c.p[1] - y) < c.h[1] && Math.abs(c.p[2] - z) < hz + pad
})

describe('windows', () => {
  test('stay on their wall and never overlap', () => {
    for (const b of SHELLS) for (const side of SIDES) {
      const list = openings(b, side), len = wallLength(b, side)
      for (const o of list) expect(o.s0 > 0.3 && o.s1 < len - 0.3 && o.y1 < b.height && o.y0 >= floorY(b, 0), `${b.id} ${side}`).toBe(true)
      list.forEach((a, i) => list.slice(i + 1).forEach((c) => {
        expect(a.s0 < c.s1 - 0.01 && c.s0 < a.s1 - 0.01 && a.y0 < c.y1 - 0.01 && c.y0 < a.y1 - 0.01, `${b.id} ${side} ${a.s0} ${c.s0}`).toBe(false)
      }))
    }
  })
  test('miss doors', () => {
    for (const b of SHELLS) for (const d of b.doors.filter((x) => x.id !== 'arena-tuck')) for (const o of openings(b, d.side)) {
      const [p, q] = [worldAt(b, d.side, o.s0), worldAt(b, d.side, o.s1)], at = d.side === 'e' || d.side === 'w' ? d.p[2] : d.p[0]
      expect(o.y0 > d.p[1] + d.height || Math.max(p, q) <= at - d.width / 2 || Math.min(p, q) >= at + d.width / 2, d.id).toBe(true)
    }
  })
  test('do not straddle a partition of a built room', () => {
    for (const r of ROOMS) {
      const b = SHELLS.find((x) => x.id === r.building)
      if (!b || r.id === 'pushpa-devi') continue
      for (const w of windowsOf(r.id)) {
        const [lo, hi] = w.side === 'e' || w.side === 'w' ? [r.z0, r.z1] : [r.x0, r.x1]
        expect(w.along[0] > lo && w.along[1] < hi, `${r.id} ${w.side} ${w.along}`).toBe(true)
        expect(w.y0 >= floorY(b, r.level) - 0.01 || r.level === 0, r.id).toBe(true)
      }
    }
  })
  test.each(['r1-room', 'r1-room-b', 'old-room', 'new-room'])('%s has daylight centred on the room', (id) => {
    const r = roomById(id), list = windowsOf(id)
    expect(list.length).toBeGreaterThan(0)
    const mid = list.reduce((t, w) => t + (w.along[0] + w.along[1]) / 2, 0) / list.length
    expect(mid).toBeCloseTo((r.z0 + r.z1) / 2, 1)
  })
  test('every sports room and lobby has windows', () => {
    for (const id of ['r1-lobby', 'old-lobby', 'old-common', 'new-lobby', 'pool', 'sports-hall', 'gym', 'lounge']) expect(windowsOf(id).length, id).toBeGreaterThan(0)
  })
  test('slab bays fill the wall between solid ends', () => {
    for (const b of [R1, NEW_HOSTEL]) for (const side of ['e', 'w'] as const) {
      const { edges, thick, stacks } = slabBays(b, side)
      const ends = [edges[0], wallLength(b, side) - edges[edges.length - 1]]
      for (const e of ends) expect(e >= 2 && e <= 3.6, `${b.id} ${side} ${e}`).toBe(true)
      edges.slice(1).forEach((e, i) => expect(e - edges[i], `${b.id} ${side} ${i}`).toBeGreaterThan(2))
      // Balconies hang between thick piers.
      for (const { bay } of stacks) expect(thick.includes(bay) && thick.includes(bay + 1)).toBe(true)
    }
    // One room per bay on the lawn side of R1.
    const { edges } = slabBays(R1, 'e')
    edges.slice(1).forEach((e, i) => expect(e - edges[i]).toBeCloseTo(4))
  })
  test('balconies stand over both of R1\'s west doors', () => {
    const { edges, stacks } = slabBays(R1, 'w')
    for (const d of R1.doors.filter((x) => x.side === 'w')) {
      const mids = stacks.map((k) => (worldAt(R1, 'w', edges[k.bay]) + worldAt(R1, 'w', edges[k.bay + 1])) / 2)
      expect(Math.min(...mids.map((m) => Math.abs(m - d.p[2]))), d.id).toBeLessThan(0.05)
    }
  })
  test('R1\'s stair can be seen through its ground glass', () => {
    const list = openings(R1, 'w').filter((o) => o.level === 0 && !o.blind && worldAt(R1, 'w', (o.s0 + o.s1) / 2) < 46.5)
    expect(list.reduce((t, o) => t + o.s1 - o.s0, 0)).toBeGreaterThan(4)
  })
})

describe('solid parts', () => {
  const out = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] } as const
  test('every doorway is clear for a walker, and the wall beside it is not', () => {
    for (const b of [...SHELLS, PUSHPA_DEVI]) for (const d of b.doors) {
      const [dx, dz] = out[d.side]
      for (const t of [-0.6, -0.15, 0.3, 1, 2]) for (const y of [0.5, 1.5]) expect(blocked(d.p[0] + dx * t, d.p[1] + y, d.p[2] + dz * t, 0.3), `${d.id} ${t}`).toBe(false)
      const off = d.width / 2 + 0.5
      expect(blocked(d.p[0] - dx * 0.15 + dz * off, 1.5, d.p[2] - dz * 0.15 + dx * off), d.id).toBe(true)
      expect(blocked(d.p[0] - dx * 0.15, d.p[1] - 0.05, d.p[2] - dz * 0.15), `${d.id} threshold`).toBe(true)
    }
  })
  test.each(['pushpa-devi', 'podium-hall'])('%s runs through under R1 up to its ceiling', (id) => {
    const r = roomById(id)
    for (let z = r.z0 + 0.4; z < r.z1; z += 1) for (const x of [-42.2, -42, -41.8]) for (const y of [1.2, PODIUM.ceiling - 0.05]) expect(blocked(x, y, z, 0.05), `${x} ${z}`).toBe(false)
    expect(blocked(-42.15, 1.2, r.z0 - 0.5)).toBe(true)
  })
  test('outdoor stops and room spawns are free', () => {
    for (const p of [...PLACES, ...ROOMS]) expect(blocked(p.spawn[0], p.spawn[1] + 1, p.spawn[2], 0.3), p.id).toBe(false)
  })
  test('nothing solid stands inside the space left to interiors', () => {
    for (const b of SHELLS) {
      const i = inner(b), y = BASE + 1.2
      for (let x = i.x0 + 0.05; x < i.x1; x += 0.7) for (let z = i.z0 + 0.05; z < i.z1; z += 0.7) {
        if (b.voids.some((v) => x > v.x0 && x < v.x1 + 0.31 && z > v.z0 && z < v.z1 + 0.31)) continue
        expect(blocked(x, y, z), `${b.id} ${x} ${z}`).toBe(false)
      }
    }
  })
})

test('letters cover every sign and keep to their width', () => {
  for (const t of ['PUSHPA DEVI DINING HALL', 'RESIDENCY-1', 'OLD HOSTEL', 'LEARNERS ARENA', 'TUCK SHOP']) {
    const b = new Batch()
    letters(b, t, [0, 0, 0], 1, { color: '#ffffff' })
    const g = b.toGeometry('paint')!
    g.computeBoundingBox()
    const { min, max } = g.boundingBox!
    expect(max.x - min.x).toBeLessThanOrEqual(lettersWidth(t, 1) + 0.1)
    expect(min.y).toBeGreaterThan(-0.06)
    expect(max.y).toBeLessThan(1.06)
  }
})

test('chairs face their table and there is room to walk to the Tuck Shop', () => {
  expect(CHAIRS).toHaveLength(20)
  const door = ARENA.doors.find((d) => d.id === 'arena-tuck')!
  for (const c of CHAIRS) expect(Math.hypot(c.p[0] - door.p[0], c.p[2] - door.p[2])).toBeGreaterThan(3)
})

describe('inside R1', () => {
  const inside = Object.values(hostelScenes(PLANS.r1)).flatMap((s) => s.colliders), shell = all.r1.colliders
  /** Walks the player's capsule with the game's controller settings, R1's shell and inside both solid. */
  const walk = (from: P3, path: [number, number][]): P3 => {
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
    for (const c of [...inside, ...shell]) {
      const d = RAPIER.ColliderDesc.cuboid(...c.h).setTranslation(...c.p)
      if (c.q) d.setRotation({ x: c.q[0], y: c.q[1], z: c.q[2], w: c.q[3] })
      world.createCollider(d)
    }
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(from[0], from[1] + 0.87, from[2]))
    const col = world.createCollider(RAPIER.ColliderDesc.capsule(0.55, 0.3), body), ctl = world.createCharacterController(0.02)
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
    const e = body.translation()
    world.free()
    return [e.x, e.y - 0.85, e.z]
  }
  const arrives = (from: P3, path: [number, number][], y: number) => {
    const e = walk(from, path), [x, z] = path.at(-1)!
    expect(Math.hypot(e[0] - x, e[2] - z), `stopped at ${e.map((v) => v.toFixed(2))}`).toBeLessThan(0.15)
    expect(e[1]).toBeCloseTo(y, 1)
  }
  const y0 = floorY(R1, 0), y3 = floorY(R1, 3), { shaft, strip, half } = R1_CORE
  const up = (shaft.x0 + (shaft.x0 + shaft.x1) / 2) / 2, back = (shaft.x1 + (shaft.x0 + shaft.x1) / 2) / 2, turn = (shaft.z0 + half) / 2 - 0.05, foot = 45.3
  test('its stairs are the flights of the contract', () => {
    for (const f of FLIGHTS.filter((q) => q.building === R1.id)) {
      expect(f.x0 >= shaft.x0 - 0.01 && f.x1 <= shaft.x1 + 0.01, f.id).toBe(true)
      expect(f.z0).toBeCloseTo(half)
      expect(f.z1).toBeCloseTo(strip.z0)
    }
  })
  test('one walks from the road past the counter and up to floor 3', () => {
    arrives([-55, y0, 50], [[-53.4, 50], [-53.2, 47.6], [-53.2, 45.6]], y0)
    arrives([-53.2, y0, 45.6], [...Array.from({ length: 3 }, (): [number, number][] => [[up, foot], [up, turn], [back, turn], [back, foot]]).flat(), [-51.2, 45.35], [-49.2, 45.35]], y3)
  })
  test('both rooms and the bathroom can be walked into', () => {
    arrives([-49.2, y3, 45.35], [[-49.2, 42], [-46.6, 42], [-44.6, 42]], y3)
    arrives([-49.2, y3, 42], [[-49.2, 38], [-47.2, 38], [-46.7, 37.8], [-46.7, 36.7]], y3)
    arrives([-49.2, y3, 38], [[-46.9, 38.1], [-45.2, 38.4], [-43.6, 38.4]], y3)
  })
  test('the laundry counter can be reached and stood at', () => {
    const { p } = laundrySpot(PLANS.r1)
    arrives([-55, y0, 50], [[-53.4, 50.5], [p[0], p[2]]], y0)
  })
})

test('stays inside its share of the budget', () => {
  const tris = Object.values(all).reduce((t, b) => t + b.triangles, 0), calls = Object.values(all).reduce((t, b) => t + b.materials.length, 0)
  expect(tris).toBeLessThan(200_000)
  expect(calls).toBeLessThan(60)
  expect(BUILDINGS).toContain(R1)
})

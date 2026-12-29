import RAPIER from '@dimforge/rapier3d-compat'
import * as THREE from 'three'
import { beforeAll, describe, expect, test } from 'vitest'
import type { P3 } from '../src/types'
import { propColliders } from '../src/kit/components'
import { Batch, type BoxCollider } from '../src/kit/batch'
import { LIFT, STAIR_X } from '../src/interiors/blockA/core'
import type { Space } from '../src/interiors/blockA/space'
import { buildDesign, clearAt } from '../src/interiors/blockA/studios'
import { buildUpper } from '../src/interiors/blockA/buildUpper'
import { CLASS_SEATS } from '../src/interiors/blockA/upperClass'
import { PER_ROW } from '../src/interiors/blockA/upperHall'
import { blockA } from '../src/world/academic/blockA'
import { BLOCK_A, floorY } from '../src/world/buildings'
import { INNER_DOORS, ROOMS, SUNK, roomById } from '../src/world/rooms'

const design = buildDesign(), upper = buildUpper()
const spaces: Record<string, Space> = {
  design: design.space, core2: design.coreSpace, level3: upper.l3, level4: upper.l4, level5: upper.l5, core3: upper.core3, core4: upper.core4, core5: upper.core5,
}
const seats = [...design.seats, ...upper.seats], Y = (n: number) => floorY(BLOCK_A, n)
const rooms = ROOMS.filter((r) => r.building === BLOCK_A.id && r.level >= 2)

let world: RAPIER.World
beforeAll(async () => {
  await RAPIER.init()
  const shell = new Batch()
  blockA(shell)
  const all: BoxCollider[] = [shell, ...Object.values(spaces).map((s) => s.b)].flatMap((b) => [...b.colliders])
  all.push(...propColliders('wheeledChair', design.chairs), ...propColliders('shellChair', design.stools), ...propColliders('wheeledChair', upper.chairs3))
  world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
  for (const c of all) {
    const d = RAPIER.ColliderDesc.cuboid(...c.h).setTranslation(...c.p)
    if (c.q) d.setRotation({ x: c.q[0], y: c.q[1], z: c.q[2], w: c.q[3] })
    world.createCollider(d)
  }
  world.step()
})

const free = ([x, y, z]: P3) => world.intersectionWithShape({ x, y: y + 0.9, z }, { x: 0, y: 0, z: 0, w: 1 }, new RAPIER.Capsule(0.55, 0.28)) === null
const cast = ([x, y, z]: P3, dy: number, far = 6) => world.castRay(new RAPIER.Ray({ x, y, z }, { x: 0, y: dy, z: 0 }), far, true)?.timeOfImpact ?? Infinity
const drop = ([x, y, z]: P3) => cast([x, y + 0.5, z], -1)

/** Walks the player's capsule along points; returns the height it ended at. */
function walk(from: P3, path: readonly (readonly [number, number])[]) {
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(from[0], from[1] + 0.87, from[2]))
  const col = world.createCollider(RAPIER.ColliderDesc.capsule(0.55, 0.3), body), ctl = world.createCharacterController(0.02)
  ctl.enableSnapToGround(0.26)
  ctl.enableAutostep(0.26, 0.12, false)
  ctl.setMaxSlopeClimbAngle((46 * Math.PI) / 180)
  world.step()
  try {
    for (const [x, z] of path) {
      let d = 9
      for (let i = 0; i < 1600 && d > 0.12; i++) {
        const p = body.translation(), dx = x - p.x, dz = z - p.z
        d = Math.hypot(dx, dz)
        const s = Math.min(0.06, d)
        ctl.computeColliderMovement(col, { x: (dx / d) * s, y: -0.06, z: (dz / d) * s })
        const m = ctl.computedMovement()
        body.setNextKinematicTranslation({ x: p.x + m.x, y: p.y + m.y, z: p.z + m.z })
        world.step()
      }
      const p = body.translation()
      if (d > 0.12) throw new Error(`stuck on the way to ${x}, ${z} at ${p.x.toFixed(2)}, ${(p.y - 0.85).toFixed(2)}, ${p.z.toFixed(2)}`)
    }
    return body.translation().y - 0.85
  } finally {
    world.removeRigidBody(body)
    world.removeCharacterController(ctl)
    world.step()
  }
}
const hall = (z: number): [number, number] => [-45.8, z]
const lift = (level: number): P3 => [LIFT.x + 1.5, Y(level) + 0.02, LIFT.z]

describe('Block A, upper floors: geometry', () => {
  test.each(Object.keys(spaces))('%s: finite, wound outwards, inside the building', (key) => {
    const b = spaces[key].b, [p, q, r, n] = [0, 0, 0, 0].map(() => new THREE.Vector3())
    for (const mat of b.materials) {
      const g = b.toGeometry(mat)!, P = g.getAttribute('position'), N = g.getAttribute('normal'), I = g.index!
      g.computeBoundingBox()
      const { min, max } = g.boundingBox!, at = `${mat} ${min.toArray().map((v) => v.toFixed(2))} to ${max.toArray().map((v) => v.toFixed(2))}`
      expect([min.x, min.y, min.z, max.x, max.y, max.z].every(Number.isFinite), at).toBe(true)
      expect(min.x > -59.8 && max.x < -32.48 && min.z > 88.4 && max.z < 158.81, at).toBe(true)
      if (mat === 'foliage') continue
      for (let i = 0; i < I.count; i += 3) {
        const [a, c, d] = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]
        const face = q.fromBufferAttribute(P, c).sub(p.fromBufferAttribute(P, a)).cross(r.fromBufferAttribute(P, d).sub(p))
        if (face.length() < 1e-9) continue
        n.fromBufferAttribute(N, a).add(r.fromBufferAttribute(N, c)).add(p.fromBufferAttribute(N, d))
        if (face.dot(n) <= 0) throw new Error(`${mat}: triangle faces inwards at ${p.fromBufferAttribute(P, a).toArray().map((v) => v.toFixed(2))}`)
      }
    }
    for (const c of b.colliders) for (const h of c.h) expect(h).toBeGreaterThan(0)
  })

  test('signs and screens fit their sheets', () => {
    for (const [key, s] of Object.entries(spaces)) for (const sheet of [s.signs, s.lit]) if (!sheet.empty) expect(() => sheet.pack(), key).not.toThrow()
  })

  test('each floor stays small', () => {
    for (const [key, s] of Object.entries(spaces)) {
      expect(s.b.materials.length, `${key}: ${s.b.materials}`).toBeLessThanOrEqual(16)
      expect(s.b.triangles, key).toBeLessThan(90_000)
    }
  })
})

describe('Block A, upper floors: the sunken lecture theatre', () => {
  const r = roomById(SUNK.room), cx = (r.x0 + r.x1 - 0.2) / 2, F = Y(3)

  test('level behind the top row, a step down for every row, level again at the screen', () => {
    // Down the middle of the west aisle, whose edges lie further north than those on the centre line.
    const at = (z: number, x = -43.8) => F + 0.5 - drop([x, F, z])
    expect(at(147)).toBeCloseTo(F, 2)
    expect(at(134.8)).toBeCloseTo(F - SUNK.depth, 2)
    const heights = Array.from({ length: 220 }, (_, i) => +at(147 - i * 0.055).toFixed(3))
    const levels = [...new Set(heights)]
    expect(levels).toHaveLength(SUNK.rows + 1)
    levels.forEach((y, k) => expect(y).toBeCloseTo(F - k * SUNK.step, 2))
    expect(at(134.8, cx)).toBeCloseTo(F - SUNK.depth, 2)
  })

  test('its underside leaves the media lab the height agreed in the contract', () => {
    const y = Y(2) + 0.02
    expect(clearAt(136)).toBeCloseTo(2.5)
    expect(clearAt(144.9)).toBeCloseTo(3.45)
    for (const x of [-43.6, cx, -33.8]) for (let z = 135.5; z < 145; z += 0.5) expect(cast([x, y + 1.9, z], 1) + 1.92, `${x}, ${z}`).toBeGreaterThanOrEqual(clearAt(z) - 0.03)
  })

  test('seats 120, as its plate says', () => expect(SUNK.rows * PER_ROW).toBe(120))
  test('A 409 and A 507 seat 120, as theirs do', () => expect(CLASS_SEATS).toBe(120))
})

describe('Block A, upper floors: getting about', () => {
  test('every room can be entered at its spawn', () => {
    expect(rooms.length).toBeGreaterThan(10)
    for (const r of rooms) {
      if (r.id === 'terrace-garden') continue
      expect(free(r.spawn), `${r.id} spawn is blocked`).toBe(true)
      expect(drop(r.spawn), `${r.id} floor`).toBeCloseTo(0.5, 1)
    }
  })

  test('every open inner door has its full width and height', () => {
    for (const d of INNER_DOORS.filter((o) => o.building === BLOCK_A.id && o.level >= 2 && o.kind === 'door')) {
      for (const k of [-1, 0, 1]) expect(free([d.p[0], d.p[1] + 0.02, d.p[2] + k * (d.width / 2 - 0.32)]), d.id).toBe(true)
    }
  })

  test('stairs climb to level 5 and come down again', () => {
    const storey: [number, number][] = [[-53.4, 126.9], [-58.7, 126.9], [-58.7, 128.5], [-53.4, 128.5]], flight = (n: number) => Array.from({ length: n }, () => storey).flat()
    const start: P3 = [STAIR_X + 1.2, Y(2) + 0.02, 127]
    expect(walk(start, flight(3))).toBeCloseTo(Y(5), 1)
    expect(walk(start, [...flight(3), ...flight(3).reverse()])).toBeCloseTo(Y(2), 1)
  })

  test('design floor: bridge, lift, both ends of the corridor and every open studio', () => {
    const y = Y(2) + 0.02
    expect(walk([-32.2, y, 130], [[-34, 130], hall(130), [-51.5, 129.6], [-52.8, 131.4]])).toBeCloseTo(Y(2), 1)
    walk(lift(2), [[-51.5, 129.6], hall(129.8), hall(121.6), [-43.3, 121.6], [-42.9, 120]])
    walk([-45.8, y, 130], [hall(113.8), [-43.6, 113.8], [-43.6, 111]])
    walk([-45.8, y, 130], [hall(123.9), [-48.2, 123.9], [-48.4, 121], [-52, 119], [-56, 119]])
    walk([-45.8, y, 130], [hall(137.6), [-43.5, 136.6], [-43.3, 140], [-43.5, 144]])
    walk([-45.8, y, 130], [hall(137.6), [-48, 137.6], [-48.2, 144]])
    walk([-45.8, y, 130], [hall(101.4), hall(156.8)])
  })

  test('level 3: through the wide door and down the aisle of A 314 to the lectern, and back up', () => {
    const down: [number, number][] = [hall(129), hall(146.5), [-43.8, 146.4], [-43.8, 136.4], [-40, 135.6], [-37.2, 135.6]]
    expect(walk(lift(3), down)).toBeCloseTo(Y(3) - SUNK.depth, 1)
    expect(walk(lift(3), [...down, ...down.slice(0, -1).reverse()])).toBeCloseTo(Y(3), 1)
    walk(lift(3), [hall(129), hall(116), [-43.4, 116], [-38, 115.6]])
  })

  test('level 4: glass doors to A 409, up its steps, and out to the terrace garden', () => {
    walk(lift(4), [hall(129), hall(120.4), [-43.4, 120.4], [-38.7, 120.2], [-38.4, 110]])
    expect(walk(lift(4), [hall(129), hall(120.4), [-43.4, 120.4], [-38.4, 120.2], [-38.4, 109]])).toBeCloseTo(Y(4) + 0.7, 1)
    expect(walk(lift(4), [hall(129), hall(90), hall(87), [-45.8, 83]])).toBeCloseTo(Y(4), 1)
    walk(lift(4), [hall(129), hall(124), [-43.6, 124], [-36, 128]])
    walk(lift(4), [hall(129), hall(140), [-43.4, 140], [-34.5, 140]])
    walk(lift(4), [hall(129), hall(140), [-48.2, 140], [-49, 137.4]])
  })

  test('level 5: the first open classroom, up its steps, and along the corridor', () => {
    expect(walk(lift(5), [hall(131), hall(136), [-43.4, 136], [-38.4, 136], [-38.4, 145.4]])).toBeCloseTo(Y(5) + 0.7, 1)
    walk(lift(5), [hall(131), hall(109), hall(147)])
  })

  test('a seat can always be left: some clear floor within a step', () => {
    for (const { p } of seats) {
      const out = [0.55, 0.75, 1].some((d) => Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some((a) => [0.45, 0.5, 0.68].some((h) => free([p[0] + Math.sin(a) * d, p[1] - h + 0.05, p[2] + Math.cos(a) * d]))))
      expect(out, `seat at ${p}`).toBe(true)
    }
  })
})

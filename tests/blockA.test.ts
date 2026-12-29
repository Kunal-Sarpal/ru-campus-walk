import RAPIER from '@dimforge/rapier3d-compat'
import * as THREE from 'three'
import { beforeAll, describe, expect, test } from 'vitest'
import type { P3 } from '../src/types'
import { propColliders } from '../src/kit/components'
import { Batch, type BoxCollider } from '../src/kit/batch'
import type { PropItem, PropKind } from '../src/kit'
import { LIFT_STOPS } from '../src/interiors/blockA/core'
import { FAILURES } from '../src/interiors/blockA/failures'
import { buildGround } from '../src/interiors/blockA/buildGround'
import { buildFirst } from '../src/interiors/blockA/firstBuild'
import { TIERS } from '../src/interiors/blockA/firstRoom'
import { Space } from '../src/interiors/blockA/space'
import { buildDesign } from '../src/interiors/blockA/studios'
import { buildUpper } from '../src/interiors/blockA/buildUpper'
import { blockA } from '../src/world/academic/blockA'
import { BLOCK_A, floorY } from '../src/world/buildings'
import { ROOMS } from '../src/world/rooms'

/** Levels 0 and 1 and the stairs. `blockA.upper.test.ts` holds the rooms above, which are built here only to climb past. */
const ground = buildGround(), first = buildFirst(), design = buildDesign()
const spaces: Record<string, Space> = {
  lobby: ground.rooms, mess: ground.mess, core0: ground.coreSpace, first: first.floor, theatre: first.theatre, core1: first.coreSpace,
}
const above = [design, buildUpper()].flatMap((plan) => Object.values(plan).filter((v): v is Space => v instanceof Space))
const props: [PropKind, readonly PropItem[]][] = [['messChair', ground.furniture.chairs], ['messTable', ground.furniture.tables]]
const seats = [...ground.seats, ...ground.furniture.seats, ...first.seats, ...first.deskSeats]
const rooms = ROOMS.filter((r) => r.building === BLOCK_A.id && r.level < 2)

let world: RAPIER.World
beforeAll(async () => {
  await RAPIER.init()
  const shell = new Batch()
  blockA(shell)
  const all: BoxCollider[] = [shell, ...[...Object.values(spaces), ...above].map((s) => s.b)].flatMap((b) => [...b.colliders])
  for (const [kind, items] of props) all.push(...propColliders(kind, items as PropItem[]))
  world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
  for (const c of all) {
    const d = RAPIER.ColliderDesc.cuboid(...c.h).setTranslation(...c.p)
    if (c.q) d.setRotation({ x: c.q[0], y: c.q[1], z: c.q[2], w: c.q[3] })
    world.createCollider(d)
  }
  world.step()
})

/** Whether the 1.7 m capsule stands free just above a floor point. */
const free = ([x, y, z]: P3) => world.intersectionWithShape({ x, y: y + 0.9, z }, { x: 0, y: 0, z: 0, w: 1 }, new RAPIER.Capsule(0.55, 0.28)) === null
const drop = ([x, y, z]: P3) => world.castRay(new RAPIER.Ray({ x, y: y + 0.5, z }, { x: 0, y: -1, z: 0 }), 3, true)?.timeOfImpact ?? Infinity

/** Walks the player's capsule along points and says where it ended; the height only follows the floor. */
function walk(from: P3, path: readonly (readonly [number, number])[]) {
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(from[0], from[1] + 0.87, from[2]))
  const col = world.createCollider(RAPIER.ColliderDesc.capsule(0.55, 0.3), body), ctl = world.createCharacterController(0.02)
  ctl.enableSnapToGround(0.3)
  ctl.enableAutostep(0.26, 0.15, false)
  ctl.setMaxSlopeClimbAngle((46 * Math.PI) / 180)
  world.step()
  for (const [x, z] of path) {
    let d = 9
    for (let i = 0; i < 1200 && d > 0.12; i++) {
      const p = body.translation(), dx = x - p.x, dz = z - p.z
      d = Math.hypot(dx, dz)
      const s = Math.min(0.06, d)
      ctl.computeColliderMovement(col, { x: (dx / d) * s, y: -0.06, z: (dz / d) * s })
      const m = ctl.computedMovement()
      body.setNextKinematicTranslation({ x: p.x + m.x, y: p.y + m.y, z: p.z + m.z })
      world.step()
    }
    const p = body.translation()
    if (d > 0.12) {
      world.removeRigidBody(body)
      throw new Error(`stuck on the way to ${x}, ${z} at ${p.x.toFixed(2)}, ${(p.y - 0.85).toFixed(2)}, ${p.z.toFixed(2)}`)
    }
  }
  const y = body.translation().y - 0.85
  world.removeRigidBody(body)
  world.removeCharacterController(ctl)
  world.step()
  return y
}
const Y = (n: number) => floorY(BLOCK_A, n)

describe('Block A interiors: geometry', () => {
  test.each(Object.keys(spaces))('%s: finite, wound outwards, inside the building', (key) => {
    const b = spaces[key].b, [p, q, r, n] = [0, 0, 0, 0].map(() => new THREE.Vector3())
    expect(b.triangles).toBeGreaterThan(0)
    for (const mat of b.materials) {
      const g = b.toGeometry(mat)!, P = g.getAttribute('position'), N = g.getAttribute('normal'), I = g.index!
      g.computeBoundingBox()
      const { min, max } = g.boundingBox!
      if (![min.x, min.y, min.z, max.x, max.y, max.z].every(Number.isFinite)) throw new Error(`${mat}: not finite`)
      const at = `${mat} ${min.toArray().map((v) => v.toFixed(2))} to ${max.toArray().map((v) => v.toFixed(2))}`
      expect(min.x, at).toBeGreaterThanOrEqual(-59.8)
      expect(max.x, at).toBeLessThanOrEqual(-32.49)
      expect(min.z, at).toBeGreaterThanOrEqual(78.2)
      expect(max.z, at).toBeLessThanOrEqual(158.8)
      if (mat === 'foliage') continue
      for (let i = 0; i < I.count; i += 3) {
        const [a, c, d] = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]
        const face = q.fromBufferAttribute(P, c).sub(p.fromBufferAttribute(P, a)).cross(r.fromBufferAttribute(P, d).sub(p))
        if (face.length() < 1e-9) continue
        n.fromBufferAttribute(N, a).add(r.fromBufferAttribute(N, c)).add(p.fromBufferAttribute(N, d))
        if (face.dot(n) <= 0) {
          p.fromBufferAttribute(P, a)
          throw new Error(`${mat}: triangle faces inwards at ${p.toArray().map((v) => v.toFixed(2))}`)
        }
      }
    }
    for (const c of b.colliders) for (const h of c.h) expect(h).toBeGreaterThan(0)
  })

  test('signs and screens fit their sheets', () => {
    for (const [key, s] of Object.entries(spaces)) for (const sheet of [s.signs, s.lit]) if (!sheet.empty) expect(() => sheet.pack(), key).not.toThrow()
  })

  test('stays within its share of the budget', () => {
    const calls = Object.values(spaces).reduce((n, s) => n + s.b.materials.length, 0)
    const triangles = Object.values(spaces).reduce((n, s) => n + s.b.triangles, 0)
    expect(calls).toBeLessThan(75)
    expect(triangles).toBeLessThan(150_000)
  })
})

describe('Block A interiors: getting about', () => {
  test('every room can be entered at its spawn', () => {
    expect(rooms.map((r) => r.id).sort()).toEqual(['a-corridor', 'a-lobby', 'a-mess-corridor', 'a1-gallery', 'mess', 'red-classroom'])
    for (const r of rooms) {
      expect(free(r.spawn), `${r.id} spawn is blocked`).toBe(true)
      expect(drop(r.spawn), `${r.id} floor`).toBeCloseTo(0.5, 1)
    }
  })

  test('lift: one stop per open level, each on clear floor beside the lift', () => {
    expect(LIFT_STOPS.map((s) => s.level)).toEqual(BLOCK_A.open)
    for (const s of LIFT_STOPS) {
      expect(free(s.spawn), s.label).toBe(true)
      expect(drop(s.spawn)).toBeCloseTo(0.5, 1)
      expect(s.spawn[1]).toBeCloseTo(Y(s.level))
    }
  })

  test('court to mess, along the counter, through the corridor, lobby and out', () => {
    const y = walk([-31.4, 0.17, 95.8], [[-35.5, 95.8], [-38.9, 93.8], [-44.4, 93.6], [-44.6, 97.2], [-53, 96.6], [-54.6, 93], [-54.6, 82.5], [-54.6, 96.5], [-45.8, 97.6], [-45.8, 104], [-45.8, 111], [-45.4, 119], [-37, 119]])
    expect(y).toBeCloseTo(0.15, 1)
  })

  test('between the tables, from the glass to the counter', () => {
    walk([-36, 0.17, 87.7], [[-36, 87.72], [-51.8, 87.72]])
  })

  test('mess stair up to the mezzanine, the coffee counter and back', () => {
    const up: [number, number][] = [[-40.85, 94], [-40.85, 98.6], [-42.6, 98.85], [-42.6, 94.1], [-44.2, 94.1]]
    expect(walk([-38, 0.17, 94], up)).toBeCloseTo(Y(1), 1)
    expect(walk([-38, 0.17, 94], [...up, [-55, 94.4], [-56.3, 84], [-55, 94.4], ...up.slice(0, -1).reverse()])).toBeCloseTo(0.15, 1)
  })

  test('stairs climb from the lobby past every open level and come down again', () => {
    const storey: [number, number][] = [[-53.4, 126.9], [-58.7, 126.9], [-58.7, 128.5], [-53.4, 128.5]]
    const flight = (n: number) => Array.from({ length: n }, () => storey).flat()
    const start: P3 = [-50.5, 0.17, 127]
    for (const n of [1, 2, 3, 4, 5]) expect(walk(start, flight(n)), `level ${n}`).toBeCloseTo(Y(n), 1)
    expect(walk(start, [...flight(5), ...flight(5).reverse()])).toBeCloseTo(0.15, 1)
  })

  const G = Y(1) + 0.02
  test('level 1: lift to the gallery, its rail, the Wall of Failures and back', () => {
    const out: P3 = [-53, G, 131.4], lobby: [number, number] = [-48.3, 131]
    expect(walk(out, [lobby, [-48, 126], [-46.8, 118], [-45.8, 109.5], [-45.8, 101]])).toBeCloseTo(Y(1), 1)
    expect(walk(out, [lobby, [-48, 126], [-43.6, 122], [-39.6, 122]])).toBeCloseTo(Y(1), 1)
    // The rail stops you: nobody reaches the undercroft outside it.
    expect(() => walk([-39.6, G, 117], [[-38, 117]])).toThrow(/stuck/)
    expect(() => walk([-45.8, G, 102], [[-45.8, 99]])).toThrow(/stuck/)
  })

  test('level 1: down the corridor, into A 103 and up the aisle', () => {
    const top = TIERS.rows * TIERS.rise
    const way: [number, number][] = [[-48.3, 131], [-45.8, 133], [-45.8, 136.8], [-49.2, 136.8], [-53.5, 137.6]]
    expect(walk([-53, G, 131.4], way)).toBeCloseTo(Y(1), 1)
    expect(walk([-53, G, 131.4], [...way, [-53.5, 145.2]])).toBeCloseTo(Y(1) + top, 1)
    expect(walk([-53, G, 131.4], [...way, [-53.5, 145.2], [-53.5, 137.6], [-49.2, 136.8], [-45.8, 136.8], [-45.8, 146]])).toBeCloseTo(Y(1), 1)
    // Along a row between desks and the next step, to the window.
    walk([-53.5, G, 137.6], [[-53.5, 142.03], [-58.6, 142.03]])
  })

  test('A 103 has the sixty seats on its door plate', () => {
    expect(first.deskSeats).toHaveLength(60)
  })

  test('a seat can always be left: some clear floor within a step', () => {
    for (const { p } of seats) {
      const room = [0.55, 0.75, 1].some((d) => Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some((a) => [0.45, 0.5, 0.68].some((h) => free([p[0] + Math.sin(a) * d, p[1] - h + 0.05, p[2] + Math.cos(a) * d]))))
      expect(room, `seat at ${p}`).toBe(true)
    }
  })
})

test('Wall of Failures: ten entries, short and neutral', () => {
  expect(FAILURES).toHaveLength(10)
  expect(new Set(FAILURES.map((f) => f.name)).size).toBe(10)
  for (const f of FAILURES) expect(f.note.length, f.name).toBeLessThan(110)
})

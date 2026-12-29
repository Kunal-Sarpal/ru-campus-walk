import RAPIER from '@dimforge/rapier3d-compat'
import { afterEach, beforeAll, describe, expect, test } from 'vitest'
import { TRAVEL } from '../src/game/data/places'
import { TOKENS } from '../src/game/data/tokens'
import { NPCS } from '../src/game/data/npcs'
import { Group, type Mesh } from 'three'
import { Batch, skipFine } from '../src/kit'
import { propBatch } from '../src/kit/props'
import { CAPSULE, CENTRE, createMotor, stepMotor, teleportMotor } from '../src/player/motor'
import { setFloorCheck } from '../src/player/state'
import { ARENA, BLOCK_A, BLOCK_B, BUILDINGS, NEW_HOSTEL, OLD_HOSTEL, PUSHPA_DEVI, R1, floorY, type Side } from '../src/world/buildings'
import { INTERIORS, away, floorReady, missingAt, missingFor, outlook, setPhase, useInteriors } from '../src/world/nearInteriors'
import { FLIGHTS, PASSAGES, PLACES, ROOMS, SUNK } from '../src/world/rooms'

afterEach(() => {
  useInteriors.setState({ phase: {} })
  setFloorCheck(null)
})
const owners = (x: number, y: number, z: number) => INTERIORS.filter((it) => it.owns.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1 && z > b.z0 && z < b.z1)).map((it) => it.id)

describe('what is loaded when', () => {
  test('every room belongs to exactly one interior, which loads while the player stands in it', () => {
    for (const r of ROOMS) {
      const [x, y, z] = r.spawn, own = owners(x, y + 0.5, z)
      // Terraces have a floor from the start: the shell's.
      if (r.outdoor) { expect(own, r.id).toHaveLength(0); continue }
      expect(own, r.id).toHaveLength(1)
      const it = INTERIORS.find((i) => i.id === own[0])!
      expect(away(it.building.rect, x, z), r.id).toBeLessThan(it.near)
      expect(it.seen(x, y + 1.7, z), `${r.id} is drawn from inside`).toBe(true)
    }
  })
  test('no floor has two owners, and corridors and stairs have one', () => {
    for (let i = 0; i < INTERIORS.length; i++) for (let j = i + 1; j < INTERIORS.length; j++) for (const a of INTERIORS[i].owns) for (const b of INTERIORS[j].owns) {
      const both = a.x0 < b.x1 - 0.01 && b.x0 < a.x1 - 0.01 && a.y0 < b.y1 - 0.01 && b.y0 < a.y1 - 0.01 && a.z0 < b.z1 - 0.01 && b.z0 < a.z1 - 0.01
      expect(both, `${INTERIORS[i].id} ${INTERIORS[j].id}`).toBe(false)
    }
    for (const p of PASSAGES) {
      const b = BUILDINGS.find((o) => o.id === p.building)!
      for (const [x, z] of [[p.x0 + 0.15, p.z0 + 0.15], [p.x1 - 0.15, p.z1 - 0.15]]) expect(owners(x, floorY(b, p.level) + 0.1, z), p.id).toHaveLength(1)
    }
    for (const f of FLIGHTS) for (const t of [0.05, 0.5, 0.95]) expect(owners((f.x0 + f.x1) / 2, f.y0 + (f.y1 - f.y0) * t + 0.1, (f.z0 + f.z1) / 2), f.id).toHaveLength(1)
  })
  test('the sunken lecture floor belongs to the storey above it, the ceiling below to the design floor', () => {
    const r = ROOMS.find((o) => o.id === SUNK.room)!, y = floorY(BLOCK_A, 3) - SUNK.depth
    expect(owners(r.x0 + 1, y + 0.1, SUNK.front - 1)).toEqual(['a-upper'])
    expect(owners(r.x0 + 1, y - SUNK.slab - 0.4, SUNK.front - 1)).toEqual(['a-design'])
  })
  test('open ground never waits for anything', () => {
    for (const p of PLACES) expect(missingFor(p.spawn)?.id, p.id).toBeUndefined()
    for (const b of BUILDINGS) for (const d of b.doors) {
      const [nx, nz] = { e: [1, 0], w: [-1, 0], s: [0, 1], n: [0, -1] }[d.side as Side]
      expect(missingAt(d.p[0] + nx * 0.8, d.p[1] + 0.5, d.p[2] + nz * 0.8)?.id, d.id).toBeUndefined()
    }
  })
  test('every door leads into an interior that is loaded well before the door', () => {
    for (const b of BUILDINGS) for (const d of b.doors) {
      const [nx, nz] = { e: [-1, 0], w: [1, 0], s: [0, -1], n: [0, 1] }[d.side as Side]
      const it = missingAt(d.p[0] + nx, d.p[1] + 0.5, d.p[2] + nz)
      expect(it, d.id).not.toBeNull()
      expect(it!.near, d.id).toBeGreaterThanOrEqual(24)
      expect(it!.seen(d.p[0] - nx * 6, d.p[1] + 1.7, d.p[2] - nz * 6), `${d.id} shows its room from outside`).toBe(true)
    }
  })
  test('a floor counts as real only once its interior stands', () => {
    const r = ROOMS.find((x) => x.id === 'library')!, [x, y, z] = r.spawn
    expect(floorReady(x, y + 0.5, z)).toBe(false)
    setPhase('library', 'loading')
    expect(floorReady(x, y + 0.5, z)).toBe(false)
    setPhase('library', 'ready')
    expect(floorReady(x, y + 0.5, z)).toBe(true)
    setPhase('library', null)
    expect(missingFor(r.spawn)?.id).toBe('library')
  })
  test('people, tokens and fast travel all stand on somebody’s floor', () => {
    for (const p of [...NPCS.map((n) => n.p), ...TOKENS.map((t) => t.p), ...TRAVEL.map((t) => t.p)]) expect(owners(p[0], p[1] + 0.5, p[2]).length).toBeLessThan(2)
  })
})

describe('what can be seen from indoors', () => {
  const hostels = { ...R1.rect, x1: PUSHPA_DEVI.rect.x1 }
  test('open air hides nothing', () => {
    for (const r of [hostels, OLD_HOSTEL.rect, NEW_HOSTEL.rect, ARENA.rect]) for (const p of PLACES) expect(outlook(r, p.spawn[0], p.spawn[1] + 1.7, p.spawn[2]), p.id).toBe(true)
  })
  test('nothing in view of a window or door is hidden', () => {
    // Every line from an eye in the library through its west glass that meets the hostels must leave them on.
    const g = BLOCK_B.glazing[0], corners = [[hostels.x0, hostels.z0], [hostels.x1, hostels.z0], [hostels.x1, hostels.z1], [hostels.x0, hostels.z1]]
    let hits = 0
    for (let ex = -8; ex < 18; ex += 3) for (let ez = 126; ez < 158; ez += 3) for (const [cx, cz] of corners) {
      const t = (g.at - ex) / (cx - ex), z = ez + (cz - ez) * t
      if (g.side !== 'w' || t <= 0 || t >= 1 || z < g.from || z > g.to) continue
      hits++
      expect(outlook(hostels, ex, g.y0 + 1.7, ez), `${ex}, ${ez}`).toBe(true)
    }
    expect(hits).toBeGreaterThan(5)
  })
})

describe('the player and a floor that is still loading', () => {
  beforeAll(() => RAPIER.init())
  const setup = (ready: () => boolean) => {
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 }), floor = (z: number) => world.createCollider(RAPIER.ColliderDesc.cuboid(5, 0.5, 5).setTranslation(0, 3.5, z))
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased()), collider = world.createCollider(RAPIER.ColliderDesc.capsule(CAPSULE.halfHeight, CAPSULE.radius), body)
    const m = createMotor(RAPIER, world, body, collider), run = (s: number, vz = 0) => { for (let i = 0; i < s * 60; i++) { stepMotor(m, 0, vz, false, 13, 1 / 60); world.step() } }
    // Beyond z = -5 the floor comes later.
    setFloorCheck((_x, _y, z) => z > -5 || ready())
    return { m, floor, run, feet: () => m.body.translation().y - CENTRE, z: () => m.body.translation().z }
  }
  test('a traveller is held for as long as it takes, then stands', () => {
    let ready = false
    const s = setup(() => ready)
    teleportMotor(s.m, [0, 4, -10])
    s.run(40)
    expect(s.feet()).toBeCloseTo(4, 2)
    s.floor(-10)
    ready = true
    s.run(1)
    expect(s.feet()).toBeCloseTo(4, 1)
    expect(s.m.grounded).toBe(true)
  })
  test('a walker is stopped at the door and let in later', () => {
    let ready = false
    const s = setup(() => ready)
    s.floor(0)
    teleportMotor(s.m, [0, 4, 0])
    s.run(6, -2)
    expect(s.z()).toBeGreaterThan(-5.01)
    expect(s.z()).toBeLessThan(-4.8)
    expect(s.feet()).toBeCloseTo(4, 1)
    s.floor(-10)
    ready = true
    s.run(1.5, -2)
    expect(s.z()).toBeLessThan(-6.5)
    expect(s.feet()).toBeCloseTo(4, 1)
  })
})

describe('cheaper from afar', () => {
  test('trees and chairs have a lighter form of the same size', () => {
    for (const kind of ['neem', 'ashoka', 'gulmohar', 'bush', 'messChair'] as const) {
      const near = propBatch(kind), far = propBatch(kind, true)
      expect(far.triangles, kind).toBeLessThan(near.triangles * 0.6)
      expect(far.materials.sort(), kind).toEqual(near.materials.sort())
      for (const key of near.materials) {
        const a = near.toGeometry(key)!, b = far.toGeometry(key)!
        a.computeBoundingBox()
        b.computeBoundingBox()
        expect(Math.abs(a.boundingBox!.max.y - b.boundingBox!.max.y), `${kind} ${key}`).toBeLessThan(a.boundingBox!.max.y * 0.18)
      }
    }
  })
  test('quiet parts are drawn but listed after everything that casts', () => {
    const b = new Batch()
    b.quiet(() => b.box('paint', [0, 1, 0], [1, 1, 1]))
    b.box('paint', [3, 1, 0], [1, 1, 1])
    const g = b.toGeometry('paint')!
    expect(b.triangles).toBe(24)
    expect(g.userData.casting).toBe(36)
    expect(g.index!.count).toBe(72)
    expect(Array.from(g.index!.array).slice(0, 36).every((i) => i >= 24)).toBe(true)
  })
  test('quiet parts left out from far away stay out after the shadows are drawn', () => {
    const b = new Batch()
    b.box('paint', [3, 1, 0], [1, 1, 1])
    b.quiet(() => b.box('paint', [0, 1, 0], [1, 1, 1]))
    const root = new Group().add(...b.toMeshes()), mesh = root.children[0] as Mesh, range = () => mesh.geometry.drawRange.count
    const shadows = () => { (mesh.onBeforeShadow as () => void)(); expect(range()).toBe(36); (mesh.onAfterShadow as () => void)() }
    shadows()
    expect(range()).toBe(Infinity)
    skipFine(root, true)
    shadows()
    expect(range()).toBe(36)
    skipFine(root, false)
    shadows()
    expect(range()).toBe(Infinity)
  })
})

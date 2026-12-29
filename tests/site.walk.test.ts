import * as THREE from 'three'
import { describe, expect, test } from 'vitest'
import { Batch, propColliders, propDef, type BoxCollider, type PropItem, type PropKind } from '../src/kit'
import type { P2 } from '../src/types'
import * as contract from '../src/world/buildings'
import { PLACES } from '../src/world/rooms'
import { buildFest } from '../src/world/site/DamruFest'
import { buildSite } from '../src/world/site/build'
import { BOUNDARY, SHELLS, TREES } from '../src/world/site/data'
import { siteLayers } from '../src/world/site/layers'
import { cars } from '../src/world/site/parking'
import { BICYCLES, lamps, plants } from '../src/world/site/planting'
import { SEATS } from '../src/world/site/structures'

const BUILDINGS = [contract.BLOCK_A, contract.BLOCK_B, contract.BLOCK_C, contract.R1, contract.PUSHPA_DEVI, contract.OLD_HOSTEL, contract.NEW_HOSTEL, contract.ARENA]
const { campus } = buildSite()
const solid: BoxCollider[] = [
  ...campus.colliders,
  ...(Object.entries(plants()) as [PropKind, PropItem[]][]).flatMap(([k, items]) => (propDef(k).solid ? propColliders(k, items) : [])),
  ...propColliders('lampPost', lamps()), ...propColliders('car', cars()),
]
const inside = (p: readonly P2[], x: number, z: number) => p.reduce((odd, [ax, az], i) => {
  const [bx, bz] = p[(i + 1) % p.length]
  return az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az) ? !odd : odd
}, false)

/** Half-metre map of where a player (0.3 m round, 1.7 m tall) can stand on the level ground. */
const X0 = -140, Z0 = -200, NX = 580, NZ = 960, STEP = 0.5
const blocked = new Uint8Array(NX * NZ)
const index = (x: number, z: number) => Math.round((z - Z0) / STEP) * NX + Math.round((x - X0) / STEP)
{
  const q = new THREE.Quaternion(), v = new THREE.Vector3()
  for (const c of solid) {
    q.set(...(c.q ?? [0, 0, 0, 1])).invert()
    const r = Math.hypot(...c.h) + 0.6
    // Heights a player's body passes through; anything under 0.26 m is a step.
    for (const y of [0.45, 1, 1.6]) for (let x = Math.ceil((c.p[0] - r) / STEP) * STEP; x <= c.p[0] + r; x += STEP) for (let z = Math.ceil((c.p[2] - r) / STEP) * STEP; z <= c.p[2] + r; z += STEP) {
      if (x < X0 || z < Z0 || x >= X0 + NX * STEP || z >= Z0 + NZ * STEP) continue
      v.set(x - c.p[0], y - c.p[1], z - c.p[2]).applyQuaternion(q)
      if (Math.abs(v.x) < c.h[0] + 0.3 && Math.abs(v.y) < c.h[1] && Math.abs(v.z) < c.h[2] + 0.3) blocked[index(x, z)] = 1
    }
  }
  for (const { rect: r, voids } of BUILDINGS) for (let x = Math.ceil(r.x0 / STEP) * STEP; x <= r.x1; x += STEP) for (let z = Math.ceil(r.z0 / STEP) * STEP; z <= r.z1; z += STEP) {
    if (!(voids ?? []).some((o) => x > o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1)) blocked[index(x, z)] = 1
  }
}
const reached = new Uint8Array(NX * NZ)
{
  const queue = [index(46.5, 174)]
  reached[queue[0]] = 1
  for (let i = 0; i < queue.length; i++) for (const d of [1, -1, NX, -NX]) {
    const n = queue[i] + d
    if (n >= 0 && n < reached.length && !reached[n] && !blocked[n]) {
      reached[n] = 1
      queue.push(n)
    }
  }
}
/** Some free, reached ground within `r` metres. */
const near = (x: number, z: number, r: number) => {
  for (let dx = -r; dx <= r; dx += STEP) for (let dz = -r; dz <= r; dz += STEP) if (reached[index(x + dx, z + dz)]) return true
  return false
}
const OUT = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] } as const
const groundDoors = BUILDINGS.flatMap((b) => b.doors).filter((d) => d.p[1] < 1)

describe('walking the grounds', () => {
  test('nobody can leave the campus', () => {
    const grown = new THREE.Vector2()
    let escaped = ''
    reached.forEach((r, i) => {
      if (!r) return
      const x = X0 + (i % NX) * STEP, z = Z0 + Math.floor(i / NX) * STEP
      if (![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => inside(BOUNDARY, x + a, z + b))) escaped ||= grown.set(x, z).toArray().join()
    })
    expect(escaped).toBe('')
  })
  test.each(PLACES.filter((p) => p.kind === 'open').map((p) => [p.id, p] as const))('%s is clear and connected', (_, p) => {
    const [x, , z] = p.spawn
    for (const [dx, dz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) expect(reached[index(x + dx, z + dz)], `${x + dx}, ${z + dz}`).toBe(1)
  })
  test.each(groundDoors.map((d) => [d.id, d] as const))('door %s can be walked up to over its full width', (_, d) => {
    const [ox, oz] = OUT[d.side]
    // New Hostel stands 5 m from R1's door, so 4 m is as far as every approach goes.
    for (let out = 1; out <= 4; out += 0.5) for (const s of [-0.4, 0, 0.4]) {
      const x = d.p[0] + ox * out + Math.abs(oz) * s * d.width, z = d.p[2] + oz * out + Math.abs(ox) * s * d.width
      expect(reached[index(x, z)], `${out} m out at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(1)
    }
  })
  test('Damru Fest leaves doors, spawns and seats free', () => {
    const fest = new Batch()
    buildFest(fest)
    const keep = [
      ...PLACES.filter((p) => p.kind === 'open').map((p) => [p.id, p.spawn[0], p.spawn[2], 0.8] as const), ...SEATS.map((s) => [s.id, s.p[0], s.p[2], 0.6] as const),
      ...groundDoors.flatMap((d) => [1, 2, 3, 4].map((out) => [d.id, d.p[0] + OUT[d.side][0] * out, d.p[2] + OUT[d.side][1] * out, d.width / 2 + 0.3] as const)),
    ]
    for (const c of fest.colliders) for (const [id, x, z, r] of keep) {
      const near = Math.abs(x - c.p[0]) < c.h[0] + r && Math.abs(z - c.p[2]) < c.h[2] + r && c.p[1] - c.h[1] < 2
      expect(near, `${id} by ${c.p.map((v) => v.toFixed(1)).join()}`).toBe(false)
    }
  })
  test('every seat, bicycle and court can be reached', () => {
    for (const s of SEATS) expect(near(s.p[0], s.p[2], 1.5), s.id).toBe(true)
    for (const b of BICYCLES) expect(near(b.p[0], b.p[2], 0.5), b.id).toBe(true)
    for (const [x, z] of [[69, 4], [87, 4], [68.7, 30], [86.6, 46], [5, -133], [80, 142], [96, 152], [76, -110], [56, 224], [111, -160]]) expect(near(x, z, 1), `${x}, ${z}`).toBe(true)
  })
})

describe('planting', () => {
  const roads = siteLayers().filter((l) => l.kind === 'hard' && ['road', 'approach', 'acrylic'].includes(l.mat))
  test('about 150 trees, none in a building, on a road or on the paving', () => {
    expect(TREES.length).toBeGreaterThan(135)
    const rects = [...BUILDINGS.map((b) => b.rect), ...Object.values(SHELLS)]
    const layers = siteLayers()
    for (const [group, x, z] of TREES) {
      expect(rects.some((r) => x > r.x0 - 0.8 && x < r.x1 + 0.8 && z > r.z0 - 0.8 && z < r.z1 + 0.8), `${group} ${x}, ${z} in a building`).toBe(false)
      const top = layers.filter((l) => inside(l.poly, x, z)).at(-1)!
      expect(roads.includes(top), `${group} ${x}, ${z} on ${top.mat}`).toBe(false)
    }
  })
  test('lamp posts stand beside the paving, not in it', () => {
    const layers = siteLayers()
    for (const { p: [x, , z] } of lamps()) {
      const top = layers.filter((l) => inside(l.poly, x, z)).at(-1)!
      const car = x > 42 && z > 203
      if (!car) expect(['road', 'approach', 'acrylic', 'concrete'].includes(top.mat) && top.kind === 'hard', `${x.toFixed(1)}, ${z.toFixed(1)} on ${top.mat}`).toBe(false)
    }
  })
})

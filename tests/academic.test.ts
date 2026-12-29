import { describe, expect, test } from 'vitest'
import { Batch } from '../src/kit'
import { blockA, GARDEN_BENCHES, GARDEN_POTS, WING, windowsA } from '../src/world/academic/blockA'
import { blockB, POTS, TABLES, windowsB } from '../src/world/academic/blockB'
import { blockC, windowsC } from '../src/world/academic/blockC'
import { bridges } from '../src/world/academic/bridges'
import { PANELS, panelBacks, panelGeometry } from '../src/world/academic/murals'
import { type Win } from '../src/world/academic/parts'
import { BLOCK_A, BLOCK_B, BLOCK_C, BRIDGES, floorY, inner, type DoorSpec, type Side } from '../src/world/buildings'
import { ROOMS } from '../src/world/rooms'

const BLOCKS = [BLOCK_A, BLOCK_B, BLOCK_C]
const batch = new Batch()
for (const f of [blockA, blockB, blockC, bridges, panelBacks]) f(batch)
const upright = batch.colliders.filter((c) => !c.q || (Math.abs(c.q[0]) < 0.01 && Math.abs(c.q[2]) < 0.01))
/** Half extents in x and z. Every upright collider here stands square to the site. */
const half = (c: (typeof upright)[number]) => (c.q && Math.abs(c.q[1]) > 0.5 && Math.abs(c.q[1]) < 0.9 ? [c.h[2], c.h[0]] : [c.h[0], c.h[2]])
const hits = (x: number, y: number, z: number, pad = 0) => upright.some((c) => {
  const [hx, hz] = half(c)
  return Math.abs(c.p[0] - x) < hx + pad && Math.abs(c.p[1] - y) < c.h[1] && Math.abs(c.p[2] - z) < hz + pad
})
const tops = (x: number, z: number) => upright.filter((c) => {
  const [hx, hz] = half(c)
  return Math.abs(c.p[0] - x) < hx && Math.abs(c.p[2] - z) < hz
}).map((c) => c.p[1] + c.h[1])
const normal = { e: [1, 0], w: [-1, 0], n: [0, -1], s: [0, 1] } satisfies Record<Side, [number, number]>

describe('geometry', () => {
  test('is finite and inside its budget', () => {
    for (const key of batch.materials) {
      const g = batch.toGeometry(key)!
      expect([...(g.getAttribute('position').array as Float32Array)].every(Number.isFinite), key).toBe(true)
    }
    expect(batch.materials.length).toBeLessThan(24)
    expect(batch.triangles).toBeLessThan(90_000)
    expect(batch.colliders.every((c) => [...c.p, ...c.h].every(Number.isFinite) && c.h.every((h) => h > 0))).toBe(true)
  })
  test('every sign faces out of its wall', () => {
    const n = panelGeometry().getAttribute('normal')
    PANELS.forEach((p, i) => {
      expect(n.getX(i * 4)).toBeCloseTo(normal[p.side][0])
      expect(n.getZ(i * 4)).toBeCloseTo(normal[p.side][1])
    })
  })
})

describe('windows', () => {
  const walls: [string, Side, Win[]][] = [
    ...Object.entries(windowsA()).map(([k, w]) => ['block-sw', k[0], w] as [string, Side, Win[]]),
    ['block-se', 'n', windowsB().north], ['block-ne', 's', windowsC().south], ['block-ne', 'w', windowsC().west], ['block-ne', 'n', windowsC().north],
  ]
  test('never cross a partition of the room plan', () => {
    for (const [id, side, wins] of walls) {
      const b = BLOCKS.find((x) => x.id === id)!, ns = side === 'n' || side === 's'
      const face = { n: b.rect.z0, s: b.rect.z1, e: b.rect.x1, w: b.rect.x0 }[side]
      for (const r of ROOMS.filter((x) => x.building === id)) {
        if (Math.abs({ n: r.z0, s: r.z1, e: r.x1, w: r.x0 }[side] - face) > 0.6) continue
        const lo = floorY(b, r.level), hi = lo + r.tall * b.storey
        for (const w of wins) for (const cut of ns ? [r.x0, r.x1] : [r.z0, r.z1]) {
          expect(w.y1 > lo && w.y0 < hi && w.a < cut - 0.05 && w.c > cut + 0.05, `${id} ${side} ${w.a}..${w.c} over ${r.id}`).toBe(false)
        }
      }
    }
  })
  test('never overlap one another', () => {
    for (const [id, side, wins] of walls) wins.forEach((a, i) => wins.slice(i + 1).forEach((c) => {
      expect(a.a < c.c - 0.01 && c.a < a.c - 0.01 && a.y0 < c.y1 - 0.01 && c.y0 < a.y1 - 0.01, `${id} ${side} ${a.a} ${c.a}`).toBe(false)
    }))
  })
})

describe('walking', () => {
  const doors: DoorSpec[] = BLOCKS.flatMap((b) => b.doors.filter((d) => !d.shut))
  test('a door that stays shut is solid', () => {
    for (const d of BLOCKS.flatMap((b) => b.doors.filter((x) => x.shut))) for (const side of [-0.6, 0, 0.6]) {
      const [nx, nz] = normal[d.side]
      expect(hits(d.p[0] - nx * 0.15 - nz * side, d.p[1] + 1, d.p[2] - nz * 0.15 + nx * side), d.id).toBe(true)
    }
  })
  test('every contract door is open to a capsule, from outside to inside', () => {
    for (const d of doors) for (let out = -0.8; out <= 1.6; out += 0.1) for (const side of [-0.35, 0, 0.35]) {
      const [nx, nz] = normal[d.side], x = d.p[0] + nx * out - nz * side, z = d.p[2] + nz * out + nx * side
      for (const y of [0.4, 1, 1.7]) expect(hits(x, d.p[1] + y, z, 0.3), `${d.id} ${out.toFixed(1)} ${side} ${y}`).toBe(false)
    }
  })
  test('bridges, terrace, undercroft and passage have a floor at the contract height', () => {
    const spots: [string, number, number, number][] = BRIDGES.filter((r) => r.walkable).map((r) => [r.id, (r.x0 + r.x1) / 2, r.y, (r.z0 + r.z1) / 2])
    for (const d of doors) spots.push([d.id, d.p[0] - normal[d.side][0] * 0.15, d.p[1], d.p[2] - normal[d.side][1] * 0.15])
    for (const [b, id] of [[BLOCK_A, 'undercroft'], [BLOCK_B, 'passage'], [BLOCK_B, 'terrace'], [BLOCK_A, 'mess-recess'], [BLOCK_A, 'terrace-garden']] as const) {
      const v = b.voids.find((x) => x.id === id)!
      for (let z = v.z0 + 1; z < v.z1 - 0.9; z += 2) spots.push([id, (v.x0 + v.x1) / 2, floorY(b, v.levels[0]), z])
    }
    for (const [id, x, y, z] of spots) expect(tops(x, z).some((t) => Math.abs(t - y) < 0.03), `${id} at ${x},${z}`).toBe(true)
  })
  test('parapets stop a fall from the bridges and the terrace', () => {
    for (const r of BRIDGES.filter((b) => b.walkable)) {
      const alongX = r.x1 - r.x0 > r.z1 - r.z0
      for (let t = 0.05; t < 1; t += 0.05) for (const s of [0, 1]) {
        const at = (lo: number, hi: number) => lo + (hi - lo) * t, edge = (lo: number, hi: number) => (s ? hi - 0.1 : lo + 0.1)
        expect(alongX ? hits(at(r.x0, r.x1), r.y + 0.9, edge(r.z0, r.z1), 0.15) : hits(edge(r.x0, r.x1), r.y + 0.9, at(r.z0, r.z1), 0.15), `${r.id} ${t} ${s}`).toBe(true)
      }
    }
  })
  /** The outer edges of an open floor, as points just inside the building line. */
  const rim = (b: typeof BLOCK_A, id: string, sides: Side[]) => {
    const v = b.voids.find((x) => x.id === id)!, y = floorY(b, v.levels[0]), out: [number, number, number][] = []
    for (const s of sides) {
      const ns = s === 'n' || s === 's', at = { n: v.z0 + 0.15, s: v.z1 - 0.15, e: v.x1 - 0.15, w: v.x0 + 0.15 }[s], [a, c] = ns ? [v.x0, v.x1] : [v.z0, v.z1]
      for (let t = a + 0.05; t < c; t += 0.1) out.push(ns ? [t, y, at] : [at, y, t])
    }
    return out
  }
  test('nobody leaves a terrace over its edge, not even jumping off the furniture', () => {
    // A jump lifts the feet 0.94 m, and the tallest thing to jump from is a table 0.77 m high.
    for (const [b, id, sides] of [[BLOCK_B, 'terrace', ['w', 's']], [BLOCK_A, 'terrace-garden', ['n', 'e', 'w']]] as const) for (const [x, y, z] of rim(b, id, [...sides])) {
      // The way out to the steel stair.
      if (id === 'terrace-garden' && z < 79 && x > -52 && x < -50.5) continue
      for (const up of [0.2, 0.9, 1.5, 1.75]) expect(hits(x, y + up, z), `${id} at ${x.toFixed(1)}, ${z.toFixed(1)}, ${up} up`).toBe(true)
    }
  })
  test('the bridge leads indoors and never straight onto the terrace', () => {
    const { x0, z0 } = BLOCK_B.voids.find((v) => v.id === 'terrace')!, way = BLOCK_B.doors.find((d) => d.id === 'b-terrace-way')!, y = way.p[1] + 1
    for (let x = x0 + 0.05; x < BLOCK_B.voids[0].x1; x += 0.1) expect(hits(x, y, z0 - 0.15), `wall ${x}`).toBe(Math.abs(x - way.p[0]) > way.width / 2)
  })
  test('furniture leaves a clear way along the terrace and to its door', () => {
    const y = floorY(BLOCK_B, 2) + 1
    for (let z = BLOCK_B.voids[1].z0 + 1; z < BLOCK_B.rect.z1 - 1; z += 0.2) expect(hits(-12.6, y, z, 0.3), `terrace ${z}`).toBe(false)
    expect(POTS.length + TABLES.length).toBeGreaterThan(8)
  })
  test('the terrace garden can be walked from its door to every corner', () => {
    const v = BLOCK_A.voids.find((x) => x.id === 'terrace-garden')!, y = floorY(BLOCK_A, 4) + 1
    for (let x = v.x0 + 1.9; x < v.x1 - 1.9; x += 0.2) for (const z of [84.6, 81.2]) expect(hits(x, y, z, 0.3), `garden ${x.toFixed(1)}, ${z}`).toBe(false)
    for (const x of [-57.8, -45.8, -35]) for (let z = 81.2; z < 84.6; z += 0.2) expect(hits(x, y, z, 0.3), `garden ${x}, ${z.toFixed(1)}`).toBe(false)
    expect(GARDEN_POTS.length + GARDEN_BENCHES.length).toBeGreaterThan(12)
  })
})

describe('contract glazing', () => {
  /** Triangles of every solid material that a sight line straight through the glass would meet. */
  const solid = batch.materials.filter((k) => k !== 'clearGlass')
  const blocked = (o: [number, number, number], n: [number, number], depth: number) => solid.some((k) => {
    const g = batch.toGeometry(k)!, p = g.getAttribute('position'), ix = g.index!
    for (let i = 0; i < ix.count; i += 3) {
      const v = [0, 1, 2].map((j) => [p.getX(ix.getX(i + j)), p.getY(ix.getX(i + j)), p.getZ(ix.getX(i + j))])
      // Straight along x or z, so the test is a point in a triangle in the other two axes.
      const u = n[0] ? 2 : 0, w = n[0] ? 0 : 2
      const s = (a: number[], b: number[]) => (o[u] - b[u]) * (a[1] - b[1]) - (a[u] - b[u]) * (o[1] - b[1])
      const [d0, d1, d2] = [s(v[0], v[1]), s(v[1], v[2]), s(v[2], v[0])]
      if ((d0 < 0 || d1 < 0 || d2 < 0) && (d0 > 0 || d1 > 0 || d2 > 0)) continue
      if (Math.abs(d0 + d1 + d2) < 1e-9) continue
      const area = d0 + d1 + d2, t = (d1 * v[0][w] + d2 * v[1][w] + d0 * v[2][w]) / area
      if (Math.abs(t - o[w]) < depth) return true
    }
    return false
  })
  test('is truly open to the eye over most of its area', () => {
    for (const b of BLOCKS) for (const g of [...b.glazing, ...(b.airs ?? [])]) {
      let clear = 0, n = 0
      const ns = g.side === 'n' || g.side === 's'
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {
        const t = g.from + ((i + 0.37) / 9) * (g.to - g.from), y = g.y0 + ((j + 0.43) / 4) * (g.y1 - g.y0)
        n++
        if (!blocked(ns ? [t, y, g.at] : [g.at, y, t], normal[g.side], 0.6)) clear++
      }
      expect(clear / n, `${b.id} ${g.side} at ${g.at}`).toBeGreaterThan(0.75)
    }
  }, 30000)
  test('the open gallery stays north of the Block A slab', () => {
    expect(WING).toBeGreaterThan(inner(BLOCK_A).z0)
    expect(WING).toBeLessThan(BLOCK_A.voids[0].z0)
  })
})

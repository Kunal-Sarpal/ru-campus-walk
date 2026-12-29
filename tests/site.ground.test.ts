import { describe, expect, test } from 'vitest'
import { BOUNDARY, poly, rect } from '../src/world/site/data'
import { area, partition, type Cell, type Layer } from '../src/world/site/partition'
import { siteLayers } from '../src/world/site/layers'
import type { P2 } from '../src/types'

const L = (r: Parameters<typeof rect>, mat: string, kind: Layer['kind'] = 'soft'): Layer => ({ poly: poly(rect(...r)), mat, kind })
const covers = (c: Cell, x: number, z: number) => {
  if (z < c.z0 || z >= c.z1) return false
  const t = (z - c.z0) / (c.z1 - c.z0)
  return x >= c.a0 + (c.a1 - c.a0) * t && x < c.b0 + (c.b1 - c.b0) * t
}
const inside = (p: readonly P2[], x: number, z: number) => {
  let odd = false
  p.forEach(([ax, az], i) => {
    const [bx, bz] = p[(i + 1) % p.length]
    if (az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az)) odd = !odd
  })
  return odd
}

describe('ground partition', () => {
  test('the last shape wins and nothing overlaps', () => {
    const { cells, borders } = partition([L([0, 10, 0, 10], 'a'), L([2, 4, 2, 4], 'b', 'hard'), L([3, 12, 3, 6], 'c', 'hard')])
    const size = (m: string) => area(cells.filter((c) => c.layer.mat === m))
    expect(size('b')).toBeCloseTo(3)
    expect(size('c')).toBeCloseTo(27)
    expect(size('a')).toBeCloseTo(100 - 3 - 21)
    expect(borders.filter((b) => b.left.mat === 'a' && b.right.mat === 'b')).toHaveLength(2) // its west and north sides
  })

  const layers = siteLayers(), { cells, borders } = partition(layers)
  test('covers the whole world exactly once', () => {
    expect(area(cells)).toBeCloseTo(3000 * 3000, -1)
    let x = 7
    const next = () => (x = (x * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 1500; i++) {
      const px = -130 + next() * 270, pz = -190 + next() * 460
      const hit = cells.filter((c) => covers(c, px, pz))
      expect(hit.length, `${px}, ${pz}`).toBe(1)
      expect(hit[0].layer).toBe(layers.filter((l) => inside(l.poly, px, pz)).at(-1))
    }
  })
  test('stays small enough to draw', () => {
    expect(cells.length).toBeLessThan(9000)
    expect(borders.length).toBeLessThan(9000)
  })
  test('campus ground is lawn, paving or a court, never farmland', () => {
    for (const c of cells) {
      const x = (c.a0 + c.b0 + c.a1 + c.b1) / 4, z = (c.z0 + c.z1) / 2
      if (inside(BOUNDARY, x, z)) expect(c.layer.kind).not.toBe('far')
    }
  })
})

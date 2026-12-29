import { doorFrame, slab, wall, type MatKey } from '../../../kit'
import type { Box2 } from '../../../world/buildings'
import type { Scenery } from './scenery'

export interface Gap {
  /** World coordinate of the middle, along the wall. */
  at: number
  width: number
  height: number
  sill?: number
  /** Adds a painted door frame. */
  frame?: boolean
}
export interface PartOpts {
  y: number
  h: number
  t?: number
  gaps?: readonly Gap[]
  color?: string
  material?: MatKey
  frameColor?: string
  /** Colour of the face looking north or west, when it differs. */
  back?: string
  collide?: boolean
}

function part(s: Scenery, from: [number, number], to: [number, number], along: 'x' | 'z', o: PartOpts) {
  const { gaps = [], t = 0.12, material = 'plaster', color } = o, start = along === 'x' ? from[0] : from[1]
  if ((along === 'x' ? to[0] : to[1]) - start < 0.02) return
  // Walked towards growing x or z: the "outer" face looks south or west.
  const [outer, inner] = along === 'x' ? [color, o.back ?? color] : [o.back ?? color, color]
  wall(s, {
    from, to, y: o.y, height: o.h, thickness: t, material, inner: material, color: outer, innerColor: inner, collide: o.collide,
    openings: gaps.map((g) => ({ at: g.at - start, width: g.width, height: g.height, sill: g.sill, fill: 'open' as const })),
  })
  for (const g of gaps) if (g.frame) {
    const p: [number, number, number] = along === 'x' ? [g.at, o.y, from[1]] : [from[0], o.y, g.at]
    s.at(p, along === 'x' ? 0 : Math.PI / 2, () => doorFrame(s, [0, 0, 0], g.width, g.height, t, o.frameColor))
  }
}
/** Wall along z at `x` (its middle). */
export const wallX = (s: Scenery, x: number, z0: number, z1: number, o: PartOpts) => part(s, [x, z0], [x, z1], 'z', o)
/** Wall along x at `z` (its middle). */
export const wallZ = (s: Scenery, z: number, x0: number, x1: number, o: PartOpts) => part(s, [x0, z], [x1, z], 'x', o)

const mid = (b: Box2) => [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, b.x1 - b.x0, b.z1 - b.z0] as const

/** Floor slab with darker edges where it meets the walls. */
export function floor(s: Scenery, b: Box2, y: number, material: MatKey, o: { color?: string; thickness?: number; ao?: boolean } = {}) {
  slab(s, { x: [b.x0, b.x1], z: [b.z0, b.z1], y, thickness: o.thickness ?? 0.25, material, color: o.color })
  const [cx, cz, w, d] = mid(b)
  if (o.ao !== false) s.corners([cx, y + 0.004, cz], w, d, { soft: 0.55, k: 0.34 })
}
/** Flat ceiling seen from below; solid, so the camera stays in the room. */
export function ceiling(s: Scenery, b: Box2, y: number, o: { material?: MatKey; color?: string; ao?: boolean } = {}) {
  const [cx, cz, w, d] = mid(b)
  s.box(o.material ?? 'plaster', [cx, y + 0.05, cz], [w, 0.1, d], { omit: 'xXzZY', color: o.color ?? '#f6f3ec', collide: true })
  if (o.ao !== false) s.corners([cx, y - 0.004, cz], w, d, { rot: [Math.PI / 2, 0, 0], soft: 0.6, k: 0.3 })
}
/** Dark stone strip at the foot of a wall. `side` is which way it faces. */
export function skirtX(s: Scenery, x: number, z0: number, z1: number, y: number, side: 1 | -1, color = '#8b8d90') {
  if (z1 - z0 > 0.02) s.box('granite', [x + side * 0.008, y + 0.05, (z0 + z1) / 2], [0.016, 0.1, z1 - z0], { color, omit: `y${side > 0 ? 'x' : 'X'}` })
}
export function skirtZ(s: Scenery, z: number, x0: number, x1: number, y: number, side: 1 | -1, color = '#8b8d90') {
  if (x1 - x0 > 0.02) s.box('granite', [(x0 + x1) / 2, y + 0.05, z + side * 0.008], [x1 - x0, 0.1, 0.016], { color, omit: `y${side > 0 ? 'z' : 'Z'}` })
}
/** Pieces of [a, b] outside the gaps, for skirtings and lights. */
export function between(a: number, b: number, gaps: readonly Gap[]): [number, number][] {
  const out: [number, number][] = []
  let at = a
  for (const g of [...gaps].sort((p, q) => p.at - q.at)) {
    if (g.sill) continue
    if (g.at - g.width / 2 > at) out.push([at, g.at - g.width / 2])
    at = Math.max(at, g.at + g.width / 2)
  }
  if (b > at) out.push([at, b])
  return out
}

/** Lamplight on a wall: brighter in the middle, darker where it meets floor, ceiling and corners. `side` is which way the wall faces. */
export function washX(s: Scenery, x: number, z0: number, z1: number, y: number, h: number, side: 1 | -1, k = 0.2) {
  const rot: [number, number, number] = [0, (side * Math.PI) / 2, 0], p: [number, number, number] = [x + side * 0.004, y + h / 2, (z0 + z1) / 2]
  s.corners(p, z1 - z0, h, { rot, soft: 0.6, k: 0.24 })
  s.glow([p[0], y + h * 0.6, p[2]], z1 - z0 - 1.2, h * 0.3, { rot, soft: 1, k })
}
export function washZ(s: Scenery, z: number, x0: number, x1: number, y: number, h: number, side: 1 | -1, k = 0.2) {
  const rot: [number, number, number] = [0, side > 0 ? 0 : Math.PI, 0], p: [number, number, number] = [(x0 + x1) / 2, y + h / 2, z + side * 0.004]
  s.corners(p, x1 - x0, h, { rot, soft: 0.6, k: 0.24 })
  s.glow([p[0], y + h * 0.6, p[2]], x1 - x0 - 1.2, h * 0.3, { rot, soft: 1, k })
}
export function washRoom(s: Scenery, b: Box2, y: number, h: number, k = 0.2) {
  washX(s, b.x0, b.z0, b.z1, y, h, 1, k)
  washX(s, b.x1, b.z0, b.z1, y, h, -1, k)
  washZ(s, b.z0, b.x0, b.x1, y, h, 1, k)
  washZ(s, b.z1, b.x0, b.x1, y, h, -1, k)
}

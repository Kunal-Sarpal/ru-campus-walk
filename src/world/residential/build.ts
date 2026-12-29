import * as THREE from 'three'
import { plate, propBatch, propDef, windowUnit, type Batch, type MatKey, type PropKind } from '../../kit'
import type { P3 } from '../../types'
import { WALL, type Building, type Side } from '../buildings'
import { wallLength, worldAt, type Opening } from './layout'

/** Colours shared by the four buildings. */
export const TONE = {
  bay: '#b5b3aa', cream: '#e6dcc6', white: '#efeadd', band: '#c9c4b7', canopy: '#7b8187', dark: '#33373b', red: '#c5202e', steel: '#c3c8cc',
}
/** Walls run below ground so uneven paving never shows a gap. */
export const FOOT = -0.3

const HEADING: Record<Side, number> = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 }

/** Works in a wall's own frame: x runs left to right seen from outside, y is world height, z = 0 is the outer face and +z points out. */
export function onWall(b: Batch, h: Building, side: Side, build: (length: number) => void): void {
  const { x0, x1, z0, z1 } = h.rect
  const p: P3 = { s: [x0, 0, z1] as P3, e: [x1, 0, z1] as P3, n: [x1, 0, z0] as P3, w: [x0, 0, z0] as P3 }[side]
  b.at(p, HEADING[side], () => build(wallLength(h, side)))
}
export const wallHeading = (side: Side) => HEADING[side]
/** World position of a point given in a wall's own frame. */
export function onWallAt(h: Building, side: Side, s: number, y: number, out = 0): P3 {
  const v = worldAt(h, side, s)
  return { s: [v, y, h.rect.z1 + out], n: [v, y, h.rect.z0 - out], e: [h.rect.x1 + out, y, v], w: [h.rect.x0 - out, y, v] }[side] as P3
}

export interface Hole { s0: number; s1: number; y0: number; y1: number }
const rect = (h: Hole) => ({ x0: h.s0, x1: h.s1, y0: h.y0, y1: h.y1 })

/** One piece of wall between two heights, with the holes that fall in it cut out. Painted inside. */
export function skin(b: Batch, mat: MatKey, from: Hole, holes: readonly Hole[], o: { color?: THREE.ColorRepresentation; back?: THREE.ColorRepresentation; proud?: number } = {}): void {
  const { proud = 0 } = o
  const cut = holes
    .map((h) => ({ x0: Math.max(h.s0, from.s0), x1: Math.min(h.s1, from.s1), y0: Math.max(h.y0, from.y0), y1: Math.min(h.y1, from.y1) }))
    .filter((h) => h.x1 - h.x0 > 1e-3 && h.y1 - h.y0 > 1e-3)
  b.at([0, 0, proud], 0, () => plate(b, mat, rect(from), cut, WALL + proud, { color: o.color, back: 'plaster', backColor: o.back ?? TONE.white, rim: false }))
}

/** Solid wall for the player: everything between two heights except the gaps. */
export function solid(b: Batch, from: Hole, gaps: readonly Hole[] = []): void {
  const cuts = [...gaps].sort((p, q) => p.s0 - q.s0)
  let s = from.s0
  const add = (s0: number, s1: number, y0: number, y1: number) => {
    if (s1 - s0 > 1e-3 && y1 - y0 > 1e-3) b.collider([(s0 + s1) / 2, (y0 + y1) / 2, -WALL / 2], [s1 - s0, y1 - y0, WALL])
  }
  for (const g of cuts) {
    add(s, g.s0, from.y0, from.y1)
    add(g.s0, g.s1, g.y1, from.y1)
    s = g.s1
  }
  add(s, from.s1, from.y0, from.y1)
}

/** Slightly blue glass: the hostel panes read bluer than the academic blocks' teal. */
const HOSTEL_GLASS = new THREE.Color(1.5, 1.02, 1.32)
const ARENA_GLASS = new THREE.Color(1.1, 0.72, 0.82)
export type GlassTone = 'hostel' | 'arena'
const BLINDS = ['#3a4045', '#4d5254', '#8c8677', '#6f655a', '#454b52', '#a49b88']

/** Glazes a list of openings: frame and tinted pane, a jali screen where asked, and a blind where nothing is built behind. */
export function glaze(b: Batch, list: readonly Opening[], tone: GlassTone): void {
  b.tinting('glass', tone === 'hostel' ? HOSTEL_GLASS : ARENA_GLASS, () => {
    list.forEach((o, i) => {
      const w = o.s1 - o.s0, h = o.y1 - o.y0, cx = (o.s0 + o.s1) / 2, cy = (o.y0 + o.y1) / 2
      windowUnit(b, [cx, cy, -0.17], w, h, { cols: o.cols, rows: o.rows })
      if (o.fill === 'jali') b.jali([cx, cy, -0.02], w, h)
      // One-sided and facing out, so it never blocks the view from a room.
      if (o.blind) b.quad('paint', [[o.s0, o.y0, -0.27], [o.s1, o.y0, -0.27], [o.s1, o.y1, -0.27], [o.s0, o.y1, -0.27]], { color: BLINDS[(i * 7 + (i >> 2)) % BLINDS.length] })
    })
  })
}

/** Upright box from wall coordinates, `out` metres proud of the wall and `into` metres behind its face. */
export function pier(b: Batch, mat: MatKey, h: Hole, out: number, o: { into?: number; color?: THREE.ColorRepresentation; omit?: string; collide?: boolean } = {}): void {
  const { into = 0 } = o
  b.box(mat, [(h.s0 + h.s1) / 2, (h.y0 + h.y1) / 2, (out - into) / 2], [h.s1 - h.s0, h.y1 - h.y0, out + into], { color: o.color, omit: o.omit ?? (into ? 'y' : 'yz'), collide: o.collide })
}

/** Flat landing at floor level running from inside the doorway out to `out`, then a gentle ramp down to the ground. */
export function landing(b: Batch, s0: number, s1: number, out: number, ramp: [s0: number, s1: number, length: number] | null, height: number, color = '#8f9193'): void {
  const flat = (x0: number, x1: number, z0: number, z1: number) => b.box('granite', [(x0 + x1) / 2, (height + FOOT) / 2, (z0 + z1) / 2], [x1 - x0, height - FOOT, z1 - z0], { color, omit: 'y', collide: true })
  flat(s0, s1, 0, out)
  if (!ramp) return
  const [r0, r1, len] = ramp, w = r1 - r0, z = out + len
  b.quad('granite', [[r0, 0, z], [r1, 0, z], [r1, height, out], [r0, height, out]], { color })
  for (const [x, a, c] of [[r1, z, out], [r0, out, z]] as const) {
    const ya = a === z ? 0 : height, yc = c === z ? 0 : height
    b.quad('granite', [[x, FOOT, a], [x, FOOT, c], [x, yc, c], [x, ya, a]], { color })
  }
  const slope = Math.atan2(height, len), T = 0.2
  b.collider([(r0 + r1) / 2, height / 2 - (T / 2) * Math.cos(slope), out + len / 2 - (T / 2) * Math.sin(slope)], [w, T, Math.hypot(len, height)], [slope, 0, 0])
}

/** The strip of floor in a doorway, under the wall itself. */
export function threshold(b: Batch, s: number, width: number, y: number, color = '#8f9193'): void {
  b.box('granite', [s, y - 0.1, -WALL / 2], [width, 0.2, WALL], { color, omit: 'y', collide: true })
}

/** Split air conditioner's outdoor unit, fan side towards +z, by base centre. */
export function acUnit(b: Batch, p: P3, r = 0): void {
  b.at(p, r, () => {
    b.box('paint', [0, 0.36, 0], [0.86, 0.62, 0.32], { color: '#dfe0dc', omit: 'y' })
    b.tube('paint', [-0.12, 0.36, 0.16], [-0.12, 0.36, 0.172], 0.23, { seg: 12, caps: true, color: '#55595c' })
    for (const x of [-0.3, 0.3]) b.box('paint', [x, 0.03, 0], [0.05, 0.06, 0.34], { color: '#6b6f72', omit: 'y' })
  })
}

/** Black roof water tank with ribs. */
export function waterTank(b: Batch, p: P3): void {
  const [x, y, z] = p
  b.tube('plastic', [x, y, z], [x, y + 1.5, z], 0.75, { seg: 18, color: '#24272a' })
  b.tube('plastic', [x, y + 1.5, z], [x, y + 1.8, z], 0.75, { r2: 0.28, seg: 18, caps: true, color: '#24272a' })
  for (const k of [0.45, 0.95]) b.tube('plastic', [x, y + k, z], [x, y + k + 0.09, z], 0.785, { seg: 18, color: '#2f3336' })
}

/** Lift or stair head on a roof: brick box with a slab and a shut door towards +z. */
export function headhouse(b: Batch, p: P3, size: P3): void {
  const [x, y, z] = p, [w, h, d] = size
  b.box('brick', [x, y + h / 2, z], [w, h, d], { omit: 'yY' })
  b.box('concrete', [x, y + h + 0.1, z], [w + 0.5, 0.2, d + 0.5], { color: TONE.band })
  b.box('paint', [x, y + 1.05, z + d / 2 + 0.02], [1, 2.1, 0.05], { color: '#59626a', omit: 'yz' })
}

/** Painted clay pot in two colours, by base centre. */
export function paintedPot(b: Batch, p: P3, flip = false, colors: readonly [string, string] = ['#2f62a3', '#eceae2']): void {
  const [x, y, z] = p, [main, trim] = flip ? [colors[1], colors[0]] : colors
  const ring = (y0: number, y1: number, r0: number, r1: number, color: string) => b.tube('paint', [x, y + y0, z], [x, y + y1, z], r0, { r2: r1, seg: 14, color })
  ring(0, 0.16, 0.19, 0.23, main)
  ring(0.16, 0.28, 0.23, 0.265, trim)
  ring(0.28, 0.44, 0.265, 0.3, main)
  ring(0.44, 0.5, 0.33, 0.33, trim)
  b.tube('paint', [x, y + 0.43, z], [x, y + 0.45, z], 0.3, { seg: 14, caps: true, color: '#4a3b2c' })
  b.collider([x, y + 0.25, z], [0.56, 0.5, 0.56])
}
/** Round white stone pot with a small shrub, by base centre. */
export function roundPot(b: Batch, p: P3, r = 0): void {
  const [x, y, z] = p, rings: [h: number, r: number][] = [[0, 0.14], [0.07, 0.21], [0.18, 0.265], [0.3, 0.255], [0.38, 0.2], [0.42, 0.215]]
  for (let i = 0; i + 1 < rings.length; i++) b.tube('paint', [x, y + rings[i][0], z], [x, y + rings[i + 1][0], z], rings[i][1], { r2: rings[i + 1][1], seg: 14, color: '#e3e1d8' })
  b.tube('paint', [x, y + 0.36, z], [x, y + 0.385, z], 0.2, { seg: 12, caps: true, color: '#4a3b2c' })
  plant(b, 'bush', [x, y + 0.36, z], r, 0.34)
  b.collider([x, y + 0.21, z], [0.46, 0.42, 0.46])
}

/** Lamplight on the ground at night, under a lit canopy. */
export function lightPool(b: Batch, p: P3, w: number, d: number): void {
  const [x, y, z] = p
  b.quad('lampPool', [[x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
}

/** A plant from the kit at another size, for pots and narrow beds. */
export function plant(b: Batch, kind: PropKind, p: P3, r: number, scale: number): void {
  const from = propBatch(kind), def = propDef(kind)
  for (const key of from.materials) b.geometry(key, from.toGeometry(key)!, p, { rot: [0, r, 0], scale, uv: 'keep', color: key === def.tint ? def.color : undefined })
}

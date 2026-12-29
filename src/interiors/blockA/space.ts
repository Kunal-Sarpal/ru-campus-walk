/**
 * Building blocks shared by the three parts of Block A. A `Space` collects everything one part draws:
 * kit geometry, signs, lit screens, soft shade and window views. Pure data, so it runs in tests.
 */
import { Batch, beam, slab, stairs, wall, type MatKey } from '../../kit'
import type { P3 } from '../../types'
import { BASE, BLOCK_A, inner } from '../../world/buildings'
import { ShadeSheets } from '../Shade'
import { BRAND, Sheet, plate, type Draw } from './sheet'
import { Soft } from './soft'
import { View } from './view'

export const Y = (level: number) => BASE + level * BLOCK_A.storey
export const IN = inner(BLOCK_A)
/** Thickness of the lining that carries the upper windows, inside the shell's wall. */
export const LINE = 0.2

/** Headings of a face, for signs and doors: 0 looks south (+z). */
export const FACE = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 } as const
export type Dir = keyof typeof FACE
/** Headings of a prop's front: 0 looks north (-z). */
export const LOOK = { n: 0, w: Math.PI / 2, s: Math.PI, e: -Math.PI / 2 } as const
const OUT: Record<Dir, readonly [number, number]> = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] }

export const INK = '#2f3439'
export const WHITE = '#f5f6f8'

export class Space {
  readonly b = new Batch()
  readonly signs: Sheet
  readonly lit: Sheet
  readonly soft = new Soft()
  readonly view = new View()
  /** Keeps the sun out of rooms the shell's windows do not reach. */
  readonly shade = new ShadeSheets()

  constructor(signs = 2048, lit = 1024) {
    this.signs = new Sheet(signs)
    this.lit = new Sheet(lit)
  }
}

export interface Gap { at: number; w: number; h: number; sill?: number; fill?: 'open' | 'door' | 'clear' }
interface Paint { color?: string; inner?: string; gaps?: Gap[]; t?: number; collide?: boolean; material?: MatKey }

/** Partition along z at `x`. `color` is its east face and `inner` its west; gaps are placed by world z. */
export function wallX(b: Batch, x: number, z0: number, z1: number, y: number, h: number, o: Paint = {}) {
  const { color = WHITE, inner: west = color, gaps = [], t = 0.15, collide, material = 'plaster' } = o
  return wall(b, { from: [x, z1], to: [x, z0], y, height: h, thickness: t, material, inner: material, color, innerColor: west, collide, openings: gaps.map((g) => ({ at: z1 - g.at, width: g.w, height: g.h, sill: g.sill, fill: g.fill ?? 'door' })) })
}
/** Partition along x at `z`. `color` is its south face and `inner` its north; gaps are placed by world x. */
export function wallZ(b: Batch, z: number, x0: number, x1: number, y: number, h: number, o: Paint = {}) {
  const { color = WHITE, inner: north = color, gaps = [], t = 0.15, collide, material = 'plaster' } = o
  return wall(b, { from: [x0, z], to: [x1, z], y, height: h, thickness: t, material, inner: material, color, innerColor: north, collide, openings: gaps.map((g) => ({ at: g.at - x0, width: g.w, height: g.h, sill: g.sill, fill: g.fill ?? 'door' })) })
}

export interface Bay {
  at: number
  w: number
  sill: number
  h: number
  /** Panes across. */
  cols?: number
  blind?: { color: string; drop: number; slat?: number }
}
/** Lining along the building's long outer wall with windows that show the campus. `door` leaves a clear way out. */
export function windowWall(s: Space, side: 'e' | 'w', z0: number, z1: number, y: number, h: number, bays: readonly Bay[], o: { color?: string; frame?: string; door?: { at: number; w: number; h: number } } = {}) {
  const { b } = s, east = side === 'e', x = east ? IN.x1 - LINE / 2 : IN.x0 + LINE / 2, room = east ? -1 : 1, { color = WHITE, frame = INK, door } = o
  const gaps: Gap[] = bays.map((w) => ({ at: w.at, w: w.w, h: w.h, sill: w.sill, fill: 'open' }))
  if (door) gaps.push({ at: door.at, w: door.w, h: door.h, fill: 'open' })
  wallX(b, x, z0, z1, y, h, { color, gaps, t: LINE, collide: false })
  const solid = (a: number, c: number, lo = 0, hi = h) => void (c - a > 0.01 && b.collider([x, y + (lo + hi) / 2, (a + c) / 2], [LINE, hi - lo, c - a]))
  if (door) {
    solid(z0, door.at - door.w / 2)
    solid(door.at + door.w / 2, z1)
    solid(door.at - door.w / 2, door.at + door.w / 2, door.h)
  } else solid(z0, z1)
  for (const w of bays) {
    const [a, c, lo, hi] = [w.at - w.w / 2, w.at + w.w / 2, y + w.sill, y + w.sill + w.h]
    const glass = east ? IN.x1 - 0.03 : IN.x0 + 0.03, face = x + (room * LINE) / 2
    s.view.pane([glass, lo, a], [glass, lo, c], [glass, hi, c], [glass, hi, a])
    b.at([glass + room * 0.045, (lo + hi) / 2, w.at], Math.PI / 2, () => {
      const cols = w.cols ?? Math.max(1, Math.round(w.w / 1.1)), f = 0.055
      for (const k of [-1, 1]) {
        b.box('paint', [(k * (w.w - f)) / 2, 0, 0], [f, w.h, 0.07], { color: frame, omit: 'yY' })
        b.box('paint', [0, (k * (w.h - f)) / 2, 0], [w.w, f, 0.07], { color: frame })
      }
      for (let i = 1; i < cols; i++) b.box('paint', [-w.w / 2 + (w.w * i) / cols, 0, 0], [f, w.h, 0.06], { color: frame, omit: 'yY' })
      if (w.h > 1.5) b.box('paint', [0, w.h / 2 - 0.5, 0], [w.w, f, 0.06], { color: frame, omit: 'xX' })
    })
    b.box('granite', [face + room * 0.02, lo - 0.02, w.at], [0.16, 0.04, w.w + 0.12], { color: '#8d8f92' })
    s.soft.patch(face + room * 1.5, y + 0.014, w.at, 2.9, w.w + 1.3, [1.5, 1.46, 1.36], 1.2, 'day')
    if (w.blind) {
      const { color: tint, drop, slat = 0.075 } = w.blind, n = Math.round((w.h * drop) / slat)
      b.box('paint', [face, hi + 0.03, w.at], [0.09, 0.09, w.w + 0.1], { color: tint })
      for (let i = 0; i < n; i++) b.box('fabric', [face - room * 0.01, hi - (i + 0.5) * slat, w.at], [0.018, slat * 0.86, w.w - 0.02], { color: tint, rot: [0, 0, 0.35], omit: 'zZ' })
    }
  }
}

/** Plain painted lining against a solid outer wall. */
export function lining(b: Batch, side: 'w' | 's', from: number, to: number, y: number, h: number, color = WHITE) {
  const m = (from + to) / 2, len = to - from
  if (side === 'w') b.box('plaster', [IN.x0 + 0.04, y + h / 2, m], [0.08, h, len], { color, collide: true, omit: 'xyY' })
  else b.box('plaster', [m, y + h / 2, IN.z1 - 0.04], [len, h, 0.08], { color, collide: true, omit: 'ZyY' })
}

/** A finished ceiling: thin board with a collider, so the camera stays in the room. */
export function ceiling(s: Space, x0: number, x1: number, z0: number, z1: number, y: number, o: { color?: string; material?: MatKey } = {}) {
  s.b.box(o.material ?? 'plaster', [(x0 + x1) / 2, y + 0.05, (z0 + z1) / 2], [x1 - x0, 0.1, z1 - z0], { color: o.color ?? '#f8f9fb', collide: true })
}

/** Skirting round a room, broken at the given gaps (`side`, from, to). */
export function skirting(b: Batch, x0: number, x1: number, z0: number, z1: number, y: number, gaps: readonly (readonly [Dir, number, number])[] = [], color = '#7d8084', h = 0.1) {
  for (const side of ['n', 's', 'e', 'w'] as const) {
    const alongX = side === 'n' || side === 's', lo = alongX ? x0 : z0, hi = alongX ? x1 : z1
    const cuts = gaps.filter((g) => g[0] === side).map((g) => [g[1], g[2]] as const).sort((a, c) => a[0] - c[0])
    let from = lo
    for (const [a, c] of [...cuts, [hi, hi] as const]) {
      if (a - from > 0.02) {
        const m = (from + a) / 2, len = a - from
        if (alongX) b.box('paint', [m, y + h / 2, side === 'n' ? z0 + 0.008 : z1 - 0.008], [len, h, 0.016], { color, omit: 'y' })
        else b.box('paint', [side === 'w' ? x0 + 0.008 : x1 - 0.008, y + h / 2, m], [0.016, h, len], { color, omit: 'y' })
      }
      from = Math.max(from, c)
    }
  }
}

export interface ShutDoor {
  name?: string | readonly string[]
  w?: number
  h?: number
  leaves?: 1 | 2
  color?: string
  frame?: string
  /** Narrow vision panel. */
  glazed?: boolean
  bg?: string
}
/** A shut door on the face of a wall, with its name above. `p` is the floor point on the face, `dir` the way it looks. */
export function shutDoor(s: Space, p: P3, dir: Dir, o: ShutDoor = {}) {
  const { leaves = 1, w = leaves === 2 ? 1.7 : 1, h = 2.15, color = '#5a6066', frame = INK, glazed = false, name, bg = BRAND } = o
  const { b } = s, [ox, oz] = OUT[dir]
  b.at(p, FACE[dir], () => {
    for (const k of [-1, 1]) b.box('paint', [k * (w / 2 + 0.04), h / 2 + 0.02, 0.025], [0.08, h + 0.04, 0.07], { color: frame, omit: 'zy' })
    b.box('paint', [0, h + 0.06, 0.025], [w + 0.16, 0.09, 0.07], { color: frame, omit: 'z' })
    for (let i = 0; i < leaves; i++) {
      const lw = w / leaves, x = (i - (leaves - 1) / 2) * lw, k = leaves === 1 ? 1 : i === 0 ? 1 : -1
      b.box('paint', [x, h / 2, 0.012], [lw - 0.012, h - 0.012, 0.03], { color, omit: 'zy' })
      b.box('chrome', [x, 0.12, 0.029], [lw - 0.1, 0.2, 0.006], { omit: 'zy', color: '#a9aeb2' })
      b.box('chrome', [x + k * (lw / 2 - 0.09), 1.02, 0.055], [0.028, 0.32, 0.03])
      if (glazed) b.box('gloss', [x + k * (lw / 2 - 0.24), 1.5, 0.028], [0.13, 0.75, 0.006], { color: '#27383d', omit: 'z' })
    }
  })
  if (name) {
    const lines = typeof name === 'string' ? [name] : name, sw = Math.max(0.95, Math.min(w + 0.3, 1.5)), sh = lines.length > 1 ? 0.3 : 0.2
    s.signs.sign([p[0] + ox * 0.03, p[1] + h + 0.13 + sh / 2, p[2] + oz * 0.03], FACE[dir], sw, sh, plate(lines, { bg, sub: 0.8 }), 260)
  }
}

/** A door left open against the wall of its room: hinge point on the floor and the heading the leaf points along. */
export function openLeaf(b: Batch, hinge: P3, along: Dir, o: { w?: number; h?: number; color?: string } = {}) {
  const { w = 1.1, h = 2.2, color = '#5a6066' } = o, [ox, oz] = OUT[along]
  b.at([hinge[0] + (ox * w) / 2, hinge[1], hinge[2] + (oz * w) / 2], FACE[along] + Math.PI / 2, () => {
    b.box('paint', [0, h / 2 + 0.01, 0], [w, h - 0.03, 0.045], { color, collide: true })
    for (const k of [-1, 1]) {
      b.box('gloss', [w / 2 - 0.26, 1.5, k * 0.025], [0.13, 0.75, 0.004], { color: '#27383d' })
      b.box('chrome', [w / 2 - 0.09, 1.02, k * 0.05], [0.028, 0.32, 0.03])
    }
  })
}

/** Flat picture or notice with a slim frame, hung on a wall face. */
export function framed(s: Space, p: P3, dir: Dir, w: number, h: number, draw: Draw, o: { frame?: string; edge?: number; ppm?: number; depth?: number } = {}) {
  const { frame = '#22262a', edge = 0.03, ppm, depth = 0.03 } = o, [ox, oz] = OUT[dir]
  s.b.at(p, FACE[dir], () => s.b.box('paint', [0, 0, depth / 2], [w + edge * 2, h + edge * 2, depth], { color: frame, omit: 'z' }))
  s.signs.sign([p[0] + ox * (depth + 0.004), p[1], p[2] + oz * (depth + 0.004)], FACE[dir], w, h, draw, ppm)
}

/** Linear ceiling light, centre and length, along x unless `alongZ`. */
export function strip(b: Batch, p: P3, length: number, alongZ = false, w = 0.09) {
  const size: P3 = alongZ ? [w, 0.05, length] : [length, 0.05, w]
  b.box('paint', [p[0], p[1] + 0.02, p[2]], [size[0] + 0.03, 0.05, size[2] + 0.03], { color: '#d6d6d2' })
  b.box('light', [p[0], p[1] - 0.012, p[2]], [size[0], 0.02, size[2]], { omit: 'Y' })
}

/** Open steel flight with separate treads; the collider is the kit's smooth ramp. */
export function openStairs(b: Batch, o: { p: P3; ry: number; width: number; rise: number; tread?: number; steel?: string; handrail?: string }) {
  const { p, ry, width, rise, tread = 0.3, steel = '#43484e', handrail = BRAND } = o
  const ghost = new Batch(), plan = stairs(ghost, { p, ry, width, rise, tread, rails: 'both' })
  b.colliders.push(...ghost.colliders)
  b.at(p, ry, () => {
    for (let i = 0; i < plan.steps; i++) b.box('paint', [0, (i + 1) * plan.riser - 0.025, -(i + 0.5) * tread], [width - 0.08, 0.05, tread + 0.02], { color: '#8b9197' })
    const lo: P3 = [0, plan.riser / 2, 0.02], hi: P3 = [0, rise - plan.riser / 2, -plan.run + 0.02]
    for (const k of [-1, 1]) {
      const x = k * (width / 2 - 0.03), up = (q: P3, dy: number): P3 => [x, q[1] + dy, q[2]]
      beam(b, 'paint', up(lo, -0.06), up(hi, -0.06), 0.06, 0.3, { color: steel })
      beam(b, 'paint', up(lo, 1.0), up(hi, 1.0), 0.055, 0.055, { color: handrail })
      for (const dy of [0.35, 0.57, 0.79]) beam(b, 'paint', up(lo, dy), up(hi, dy), 0.018, 0.018, { color: steel })
      const n = 4
      for (let i = 0; i <= n; i++) {
        const t = i / n, z = lo[2] + (hi[2] - lo[2]) * t, y = lo[1] + (hi[1] - lo[1]) * t
        b.box('paint', [x, y + 0.5, z], [0.045, 1.02, 0.045], { color: handrail, omit: 'yY' })
      }
    }
  })
  return plan
}


/** One storey's floor: thin, so it clears the roofs and soffits below it. */
export function floor(b: Batch, x0: number, x1: number, z0: number, z1: number, y: number, material: MatKey = 'granite', color = '#c9ccce') {
  slab(b, { x: [x0, x1], z: [z0, z1], y, thickness: 0.2, material, color })
}

/** Leaf standing open, flat against the wall beside an opening in a wall along z. `into` is the side the room lies on. */
export function besideDoor(b: Batch, x: number, y: number, edge: number, into: 'e' | 'w', along: 'n' | 's', color?: string) {
  openLeaf(b, [x + (into === 'e' ? 0.13 : -0.13), y, edge], along, { w: 1.2, h: 2.25, color })
}

/** Ceiling light panels on a grid. */
export function panels(b: Batch, xs: readonly number[], zs: readonly number[], y: number, w = 0.58, d = 0.58) {
  for (const x of xs) for (const z of zs) b.box('light', [x, y - 0.008, z], [w, 0.016, d], { omit: 'Y' })
}

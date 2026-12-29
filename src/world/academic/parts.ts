/**
 * Building blocks shared by the academic shells. Everything here takes world coordinates:
 * `onSide` turns the frame so that local x is a world axis (possibly negated), y stays up and
 * +z points out of the wall, so an opening is written with the same numbers as the contract.
 */
import * as THREE from 'three'
import { FRAME, column, plate, subtractRects, windowUnit, type Batch, type MatKey, type Rect } from '../../kit'
import { JALI_TILE } from '../../kit/textures'
import type { P3 } from '../../types'
import { WALL, type Building, type DoorSpec, type Side } from '../buildings'
import { ROOMS } from '../rooms'

export const CREAM = '#fff3dc'
export const SLATE = '#66757a'
export const ROOF_EDGE = '#6e767d'
export const JALI_RIM = '#ada189'
export const DARK = '#23272b'
export const RED = '#a8182b'
const SPANDREL = '#79838a'

/** Heading of each outward direction, for doors and signs. */
export const HEADING: Record<Side, number> = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 }
/** Local x of a world coordinate along a wall of that side. */
export const along = (side: Side, t: number) => (side === 'e' || side === 'n' ? -t : t)

export function onSide(b: Batch, side: Side, at: number, build: () => void) {
  b.at(side === 'e' || side === 'w' ? [at, 0, 0] : [0, 0, at], HEADING[side], build)
}

/** A hole in a wall: `a`..`c` along the wall and `y0`..`y1` up, all in world metres. */
export interface Win {
  a: number
  c: number
  y0: number
  y1: number
  /** 'teal' facade glass, 'clear' see-through curtain wall, 'none' leaves the hole empty (doors, undercroft). */
  fill?: 'teal' | 'clear' | 'none'
  cols?: number
  rows?: number
  /** Stays a gap in the collider. Default: only for 'none'. */
  walk?: boolean
}
const rect = (side: Side, w: Pick<Win, 'a' | 'c' | 'y0' | 'y1'>): Rect => {
  const p = along(side, w.a), q = along(side, w.c)
  return { x0: Math.min(p, q), x1: Math.max(p, q), y0: w.y0, y1: w.y1 }
}

export interface SkinOpts {
  a: number
  c: number
  y0: number
  y1: number
  material?: MatKey
  color?: string
  inner?: MatKey
  innerColor?: string
  wins?: Win[]
  depth?: number
  /** Close the outer edges. Turn off where two walls meet across one opening. */
  rim?: boolean
  collide?: boolean
}

/** A flat outer wall with its outer face at `at`. Openings keep the outer material on their reveals. */
export function skin(b: Batch, side: Side, at: number, o: SkinOpts) {
  const { material = 'brick', inner = 'plaster', wins = [], depth: D = WALL, collide = true } = o
  const outer = rect(side, o), holes = wins.map((w) => clip(rect(side, w), outer)).filter((r): r is Rect => !!r)
  onSide(b, side, at, () => {
    plate(b, material, outer, holes, D, { back: inner, color: o.color, backColor: o.innerColor, revealColor: o.color, rim: o.rim })
    for (const w of wins) {
      const r = clip(rect(side, w), outer), fill = w.fill ?? 'teal'
      if (!r || fill === 'none') continue
      const W = r.x1 - r.x0, H = r.y1 - r.y0
      if (fill === 'teal') windowUnit(b, [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, -D * 0.55], W, H, { cols: w.cols, rows: w.rows ?? (H > 2.2 ? 2 : 1) })
      else curtain(b, r, [], -D * 0.5, { cols: w.cols, rows: w.rows })
    }
    if (!collide) return
    const gaps = wins.filter((w) => w.walk ?? w.fill === 'none').map((w) => rect(side, w))
    for (const s of subtractRects(outer, gaps)) b.collider([(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, -D / 2], [s.x1 - s.x0, s.y1 - s.y0, D])
  })
}
const clip = (r: Rect, o: Rect): Rect | null => {
  const c = { x0: Math.max(r.x0, o.x0), x1: Math.min(r.x1, o.x1), y0: Math.max(r.y0, o.y0), y1: Math.min(r.y1, o.y1) }
  return c.x1 - c.x0 > 1e-3 && c.y1 - c.y0 > 1e-3 ? c : null
}

/** Clear, truly see-through glazing in a dark frame, cut around `doors`. Local frame, at depth z. No collider. */
export function curtain(b: Batch, r: Rect, doors: readonly Rect[], z: number, o: { cols?: number; rows?: number; kerb?: number; frame?: number } = {}) {
  const { cols = Math.max(1, Math.round((r.x1 - r.x0) / 1.6)), rows = Math.max(1, Math.round((r.y1 - r.y0) / 1.7)), frame: f = 0.07 } = o
  for (const s of subtractRects(r, doors)) b.pane('clearGlass', [(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, z], s.x1 - s.x0, s.y1 - s.y0)
  const bar = (x0: number, x1: number, y0: number, y1: number, d: number) => {
    for (const s of subtractRects({ x0, x1, y0, y1 }, doors)) {
      b.box('paint', [(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, z], [s.x1 - s.x0, s.y1 - s.y0, d], { color: FRAME })
    }
  }
  for (let i = 0; i <= cols; i++) {
    const x = r.x0 + ((r.x1 - r.x0) * i) / cols, c = i === 0 ? x + f / 2 : i === cols ? x - f / 2 : x
    bar(c - f / 2, c + f / 2, r.y0, r.y1, 0.14)
  }
  for (let i = 0; i <= rows; i++) {
    const y = r.y0 + ((r.y1 - r.y0) * i) / rows, c = i === 0 ? y + f / 2 : i === rows ? y - f / 2 : y
    bar(r.x0 + f, r.x1 - f, c - f / 2, c + f / 2, 0.1)
  }
  for (const d of doors) {
    if (d.y1 > r.y1 || d.x0 < r.x0 || d.x1 > r.x1) continue
    b.box('paint', [(d.x0 + d.x1) / 2, d.y1 + 0.05, z], [d.x1 - d.x0 + 0.1, 0.1, 0.2], { color: FRAME })
    for (const x of [d.x0 - 0.05, d.x1 + 0.05]) b.box('paint', [x, (Math.min(d.y0, r.y0) + d.y1) / 2, z], [0.1, d.y1 - Math.min(d.y0, r.y0), 0.2], { color: FRAME })
  }
}

// ---------------------------------------------------------------- window layout

/** Walls between the rooms of a level that reach this side of the building, so that no window crosses one. */
export function roomCuts(b: Building, level: number, side: Side): number[] {
  const ns = side === 'n' || side === 's', face = { n: b.rect.z0, s: b.rect.z1, e: b.rect.x1, w: b.rect.x0 }[side]
  return ROOMS.filter((r) => r.building === b.id && r.level <= level && r.level + r.tall > level)
    .filter((r) => Math.abs({ n: r.z0, s: r.z1, e: r.x1, w: r.x0 }[side] - face) < 0.6)
    .flatMap((r) => (ns ? [r.x0, r.x1] : [r.z0, r.z1]))
}

/** Splits windows at `cuts`, leaving `gap` of wall on each side, and drops slivers. */
export function splitAt(wins: Win[], cuts: readonly number[], gap = 0.2): Win[] {
  let out = wins
  for (const k of cuts) out = out.flatMap((w) => (k <= w.a - gap || k >= w.c + gap ? [w] : [{ ...w, c: Math.min(w.c, k - gap) }, { ...w, a: Math.max(w.a, k + gap) }]))
  return out.filter((w) => w.c - w.a > 0.45).map((w) => ({ ...w, cols: Math.max(1, Math.round((w.c - w.a) / 1.3)) }))
}

// ---------------------------------------------------------------- jali

/** Rosettes on the real screens are large: about two across a panel. A repeat of the pattern holds two of them. */
const ROSETTE = 2.2

/** Pierced screen facing local +z, by centre, with a plain rim. `back` tints the rear face, dark where glass stands behind it. */
export function screen(b: Batch, p: P3, w: number, h: number, back = '#6d675a') {
  const [x, y, z] = p, depth = 0.09, rim = 0.07, iw = w - rim * 2, ih = h - rim * 2
  const U = (Math.max(1, Math.round((iw / ROSETTE) * 2)) / 2) * JALI_TILE, V = (Math.max(1, Math.round((ih / ROSETTE) * 2)) / 2) * JALI_TILE
  const face = (dz: number, color?: string) => b.quad('jali', [
    [x - iw / 2, y - ih / 2, z + dz], [x + iw / 2, y - ih / 2, z + dz], [x + iw / 2, y + ih / 2, z + dz], [x - iw / 2, y + ih / 2, z + dz],
  ], { uv: [[0, 0], [U, 0], [U, V], [0, V]], color })
  face(0)
  face(-depth, back)
  const d = depth + 0.02, c = z - depth / 2 + 0.01
  for (const s of [-1, 1]) {
    b.box('paint', [x, y + s * (h / 2 - rim / 2), c], [w, rim, d], { color: JALI_RIM })
    b.box('paint', [x + s * (w / 2 - rim / 2), y, c], [rim, ih, d], { color: JALI_RIM, omit: 'yY' })
  }
}

/**
 * One cell: `L` `R` a screen on the left or right half, `T` `B` on the top or bottom half, the rest teal glass over a
 * grey panel. `G` is glass only. Lower case leaves the grey panel out.
 */
export type Cell = 'L' | 'R' | 'T' | 'B' | 'G'
export interface GridOpts {
  /** World range along the wall and base height. */
  a: number
  c: number
  y0: number
  /** Rows from the TOP down, each a string of cells read left to right from outside. */
  rows: readonly string[]
  rowHeight?: number
  endPier?: number
  pier?: number
  depth?: number
  /** Brick above the last row and below the first. */
  head?: number
  foot?: number
  inner?: MatKey
}
export interface Grid { piers: [number, number][]; top: number }

/** The campus brick grid. Outer face at `at`; piers run the full depth and close off whatever is behind. */
export function jaliGrid(b: Batch, side: Side, at: number, o: GridOpts): Grid {
  const { rowHeight: F = 3.9, endPier = 0.6, pier = 0.4, depth: D = 0.55, head = 0.35, foot = 0, inner = 'plaster' } = o
  const [p, q] = [along(side, o.a), along(side, o.c)], x0 = Math.min(p, q), x1 = Math.max(p, q)
  const n = o.rows[0].length, w = (x1 - x0 - endPier * 2 - pier * (n - 1)) / n, top = o.y0 + o.rows.length * F
  const piers: [number, number][] = Array.from({ length: n + 1 }, (_, i) => {
    const l = x0 + endPier + i * (w + pier) - pier
    return i === 0 ? [x0, x0 + endPier] : i === n ? [x1 - endPier, x1] : [l, l + pier]
  })
  const back = { z: inner } as const
  onSide(b, side, at, () => {
    for (const [l, r] of piers) b.box('brick', [(l + r) / 2, (o.y0 + top) / 2, -D / 2], [r - l, top - o.y0, D], { omit: 'yY', faces: back })
    if (head) b.box('brick', [(x0 + x1) / 2, top + head / 2, -D / 2], [x1 - x0, head, D], { omit: '', faces: back })
    if (foot) b.box('brick', [(x0 + x1) / 2, o.y0 - foot / 2, -D / 2], [x1 - x0, foot, D], { faces: back })
    for (let i = 0; i < n; i++) {
      const l = piers[i][1], r = piers[i + 1][0], cx = (l + r) / 2
      for (let f = 0; f <= o.rows.length; f++) {
        const y = o.y0 + f * F, last = f === o.rows.length
        b.box('concrete', [cx, y + (last ? -0.06 : f ? 0 : 0.06), -D / 2 - 0.05], [w, f && !last ? 0.24 : 0.12, D - 0.1], { omit: 'xX', color: SPANDREL, faces: back })
      }
      o.rows.forEach((row, k) => cell(b, row[i] as Cell, l, r, top - (k + 1) * F + 0.12, top - k * F - 0.12, D))
    }
  })
  return { piers, top }
}

function cell(b: Batch, kind: Cell, x0: number, x1: number, y0: number, y1: number, D: number) {
  const w = x1 - x0, h = y1 - y0, half = w * 0.5, z = -D * 0.84, low = kind === 'B' ? 0 : h * 0.27, cx = (x0 + x1) / 2
  if (kind === 'G' || kind === 'T' || kind === 'B') {
    windowUnit(b, [cx, y0 + low + (h - low) / 2, z], w, h - low, { cols: 3, rows: 1 })
    if (low) b.box('paint', [cx, y0 + low / 2, z + 0.04], [w, low, 0.08], { color: SPANDREL, omit: 'xXy' })
    if (kind !== 'G') screen(b, [cx, kind === 'T' ? y1 - h * 0.24 : y0 + h * 0.24, -0.06], w, h * 0.48)
    return
  }
  const s = kind === 'L' ? -1 : 1, g = cx - (s * half) / 2
  windowUnit(b, [g, y0 + low + (h - low) / 2, z], half, h - low, { cols: 2, rows: 1 })
  b.box('paint', [g, y0 + low / 2, z + 0.04], [half, low, 0.08], { color: SPANDREL, omit: 'xXy' })
  // The glass runs on behind the screen, so daylight still comes through the piercings inside.
  b.pane('glass', [cx + (s * half) / 2, y0 + h / 2, z], half, h)
  screen(b, [cx + (s * half) / 2, y0 + h / 2, -0.06], half, h)
}

// ---------------------------------------------------------------- roofs, parapets, plant

/** Low coping along the top of a wall. */
export function coping(b: Batch, side: Side, at: number, a: number, c: number, y: number, o: { over?: number; h?: number; depth?: number; color?: string } = {}) {
  const { over = 0.35, h = 0.16, depth = 0.7, color = ROOF_EDGE } = o
  onSide(b, side, at, () => b.box('paint', [(along(side, a) + along(side, c)) / 2, y + h / 2, over - depth / 2], [Math.abs(c - a), h, depth], { color }))
}

/** Brick service room on a roof, with a pale overhanging slab. Doors are drawn on the side given. */
export function cabin(b: Batch, r: { x0: number; x1: number; z0: number; z1: number }, y: number, h: number, o: { doors?: { side: Side; t: number }[]; windows?: { side: Side; t: number; w: number }[]; roof?: boolean; color?: string } = {}) {
  const [cx, cz, w, d] = [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, r.x1 - r.x0, r.z1 - r.z0]
  b.box('brick', [cx, y + h / 2, cz], [w, h, d], { omit: o.roof === false ? 'y' : 'yY', color: o.color, collide: true })
  if (o.roof === false) for (const [x, z, sx, sz] of [[cx, r.z0 + 0.12, w, 0.24], [cx, r.z1 - 0.12, w, 0.24], [r.x0 + 0.12, cz, 0.24, d - 0.48], [r.x1 - 0.12, cz, 0.24, d - 0.48]]) b.box('brick', [x, y + h + 0.4, z], [sx, 0.8, sz], { color: o.color, omit: 'y' })
  else b.box('concrete', [cx, y + h + 0.1, cz], [w + 0.5, 0.2, d + 0.5], { color: '#ded8cb' })
  const face = (side: Side) => ({ n: r.z0, s: r.z1, e: r.x1, w: r.x0 })[side]
  for (const k of o.doors ?? []) onSide(b, k.side, face(k.side), () => {
    const x = along(k.side, k.t)
    b.box('paint', [x, y + 1.05, 0.02], [1.05, 2.1, 0.06], { color: '#4a5258', omit: 'zy' })
    b.box('concrete', [x, y + 2.35, 0.3], [1.7, 0.1, 0.6], { color: '#c9c4b8', omit: 'z' })
  })
  for (const k of o.windows ?? []) onSide(b, k.side, face(k.side), () => {
    b.pane('glass', [along(k.side, k.t), y + 1.6, 0.03], k.w, 1)
    b.box('concrete', [along(k.side, k.t), y + 2.25, 0.25], [k.w + 0.4, 0.1, 0.5], { color: '#c9c4b8', omit: 'z' })
  })
}

/** Row of outdoor AC units on a roof. */
export function acUnits(b: Batch, p: P3, n: number, ry = 0) {
  b.at(p, ry, () => {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 1.15
      b.box('paint', [x, 0.72, 0], [0.92, 1.15, 0.36], { color: '#d9dbd8', omit: 'y' })
      b.tube('paint', [x, 0.76, 0.18], [x, 0.76, 0.2], 0.32, { seg: 14, caps: true, color: '#3b4145' })
      b.box('paint', [x, 0.08, 0], [0.8, 0.16, 0.3], { color: '#6b7074', omit: 'y' })
    }
  })
}

// ---------------------------------------------------------------- small things

/** Terracotta pot with a leafy plant. Solid. */
export function pot(b: Batch, p: P3, s = 1, plant: (b: Batch) => void = () => {}) {
  b.tube('paint', p, [p[0], p[1] + 0.62 * s, p[2]], 0.24 * s, { r2: 0.36 * s, seg: 14, color: '#b4643f' })
  b.tube('paint', [p[0], p[1] + 0.56 * s, p[2]], [p[0], p[1] + 0.66 * s, p[2]], 0.39 * s, { seg: 14, caps: true, color: '#a65734' })
  b.tube('paint', [p[0], p[1] + 0.65 * s, p[2]], [p[0], p[1] + 0.675 * s, p[2]], 0.34 * s, { seg: 14, caps: true, color: '#4b382a' })
  b.at([p[0], p[1] + 0.62 * s, p[2]], p[0] * 3 + p[2], () => plant(b))
  b.collider([p[0], p[1] + 0.4 * s, p[2]], [0.6 * s, 0.8 * s, 0.6 * s])
}

/** Dark granite table with four wood-topped cube stools, as on the open library terrace. */
export function graniteTable(b: Batch, p: P3, ry = 0) {
  b.at(p, ry, () => {
    b.box('paint', [0, 0.73, 0], [1.1, 0.08, 1.1], { color: '#2b2d31', collide: true })
    b.box('paint', [0, 0.35, 0], [0.42, 0.69, 0.42], { color: '#33363a', omit: 'yY', collide: true })
    for (const [x, z] of [[0, 1.02], [0, -1.02], [1.02, 0], [-1.02, 0]]) {
      b.box('paint', [x, 0.2, z], [0.42, 0.4, 0.42], { color: '#2f3135', omit: 'yY', collide: true })
      b.box('timber', [x, 0.425, z], [0.44, 0.05, 0.44], { color: '#c79257', omit: 'y' })
    }
  })
}

/** Fat round column, painted grey as on Block B's court side. */
export const roundColumn = (b: Batch, x: number, z: number, y0: number, y1: number, color = '#858b8f') => column(b, [x, y0, z], y1 - y0, 0.8, { shape: 'round', color })

/**
 * Keeps people on a terrace: solid above a parapet, along its line, up to the roof `h` metres over the floor.
 * Nobody can stand where it is, so nothing in the open is blocked. Give it the full height: a player who keeps
 * jumping against a wall climbs it by about three metres.
 */
export function guard(b: Batch, x0: number, x1: number, z0: number, z1: number, y: number, h: number) {
  b.collider([(x0 + x1) / 2, y + h / 2, (z0 + z1) / 2], [x1 - x0, h, z1 - z0])
}

/** Recessed ceiling light, with its pool on the floor after dark. */
export function downlight(b: Batch, x: number, y: number, z: number, floor: number, r = 2.6) {
  b.box('lampGlow', [x, y - 0.015, z], [0.5, 0.05, 0.5], { omit: 'Y' })
  const q = floor + 0.02
  b.quad('lampPool', [[x - r, q, z + r], [x + r, q, z + r], [x + r, q, z - r], [x - r, q, z - r]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
}

/** Floor in the thickness of the wall under a door, so nobody steps over a gap between shell and interior. */
export function threshold(b: Batch, d: DoorSpec, thick = 0.22) {
  onSide(b, d.side, d.side === 'e' || d.side === 'w' ? d.p[0] : d.p[2], () => {
    const x = along(d.side, d.side === 'e' || d.side === 'w' ? d.p[2] : d.p[0])
    const lip = d.p[1] < 1 ? 0.04 : 0
    // A hair proud, so it always covers the brick at the foot of the opening.
    b.box('granite', [x, d.p[1] + 0.005 - thick / 2, (lip - WALL) / 2], [d.width + 0.1, thick, WALL + lip], { collide: true })
  })
}

/** The hole a contract door makes in its wall. */
export const doorWin = (d: DoorSpec): Win => {
  const t = d.side === 'e' || d.side === 'w' ? d.p[2] : d.p[0]
  return { a: t - d.width / 2, c: t + d.width / 2, y0: d.p[1], y1: d.p[1] + d.height, fill: 'none' }
}

/** For a door standing in a glazed opening: only the strip of wall below the glass has to go. */
export const kerbCut = (d: DoorSpec, sill: number): Win => ({ ...doorWin(d), y0: -1, y1: sill })

/** Jambs and head of a contract door. */
export function doorTrim(b: Batch, d: DoorSpec) {
  const w = doorWin(d), l = along(d.side, w.a), r = along(d.side, w.c)
  onSide(b, d.side, d.side === 'e' || d.side === 'w' ? d.p[0] : d.p[2], () => {
    for (const x of [l, r]) b.box('paint', [x + Math.sign((l + r) / 2 - x) * 0.03, (w.y0 + w.y1) / 2, -WALL / 2], [0.06, w.y1 - w.y0, WALL + 0.04], { color: FRAME, omit: 'yY' })
    b.box('paint', [(l + r) / 2, w.y1 - 0.03, -WALL / 2], [d.width - 0.12, 0.06, WALL + 0.04], { color: FRAME, omit: 'xX' })
  })
}

// ---------------------------------------------------------------- letters

const box = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
/** Capitals drawn from straight strokes and arcs in a unit-high box: outline first, then holes. */
const GLYPHS: Record<string, { w: number; parts: [number, number][][]; holes?: [number, number][][] }> = (() => {
  const T = 0.2, arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 10): [number, number][] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / n
      return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
    })
  const H = Math.PI / 2
  return {
    A: { w: 0.8, parts: [[[0, 0], [T * 1.05, 0], [0.272, 0.22], [0.528, 0.22], [0.8 - T * 1.05, 0], [0.8, 0], [0.51, 1], [0.29, 1]]], holes: [[[0.325, 0.39], [0.475, 0.39], [0.4, 0.68]]] },
    B: {
      w: 0.68,
      parts: [[[0, 0], ...arc(0.4, 0.28, 0.28, 0.28, -H, H * 0.62), ...arc(0.38, 0.74, 0.26, 0.26, -H * 0.55, H), [0, 1]]],
      holes: [[[T, 0.17], ...arc(0.38, 0.29, 0.11, 0.12, -H, H, 6), [T, 0.41]], [[T, 0.59], ...arc(0.36, 0.71, 0.1, 0.12, -H, H, 6), [T, 0.83]]],
    },
    C: { w: 0.74, parts: [[...arc(0.42, 0.5, 0.42, 0.5, H * 0.42, H * 3.58, 22), ...arc(0.42, 0.5, 0.42 - T, 0.5 - T, H * 3.5, H * 0.5, 18)]] },
    K: { w: 0.76, parts: [box(0, 0, T, 1), [[T, 0.32], [0.53, 0], [0.76, 0], [0.38, 0.56], [0.73, 1], [0.49, 1], [T, 0.62]]] },
    L: { w: 0.56, parts: [[[0, 0], [0.56, 0], [0.56, 0.18], [T, 0.18], [T, 1], [0, 1]]] },
    O: { w: 0.84, parts: [arc(0.42, 0.5, 0.42, 0.5, 0, H * 4, 26)], holes: [arc(0.42, 0.5, 0.42 - T, 0.5 - T, 0, H * 4, 22)] },
    ' ': { w: 0.34, parts: [] },
  }
})()

/** Free-standing metal capitals (A B C K L O), centred on `p` with their feet at its height, facing `ry`. */
export function letters(b: Batch, text: string, p: P3, h: number, ry: number, o: { depth?: number; color?: string } = {}) {
  const { depth = 0.09, color = '#e6e8ea' } = o, gap = 0.16
  const total = [...text].reduce((t, k) => t + GLYPHS[k].w + gap, -gap)
  b.at(p, ry, () => {
    let x = (-total * h) / 2
    for (const k of text) {
      const g = GLYPHS[k]
      const path = (pts: [number, number][]) => pts.map(([u, v]) => new THREE.Vector2(u * h, v * h))
      g.parts.forEach((part, i) => {
        const s = new THREE.Shape(path(part))
        if (i === 0) s.holes = (g.holes ?? []).map((hole) => new THREE.Path(path(hole)))
        b.geometry('chrome', new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), [x, 0, 0], { color })
      })
      x += (g.w + gap) * h
    }
  })
}

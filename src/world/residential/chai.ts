import * as THREE from 'three'
import { plate, putProp, type Batch } from '../../kit'
import type { P3 } from '../../types'
import { ARENA, BASE, WALL } from '../buildings'
import { FOOT, lightPool, pier, skin, solid, threshold, type Hole } from './build'
import { ARENA_BASE } from './layout'
import { letters } from './letters'

/**
 * Chai Adda: the covered corner under the arena's north-west. Facing its east wall from the road, left to right: counter
 * with a dark hatch, tall red menu, the tuck shop's black-framed glass with green shelves behind, water cooler.
 */
export const CHAI = ARENA.voids[0]
const { x0, x1, z0, z1 } = CHAI
export const SOFFIT = 4.35
/** Along the east wall, metres from its north end. */
const HATCH: Hole = { s0: 0.45, s1: 3.55, y0: 1.2, y1: 2.72 }, FRONT: Hole = { s0: 4.85, s1: 8.35, y0: FOOT, y1: 2.95 }
const DOOR: Hole = { s0: 5.75, s1: 6.95, y0: FOOT, y1: 2.6 }, COOLER = 9.25
/** The shop's own room behind the glass. */
export const TUCK = { x0: x1 + WALL, x1: 77.45, z0: z0 + 4.3, z1: z0 + 8.95, top: 3.5 }
/** Panels that carry drawn text: middle, size and outward heading. */
export const BANNER = { p: [x1 - 0.17, 3.24, z0 + 2] as P3, w: 2.52, h: 1.02, ry: -Math.PI / 2 }
export const MENU = { p: [x1 - 0.07, 1.98, z0 + 4.17] as P3, w: 0.76, h: 1.68, ry: -Math.PI / 2 }
export const FLOOR_BOARD = { p: [ARENA.rect.x0 - 0.06, 1.95, -29.3] as P3, w: 0.95, h: 1.43, ry: -Math.PI / 2 }

const TABLES: [x: number, z: number, turned: boolean][] = [[66.3, -53, false], [69.4, -52.9, false], [72.1, -52.7, false], [68.9, -49.8, false], [71.8, -49.5, false]]
export interface Chair { p: P3; r: number; orange: boolean }
/** Four chairs a table, slightly out of line, alternating orange and black. Heading r faces the table. */
export const CHAIRS: Chair[] = TABLES.flatMap(([x, z, turned], t) => [-1, 1].flatMap((side) => [-1, 1].map((k, i): Chair => {
  const a = k * 0.3, d = side * (0.62 + (((t * 5 + i * 3) % 4) - 1) * 0.04), wobble = (((t * 7 + i * 5 + side) % 5) - 2) * 0.05
  const facing = side > 0 ? 0 : Math.PI
  return turned
    ? { p: [x + d, BASE, z + a], r: (side > 0 ? Math.PI / 2 : -Math.PI / 2) + wobble, orange: (t + i + (side > 0 ? 1 : 0)) % 2 === 0 }
    : { p: [x + a, BASE, z + d], r: facing + wobble, orange: (t + i + (side > 0 ? 1 : 0)) % 2 === 0 }
})))
export const SEAT = 0.46
/** Plain grey paint below, off-white above. */
const DADO = '#85817d', PLAIN = '#f0ede6'
const WASH: [number, number][] = [[0.05, 0.1], [0.95, 0.1], [0.95, 0.9], [0.05, 0.9]]
const INOX = '#b4babf'

export function buildChai(b: Batch): void {
  // Floor, dark ceiling with deep beams, columns at the open edges.
  b.box('granite', [(x0 + x1) / 2, (BASE + FOOT) / 2, (z0 + z1) / 2], [x1 - x0, BASE - FOOT, z1 - z0], { color: '#83878b', omit: 'y', collide: true })
  b.box('granite', [(x0 + x1) / 2 - 0.3, FOOT / 2 + 0.035, z0 - 0.3], [x1 - x0 + 0.6, 0.07 - FOOT, 0.6], { color: '#6c7074', omit: 'yZ', collide: true })
  b.box('plaster', [(x0 + x1) / 2, SOFFIT + 0.2, (z0 + z1) / 2], [x1 - x0, 0.1, z1 - z0], { color: '#3b3f43', omit: 'xXzZ' })
  for (const z of [z0 + 0.22, z0 + 2.6, z0 + 5, z0 + 7.4]) b.box('concrete', [(x0 + x1) / 2, SOFFIT, z], [x1 - x0, 0.36, 0.4], { color: '#43484d', omit: 'xXY' })
  b.box('concrete', [x0 + 0.22, SOFFIT, (z0 + z1) / 2], [0.4, 0.36, z1 - z0], { color: '#43484d', omit: 'zZY' })
  // The brick storey above rests on a pale lintel along both open edges.
  b.box('stone', [(x0 + x1) / 2, (SOFFIT + ARENA_BASE) / 2, z0 + WALL / 2], [x1 - x0, ARENA_BASE - SOFFIT, WALL], { omit: 'xXY' })
  b.box('stone', [x0 + WALL / 2, (SOFFIT + ARENA_BASE) / 2, (z0 + z1) / 2], [WALL, ARENA_BASE - SOFFIT, z1 - z0], { omit: 'zZY' })
  for (const [x, z] of [[x0 + 0.3, z0 + 0.3], [x0 + 0.3, z0 + 5], [x0 + 5, z0 + 0.3]]) b.box('stone', [x, (SOFFIT + BASE) / 2, z], [0.6, SOFFIT - BASE, 0.6], { omit: 'yY', collide: true })

  const door = ARENA.doors.find((d) => d.id === 'arena-tuck')!
  // South side: plain wall with one glass door through to the lobby. Local x runs west from the corner.
  b.at([x1, 0, z1], Math.PI, () => {
    const len = x1 - x0, s = x1 - door.p[0], gap: Hole = { s0: s - door.width / 2, s1: s + door.width / 2, y0: FOOT, y1: BASE + door.height }
    const face: Hole = { s0: 0, s1: len, y0: FOOT, y1: ARENA_BASE }
    skin(b, 'plaster', face, [gap], { color: PLAIN })
    solid(b, face, [gap])
    threshold(b, s, door.width, BASE, '#5b5f64')
    dado(b, [[0, gap.s0 - 0.08], [gap.s1 + 0.08, len]])
  })
  // East side: everything is sold here.
  b.at([x1, 0, z0], -Math.PI / 2, () => {
    const face: Hole = { s0: 0, s1: z1 - z0, y0: FOOT, y1: ARENA_BASE }
    skin(b, 'plaster', face, [HATCH, FRONT], { color: PLAIN })
    solid(b, face, [DOOR])
    threshold(b, (FRONT.s0 + FRONT.s1) / 2, FRONT.s1 - FRONT.s0, BASE, '#5b5f64')
    dado(b, [[0.05, FRONT.s0 - 0.04], [FRONT.s1 + 0.04, z1 - z0]])
    hatch(b)
    shopFront(b)
    cooler(b, COOLER)
    b.box('paint', [MENU.p[2] - z0, MENU.p[1], 0.03], [MENU.w + 0.07, MENU.h + 0.07, 0.06], { color: '#1c1b1b', omit: 'z' })
  })
  shopRoom(b)
  for (const [x, z, turned] of TABLES) table(b, [x, BASE, z], turned ? Math.PI / 2 : 0)
  for (const c of CHAIRS) chair(b, c)
  for (const x of [66.8, 71.3]) for (const z of [z0 + 1.4, z0 + 6.2]) putProp(b, 'ceilingFan', [x, SOFFIT + 0.14, z], x)
  for (const x of [66.8, 71.3]) for (const z of [z0 + 3.8, z0 + 8.6]) putProp(b, 'tubeLight', [x, SOFFIT + 0.14, z])
  // Tube light on the floor and walls after dark.
  for (const x of [66.6, 71.2]) for (const z of [z0 + 2.6, z0 + 7.2]) for (const [y, w] of [[0.012, 6.4], [0.016, 5.6], [0.02, 4.8]]) lightPool(b, [x, BASE + y, z], w, w * 0.94)
  // What spills out over the step on both open sides.
  lightPool(b, [(x0 + x1) / 2, 0.03, z0 - 1.6], x1 - x0, 4.6)
  lightPool(b, [x0 - 1.6, 0.03, (z0 + z1) / 2], 4.6, z1 - z0)
  // Light on the inner faces of the columns.
  for (const [x, z] of [[x0 + 0.3, z0 + 0.3], [x0 + 5, z0 + 0.3]]) b.quad('lampPool', [[x - 0.3, BASE, z + 0.31], [x + 0.3, BASE, z + 0.31], [x + 0.3, SOFFIT, z + 0.31], [x - 0.3, SOFFIT, z + 0.31]], { uv: WASH })
  // The same light washing the walls: south first, then east.
  b.quad('lampPool', [[x1, 0.6, z1 - 0.035], [x0, 0.6, z1 - 0.035], [x0, SOFFIT, z1 - 0.035], [x1, SOFFIT, z1 - 0.035]], { uv: WASH })
  b.quad('lampPool', [[x1 - 0.035, 0.6, z0], [x1 - 0.035, 0.6, z1], [x1 - 0.035, SOFFIT, z1], [x1 - 0.035, SOFFIT, z0]], { uv: WASH })
  wheelieBin(b, [65.35, BASE, z0 + 6.1], -Math.PI / 2)
}

/** Grey lower wall with a thin dark line above it. */
function dado(b: Batch, runs: [number, number][]): void {
  for (const [s0, s1] of runs) {
    pier(b, 'plaster', { s0, s1, y0: BASE, y1: BASE + 1.02 }, 0.012, { color: DADO, omit: 'yz' })
    pier(b, 'paint', { s0, s1, y0: BASE + 1.02, y1: BASE + 1.05 }, 0.022, { color: '#4a4846', omit: 'yz' })
  }
}

const BLACK = '#1f2224'
const GOODS = ['#c8372f', '#e4b23a', '#2f7fbd', '#f1ece0', '#7a3f8f', '#3b8f55', '#d9682a', '#5a3a26']

/** Serving hatch in dark sliding frames, set back in the wall, with a stone sill to lean on and the kitchen's dim shelves behind. */
function hatch(b: Batch): void {
  const { s0, s1, y0, y1 } = HATCH, w = s1 - s0, mid = (s0 + s1) / 2, back = -1.75, h = y1 - y0 + 0.5
  // Kitchen: three dark sides, a floor-high back shelf, light from one tube.
  b.box('plaster', [mid, (y0 + y1) / 2 + 0.1, back - 0.02], [w + 0.9, h + 0.4, 0.04], { color: '#5b5650', omit: 'xXyYz' })
  for (const [s, side] of [[s0 - 0.42, 'x'], [s1 + 0.42, 'X']] as const) b.box('plaster', [s, (y0 + y1) / 2 + 0.1, back / 2 - 0.15], [0.04, h + 0.4, -back - 0.3], { color: '#514c47', omit: side === 'x' ? 'xyYzZ' : 'XyYzZ' })
  b.box('plaster', [mid, y1 + 0.28, back / 2 - 0.15], [w + 0.9, 0.04, -back - 0.3], { color: '#6c675f', omit: 'xXzZY' })
  b.box('paint', [mid, y0 - 0.12, back / 2 - 0.1], [w + 0.9, 0.05, -back - 0.35], { color: '#4b4f52', omit: 'xXyz' })
  b.box('light', [mid + 0.4, y1 + 0.22, -1.1], [1.3, 0.03, 0.06], { omit: 'Y' })
  for (let j = 0; j < 3; j++) {
    const y = y0 + 0.3 + j * 0.42
    b.box('paint', [mid, y, back + 0.14], [w + 0.6, 0.025, 0.26], { color: '#33363a', omit: 'z' })
    for (let i = 0; i < 17; i++) {
      const t = 0.13 + ((i * 5 + j * 3) % 4) * 0.035
      b.box('paint', [s0 - 0.12 + i * 0.205, y + 0.013 + t / 2, back + 0.15], [0.14, t, 0.1], { color: GOODS[(i * 3 + j * 5) % 8], omit: 'yz' })
    }
  }
  // Boiler, pans and a stack of paper cups on the worktop.
  b.tube('chrome', [s0 + 0.55, y0 - 0.09, -0.75], [s0 + 0.55, y0 + 0.36, -0.75], 0.17, { seg: 18, caps: true })
  b.tube('chrome', [s0 + 0.55, y0 + 0.36, -0.75], [s0 + 0.55, y0 + 0.45, -0.75], 0.15, { r2: 0.03, seg: 18, caps: true })
  b.tube('chrome', [s0 + 1.15, y0 - 0.09, -0.8], [s0 + 1.15, y0 + 0.1, -0.8], 0.16, { r2: 0.19, seg: 18 })
  for (let i = 0; i < 3; i++) b.tube('paint', [s1 - 0.4 - i * 0.12, y0 - 0.09, -0.6], [s1 - 0.4 - i * 0.12, y0 + 0.2 - i * 0.05, -0.6], 0.036, { r2: 0.044, seg: 9, caps: true, color: '#efe9da' })
  // Frame, three posts, the pane to the left closed, the middle one slid half across.
  const f = 0.09, z = -0.17
  for (const y of [y0 + f / 2, y1 - f / 2, y0 + 0.42]) b.box('paint', [mid, y, z], [w, y === y0 + 0.42 ? 0.05 : f, 0.12], { color: BLACK, omit: 'xX' })
  for (const s of [s0 + f / 2, s0 + 1.05, s0 + 2.05, s1 - f / 2]) b.box('paint', [s, (y0 + y1) / 2, z], [f, y1 - y0, 0.12], { color: BLACK, omit: 'yY' })
  b.tinting('glass', new THREE.Color(0.7, 0.6, 0.66), () => {
    b.pane('glass', [s0 + 0.56, (y0 + y1) / 2 + 0.2, z + 0.02], 0.92, y1 - y0 - 0.56)
    b.pane('glass', [s0 + 2.5, (y0 + y1) / 2 + 0.2, z - 0.03], 0.95, y1 - y0 - 0.56)
  })
  b.box('granite', [mid, y0 - 0.035, 0.1], [w + 0.14, 0.07, 0.56], { color: '#3d4043' })
  b.collider([mid, y0 - 0.05, 0.19], [w + 0.14, 0.1, 0.38])
  // Printed board above, leaning forward a little; its picture hangs just in front of this box.
  b.box('paint', [BANNER.p[2] - z0, BANNER.p[1], 0.08], [BANNER.w + 0.06, BANNER.h + 0.06, 0.16], { color: '#17130f', omit: 'z' })
  b.box('paint', [mid + 0.25, BANNER.p[1] + 0.7, 0.12], [0.26, 0.2, 0.2], { color: BLACK, omit: 'z' })
}

/** Black frames in four bays: fixed, open way in, two fixed. */
function shopFront(b: Batch): void {
  const { s0, s1, y1 } = FRONT, y0 = BASE, z = -0.15, f = 0.08
  const post = (s: number, a = y0, c = y1) => b.box('paint', [s, (a + c) / 2, z], [f, c - a, 0.12], { color: BLACK, omit: 'yY' })
  for (const s of [s0 + f / 2, DOOR.s0 - f / 2, DOOR.s1 + f / 2, s1 - f / 2]) post(s)
  for (const y of [y1 - f / 2, DOOR.y1 + f / 2]) b.box('paint', [(s0 + s1) / 2, y, z], [s1 - s0, f, 0.12], { color: BLACK, omit: 'xX' })
  for (const [a, c] of [[s0, DOOR.s0 - f], [DOOR.s1 + f, s1]]) b.box('paint', [(a + c) / 2, y0 + 0.06, z], [c - a, 0.12, 0.12], { color: BLACK, omit: 'yxX' })
  b.pane('clearGlass', [(s0 + DOOR.s0 - f) / 2, (y0 + DOOR.y1) / 2, z], DOOR.s0 - f - s0, DOOR.y1 - y0)
  b.pane('clearGlass', [(DOOR.s1 + f + s1) / 2, (y0 + DOOR.y1) / 2, z], s1 - DOOR.s1 - f, DOOR.y1 - y0)
  b.pane('clearGlass', [(s0 + s1) / 2, (DOOR.y1 + y1) / 2, z], s1 - s0, y1 - DOOR.y1 - f)
  letters(b, 'TUCK SHOP', [(DOOR.s0 + DOOR.s1) / 2, DOOR.y1 + 0.13, z + 0.05], 0.13, { color: '#f1ece0', side: '#b9b4a8', depth: 0.012 })
  // The leaf stands wide open against the fixed pane outside.
  b.at([DOOR.s0 + 0.03, y0, 0.02], 1.05, () => {
    const w = 1.08, h = DOOR.y1 - y0 - 0.04
    b.pane('clearGlass', [-w / 2, h / 2, 0], w - 0.1, h - 0.1)
    for (const s of [-w + 0.035, -0.035]) b.box('paint', [s, h / 2, 0], [0.07, h, 0.05], { color: BLACK, omit: 'yY' })
    for (const y of [0.06, h - 0.04]) b.box('paint', [-w / 2, y, 0], [w - 0.14, 0.09, 0.05], { color: BLACK, omit: 'xX' })
    for (const k of [-0.05, 0.05]) b.box('chrome', [-w + 0.13, 1, k], [0.025, 0.5, 0.03])
    b.collider([-w / 2, h / 2, 0], [w, h, 0.06])
  })
}

/** Green racks: positions of the middle of each, heading, width. Shoppers' side is local +z. */
const RACKS: [x: number, z: number, r: number, w: number][] = [
  [TUCK.x1 - 0.24, (TUCK.z0 + TUCK.z1) / 2 + 0.1, -Math.PI / 2, 4.2], [75.95, TUCK.z0 + 0.24, 0, 2.3], [75.9, TUCK.z1 - 0.24, Math.PI, 2.4],
]
/** The shop itself: small, bright and stacked to the ceiling. Its solid parts are in `buildTuckSolids`. */
function shopRoom(b: Batch): void {
  const t = TUCK, mx = (t.x0 + t.x1) / 2, mz = (t.z0 + t.z1) / 2, w = t.x1 - t.x0, d = t.z1 - t.z0, h = t.top - BASE, my = BASE + h / 2, wall = '#f1eee6'
  b.box('granite', [mx, BASE - 0.05, mz], [w, 0.1, d], { color: '#8d9092', omit: 'xXyzZ', collide: true })
  b.box('plaster', [mx, t.top + 0.05, mz], [w, 0.1, d], { color: '#e9e7e0', omit: 'xXYzZ' })
  b.box('plaster', [t.x1 + 0.05, my, mz], [0.1, h, d], { color: wall, omit: 'XyYzZ' })
  b.box('plaster', [mx, my, t.z0 - 0.05], [w, h, 0.1], { color: wall, omit: 'xXyYz' })
  b.box('plaster', [mx, my, t.z1 + 0.05], [w, h, 0.1], { color: wall, omit: 'xXyYZ' })
  for (const [x, z, r, width] of RACKS) b.at([x, BASE, z], r, () => rack(b, width))
  // Till counter by the door, and a drinks fridge with its light on.
  b.box('paint', [74.95, BASE + 0.45, t.z1 - 1.15], [0.55, 0.9, 1], { color: '#e8e4da', omit: 'y' })
  b.box('paint', [74.95, BASE + 0.92, t.z1 - 1.15], [0.62, 0.04, 1.07], { color: '#2b2f33' })
  b.box('paint', [74.95, BASE + 1.06, t.z1 - 1.35], [0.2, 0.22, 0.28], { color: '#202427', omit: 'y' })
  for (const z of [mz - 1, mz + 1]) {
    b.box('light', [mx + 0.2, t.top - 0.02, z], [1.2, 0.03, 0.16], { omit: 'Y' })
    lightPool(b, [mx, BASE + 0.012, z], 2.8, 2.4)
  }
}
/** Slotted green steel rack with packets on every shelf. */
function rack(b: Batch, w: number): void {
  const green = '#27c23c', h = 2.25, d = 0.4, bays = Math.max(2, Math.round(w / 0.95))
  for (let i = 0; i <= bays; i++) for (const z of [-d / 2 + 0.02, d / 2 - 0.02]) b.box('paint', [-w / 2 + 0.02 + (i * (w - 0.04)) / bays, h / 2, z], [0.04, h, 0.04], { color: green, omit: 'y' })
  for (let j = 0; j < 6; j++) {
    const y = 0.14 + j * 0.4
    b.box('paint', [0, y, 0], [w, 0.045, d], { color: green })
    if (j === 5) continue
    for (let i = 0, x = -w / 2 + 0.07; x < w / 2 - 0.14; i++) {
      const k = (i * 7 + j * 5) % 6, pw = 0.11 + (k % 3) * 0.035, ph = 0.16 + ((i + j * 3) % 4) * 0.035
      if ((i * 5 + j * 11) % 13 !== 0) b.box('paint', [x + pw / 2, y + 0.023 + ph / 2, 0.02 + (k % 2) * 0.03], [pw - 0.012, ph, 0.24], { color: GOODS[(i * 3 + j * 5 + k) % 8], omit: 'yz' })
      x += pw + 0.012
    }
  }
}
/** What stops the player in the shop. It lies in the space left to the arena's interior, so that is where it is added. */
export function buildTuckSolids(b: Batch): void {
  const t = TUCK, mx = (t.x0 + t.x1) / 2, mz = (t.z0 + t.z1) / 2, w = t.x1 - t.x0, d = t.z1 - t.z0, h = t.top - BASE, my = BASE + h / 2
  b.collider([t.x1 + 0.05, my, mz], [0.1, h, d])
  for (const z of [t.z0 - 0.05, t.z1 + 0.05]) b.collider([mx, my, z], [w, h, 0.1])
  b.collider([mx, t.top + 0.05, mz], [w, 0.1, d])
  for (const [x, z, r, width] of RACKS) b.at([x, BASE, z], r, () => b.collider([0, 1.12, 0], [width, 2.25, 0.4]))
  b.collider([74.95, BASE + 0.47, t.z1 - 1.15], [0.62, 0.94, 1.07])
}

/** White wall cupboard over a steel water cooler. */
function cooler(b: Batch, s: number): void {
  b.box('paint', [s - 0.02, 2.62, 0.17], [0.94, 0.82, 0.34], { color: '#f4f4f1', omit: 'z' })
  b.box('paint', [s - 0.02, 2.62, 0.343], [0.012, 0.8, 0.004], { color: '#a9aaa8', omit: 'z' })
  for (const k of [-0.36, 0.32]) b.box('paint', [s + k, 2.14, 0.1], [0.03, 0.14, 0.2], { color: '#2b2e31', omit: 'z' })
  b.box('gloss', [s + 0.05, 1.32, 0.17], [0.46, 0.86, 0.34], { color: INOX, omit: 'z' })
  b.box('paint', [s + 0.05, 1.56, 0.343], [0.34, 0.24, 0.006], { color: '#3a3f43', omit: 'z' })
  b.box('light', [s + 0.05, 1.62, 0.347], [0.12, 0.05, 0.004], { omit: 'z' })
  b.box('gloss', [s + 0.05, 1.2, 0.343], [0.32, 0.26, 0.006], { color: '#6d7377', omit: 'z' })
  for (const k of [-0.06, 0.14]) b.tube('chrome', [s + k, 1.27, 0.34], [s + k, 1.22, 0.4], 0.013, { seg: 6 })
  b.box('gloss', [s + 0.05, 0.92, 0.22], [0.5, 0.05, 0.44], { color: INOX, omit: 'z' })
  b.tube('plastic', [s + 0.05, 0.9, 0.12], [s + 0.05, BASE + 0.35, 0.05], 0.022, { seg: 6, color: '#dcdcd8' })
  b.collider([s + 0.03, 1.4, 0.2], [0.94, 2.4, 0.44])
}

/** Tall blue bin on two wheels, lid hanging open over a black liner. Front is local +z. */
function wheelieBin(b: Batch, p: P3, r: number): void {
  const blue = '#1d5fd0'
  b.at(p, r, () => {
    b.box('plastic', [0, 0.52, 0], [0.56, 0.9, 0.6], { color: blue, omit: 'y' })
    b.box('plastic', [0, 0.98, 0], [0.62, 0.05, 0.66], { color: '#1a55bb' })
    b.box('plastic', [0, 1.02, 0.02], [0.54, 0.05, 0.56], { color: '#17191c' })
    b.box('plastic', [0, 0.72, -0.37], [0.58, 0.62, 0.03], { rot: [0.08, 0, 0], color: '#2a6be0' })
    b.box('paint', [0, 0.62, 0.303], [0.3, 0.2, 0.006], { color: '#eef2f5', omit: 'z' })
    for (const x of [-0.25, 0.25]) b.tube('plastic', [x - 0.03, 0.1, -0.24], [x + 0.03, 0.1, -0.24], 0.1, { seg: 14, caps: true, color: '#1c1e20' })
    b.collider([0, 0.52, -0.03], [0.6, 1.04, 0.7])
  })
}

/** Thin white top on slim steel legs. */
function table(b: Batch, p: P3, r: number): void {
  b.at(p, r, () => {
    b.box('gloss', [0, 0.735, 0], [1.2, 0.035, 0.72], { color: '#f7f6f2' })
    b.box('paint', [0, 0.7, 0], [1.08, 0.04, 0.6], { color: '#8f959a', omit: 'Y' })
    for (const x of [-0.53, 0.53]) for (const z of [-0.29, 0.29]) b.box('paint', [x, 0.35, z], [0.035, 0.7, 0.035], { color: '#8f959a', omit: 'yY' })
    b.collider([0, 0.38, 0], [1.2, 0.76, 0.72])
  })
}

/** Moulded chair with a pierced seat and back on thin black legs. Faces local -z. */
function chair(b: Batch, c: Chair): void {
  const color = c.orange ? '#e06a28' : '#26282b'
  const grid = (w: number, h: number, nx: number, ny: number) => Array.from({ length: nx * ny }, (_, i) => {
    const px = (w - 0.08) / nx, py = (h - 0.08) / ny, cx = -w / 2 + 0.04 + ((i % nx) + 0.5) * px, cy = 0.04 + (Math.floor(i / nx) + 0.5) * py
    return { x0: cx - px * 0.29, x1: cx + px * 0.29, y0: cy - py * 0.29, y1: cy + py * 0.29 }
  })
  const panel = (w: number, h: number, nx: number, ny: number) => plate(b, 'plastic', { x0: -w / 2, x1: w / 2, y0: 0, y1: h }, grid(w, h, nx, ny), 0.02, { color, back: false, rim: true })
  b.at(c.p, c.r, () => {
    b.at([0, SEAT, 0.2], [-Math.PI / 2, 0, 0], () => panel(0.43, 0.42, 5, 5))
    b.at([0, SEAT + 0.06, 0.2], [0.16, 0, 0], () => panel(0.41, 0.36, 5, 4))
    for (const x of [-0.17, 0.17]) {
      b.tube('paint', [x, SEAT - 0.02, 0.19], [x * 1.05, SEAT + 0.12, 0.235], 0.012, { seg: 5, color: '#202225' })
      b.tube('paint', [x * 1.15, 0, -0.2], [x, SEAT, -0.17], 0.012, { seg: 5, color: '#202225' })
      b.tube('paint', [x * 1.15, 0, 0.24], [x, SEAT, 0.17], 0.012, { seg: 5, color: '#202225' })
    }
  })
}

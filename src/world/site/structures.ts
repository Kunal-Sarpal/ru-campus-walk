import * as THREE from 'three'
import { beam, putProp, type Batch, type MatKey } from '../../kit'
import type { P2, P3 } from '../../types'
import {
  BASKETBALL, COURTS_PAD, COURT_STEPS, COURT_Y, FLAG_COURT, FOOTBALL, NEEM, PITCH, PRACTICE, RAMP, TENNIS, VOLLEYBALL, rect, type Rect,
} from './data'
import { cars, BAY, BAYS, PARKING_ROWS, bayX } from './parking'
import { word } from './letters'
import type { Nets } from './nets'

const GRANITE = '#4b4f55' // dark planters and slabs
const MESH_GREEN = '#2c6b4a'
const POLE = '#2f6b4c'

export interface Seat { id: string; p: P3; heading: number }

// ---------------------------------------------------------------- canopy

/** Four posts carry the entrance canopy, a pair for each of its two roofs. */
export const CANOPY = { posts: [20.7, 27.3], z: [114.2, 119.9], z0: 111.7, z1: 122.4 } as const

/**
 * Entrance canopy between Blocks B and C: two solid pale sheet roofs, one behind the other, each lifted a little towards
 * the court on a dark steel frame whose end struts lean out from the posts. Seen from the court, the undersides show.
 */
function canopy(b: Batch): void {
  const POST = '#3c454d', STEEL = '#434c53', SHEET = '#e6e8e6', UNDER = '#d3d6d4', { z0, z1 } = CANOPY, zm = (z0 + z1) / 2, len = z1 - z0
  const s = (a: P3, c: P3, w: number, h: number) => beam(b, 'paint', a, c, w, h, { color: STEEL })
  for (const x of CANOPY.posts) for (const z of CANOPY.z) {
    b.tube('paint', [x, 0, z], [x, 3.75, z], 0.17, { seg: 14, color: POST })
    b.tube('paint', [x, 0, z], [x, 0.05, z], 0.27, { seg: 14, caps: true, color: POST })
    b.box('paint', [x, 3.78, z], [0.42, 0.07, 0.42], { color: POST })
    b.collider([x, 2, z], [0.3, 4, 0.3])
  }
  // High edge to the west, low edge behind; the second roof tucks in under the first one's tail.
  for (const [post, hi, lo] of [[CANOPY.posts[0], 17.7, 23.9], [CANOPY.posts[1], 24.3, 30.5]] as const) {
    const yHi = 5, yLo = 4.12, y = (x: number) => yHi + ((x - hi) / (lo - hi)) * (yLo - yHi), tilt = Math.atan2(yLo - yHi, lo - hi), run = Math.hypot(lo - hi, yLo - yHi), mid = (hi + lo) / 2
    b.box('paint', [mid, y(mid) + 0.1, zm], [run, 0.07, len], { rot: [0, 0, tilt], color: SHEET, omit: 'y' })
    b.quad('paint', [[hi, y(hi) + 0.06, z0], [lo, y(lo) + 0.06, z0], [lo, y(lo) + 0.06, z1], [hi, y(hi) + 0.06, z1]], { color: UNDER })
    // Standing seams on top, gutter along the low edge, pale fascia on the high one.
    b.quiet(() => { for (let i = 0; i <= 18; i++) b.box('paint', [mid, y(mid) + 0.15, z0 + (len * i) / 18], [run, 0.04, 0.03], { rot: [0, 0, tilt], color: '#c9cdcc', omit: 'y' }) })
    b.box('paint', [hi, y(hi) + 0.03, zm], [0.09, 0.26, len + 0.08], { color: '#cfd2d1' })
    b.box('paint', [lo, y(lo) + 0.05, zm], [0.16, 0.16, len + 0.08], { color: '#a9afb0' })
    // Main beam over the post heads, purlins, rafters and the diagonal ties between them.
    s([post, 3.92, z0 + 0.5], [post, 3.92, z1 - 0.5], 0.16, 0.24)
    for (const x of [hi + 0.25, hi + 1.65, post + 0.05, lo - 1.4, lo - 0.25]) s([x, y(x) - 0.04, z0 + 0.12], [x, y(x) - 0.04, z1 - 0.12], 0.08, 0.13)
    for (const z of [z0 + 0.15, ...CANOPY.z, zm, z1 - 0.15]) s([hi + 0.15, y(hi + 0.15) - 0.05, z], [lo - 0.15, y(lo - 0.15) - 0.05, z], 0.07, 0.12)
    for (const [za, zb] of [[z0 + 0.15, CANOPY.z[0]], [CANOPY.z[0], zm], [zm, CANOPY.z[1]], [CANOPY.z[1], z1 - 0.15]]) s([hi + 0.25, y(hi + 0.25) - 0.03, za], [hi + 1.65, y(hi + 1.65) - 0.03, zb], 0.05, 0.05)
    for (const z of CANOPY.z) {
      const end = z < zm ? z0 + 0.2 : z1 - 0.2
      // Raking struts: out to both roof edges, and sideways to the corners.
      s([post, 3.82, z], [hi + 0.25, y(hi + 0.25) - 0.1, z], 0.09, 0.13)
      s([post, 3.82, z], [lo - 0.25, y(lo - 0.25) - 0.1, z], 0.09, 0.13)
      s([post, 3.82, z], [hi + 0.25, y(hi + 0.25) - 0.1, end], 0.08, 0.11)
      s([post, 3.82, z], [lo - 0.25, y(lo - 0.25) - 0.1, end], 0.08, 0.11)
    }
    for (const z of CANOPY.z) b.box('lampGlow', [post - 0.9, y(post - 0.9) - 0.13, z], [0.5, 0.04, 0.12], { color: '#fff0d8' })
    b.quad('lampPool', [[post - 4.5, 0.02, zm + 6], [post + 4.5, 0.02, zm + 6], [post + 4.5, 0.02, zm - 6], [post - 4.5, 0.02, zm - 6]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
  }
}

// ---------------------------------------------------------------- fountain

/** Middle of the parapet; local +z looks at the forecourt, local x runs along the parapet. */
export const FOUNTAIN: { at: P3; ry: number; jets: number[]; water: number } = { at: [37.75, 0, 150.25], ry: Math.atan2(15.5, 14.5), jets: [-4, -2, 0, 2, 4], water: 0.36 }
function fountain(b: Batch): void {
  b.at(FOUNTAIN.at, FOUNTAIN.ry, () => {
    const W = 12.4
    b.box('granite', [0, 0.24, -0.2], [W, 0.48, 0.3], { color: GRANITE, omit: 'y' })
    b.box('concrete', [0, 0.51, -0.2], [W + 0.14, 0.06, 0.44], { color: '#cfccc4' })
    for (const x of [-1, 1]) {
      b.box('granite', [x * (W / 2 - 0.15), 0.24, -1.45], [0.3, 0.48, 2.2], { color: GRANITE, omit: 'y' })
      b.box('concrete', [x * (W / 2 - 0.15), 0.51, -1.45], [0.44, 0.06, 2.3], { color: '#cfccc4' })
    }
    b.quad('water', [[-W / 2 + 0.3, FOUNTAIN.water, -0.35], [W / 2 - 0.3, FOUNTAIN.water, -0.35], [W / 2 - 0.3, FOUNTAIN.water, -1.9], [-W / 2 + 0.3, FOUNTAIN.water, -1.9]])
    b.quad('granite', [[-W / 2 + 0.3, 0.12, -0.35], [W / 2 - 0.3, 0.12, -0.35], [W / 2 - 0.3, 0.12, -1.9], [-W / 2 + 0.3, 0.12, -1.9]], { color: '#3a3f45' })
    // Dark slate terraces falling towards the pool.
    for (const [z, h, d, shade] of [[-1.95, 0.52, 0.4, '#44494f'], [-2.3, 0.7, 0.36, '#3d4248'], [-2.62, 0.92, 0.3, '#373b41']] as const) b.box('granite', [0, h / 2, z], [W - 0.6, h, d], { color: shade, omit: 'y' })
    for (const x of FOUNTAIN.jets) b.tube('steel', [x, 0.12, -1.15], [x, 0.44, -1.15], 0.05, { r2: 0.03, seg: 8, caps: true })
    // Lamps under the water, and their shine on the paving in front.
    for (const x of FOUNTAIN.jets) b.box('lampGlow', [x, 0.3, -0.75], [0.3, 0.05, 0.2], { color: '#cfe2ff', omit: 'y' })
    b.quad('lampPool', [[-W / 2, 0.03, 3.4], [W / 2, 0.03, 3.4], [W / 2, 0.03, -2.2], [-W / 2, 0.03, -2.2]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], color: '#9fb8e0' })
    for (let i = 0; i < 22; i++) {
      const x = -5.6 + i * 0.53, k = Math.sin(i * 12.9) * 0.5 + 0.5
      b.geometry('granite', new THREE.DodecahedronGeometry(0.13 + k * 0.1), [x, 0.4, -1.62 + k * 0.14], { rot: [k * 3, i, 0], color: '#565b61' })
    }
    b.collider([0, 0.27, -0.2], [W + 0.14, 0.54, 0.44])
    b.collider([0, 0.45, -1.55], [W, 0.9, 2.35])
  })
}

// ---------------------------------------------------------------- the paved court

/** Granite tub with soil, by centre and size. */
function tub(b: Batch, x: number, y: number, z: number, w: number, d: number, h = 0.5): void {
  const t = 0.09
  for (const s of [-1, 1]) {
    b.box('granite', [x, y + h / 2, z + s * (d / 2 - t / 2)], [w, h, t], { color: GRANITE, omit: 'y' })
    b.box('granite', [x + s * (w / 2 - t / 2), y + h / 2, z], [t, h, d - 2 * t], { color: GRANITE, omit: 'yzZ' })
  }
  b.quad('earth', [[x - w / 2 + t, y + h - 0.06, z + d / 2 - t], [x + w / 2 - t, y + h - 0.06, z + d / 2 - t], [x + w / 2 - t, y + h - 0.06, z - d / 2 + t], [x - w / 2 + t, y + h - 0.06, z - d / 2 + t]], { color: '#7d654d' })
  b.collider([x, y + h / 2, z], [w, h, d])
}
/** Square tubs, each with a small tree. */
export const COURT_TUBS: P2[] = [[-11, 84.5], [-11, 91.5], [-11, 98.5]]
/** Square black tubs with frangipani, in front of Block A and by the way down to the north path. */
export const FRANGIPANI: P2[] = [[-30.5, 102], [-30.5, 107.6], [-30.5, 113.2], [-18.6, 90.4]]
/** Long planters with palms and shrubs. */
export const COURT_BEDS: Rect[] = [
  rect(8.6, 17, 110.5, 111.7), rect(-5.2, 1.6, 110.5, 111.7), rect(0.8, 17, 121.9, 123.1),
  rect(-20.6, -19.3, 135, 141.4), rect(-20.6, -19.3, 144.4, 150.8), rect(-20.3, -18.6, 125.2, 130),
]
const FLAG_TUBS: Rect[] = [[0, -2.7, 3.4, 0.7], [0, 2.7, 3.4, 0.7], [-2.7, 0, 0.7, 3.4], [2.7, 0, 0.7, 3.4]].map(([dx, dz, w, d]) => rect(FLAG_COURT[0] + dx - w / 2, FLAG_COURT[0] + dx + w / 2, FLAG_COURT[1] + dz - d / 2, FLAG_COURT[1] + dz + d / 2))
export const ALL_COURT_BEDS = [...COURT_BEDS, ...FLAG_TUBS]
/** Planter beside the ramp, against the mess glass. It stands on the ground, not on the court. */
export const MESS_PLANTER = rect(-32.36, -31.14, 78.4, 87)
/** Hedge blocks in dark planters either side of the cream wall. `y` is what they stand on. */
export const WALL_PLANTERS: (Rect & { y: number })[] = [{ ...rect(-21.9, -20.45, 79.3, 80.7), y: 0 }, { ...rect(-11.6, -8.8, 79.3, 80.7), y: COURT_Y }]
/** The red letters: middle of the word, and the way it faces (north-west, towards the court). */
export const LETTERS = { at: [-17.4, 121.8] as P2, ry: (-3 * Math.PI) / 4, w: 7.6, front: 0.75, back: -0.85 } as const
export const PILLAR: P2 = [-29, 122]
export const FLAGS = { x: -19.9, dx: 0.24, z0: 125.6, step: 1, height: 5, colors: ['#2447b8', '#e8492a', '#7a1730', '#2c8a4b', '#f0c02c'] } as const

/** One coloured flag on its pole, hanging in soft folds. */
function flag(b: Batch, x: number, y: number, z: number, h: number, color: string, i: number): void {
  b.tube('paint', [x, y, z], [x, y + h, z], 0.03, { r2: 0.02, seg: 7, caps: true, color: '#d9dcdd' })
  const w = 0.92, tall = 0.86, n = 7, at = (k: number, v: number): P3 => {
    const t = k / n
    return [x - 0.03 - t * w * 0.82, y + h - 0.08 - v * tall - t * t * 0.42, z + Math.sin(t * 7 + i * 1.7 + v * 0.8) * 0.09 * t + t * 0.2]
  }
  for (let k = 0; k < n; k++) b.quad('fabric', [at(k, 1), at(k + 1, 1), at(k + 1, 0), at(k, 0)], { color })
  b.collider([x, y + 1.2, z], [0.08, 2.4, 0.08])
}

/** Cream stone pillar on dark granite, with a moulded foot and cap. The real one bears a name; this one stays blank. */
function pillar(b: Batch, [x, z]: P2): void {
  const y = COURT_Y, part = (y0: number, h: number, w: number) => b.box('stone', [x, y + y0 + h / 2, z], [w, h, w])
  b.box('granite', [x, y + 0.3, z], [2.4, 0.6, 2.4], { color: GRANITE, omit: 'y', collide: true })
  part(0.6, 0.16, 1.94)
  part(0.76, 0.1, 1.82)
  part(0.86, 2.54, 1.7)
  part(3.4, 0.1, 1.8)
  part(3.5, 0.16, 1.92)
  part(3.66, 0.12, 2.06)
  part(3.78, 0.22, 1.86)
  // A raised frame on each face, round the empty panel.
  b.quiet(() => {
    for (let k = 0; k < 4; k++) b.at([x, y, z], (k * Math.PI) / 2, () => {
      for (const dy of [1.12, 3.14]) b.box('stone', [0, dy, 0.86], [1.34, 0.05, 0.03], { omit: 'z', color: '#e9e2d2' })
      for (const dx of [-0.65, 0.65]) b.box('stone', [dx, 2.13, 0.86], [0.05, 2.02, 0.03], { omit: 'z', color: '#e9e2d2' })
    })
  })
  b.collider([x, y + 2.3, z], [1.75, 3.4, 1.75])
}

/** North side of the court: ramp by the mess, three lit steps, and the low cream wall between its hedges. */
function northEdge(b: Batch): void {
  const y = COURT_Y, { x0, x1, z0, z1 } = RAMP, w = x1 - x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, run = z1 - z0, tilt = Math.atan2(y, run)
  b.quad('concrete', [[x0, y, z1], [x1, y, z1], [x1, 0, z0], [x0, 0, z0]], { color: '#c9cbc9' })
  b.collider([cx, y / 2 - 0.1, cz], [w, 0.2, Math.hypot(run, y)], [tilt * -1, 0, 0])
  // Cross grooves so the slope reads as one, and feet grip.
  b.quiet(() => { for (let i = 1; i < 16; i++) { const z = z1 - (run * i) / 16, h = y * (1 - i / 16) + 0.004; b.quad('concrete', [[x0 + 0.1, h, z + 0.03], [x1 - 0.1, h, z + 0.03], [x1 - 0.1, h - 0.001, z - 0.03], [x0 + 0.1, h - 0.001, z - 0.03]], { color: '#8f9391' }) } })
  // Dark granite cheek between ramp and steps.
  b.box('granite', [x1 + 0.2, 0.21, cz], [0.36, 0.42, run], { color: GRANITE, omit: 'y', collide: true })
  const { x0: s0, x1: s1, z0: top, tread, risers } = COURT_STEPS
  for (let i = 0; i < risers; i++) {
    const z = top - i * tread, h = y * (1 - i / risers)
    b.box('granite', [(s0 + s1) / 2, h - 0.006, z + 0.12], [s1 - s0, 0.014, 0.3], { color: '#5a5f64', omit: 'yxX' })
    b.box('lampGlow', [(s0 + s1) / 2, h - 0.026, z - 0.008], [s1 - s0 - 0.3, 0.016, 0.02], { color: '#ffe4b4', omit: 'Zy' })
    b.quad('lampPool', [[s0, h - y / risers + 0.008, z], [s1, h - y / risers + 0.008, z], [s1, h - y / risers + 0.008, z - 1.3], [s0, h - y / risers + 0.008, z - 1.3]], { uv: [[0, 0.5], [1, 0.5], [1, 1], [0, 1]], color: '#caa86e' })
  }
  tub(b, (MESS_PLANTER.x0 + MESS_PLANTER.x1) / 2, 0, (MESS_PLANTER.z0 + MESS_PLANTER.z1) / 2, MESS_PLANTER.x1 - MESS_PLANTER.x0, MESS_PLANTER.z1 - MESS_PLANTER.z0, 0.6)
  for (const p of WALL_PLANTERS) tub(b, (p.x0 + p.x1) / 2, p.y, (p.z0 + p.z1) / 2, p.x1 - p.x0, p.z1 - p.z0, 0.36)
  // The wall, 8 m by 1.6 m, on its raised kerb.
  b.box('granite', [-16, y + 0.12, 80], [8.5, 0.24, 1.5], { color: GRANITE, omit: 'y', collide: true })
  b.box('stone', [-16, y + 1.04, 80], [8, 1.6, 0.44], { omit: 'y', collide: true, color: '#f6e6c6' })
  b.box('stone', [-16, y + 1.88, 80], [8.12, 0.08, 0.56], { color: '#f6e6c6' })
  for (const [ry, dz] of [[0, 0.225], [Math.PI, -0.225]]) for (const dx of [-3.2, 3.2]) b.at([-16 + dx, y + 1.04, 80 + dz], ry, () => {
    b.quad('paint', [[-0.45, -0.6, 0.004], [0.45, -0.6, 0.004], [0.45, 0.6, 0.004], [-0.45, 0.6, 0.004]], { color: '#4b4a46' })
    b.jali([0, 0, 0.04], 0.9, 1.2, { rim: 0.05, depth: 0.03 })
  })
  b.quiet(() => { for (const dz of [0.224, -0.224]) for (let i = 1; i < 5; i++) b.box('concrete', [-16, y + 0.24 + i * 0.32, 80 + dz], [5.4, 0.012, 0.006], { color: '#b3a88f', omit: 'xX' }) })
}

function courtyard(b: Batch): void {
  const y = COURT_Y
  for (const [x, z] of COURT_TUBS) tub(b, x, y, z, 1.7, 1.7, 0.55)
  for (const [x, z] of FRANGIPANI) tub(b, x, y, z, 2, 2, 0.55)
  for (const r of ALL_COURT_BEDS) tub(b, (r.x0 + r.x1) / 2, y, (r.z0 + r.z1) / 2, r.x1 - r.x0, r.z1 - r.z0)
  northEdge(b)
  pillar(b, PILLAR)
  FLAGS.colors.forEach((c, i) => flag(b, FLAGS.x + i * FLAGS.dx, y + 0.4, FLAGS.z0 + i * FLAGS.step, FLAGS.height - 0.4, c, i))
  // The red letters on white posts, standing in planting behind a long dark planter and read from the court.
  b.at([LETTERS.at[0], y, LETTERS.at[1]], LETTERS.ry, () => {
    const { w, front, back } = LETTERS
    tub(b, 0, 0, (front + back) / 2, w, front - back, 0.5)
    word(b, '#ApproachingRishihood', [0, 1.12, 0], 0.62, { color: '#cf2030', stroke: 0.14, depth: 0.09 })
    b.box('paint', [0, 1.09, -0.02], [w - 0.5, 0.05, 0.05], { color: '#eef0f0' })
    for (let i = 0; i < 6; i++) b.box('paint', [-3.3 + i * 1.32, 0.76, -0.02], [0.06, 0.64, 0.06], { color: '#eef0f0', omit: 'y' })
    b.collider([0, 1, 0], [w, 2, 0.14])
    // Uplighters in the planting, and what they throw on the letters after dark.
    for (const x of [-2.4, 0, 2.4]) b.box('lampGlow', [x, 0.5, 0.5], [0.22, 0.08, 0.12], { omit: 'y' })
    for (const z of [0.07, 0.085]) b.quad('lampPool', [[-4.6, 0.5, z], [4.6, 0.5, z], [4.6, 2.5, z], [-4.6, 2.5, z]], { uv: [[0, 0.1], [1, 0.1], [1, 0.9], [0, 0.9]] })
  })
}

// ---------------------------------------------------------------- lawns

function stoneBench(b: Batch, p: P3, r: number): void {
  b.at(p, r, () => {
    b.box('concrete', [0, 0.42, 0], [1.8, 0.1, 0.46], { color: '#aab0b3', collide: true })
    for (const x of [-0.62, 0.62]) b.box('concrete', [x, 0.19, 0], [0.16, 0.38, 0.38], { color: '#8f9598', omit: 'yY', collide: true })
  })
}
function redBench(b: Batch, p: P3, r: number): void {
  const red = '#b3352f'
  b.at(p, r, () => {
    for (const z of [-0.17, -0.02, 0.13]) b.box('paint', [0, 0.44, z], [1.7, 0.04, 0.12], { color: red })
    for (const y of [0.62, 0.8]) b.box('paint', [0, y, 0.24 + (y - 0.6) * 0.16], [1.7, 0.13, 0.03], { rot: [0.16, 0, 0], color: red })
    for (const x of [-0.68, 0.68]) {
      b.box('paint', [x, 0.21, -0.12], [0.05, 0.42, 0.05], { color: '#3a3d40', omit: 'y' })
      beam(b, 'paint', [x, 0, 0.18], [x, 0.9, 0.29], 0.05, 0.05, { color: '#3a3d40' })
    }
    b.collider([0, 0.23, 0], [1.7, 0.46, 0.42])
    b.collider([0, 0.68, 0.26], [1.7, 0.46, 0.08])
  })
}

const [nx, nz] = NEEM
const RED_BENCHES: [P3, number][] = [[[nx - 3.4, 0, nz + 1.4], Math.PI / 2], [[nx + 1, 0, nz + 3.5], Math.PI], [[nx + 3.4, 0, nz - 0.8], -Math.PI / 2]]
const STONE_BENCHES: [P3, number][] = [[[12, 0, 41.6], Math.PI], [[12, 0, 46.4], 0], [[9.6, 0, 44], -Math.PI / 2], [[14.4, 0, 44], Math.PI / 2], [[24.5, 0, 98], 0]]
const COURT_BENCHES: [P3, number][] = [[[-14, COURT_Y, 82.4], 0], [[-22.4, COURT_Y, 91], -Math.PI / 2], [[-7.4, COURT_Y, 96], Math.PI / 2]]
/** Every outdoor seat, with the way its sitter looks. */
export const SEATS: Seat[] = [
  ...RED_BENCHES.map(([p, heading], i) => ({ id: `neem-${i}`, p: [p[0], 0.46, p[2]] as P3, heading })),
  ...[...STONE_BENCHES, ...COURT_BENCHES].map(([p, heading], i) => ({ id: `stone-${i}`, p: [p[0], p[1] + 0.47, p[2]] as P3, heading })),
]

/** Small thatched shelter on the north garden. */
function gazebo(b: Batch): void {
  const [x, z] = [24.5, 96.6]
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6, px = x + Math.cos(a) * 1.75, pz = z + Math.sin(a) * 1.75
    b.tube('timber', [px, 0, pz], [px, 2.35, pz], 0.06, { seg: 6, color: '#7d5a3c' })
    b.collider([px, 1.2, pz], [0.1, 2.4, 0.1])
  }
  b.tube('concrete', [x, 0, z], [x, 0.05, z], 2.1, { seg: 6, caps: true, color: '#b7b1a5' })
  const thatch = (y0: number, y1: number, r0: number, r1: number, color: string) => b.geometry('earth', new THREE.CylinderGeometry(r1, r0, y1 - y0, 6, 1, true).rotateY(Math.PI / 6), [x, (y0 + y1) / 2, z], { color })
  thatch(2.2, 2.75, 2.5, 1.5, '#cdb27c')
  thatch(2.7, 3.35, 1.62, 0.05, '#c2a56e')
  b.geometry('earth', new THREE.CircleGeometry(2.45, 6).rotateX(Math.PI / 2).rotateY(Math.PI / 6), [x, 2.24, z], { color: '#7d6642' })
}

// ---------------------------------------------------------------- sport

/** Goal with its mouth towards local -z, by the middle of the goal line. */
function goal(b: Batch, nets: Nets, p: P3, ry: number, w: number, h: number, d: number): void {
  const c = Math.cos(ry), s = Math.sin(ry), at = (x: number, y: number, z: number): P3 => [p[0] + x * c + z * s, p[1] + y, p[2] - x * s + z * c]
  const white = '#f1f2f0', bar = (a: P3, e: P3, r = 0.05) => b.tube('paint', a, e, r, { seg: 8, color: white })
  for (const x of [-w / 2, w / 2]) {
    bar(at(x, 0, 0), at(x, h, 0))
    bar(at(x, 0, d), at(x, h * 0.92, d * 0.45), 0.03)
    bar(at(x, h, 0), at(x, h * 0.92, d * 0.45), 0.03)
    bar(at(x, 0.02, 0), at(x, 0.02, d), 0.03)
    nets.panel([at(x, 0, 0), at(x, 0, d), at(x, h * 0.92, d * 0.45), at(x, h, 0)], '#ffffff', 0.12)
    const m = at(x, h / 2, d / 2)
    b.collider([p[0] + x * c, p[1] + h / 2, p[2] - x * s], [0.1, h, 0.1])
    b.collider(m, [0.05, h, d], [0, ry, 0])
  }
  bar(at(-w / 2, h, 0), at(w / 2, h, 0))
  bar(at(-w / 2, 0.02, d), at(w / 2, 0.02, d), 0.03)
  nets.panel([at(-w / 2, 0, d), at(w / 2, 0, d), at(w / 2, h * 0.92, d * 0.45), at(-w / 2, h * 0.92, d * 0.45)], '#ffffff', 0.12)
  nets.panel([at(-w / 2, h, 0), at(w / 2, h, 0), at(w / 2, h * 0.92, d * 0.45), at(-w / 2, h * 0.92, d * 0.45)], '#ffffff', 0.12)
  b.collider(at(0, h / 2, d), [w, h, 0.05], [0, ry, 0])
}

const flat = (b: Batch, mat: MatKey, x0: number, x1: number, z0: number, z1: number, y: number, color?: string) => b.quad(mat, [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], { color })

function volleyball(b: Batch, nets: Nets, [x, z]: P2): void {
  const t = 0.06, w = 4.5, l = 9, y = 0.012
  for (const s of [-1, 1]) {
    flat(b, 'line', x + s * w - t / 2, x + s * w + t / 2, z - l, z + l, y)
    for (const e of [l, 3]) flat(b, 'line', x - w, x + w, z + s * e - t / 2, z + s * e + t / 2, y)
    b.tube('paint', [x + s * 5.2, 0, z], [x + s * 5.2, 2.5, z], 0.06, { seg: 8, caps: true, color: '#f1f2f0' })
    b.collider([x + s * 5.2, 1.25, z], [0.12, 2.5, 0.12])
    b.box('paint', [x + s * 4.75, 1.93, z], [0.05, 1, 0.02], { color: '#f1f2f0' })
  }
  nets.fence([x - 4.75, z], [x + 4.75, z], 1.45, 2.4, '#f4f4f0', 0.1)
  for (const yy of [1.45, 2.41]) b.box('paint', [x, yy, z], [10.4, yy > 2 ? 0.06 : 0.03, 0.02], { color: '#f1f2f0' })
  // The net's lower edge is at chest height: solid, like the real one.
  b.collider([x, 1.9, z], [9.6, 1, 0.06])
}

function hoop(b: Batch, nets: Nets, x: number, z: number, side: 1 | -1): void {
  // `side` +1 is the south end. The board faces the middle of the court.
  const base = z + side * 14.6, board = z + side * 12.8, ring = z + side * 12.425
  b.tube('paint', [x, 0, base], [x, 3.2, base], 0.09, { seg: 10, color: '#3f464c' })
  beam(b, 'paint', [x, 3.15, base], [x, 3.35, board + side * 0.05], 0.12, 0.14, { color: '#3f464c' })
  beam(b, 'paint', [x, 2.3, base], [x, 3.05, board + side * 0.1], 0.06, 0.06, { color: '#3f464c' })
  b.box('paint', [x, 3.42, board], [1.8, 1.05, 0.04], { color: '#f3f4f2' })
  for (const [w, h, y] of [[1.8, 1.05, 3.42], [0.59, 0.45, 3.32]]) for (const k of [-1, 1]) {
    b.box('paint', [x + (k * w) / 2, y, board - side * 0.025], [0.05, h, 0.01], { color: '#c5202e' })
    b.box('paint', [x, y + (k * h) / 2, board - side * 0.025], [w, 0.05, 0.01], { color: '#c5202e' })
  }
  b.geometry('paint', new THREE.TorusGeometry(0.23, 0.016, 5, 18).rotateX(Math.PI / 2), [x, 3.05, ring], { color: '#e8622a' })
  for (let i = 0; i < 6; i++) {
    const p = (a: number, r: number, y: number): P3 => [x + Math.cos(a) * r, y, ring + Math.sin(a) * r], a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2
    nets.panel([p(a0, 0.14, 2.65), p(a1, 0.14, 2.65), p(a1, 0.23, 3.05), p(a0, 0.23, 3.05)], '#ffffff', 0.05)
  }
  b.box('fabric', [x, 0.9, base], [0.3, 1.7, 0.3], { color: '#b3262e', omit: 'y' })
  b.collider([x, 1.7, base], [0.3, 3.4, 0.3])
}

function tennisNet(b: Batch, nets: Nets, [x, z]: P2): void {
  for (const s of [-1, 1]) {
    b.tube('paint', [x + s * 6.4, 0, z], [x + s * 6.4, 1.08, z], 0.045, { seg: 8, caps: true, color: '#20352b' })
    b.collider([x + s * 6.4, 0.55, z], [0.1, 1.1, 0.1])
  }
  nets.fence([x - 6.4, z], [x + 6.4, z], 0.04, 1, '#1d2422', 0.05)
  b.box('paint', [x, 1.0, z], [12.8, 0.07, 0.025], { color: '#f4f4f0' })
  b.box('paint', [x, 0.48, z], [0.06, 0.96, 0.02], { color: '#f4f4f0' })
  b.collider([x, 0.5, z], [12.8, 1, 0.06])
}

/** Gaps in the court fence: walkable openings. */
const COURT_FENCES: [P2, P2, [from: number, to: number][]][] = (() => {
  const { x0, x1, z0, z1 } = COURTS_PAD
  return [
    [[x0, z1], [x0, z0], [[z1 - 36.4, z1 - 33.2], [z1 - 11.8, z1 - 8.6]]],
    [[x0, z0], [x1, z0], []], [[x1, z0], [x1, z1], []], [[x1, z1], [x0, z1], []],
    [[x0, 21.3], [x1, 21.3], [[37.3, 40.5]]],
  ]
})()
/** World positions of the openings on the drive side. */
export const COURT_GATES: P2[] = [[COURTS_PAD.x0, 34.8], [COURTS_PAD.x0, 10.2]]

function courts(b: Batch, nets: Nets): void {
  const H = 4
  for (const [p, q, gaps] of COURT_FENCES) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / len, uz = (q[1] - p[1]) / len
    const at = (t: number): P2 => [p[0] + ux * t, p[1] + uz * t]
    const edges = [0, ...gaps.flat(), len]
    for (let i = 0; i + 1 < edges.length; i += 2) {
      const [s, e] = [edges[i], edges[i + 1]], [a, c] = [at(s), at(e)], n = Math.max(1, Math.round((e - s) / 3))
      nets.fence(a, c, 0.05, H, MESH_GREEN, 0.075)
      for (let k = 0; k <= n; k++) {
        const [x, z] = at(s + ((e - s) * k) / n)
        b.tube('paint', [x, 0, z], [x, H, z], 0.035, { seg: 6, color: POLE })
      }
      for (const y of [0.06, H / 2, H]) beam(b, 'paint', [a[0], y, a[1]], [c[0], y, c[1]], 0.04, 0.04, { color: POLE })
      b.collider([(a[0] + c[0]) / 2, H / 2, (a[1] + c[1]) / 2], [Math.abs(c[0] - a[0]) + 0.08, H, Math.abs(c[1] - a[1]) + 0.08])
    }
    for (const [s, e] of gaps) {
      const [a, c] = [at(s), at(e)]
      nets.fence(a, c, 2.6, H, MESH_GREEN, 0.075)
      for (const y of [2.6, H]) beam(b, 'paint', [a[0], y, a[1]], [c[0], y, c[1]], 0.04, 0.04, { color: POLE })
    }
  }
  for (const [x, z] of BASKETBALL) for (const s of [-1, 1] as const) hoop(b, nets, x, z, s)
  for (const c of TENNIS) tennisNet(b, nets, c)
  // Red and white stepped stand beside the basketball courts.
  for (let i = 0; i < 4; i++) {
    const h = 0.38 * (i + 1), x = 97 + i * 0.68
    for (let k = 0; k < 6; k++) b.box('paint', [x, h / 2, -5.5 + k * 3], [0.68, h, 3], { color: (i + k) % 2 ? '#c8272f' : '#eceae4', omit: 'yX' })
    b.collider([x, h / 2, 2], [0.68, h, 18])
  }
}

/** Two practice lanes in green netting: one concrete strip, one of turf. */
function cricket(b: Batch, nets: Nets): void {
  const x0 = PRACTICE.x0 + 6, z0 = PRACTICE.z0 + 16, L = 21, W = 3.7, H = 3.6, pole = '#2f8a5c'
  flat(b, 'concrete', x0 + 0.6, x0 + W - 0.6, z0 + 0.6, z0 + L, 0.02, '#cfcac0')
  flat(b, 'acrylic', x0 + W + 0.6, x0 + 2 * W - 0.6, z0 + 0.6, z0 + L, 0.02, '#4f8a4a')
  for (let i = 0; i < 3; i++) {
    const x = x0 + i * W
    nets.fence([x, z0], [x, z0 + L], 0, H, pole, 0.06)
    for (let k = 0; k <= 5; k++) b.tube('paint', [x, 0, z0 + (L * k) / 5], [x, H, z0 + (L * k) / 5], 0.035, { seg: 6, color: pole })
    beam(b, 'paint', [x, H, z0], [x, H, z0 + L], 0.03, 0.03, { color: pole })
    b.collider([x, H / 2, z0 + L / 2], [0.08, H, L])
  }
  for (let k = 0; k <= 5; k++) beam(b, 'paint', [x0, H, z0 + (L * k) / 5], [x0 + 2 * W, H, z0 + (L * k) / 5], 0.03, 0.03, { color: pole })
  nets.fence([x0, z0], [x0 + 2 * W, z0], 0, H, pole, 0.06)
  nets.panel([[x0, H, z0], [x0 + 2 * W, H, z0], [x0 + 2 * W, H, z0 + L], [x0, H, z0 + L]], pole, 0.06)
  b.collider([x0 + W, H / 2, z0], [2 * W, H, 0.08])
  for (let i = 0; i < 2; i++) {
    const x = x0 + W * (i + 0.5), z = z0 + 1.6
    for (const d of [-0.11, 0, 0.11]) b.tube('paint', [x + d, 0.02, z], [x + d, 0.73, z], 0.019, { seg: 6, caps: true, color: '#f0c81e' })
    b.box('paint', [x, 0.03, z], [0.32, 0.05, 0.1], { color: '#f0c81e' })
    flat(b, 'line', x - 1.2, x + 1.2, z + 1.17, z + 1.22, 0.03)
    flat(b, 'line', x - 1.2, x + 1.2, z0 + L - 1.6, z0 + L - 1.55, 0.03)
  }
}

/** Tall lamp mast. `towards` is the spot it lights; its pool is a wide soft disc there. */
function floodlight(b: Batch, [x, z]: P2, h: number, towards: P2, pool: number): void {
  const a = Math.atan2(x - towards[0], z - towards[1])
  b.tube('paint', [x, 0, z], [x, h, z], 0.13, { r2: 0.07, seg: 8, color: '#8f969b' })
  b.box('concrete', [x, 0.15, z], [0.5, 0.3, 0.5], { color: '#b9b4aa', omit: 'y' })
  b.collider([x, 2, z], [0.3, 4, 0.3])
  b.at([x, h, z], a, () => {
    b.box('paint', [0, 0, 0], [2, 0.08, 0.08], { color: '#7d8489' })
    for (const dx of [-0.7, 0, 0.7]) {
      b.box('paint', [dx, 0.05, -0.12], [0.5, 0.36, 0.14], { rot: [-0.6, 0, 0], color: '#5d646a' })
      b.box('lampGlow', [dx, 0.005, -0.19], [0.44, 0.3, 0.03], { rot: [-0.6, 0, 0], omit: 'Z' })
    }
  })
  const y = 0.05, [px, pz] = towards, r = pool
  b.quad('lampPool', [[px - r, y, pz + r], [px + r, y, pz + r], [px + r, y, pz - r], [px - r, y, pz - r]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
}
export const FLOODLIGHTS: { p: P2; h: number; to: P2; pool: number }[] = [
  ...[[58.2, -13], [78, -13.1], [100.7, -13]].map(([x, z], i) => ({ p: [x, z] as P2, h: 11, to: [69 + i * 9, 3] as P2, pool: 13 })),
  ...[[58.4, 58.1], [78, 58.2], [100.7, 58.1]].map(([x, z], i) => ({ p: [x, z] as P2, h: 11, to: [68.75 + i * 9, 39] as P2, pool: 13 })),
  ...[[-39.5, -161.6], [50, -161.6], [-39.5, -104.2], [50, -104.2]].map(([x, z]) => ({ p: [x, z] as P2, h: 14, to: [FOOTBALL[0] + Math.sign(x - FOOTBALL[0]) * 21, FOOTBALL[1] + Math.sign(z - FOOTBALL[1]) * 12] as P2, pool: 25 })),
  { p: [-7.6, 14.5], h: 9, to: [-13.6, 14.5], pool: 11 },
]

function sports(b: Batch, nets: Nets): void {
  courts(b, nets)
  const [fx, fz] = FOOTBALL
  goal(b, nets, [fx - 40, 0, fz], -Math.PI / 2, 5, 2.1, 1.6)
  goal(b, nets, [fx + 40, 0, fz], Math.PI / 2, 5, 2.1, 1.6)
  // Small goals on the practice lawn by the sandy patch.
  goal(b, nets, [81, 0, 63.5], Math.PI, 3, 1.9, 1.1)
  goal(b, nets, [81, 0, 90.5], 0, 3, 1.9, 1.1)
  // The worn pitch on the lawn.
  for (const s of [-1, 1]) goal(b, nets, [(PITCH.x0 + PITCH.x1) / 2 + s * (PITCH.x1 - PITCH.x0) / 2, 0, (PITCH.z0 + PITCH.z1) / 2], (s * Math.PI) / 2, 3, 2, 1.1)
  for (const v of VOLLEYBALL) volleyball(b, nets, v)
  cricket(b, nets)
  for (const f of FLOODLIGHTS) floodlight(b, f.p, f.h, f.to, f.pool)
}

// ---------------------------------------------------------------- car park

function parking(b: Batch): void {
  // A soft dark patch stands in for each car's shadow.
  for (const { p: [x, , z] } of cars()) flat(b, 'asphalt', x - 0.95, x + 0.95, z - 2.05, z + 2.05, 0.02, '#6f6d6b')
  for (const { z } of PARKING_ROWS) for (let i = 0; i <= BAYS; i++) flat(b, 'line', bayX(i) - BAY / 2 - 0.05, bayX(i) - BAY / 2 + 0.05, z - 2.4, z + 2.4, 0.012)
}

/** Everything that stands on the campus grounds, apart from walls and plants. */
export function buildStructures(b: Batch, nets: Nets): void {
  canopy(b)
  fountain(b)
  courtyard(b)
  gazebo(b)
  for (const [p, r] of RED_BENCHES) redBench(b, p, r)
  for (const [p, r] of [...STONE_BENCHES, ...COURT_BENCHES]) stoneBench(b, p, r)
  sports(b, nets)
  parking(b)
  // The old stone roller on the lawn.
  b.tube('concrete', [8, 0.42, 22], [9.5, 0.42, 22.4], 0.42, { seg: 18, caps: true, color: '#a9a498' })
  b.collider([8.75, 0.42, 22.2], [1.5, 0.84, 0.8], [0, -0.26, 0])
  for (const [x, y, z, r] of [[-21.4, COURT_Y, 88.4, 0], [41.4, 0, 156.6, 0], [21.6, 0, 40, 0], [56.6, 0, -23, 0], [-36.6, 0, 70, 0], [40.6, 0, 166.4, 0]] as const) putProp(b, 'dustbin', [x, y, z], r)
}

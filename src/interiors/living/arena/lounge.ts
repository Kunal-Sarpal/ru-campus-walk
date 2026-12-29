import * as THREE from 'three'
import { beam, putProp, rng, slab } from '../../../kit'
import type { P3 } from '../../../types'
import * as F from '../common/furniture'
import type { Scenery } from '../common/scenery'
import { ceiling, floor, skirtX, wallX, wallZ, washX, washZ } from '../common/walls'
import { E, FLOOR, KERB, RED, S, W, WHITE, bin, frosted, hoseReel, leaf, patches } from './common'
import { GYM_DOOR, LOUNGE, LOUNGE_WAY, ROOM_CEILING, SQUASH, SQUASH_WAY, UPPER, WALL_GYM, WALL_LOUNGE, WALL_SQUASH, WALL_X, Y1 } from './plan'

const WOODEN = '#c9a06a', H = ROOM_CEILING - Y1

/** One module of the wall panels: corners as fractions of its width and height, anticlockwise. */
const TEAL = '#3f8296', TAN = '#c89a68', ORANGE = '#e8893a', MUSTARD = '#f0bd1c', CHALK = '#f1ede3', GREY = '#474c50'
const PANELS: [color: string, corners: [number, number][]][] = [
  [MUSTARD, [[0, 1], [0, 0.6], [0.25, 0.45], [0.3, 1]]], [CHALK, [[0, 0.6], [0, 0.25], [0.25, 0.45]]],
  [TAN, [[0, 0.25], [0, 0], [0.35, 0], [0.25, 0.45]]], [TEAL, [[0.25, 0.45], [0.35, 0], [0.52, 0.55]]],
  [ORANGE, [[0.25, 0.45], [0.52, 0.55], [0.62, 1], [0.3, 1]]], [CHALK, [[0.35, 0], [0.7, 0], [0.78, 0.35], [0.52, 0.55]]],
  [TEAL, [[0.52, 0.55], [0.78, 0.35], [0.8, 1], [0.62, 1]]], [ORANGE, [[0.7, 0], [1, 0], [1, 0.45], [0.78, 0.35]]],
  [TAN, [[0.78, 0.35], [1, 0.45], [1, 0.75]]], [GREY, [[0.78, 0.35], [1, 0.75], [1, 1], [0.8, 1]]],
]
/** Large angular panels with thin timber battens between them. Local x runs along the wall, +z into the room. */
function panelWall(s: Scenery, w: number, h: number) {
  const n = Math.max(1, Math.round(w / 4.2)), one = w / n, seen = new Set<string>()
  for (let m = 0; m < n; m++) PANELS.forEach(([color, corners], k) => {
    const flip = m % 2 === 1, at = corners.map(([x, y]): [number, number] => [-w / 2 + (m + (flip ? 1 - x : x)) * one, y * h])
    if (flip) at.reverse()
    // The colours move on by a few places from module to module, so nothing repeats side by side.
    const c = m ? PANELS[(k * 3 + m * 4) % PANELS.length][0] : color, z = 0.03 + ((k * 7 + m) % 3) * 0.008
    const [a, b, d, e] = [at[0], at[1], at[2], at[3] ?? at[2]].map(([x, y]): P3 => [x, y, z])
    s.quad('fabric', [a, b, d, e], { color: c })
    at.forEach((p, i) => {
      const q = at[(i + 1) % at.length], key = [p, q].map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).sort().join()
      if (seen.has(key)) return
      seen.add(key)
      beam(s, 'timber', [p[0], p[1], 0.035], [q[0], q[1], 0.035], 0.05, 0.045, { color: WOODEN })
    })
  })
}

function tableTennis(s: Scenery, p: P3) {
  s.at(p, 0, () => {
    const l = 2.74, w = 1.525, y = 0.76
    s.box('paint', [0, y - 0.013, 0], [l, 0.026, w], { color: '#1f5fa8' })
    for (const x of [-1, 1]) s.box('paint', [x * (l / 2 - 0.01), y + 0.001, 0], [0.02, 0.002, w], { color: '#ffffff', omit: 'y' })
    for (const z of [-1, 1]) s.box('paint', [0, y + 0.001, z * (w / 2 - 0.01)], [l, 0.002, 0.02], { color: '#ffffff', omit: 'y' })
    s.box('paint', [0, y + 0.001, 0], [l, 0.002, 0.006], { color: '#ffffff', omit: 'y' })
    s.box('paint', [0, y + 0.075, 0], [0.01, 0.13, w + 0.3], { color: '#20262c' })
    s.box('paint', [0, y + 0.147, 0], [0.014, 0.014, w + 0.3], { color: '#ffffff' })
    s.box('paint', [0, y - 0.05, 0], [l - 0.04, 0.05, w - 0.04], { color: '#c5202b', omit: 'Y' })
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        s.box('paint', [x * 1.22, y / 2, z * 0.6], [0.05, y - 0.06, 0.05], { color: '#1f2226', omit: 'yY' })
        s.box('paint', [x * 0.3, y / 2 + 0.06, z * 0.45], [0.045, y - 0.2, 0.045], { color: '#c5202b', omit: 'yY' })
        s.tube('paint', [x * 0.3, 0.05, z * 0.62 - 0.012], [x * 0.3, 0.05, z * 0.62 + 0.012], 0.05, { seg: 10, caps: true, color: '#d9dcdd' })
      }
      s.box('paint', [x * 0.3, 0.14, 0], [0.07, 0.06, 1.3], { color: '#c5202b' })
      s.box('paint', [x * 0.76, 0.3, 0], [0.92, 0.035, 0.035], { color: '#c5202b' })
    }
    for (const [x, z, a, c] of [[-0.95, 0.32, 0.5, RED], [0.98, -0.3, -2.2, '#22262a']] as const) s.at([x, y + 0.012, z], a, () => {
      s.tube('paint', [0, 0, 0], [0, 0.012, 0], 0.078, { seg: 16, caps: true, color: c })
      s.box('timber', [0, 0.006, 0.12], [0.03, 0.02, 0.1], { color: WOODEN })
    })
    s.tube('paint', [0.3, y + 0.001, 0.22], [0.3, y + 0.04, 0.22], 0.012, { r2: 0.02, seg: 8, caps: true, color: '#ffffff' })
    s.collider([0, 0.4, 0], [l, 0.8, w])
    s.shade([0, 0.006, 0], l, w, { soft: 0.5, k: 0.42 })
  })
}

function poolTable(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    const l = 2.5, w = 1.4, y = 0.8
    s.box('timber', [0, y - 0.12, 0], [l, 0.22, w], { color: '#33190f' })
    s.box('fabric', [0, y - 0.004, 0], [l - 0.2, 0.012, w - 0.2], { color: '#35b52f', omit: 'y' })
    for (const z of [-1, 1]) s.box('timber', [0, y + 0.02, z * (w / 2 - 0.055)], [l, 0.06, 0.11], { color: '#3b1f13' })
    for (const x of [-1, 1]) s.box('timber', [x * (l / 2 - 0.055), y + 0.02, 0], [0.11, 0.06, w - 0.2], { color: '#3b1f13' })
    for (const x of [-1, 0, 1]) for (const z of [-1, 1]) s.tube('paint', [x * (l / 2 - 0.11), y + 0.004, z * (w / 2 - 0.11)], [x * (l / 2 - 0.11), y + 0.052, z * (w / 2 - 0.11)], 0.062, { seg: 12, caps: true, color: '#121416' })
    for (const x of [-1, 1]) for (const z of [-1, 1]) s.box('timber', [x * (l / 2 - 0.2), 0.34, z * (w / 2 - 0.2)], [0.2, 0.68, 0.2], { color: '#2a150d', omit: 'yY' })
    const c = ['#e2b23b', '#1f5fa8', '#c22a30', '#6b3a8f', '#e2702c', '#1f7a45', '#7a1f2a', '#16181a', '#e2b23b', '#1f5fa8']
    let k = 0
    for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) ball(s, [0.5 + i * 0.054, y + 0.03, (j - i / 2) * 0.062], c[k++])
    ball(s, [-0.62, y + 0.03, 0.05], '#fbfaf4')
    s.tube('timber', [-1.55, y + 0.12, 0.3], [-0.7, y + 0.05, 0.07], 0.013, { r2: 0.006, seg: 6, caps: true, color: '#d8b684' })
    s.collider([0, 0.43, 0], [l, 0.86, w])
    s.shade([0, 0.006, 0], l, w, { soft: 0.5, k: 0.48 })
  })
  s.glow([p[0], p[1] + 0.806, p[2]], r ? 0.6 : 1.6, r ? 1.6 : 0.6, { soft: 0.4, k: 0.35 })
}
const ball = (s: Scenery, [x, y, z]: P3, color: string) => {
  s.tube('gloss', [x, y - 0.026, z], [x, y, z], 0.012, { r2: 0.028, seg: 8, color })
  s.tube('gloss', [x, y, z], [x, y + 0.026, z], 0.028, { r2: 0.01, seg: 8, caps: true, color })
}

function football(s: Scenery, p: P3, r: number, team: [string, string]) {
  s.at(p, r, () => {
    const y = 0.88
    s.box('timber', [0, y - 0.18, 0], [1.4, 0.03, 0.72], { color: '#2f8a4a' })
    for (const z of [-1, 1]) s.box('timber', [0, y - 0.1, z * 0.375], [1.46, 0.3, 0.03], { color: '#4a1f1a' })
    for (const x of [-1, 1]) {
      s.box('timber', [x * 0.715, y - 0.1, 0], [0.03, 0.3, 0.72], { color: '#4a1f1a' })
      s.box('paint', [x * 0.698, y - 0.115, 0], [0.006, 0.1, 0.22], { color: '#17191b' })
      for (const z of [-1, 1]) s.box('paint', [x * 0.6, 0.31, z * 0.3], [0.08, 0.64, 0.08], { color: '#22262a', omit: 'yY' })
    }
    s.box('paint', [0, y - 0.163, 0], [0.012, 0.004, 0.7], { color: '#ffffff' })
    for (let i = 0; i < 8; i++) {
      const x = -0.59 + i * 0.169, side = [0, 0, 1, 0, 1, 0, 1, 1][i], n = [1, 2, 3, 5, 5, 3, 2, 1][i], dir = side ? 1 : -1
      s.tube('chrome', [x, y, -0.52], [x, y, 0.52], 0.008, { seg: 6 })
      s.tube('paint', [x, y, dir * 0.52], [x, y, dir * 0.63], 0.018, { seg: 8, caps: true, color: '#22262a' })
      for (let k = 0; k < n; k++) {
        const z = (k - (n - 1) / 2) * (0.6 / Math.max(n, 2))
        s.box('plastic', [x, y - 0.035, z], [0.022, 0.13, 0.034], { color: team[side] })
        s.box('plastic', [x, y + 0.045, z], [0.024, 0.03, 0.024], { color: '#d9a77c' })
      }
    }
    s.collider([0, 0.5, 0], [1.46, 1, 0.8])
    s.shade([0, 0.006, 0], 1.4, 0.72, { soft: 0.4, k: 0.42 })
  })
}

function carromTable(s: Scenery, p: P3) {
  s.at(p, 0, () => {
    s.box('timber', [0, 0.7, 0], [0.82, 0.05, 0.82], { color: '#5a3420' })
    s.artFlat('carrom', [0, 0.727, 0], 0.76, 0.76)
    for (const x of [-1, 1]) for (const z of [-1, 1]) s.box('timber', [x * 0.3, 0.34, z * 0.3], [0.05, 0.68, 0.05], { color: '#5a3420', omit: 'yY' })
    s.collider([0, 0.36, 0], [0.82, 0.72, 0.82])
    s.shade([0, 0.006, 0], 0.7, 0.7, { soft: 0.35, k: 0.4 })
    // Black rubber edge, and pieces where a game was left.
    for (const q of [-1, 1]) {
      s.box('paint', [q * 0.42, 0.72, 0], [0.09, 0.05, 0.93], { color: '#17191b' })
      s.box('paint', [0, 0.72, q * 0.42], [0.75, 0.05, 0.09], { color: '#17191b' })
    }
    const q = rng(6)
    for (let i = 0; i < 15; i++) {
      const x = (q() - 0.5) * 0.6, z = (q() - 0.5) * 0.6
      s.tube('paint', [x, 0.728, z], [x, 0.737, z], 0.016, { seg: 9, caps: true, color: i ? (i % 2 ? '#22262a' : '#c98a58') : '#c22a4a' })
    }
  })
}

/** Steel-framed visitor chair with a grey shell. Faces local -z. */
function visitor(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.box('fabric', [0, 0.45, 0], [0.46, 0.05, 0.44], { color: '#7f878c' })
    s.box('fabric', [0, 0.74, 0.22], [0.46, 0.34, 0.04], { rot: [0.12, 0, 0], color: '#7f878c' })
    for (const x of [-0.23, 0.23]) {
      s.tube('chrome', [x, 0.02, -0.24], [x, 0.02, 0.22], 0.012, { seg: 5 })
      s.tube('chrome', [x, 0.02, -0.24], [x, 0.44, -0.2], 0.012, { seg: 5 })
      s.tube('chrome', [x, 0.44, -0.2], [x, 0.44, 0.2], 0.012, { seg: 5 })
      s.tube('chrome', [x, 0.44, 0.2], [x, 0.9, 0.25], 0.012, { seg: 5 })
    }
    s.collider([0, 0.24, 0], [0.46, 0.48, 0.46])
    s.shade([0, 0.006, 0], 0.42, 0.42, { soft: 0.2, k: 0.35 })
  })
}
const CARROM: P3 = [66.3, Y1, -31.6], CHESS: P3 = [69.7, Y1, -31.6]
export const LOUNGE_SEATS: { p: P3; r: number }[] = [
  ...[0, 1, 2, 3].map((i) => ({ p: [CARROM[0] + Math.sin((i * Math.PI) / 2) * 0.86, Y1, CARROM[2] + Math.cos((i * Math.PI) / 2) * 0.86] as P3, r: (i * Math.PI) / 2 })),
  { p: [CHESS[0] - 1, Y1, CHESS[2]], r: E }, { p: [CHESS[0] + 1, Y1, CHESS[2]], r: W },
  { p: [65.3, Y1, -39.6], r: E }, { p: [65.3, Y1, -38.6], r: E + 0.15 }, { p: [65.3, Y1, -26.8], r: E }, { p: [65.3, Y1, -23.6], r: E },
]
function chess(s: Scenery, [x, y, z]: P3) {
  s.box('paint', [x, y + 0.74, z], [1.25, 0.03, 0.75], { color: '#c5202b' })
  for (const a of [-0.57, 0.57]) for (const b of [-0.32, 0.32]) s.box('paint', [x + a, y + 0.36, z + b], [0.045, 0.73, 0.045], { color: '#f1ede3', omit: 'yY' })
  s.collider([x, y + 0.38, z], [1.25, 0.76, 0.75])
  s.shade([x, y + 0.006, z], 1.1, 0.65, { soft: 0.3, k: 0.4 })
  s.box('timber', [x, y + 0.767, z], [0.5, 0.024, 0.5], { color: '#d8b684' })
  s.artFlat('chess', [x, y + 0.781, z], 0.44, 0.44, W)
  for (let i = 0; i < 8; i++) for (const [row, c] of [[0, '#f3e6cb'], [1, '#f3e6cb'], [6, '#4a2414'], [7, '#4a2414']] as const) {
    const u = (row - 3.5) * 0.054, v = (i - 3.5) * 0.054, h = row === 0 || row === 7 ? 0.05 + ((i * 3) % 4) * 0.008 : 0.034
    s.tube('paint', [x + u, y + 0.78, z + v], [x + u, y + 0.78 + h, z + v], 0.015, { r2: 0.007, seg: 6, caps: true, color: c })
  }
}

// ---------------------------------------------------------------- first floor lobby

export function buildUpper(s: Scenery) {
  const { x0, x1, z0, z1 } = UPPER
  floor(s, { x0: WALL_LOUNGE, x1: WALL_X, z0: WALL_GYM, z1: WALL_SQUASH }, Y1, 'granite', { color: FLOOR, ao: false })
  patches(s, { x0: x0 + 0.2, x1, z0: z0 + 0.2, z1: z1 - 0.1 }, Y1 + 0.002, 4021)
  s.corners([(x0 + x1) / 2, Y1 + 0.005, (z0 + z1) / 2], x1 - x0, z1 - z0, { soft: 0.6, k: 0.28 })
  ceiling(s, { x0: WALL_LOUNGE, x1: WALL_X, z0: WALL_GYM, z1: WALL_SQUASH }, ROOM_CEILING, { color: '#e4e4e0' })
  for (const x of [74.4, 79.9]) s.box('plaster', [x, ROOM_CEILING - 0.25, (z0 + z1) / 2], [0.4, 0.5, z1 - z0], { color: '#eeeeea', omit: 'Y' })
  s.box('plaster', [(x0 + x1) / 2, ROOM_CEILING - 0.2, z1 - 0.35], [x1 - x0, 0.4, 0.4], { color: '#eeeeea', omit: 'Y' })
  // Red water pipe and a cable tray under the ceiling, as nobody hid them.
  s.tube('gloss', [x0, ROOM_CEILING - 0.62, -38.9], [x1, ROOM_CEILING - 0.62, -38.9], 0.045, { seg: 8, color: '#c5141d' })
  s.box('paint', [(x0 + x1) / 2, ROOM_CEILING - 0.72, -33.6], [x1 - x0, 0.05, 0.3], { color: '#8d9296' })
  for (const [x, z] of [[73, -34.6], [73, -38], [77.2, -34.6], [77.2, -38], [81.5, -34.8], [81.5, -37.6]]) {
    s.box('light', [x, ROOM_CEILING - 0.03, z], [1.2, 0.03, 0.12], { omit: 'Y' })
    s.glow([x, Y1 + 0.008, z], 1.4, 0.9, { soft: 1.4, k: 0.38 })
  }

  // Lounge front: a dark frame with a frosted band and an open way in.
  const way = LOUNGE_WAY, a = way.z - way.w / 2, b = way.z + way.w / 2, top = 3.1
  for (const [p, q, n] of [[WALL_GYM + 0.1, a, 2], [b, -32.45, 2]] as const) frosted(s, [WALL_LOUNGE, Y1, (p + q) / 2], W, q - p, top, { cols: n, kerb: 0.1, frost: [0.95, 1.5] })
  frosted(s, [WALL_LOUNGE, Y1 + way.h, way.z], W, way.w, top - way.h, { cols: 2, frost: [0, 0.001] })
  wallX(s, WALL_LOUNGE, WALL_GYM + 0.1, -32.45, { y: Y1 + top, h: H - top, t: 0.2, color: WHITE })
  for (const [z, q] of [[a, 1], [b, -1]] as const) leaf(s, [WALL_LOUNGE - 0.1, Y1, z], q > 0 ? S - 0.1 : S + 0.1, 1.3, 2.5, { frost: [0.95, 1.5] })
  F.plaque(s, 'lounge', [WALL_LOUNGE + 0.1, Y1 + 3.45, way.z], E, 1.7, 0.3, 0.3)
  // The wall between lounge and squash court runs on south from a white pier.
  wallX(s, WALL_LOUNGE, -32.45, SQUASH.z1, { y: Y1, h: H, t: 0.2, color: WHITE })
  wallZ(s, WALL_SQUASH, WALL_LOUNGE, 72.55, { y: Y1, h: H, t: 0.12, color: WHITE })
  F.waterCooler(s, [72.2, Y1, WALL_SQUASH - 0.3], 0)
  s.box('chrome', [72.62, Y1 + 0.16, WALL_SQUASH - 0.3], [0.2, 0.32, 0.2], { color: '#cfe3ea' })

  // Gym front: clear glass round the corner, with its door.
  const g = GYM_DOOR, d0 = g.x - g.w / 2, d1 = g.x + g.w / 2, corner = 77.6
  const steel = '#9aa3a6', clear = (x: number, z: number, r: number, w: number, n: number) => frosted(s, [x, Y1, z], r, w, 3.1, { cols: n, frost: [0.95, 1.7], color: steel, frame: 0.03 })
  clear((g.glass + d0) / 2, WALL_GYM, 0, d0 - g.glass, 2)
  clear((d1 + corner) / 2, WALL_GYM, 0, corner - d1, 1)
  clear(corner, WALL_GYM - 0.5, W, 1, 1)
  frosted(s, [g.x, Y1 + g.h, WALL_GYM], 0, g.w, 3.1 - g.h, { cols: 1, frost: [0, 0.001], color: steel, frame: 0.03 })
  for (const q of [-1, 1]) leaf(s, [g.x + q * (g.w / 2 - 0.03), Y1, WALL_GYM - 0.05], q > 0 ? S - 1.72 : 1.72, g.w / 2 - 0.05, g.h - 0.06, { frost: [0.95, 1.7], color: steel, frame: 0.03 })
  wallZ(s, WALL_GYM, g.glass, corner + 0.05, { y: Y1 + 3.1, h: H - 3.1, t: 0.2, color: WHITE })
  wallX(s, corner, WALL_GYM - 1, WALL_GYM, { y: Y1 + 3.1, h: H - 3.1, t: 0.1, color: WHITE })
  F.plaque(s, 'gym', [g.x, Y1 + 3.42, WALL_GYM + 0.1], S, 1.3, 0.27, 0.3)
  s.box('granite', [(g.glass + d0) / 2, Y1 + 0.03, WALL_GYM], [d0 - g.glass, 0.06, 0.12], { color: KERB, omit: 'y' })

  // Hall side: wash of light, the stair's hose reel and a blue bin.
  washX(s, WALL_X - 0.1, z0, z1, Y1 + 3.1, H - 3.1, -1, 0.2)
  hoseReel(s, [WALL_X - 0.1, Y1, -31.15], W, H)
  bin(s, [82.7, Y1, -30.2], '#2468c8')
  skirtX(s, WALL_X - 0.1, -32.2, -28, Y1, -1, KERB)
  skirtX(s, 78.25, -31.9, -28, Y1, 1, KERB)
  washX(s, WALL_X - 0.1, -32.2, -28, Y1, H, -1, 0.3)
  washX(s, 78.25, -31.9, -28, Y1, H, 1, 0.3)
  buildSquash(s)
}

/** Court behind clear glass. The front wall is the building's south wall. */
function buildSquash(s: Scenery) {
  const { x0, x1, z0, z1 } = SQUASH, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, red = '#c5202b'
  slab(s, { x: [WALL_LOUNGE, 78.1], z: [WALL_SQUASH, z1], y: Y1, material: 'timber', color: '#e3cba0' })
  ceiling(s, { x0: WALL_LOUNGE, x1: 78.1, z0: WALL_SQUASH, z1 }, ROOM_CEILING, { color: '#efefeb' })
  s.corners([mx, Y1 + 0.004, mz], w, d, { soft: 0.7, k: 0.28 })
  s.box('gloss', [x0 + 0.03, Y1 + H / 2, mz], [0.06, H, d], { color: '#fbfaf6', omit: 'xyYzZ' })
  s.box('gloss', [x1 - 0.03, Y1 + H / 2, mz], [0.06, H, d], { color: '#fbfaf6', omit: 'XyYzZ' })
  s.box('gloss', [mx, Y1 + H / 2, z1 - 0.03], [w, H, 0.06], { color: '#fbfaf6', omit: 'ZyYxX', collide: true })
  // Glass back wall in clamped panes, a door in the middle, open above.
  const q = SQUASH_WAY, a = q.x - q.w / 2, b = q.x + q.w / 2, tall = 2.75, clamp = '#6b7378'
  for (const [p, r, n] of [[72.55, a, 1], [b, x1, 2]] as const) {
    frosted(s, [(p + r) / 2, Y1, WALL_SQUASH], 0, r - p, tall, { cols: n, frost: [0, 0.001], color: '#a9b7b8', frame: 0.018 })
    for (const y of [0.35, 1.35, 2.35]) for (let i = 0; i <= n; i++) s.box('gloss', [Math.min(r - 0.05, Math.max(p + 0.05, p + ((r - p) * i) / n)), Y1 + y, WALL_SQUASH], [0.1, 0.05, 0.05], { color: clamp })
  }
  s.box('chrome', [(72.55 + x1) / 2, Y1 + tall, WALL_SQUASH], [x1 - 72.55, 0.04, 0.05])
  s.collider([mx, Y1 + (H + tall) / 2, WALL_SQUASH], [w, H - tall, 0.08])
  s.collider([q.x, Y1 + (q.h + tall) / 2, WALL_SQUASH], [q.w, tall - q.h, 0.08])
  frosted(s, [q.x, Y1 + q.h, WALL_SQUASH], 0, q.w, tall - q.h, { cols: 1, frost: [0, 0.001], color: '#a9b7b8', frame: 0.018 })
  leaf(s, [b - 0.02, Y1, WALL_SQUASH - 0.05], S + 1.6, q.w - 0.08, q.h - 0.04, { frost: null, color: '#a9b7b8', frame: 0.018 })
  F.plaque(s, 'squash', [72.13, Y1 + 2.3, WALL_SQUASH - 0.06], 0, 0.72, 0.15, 0.3)

  // Out line sloping down the side walls, then the front wall's three lines and the tin.
  const line = (p: P3, size: P3, rot?: P3) => s.box('paint', p, size, { color: red, rot })
  for (const [x, k] of [[x0 + 0.062, 1], [x1 - 0.062, -1]] as const) {
    const y0 = 2.13, y1 = 3.75, run = Math.hypot(d, y1 - y0)
    line([x + k * 0.002, Y1 + (y0 + y1) / 2, mz], [0.004, 0.05, run], [-Math.atan2(y1 - y0, d), 0, 0])
  }
  const front = z1 - 0.062
  for (const y of [1.8, 3.75]) line([mx, Y1 + y, front], [w - 0.12, 0.05, 0.004])
  s.box('paint', [mx, Y1 + 0.22, front], [w - 0.12, 0.44, 0.03], { color: '#d5d9db', omit: 'Zy' })
  line([mx, Y1 + 0.46, front], [w - 0.12, 0.05, 0.035])
  const y = Y1 + 0.006, flat = (p: number, r: number, c: number, e: number) => s.quad('line', [[p, y, e], [r, y, e], [r, y, c], [p, y, c]], { color: red })
  const short = z1 - 5.44
  flat(x0, x1, short, short + 0.05)
  flat(mx - 0.025, mx + 0.025, z0, short)
  for (const k of [0, 1]) {
    const p = k ? x1 - 1.6 : x0
    flat(p, p + 1.6, short - 1.65, short - 1.6)
    flat(k ? p : p + 1.55, k ? p + 0.05 : p + 1.6, short - 1.6, short)
  }
  for (const x of [73.6, 76.3]) for (const z of [-30, -27, -24]) {
    s.box('light', [x, ROOM_CEILING - 0.03, z], [0.28, 0.03, 1.5], { omit: 'Y' })
    s.glow([x, Y1 + 0.008, z], 0.6, 1.4, { soft: 1.2, k: 0.28 })
  }
  s.glow([mx, Y1 + 2.4, z1 - 0.068], 4, 1.6, { rot: [0, S, 0], soft: 1.2, k: 0.25 })
  s.geometry('paint', new THREE.SphereGeometry(0.022, 8, 6), [74.1, Y1 + 0.022, -26.4], { color: '#17191b' })
}

// ---------------------------------------------------------------- Learners Lounge

export function buildLounge(s: Scenery) {
  const { x0, x1, z0, z1 } = LOUNGE, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2
  slab(s, { x: [x0, WALL_LOUNGE], z: [WALL_GYM, z1], y: Y1, material: 'timber', color: '#b07c52' })
  s.corners([mx, Y1 + 0.004, mz], x1 - x0, z1 - z0, { soft: 0.8, k: 0.3 })
  ceiling(s, { x0, x1: WALL_LOUNGE, z0: WALL_GYM, z1 }, ROOM_CEILING, { color: '#2a2d30', ao: false })

  // North wall and the solid part of the east wall carry the angular panels.
  s.at([mx, Y1 + 0.1, z0], 0, () => panelWall(s, x1 - x0 - 0.1, 3.75))
  const e0 = -32.2, len = z1 - e0 - 0.1
  s.at([x1, Y1 + 0.1, (e0 + z1) / 2], E, () => panelWall(s, len, 3.75))
  s.box('paint', [mx, Y1 + 0.05, z0 + 0.02], [x1 - x0, 0.1, 0.04], { color: '#f1ede3', omit: 'zy' })
  s.box('paint', [x1 - 0.02, Y1 + 0.05, (e0 + z1) / 2], [0.04, 0.1, len], { color: '#f1ede3', omit: 'Xy' })
  washX(s, x1 - 0.06, e0, z1, Y1, H, -1, 0.25)
  washZ(s, z0 + 0.06, x0, x1, Y1, H, 1, 0.25)

  // South wall: dark piers between three tall windows. West wall: the building's own glass, with a deep white sill.
  const pier = (a: number, b: number) => s.box('plaster', [(a + b) / 2, Y1 + H / 2, z1 - 0.06], [b - a, H, 0.12], { color: '#33373b', omit: 'ZyY' })
  pier(x0, 65.35)
  pier(66.75, 67.45)
  pier(68.85, 69.5)
  pier(70.9, x1)
  s.box('plaster', [mx, Y1 + 0.4, z1 - 0.05], [x1 - x0, 0.8, 0.1], { color: '#33373b', omit: 'ZyxX' })
  s.box('plaster', [mx, Y1 + 3.65, z1 - 0.05], [x1 - x0, 0.8, 0.1], { color: '#33373b', omit: 'ZYxX' })
  s.box('paint', [x0 + 0.06, Y1 + 0.15, mz], [0.12, 0.3, z1 - z0], { color: '#f3f2ee', omit: 'xyzZ' })
  for (const z of [-38, -34, -30, -26]) s.glow([x0 + 2, Y1 + 0.009, z], 2, 1.6, { soft: 0.8, k: 0.6, when: 'day', color: '#fff4e0' })
  for (const x of [66, 68.2, 70.2]) s.glow([x, Y1 + 0.009, z1 - 1.5], 0.6, 1.3, { soft: 0.5, k: 0.45, when: 'day', color: '#fff4e0' })

  football(s, [66.6, Y1, -39.1], W, ['#e9b52b', '#f4f4f0'])
  football(s, [69.6, Y1, -39.3], 0.1, [RED, '#1f5fa8'])
  poolTable(s, [67.7, Y1, -35.7], W)
  carromTable(s, CARROM)
  chess(s, CHESS)
  tableTennis(s, [67.9, Y1, -28.3])
  tableTennis(s, [67.9, Y1, -25])
  for (const { p, r } of LOUNGE_SEATS) visitor(s, p, r)
  bin(s, [71.2, Y1, -34.3], '#2b2f34')

  // Silver duct with grilles down the room, and coloured discs hung at many heights.
  const dx = 70.3, dy = ROOM_CEILING - 0.38
  s.box('chrome', [dx, dy, mz], [0.6, 0.36, z1 - z0 - 0.4], { omit: 'zZ' })
  for (let z = z0 + 0.8; z < z1; z += 1.25) s.box('chrome', [dx, dy, z], [0.64, 0.4, 0.05], { color: '#a9afb3' })
  for (const z of [-38.6, -33.5, -28.5, -24]) s.box('paint', [dx, dy - 0.19, z], [0.4, 0.02, 0.5], { color: '#6d7377' })
  const r = rng(5)
  for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) {
    const x = x0 + 1 + i * 2.3 + (j % 2) * 0.7, z = z0 + 1.2 + j * 2.32 + (i % 2) * 0.7, rad = 0.45 + r() * 0.42, y = ROOM_CEILING - 0.72 - r() * 0.3
    if (x > x1 - 0.5) continue
    const blue = (i + j * 2) % 4 === 1, lit = !blue && (i + j) % 2 === 0
    s.tube('fabric', [x, y, z], [x, y + 0.055, z], rad, { seg: 26, caps: true, color: blue ? '#2b4f9e' : i % 2 ? '#eea52e' : '#f0b52e' })
    if (lit) s.tube('light', [x, y - 0.012, z], [x, y, z], 0.13, { seg: 14, caps: true })
    s.tube('paint', [x, y + 0.055, z], [x, ROOM_CEILING, z], 0.006, { seg: 4, color: '#5b6165' })
    if (lit) s.glow([x, Y1 + 0.007, z], 0.8, 0.8, { soft: 1.3, k: 0.3 })
  }
  putProp(s, 'ceilingFan', [66.4, ROOM_CEILING, -33.6], 0)
}

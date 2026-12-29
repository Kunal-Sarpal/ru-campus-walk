import { putProp } from '../../../kit'
import type { P3 } from '../../../types'
import * as F from '../common/furniture'
import type { Scenery } from '../common/scenery'
import { ceiling, floor, skirtX, skirtZ, wallX, wallZ, washX, washZ } from '../common/walls'
import type { ChairItem } from '../dining/Chairs'
import { DARK, E, FLOOR, KERB, S, W, WHITE, bin, dogleg, frameAt, frosted, hoseReel, leaf, liftDoors, patches } from './common'
import { CAFE, CAFE_DOOR, IN, LIFT, LOBBY, LOBBY_CEILING, LOW_CEILING, NORTH, POOL_GLASS, ROOM_CEILING, SALON, SALON_DOOR, SOUTH, WALL_S, WARD, WARD_DOOR, WARD_Z, WELLNESS, WELL_DOORS, Y0, Y1 } from './plan'
import { panesOf } from './windows'

const H = LOBBY_CEILING, TOP = Y0 + H, BLACK_CEILING = '#3b3f44', BEAM = '#8b8f93', WOODEN = '#b98f63', CREAM = '#efe9dc'

// ---------------------------------------------------------------- stairs and lift

/** Both stairs and the lift, from the ground up. */
export function buildCore(s: Scenery) {
  const full = ROOM_CEILING - Y0
  // Main stair, open to the lobby on both floors.
  wallX(s, 78.125, WALL_S - 0.1, IN.z1, { y: Y0, h: Y1 - 0.25 - Y0, t: 0.25, color: WHITE })
  wallX(s, 78.175, -31.95, IN.z1, { y: Y1 - 0.25, h: ROOM_CEILING - Y1 + 0.25, t: 0.15, color: WHITE })
  wallX(s, 83.5, WALL_S - 0.1, IN.z1, { y: Y0, h: Y1 - 0.25 - Y0, t: 1, color: WHITE })
  floor(s, { x0: 78, x1: 83.1, z0: WALL_S - 0.1, z1: IN.z1 }, Y0, 'granite', { color: FLOOR, ao: false })
  floor(s, { x0: 78.1, x1: 83.1, z0: -31.9, z1: SOUTH.foot }, Y1, 'granite', { color: FLOOR, ao: false })
  dogleg(s, SOUTH)
  ceiling(s, { x0: 78.1, x1: 83.1, z0: -32, z1: IN.z1 }, ROOM_CEILING)
  // Where the lobby's dark ceiling ends and the well begins.
  s.box('plaster', [80.62, (TOP + Y1 - 0.25) / 2, SOUTH.foot - 0.06], [4.75, Y1 - 0.25 - TOP, 0.12], { color: WHITE, omit: 'xXY' })
  ceiling(s, { x0: 78.25, x1: 83, z0: WALL_S - 0.1, z1: SOUTH.foot }, TOP, { color: '#e9e8e4', ao: false })
  for (const o of panesOf('s')) if (o.a > 78.3 && o.b < 83 && o.y0 < 9 && o.y0 > 4) F.windowTrim(s, [(o.a + o.b) / 2, (o.y0 + o.y1) / 2, IN.z1], 0, o.b - o.a, o.y1 - o.y0)
  washX(s, 78.25, SOUTH.foot, IN.z1, Y0, full, 1, 0.3)
  washX(s, 83, SOUTH.foot, IN.z1, Y0, Y1 - 0.25 - Y0, -1, 0.3)
  washX(s, 78.25, -30, SOUTH.foot, Y0, H, 1, 0.25)
  washX(s, 83, -30, SOUTH.foot, Y0, H, -1, 0.25)
  skirtX(s, 78.25, WALL_S, SOUTH.foot, Y0, 1, KERB)
  skirtX(s, 83, WALL_S, SOUTH.foot, Y0, -1, KERB)

  // Second stair beside the lift.
  const n = NORTH.end, west = 77.65
  wallX(s, west, n, LIFT.z, { y: Y0, h: full, t: 0.3, color: WHITE })
  wallX(s, west, LIFT.z, WALL_N - 0.1, { y: Y0, h: Y1 - 0.25 - Y0, t: 0.3, color: WHITE })
  wallX(s, 80.15, n, LIFT.z, { y: Y0, h: full, t: 0.1, color: WHITE })
  wallZ(s, n - 0.06, 77.5, 84, { y: Y0, h: full, t: 0.12, color: WHITE })
  wallX(s, 83.5, n, LOBBY.z0, { y: Y0, h: Y1 - 0.25 - Y0, t: 1, color: WHITE })
  floor(s, { x0: LIFT.x0, x1: 83.1, z0: n, z1: LOBBY.z0 }, Y0, 'granite', { color: FLOOR, ao: false })
  floor(s, { x0: 77.6, x1: NORTH.up[0], z0: LIFT.z, z1: -40.9 }, Y1, 'granite', { color: FLOOR, ao: false })
  floor(s, { x0: NORTH.up[0], x1: 83.1, z0: NORTH.foot, z1: -40.9 }, Y1, 'granite', { color: FLOOR, ao: false })
  dogleg(s, NORTH)
  ceiling(s, { x0: LIFT.x0, x1: 83.1, z0: n, z1: -40.9 }, ROOM_CEILING)
  ceiling(s, { x0: LIFT.x0, x1: 83, z0: NORTH.foot, z1: LOBBY.z0 }, TOP, { color: BLACK_CEILING, ao: false })
  ceiling(s, { x0: LIFT.x0, x1: LIFT.x1 + 0.1, z0: LIFT.z, z1: NORTH.foot }, TOP, { color: BLACK_CEILING, ao: false })
  s.box('plaster', [81.6, (TOP + Y1 - 0.25) / 2, NORTH.foot + 0.06], [2.8, Y1 - 0.25 - TOP, 0.12], { color: WHITE, omit: 'xXY' })
  for (const [y, h] of [[Y0, H], [Y1, ROOM_CEILING - Y1]] as const) {
    wallZ(s, LIFT.z - 0.06, LIFT.x0, LIFT.x1, { y, h, t: 0.12, color: WHITE })
    liftDoors(s, [LIFT.x, y, LIFT.z])
    skirtX(s, 80.2, NORTH.foot, WALL_N, y, 1, KERB)
    putProp(s, 'panelLight', [LIFT.x, y + h, -41.3])
  }
  washX(s, 80.2, n, LIFT.z, Y0, full, 1, 0.3)
  washX(s, 83, n, NORTH.foot, Y0, Y1 - 0.25 - Y0, -1, 0.25)
  washZ(s, n, 80.2, 83, Y0, full, 1, 0.3)
  // Tube light on the wall over the half landing.
  s.box('light', [81.6, Y0 + 5.6, n + 0.05], [1.2, 0.05, 0.06])
  s.glow([81.6, Y0 + 5.2, n + 0.006], 1.6, 0.7, { rot: [0, 0, 0], soft: 1.2, k: 0.4 })
  putProp(s, 'panelLight', [80.62, ROOM_CEILING, -24])
  putProp(s, 'panelLight', [80.62, ROOM_CEILING, -30])
  s.glow([81.8, Y1 + 0.008, -29.6], 1.2, 1, { soft: 1, k: 0.3 })
}
/** Middle of the wall on the lobby's north side. */
const WALL_N = -40.6

// ---------------------------------------------------------------- lobby

export function buildLobby(s: Scenery) {
  const { x0, x1, z0, z1 } = LOBBY, wall = { y: Y0, h: H, t: 0.2, color: WHITE }
  floor(s, { x0, x1: 84, z0: WALL_N - 0.1, z1: WALL_S - 0.1 }, Y0, 'granite', { color: FLOOR, ao: false })
  patches(s, { x0: x0 + 0.4, x1, z0: z0 + 0.3, z1 }, Y0 + 0.002, 77)
  s.corners([(x0 + x1) / 2, Y0 + 0.005, (z0 + z1) / 2], x1 - x0, z1 - z0, { soft: 0.6, k: 0.3 })
  // Dark ceiling with deep beams under it.
  ceiling(s, { ...LOBBY, x1: 84 }, TOP, { color: BLACK_CEILING, ao: false })
  const beam = (p: P3, size: P3) => s.box('plaster', p, size, { color: BEAM, omit: 'Y' })
  for (const x of [70, 75.4, 80.8]) beam([x, TOP - 0.22, (z0 + z1) / 2], [0.4, 0.44, z1 - z0])
  beam([(x0 + x1) / 2, TOP - 0.28, -35.2], [x1 - x0, 0.56, 0.5])
  // Red water pipe along the beams.
  s.tube('gloss', [x0, TOP - 0.7, -34.8], [x1, TOP - 0.7, -34.8], 0.035, { seg: 6, color: '#a81820' })

  // South wall with the wellness centre behind it.
  wallZ(s, WALL_S, x0, 78.25, { ...wall, gaps: WELL_DOORS.map((at) => ({ at, width: 1.2, height: 2.3 })) })
  for (const x of WELL_DOORS) {
    frameAt(s, [x, Y0, WALL_S], 0, 1.2, 2.3)
    leaf(s, [x + 0.57, Y0, WALL_S - 0.06], x === WELL_DOORS[0] ? 1.75 : 1.65, 1.1, 2.22)
  }
  washZ(s, z1, x0, 78.25, Y0, H, -1, 0.35)
  for (const [a, b] of [[x0, 67.4], [68.6, 75.4], [76.6, 78.25]]) skirtZ(s, z1, a, b, Y0, -1, KERB)
  s.box('plaster', [83.35, Y0 + H / 2, WALL_S], [0.7, H, 0.2], { color: WHITE, omit: 'yYX', collide: true })
  s.box('paint', [71.1, Y0 + 1.75, z1 - 0.015], [0.56, 0.96, 0.03], { color: '#2a2320', omit: 'Z' })
  s.box('paint', [72.5, Y0 + 1.8, z1 - 0.015], [0.83, 1.16, 0.03], { color: '#1d2a2a', omit: 'Z' })

  // North wall: glass doors to the seats behind Chai Adda, machines, and the salon's window.
  const shop = { at: SALON_DOOR.x, width: 3.76, height: 2.6 }
  wallZ(s, WALL_N, x0, 77.8, { ...wall, back: '#f3efe4', gaps: [{ at: CAFE_DOOR.x, width: CAFE_DOOR.w, height: CAFE_DOOR.h }, shop] })
  s.box('plaster', [83.35, Y0 + H / 2, WALL_N], [0.7, H, 0.2], { color: WHITE, omit: 'yYX', collide: true })
  washZ(s, z0, x0, 77.8, Y0, H, 1, 0.35)
  for (const [a, b] of [[x0, CAFE_DOOR.x - CAFE_DOOR.w / 2], [CAFE_DOOR.x + CAFE_DOOR.w / 2, shop.at - shop.width / 2]]) skirtZ(s, z0, a, b, Y0, 1, KERB)
  frameAt(s, [CAFE_DOOR.x, Y0, WALL_N], 0, CAFE_DOOR.w, CAFE_DOOR.h)
  for (const q of [-1, 1]) leaf(s, [CAFE_DOOR.x + q * 0.87, Y0, WALL_N - 0.06], q > 0 ? Math.PI - 1.7 : 1.7, 0.84, 2.3, { frost: null })
  salonFront(s)
  F.vending(s, [71.05, Y0, z0 + 0.4], S)
  limeVending(s, [72.15, Y0, z0 + 0.4])
  coffee(s, [65.7, Y0, z0 + 0.38])
  bin(s, [66.75, Y0, z0 + 0.25], '#c1272d')

  // Full-width dark-framed glass before the pool, frosted below and clear above.
  const g = POOL_GLASS, a0 = g.door - g.width / 2, a1 = g.door + g.width / 2
  for (const [a, b, n] of [[g.z0, a0, 2], [a1, g.z1, 2]] as const) frosted(s, [g.x, Y0, (a + b) / 2], W, b - a, H, { cols: n, transom: 2.55, kerb: 0.1, frost: [0.16, 2.12] })
  s.at([g.x, Y0, g.door], W, () => {
    frosted(s, [0, 2.5, 0], 0, g.width, H - 2.5, { cols: 2, frost: [0, 0.001] })
    for (const q of [-1, 1]) s.box('paint', [q * (g.width / 2 - 0.03), 1.25, 0], [0.06, 2.5, 0.12], { color: DARK, omit: 'yY' })
  })
  // Sliding leaves pushed back over the fixed panes, on the pool's side.
  for (const [z, q] of [[a0, -1], [a1, 1]] as const) s.at([g.x + 0.1, Y0, z], q < 0 ? W : E, () => {
    leaf(s, [0.02, 0.02, 0], 0, 1.4, 2.4, { frost: [0.1, 2.1] })
  })
  s.box('plaster', [83.85, Y0 + H / 2, (g.z1 + z1) / 2], [0.3, H, z1 - g.z1], { color: WHITE, omit: 'yYzXx', collide: true })
  s.box('plaster', [83.69, Y0 + H / 2, (g.z1 + z1) / 2], [0.02, H, z1 - g.z1], { color: WHITE, omit: 'yYX' })
  s.box('plaster', [83.55, Y0 + H / 2, g.z1 + 0.2], [0.4, H, 0.4], { color: WHITE, omit: 'yYX', collide: true })
  washX(s, 83.68, g.z1 + 0.4, z1, Y0, H, -1, 0.3)
  hoseReel(s, [83.68, Y0, -31.55], W, H)

  // Seats by the window and along the wall.
  smallTable(s, [65.75, Y0, -32.3])
  s.box('fabric', [65.55, Y0 + 0.008, -37], [1.6, 0.016, 2.9], { color: '#2f3236', omit: 'y' })
  for (const [x, z] of [[67.3, -37.8], [67.3, -32.6], [72.7, -37.8], [72.7, -32.6], [78.1, -37.8], [78.1, -32.6], [82.3, -37.8]]) {
    s.box('light', [x, TOP - 0.05, z], [1.2, 0.04, 0.07], { omit: 'Y' })
    s.glow([x, Y0 + 0.008, z], 1.4, 0.9, { soft: 1.4, k: 0.4 })
  }
  s.glow([x0 + 1.8, Y0 + 0.011, -35.6], 3, 9, { soft: 1, k: 0.7, when: 'day', color: '#fff6e6' })
  // Light from the pool lies on the floor before its doors.
  s.glow([82.3, Y0 + 0.012, -37], 1.6, 2.6, { soft: 1, k: 0.7, when: 'day', color: '#d9f2ff' })

  cafe(s)
  salon(s)
  wellness(s)
}
/** Yellow and red ones in the lobby, orange and black ones behind Chai Adda. */
const yellow = '#f0c418', red = '#cb2036', orange = '#ef6a1f', black = '#26282b'
export const LOBBY_CHAIRS: ChairItem[] = [
  ...[0, 1, 2, 3, 4].map((i): ChairItem => ({ p: [70.3 + i * 0.68, Y0, LOBBY.z1 - 0.36], r: 0, color: i % 2 ? red : yellow })),
  { p: [65.75, Y0, -31.55], r: 0.1, color: yellow }, { p: [66.5, Y0, -32.4], r: W + 0.1, color: red }, { p: [65.7, Y0, -33.1], r: S - 0.15, color: yellow },
]
const CAFE_TABLES: [number, number][] = [[65.9, -43.2], [72, -43.6]]
export const CAFE_CHAIRS: ChairItem[] = CAFE_TABLES.flatMap(([x, z], t) => [-1, 1].flatMap((side) => [-1, 1].map((k, i): ChairItem => ({
  p: [x + k * 0.3, Y0, z + side * 0.66], r: (side > 0 ? 0 : S) + (t + i - 1) * 0.06, color: (t + i + (side > 0 ? 1 : 0)) % 2 ? orange : black,
}))))

function smallTable(s: Scenery, p: P3) {
  s.at(p, 0, () => {
    s.box('plastic', [0, 0.73, 0], [0.7, 0.03, 0.7], { color: '#f4f4f0' })
    s.tube('chrome', [0, 0.02, 0], [0, 0.72, 0], 0.03, { seg: 8 })
    s.tube('chrome', [0, 0, 0], [0, 0.03, 0], 0.24, { r2: 0.2, seg: 16, caps: true })
    s.collider([0, 0.37, 0], [0.66, 0.74, 0.66])
    s.shade([0, 0.006, 0], 0.6, 0.6, { soft: 0.3, k: 0.4 })
  })
}
/** Lime machine with a blue foot and rows of drinks. */
function limeVending(s: Scenery, p: P3) {
  s.at(p, S, () => {
    s.box('paint', [0, 0.92, 0], [0.98, 1.84, 0.72], { color: '#7ed321', omit: 'yZ' })
    s.box('paint', [-0.12, 1.14, -0.362], [0.66, 1.28, 0.01], { color: '#e9f6df', omit: 'yYZ' })
    for (const x of [-0.29, 0.05]) s.art('bottles', [x, 1.14, -0.372], 0.32, 1.2, { rot: [0, S, 0], glow: 0.4 })
    s.box('paint', [0.35, 1.25, -0.365], [0.2, 0.5, 0.012], { color: '#1c2126', omit: 'Z' })
    s.box('light', [0.35, 1.4, -0.374], [0.13, 0.08, 0.006], { omit: 'Z' })
    s.box('paint', [0, 0.26, -0.364], [0.98, 0.44, 0.012], { color: '#1a4fae', omit: 'Zy' })
    s.box('paint', [-0.1, 0.28, -0.372], [0.56, 0.16, 0.012], { color: '#15181b', omit: 'Z' })
    s.collider([0, 0.92, 0], [0.98, 1.84, 0.74])
    s.shade([0, 0.006, 0], 0.96, 0.7, { soft: 0.3, k: 0.5 })
    s.glow([0, 0.008, -0.7], 0.9, 0.3, { soft: 0.5, k: 0.35, color: '#e6ffd8' })
  })
}
/** Dark coffee machine on its cabinet. */
function coffee(s: Scenery, p: P3) {
  s.at(p, S, () => {
    s.box('paint', [0, 0.95, 0], [0.8, 1.9, 0.68], { color: '#2b2e32', omit: 'yZ' })
    s.box('gloss', [0, 1.5, -0.345], [0.66, 0.5, 0.01], { color: '#14171a', omit: 'Z' })
    s.box('light', [-0.12, 1.56, -0.352], [0.3, 0.2, 0.006], { omit: 'Z' })
    s.box('paint', [0, 1.02, -0.35], [0.5, 0.36, 0.02], { color: '#8f959a', omit: 'Z' })
    s.box('paint', [0, 1, -0.362], [0.36, 0.26, 0.006], { color: '#111315', omit: 'Z' })
    s.tube('paint', [0.02, 0.88, -0.38], [0.02, 0.98, -0.38], 0.032, { r2: 0.04, seg: 10, caps: true, color: '#f4f0e6' })
    s.tube('gloss', [0, 0.42, -0.341], [0, 0.42, -0.348], 0.13, { seg: 18, caps: true, color: '#e8e4da' })
    s.collider([0, 0.95, 0], [0.8, 1.9, 0.7])
    s.shade([0, 0.006, 0], 0.78, 0.66, { soft: 0.3, k: 0.5 })
  })
}

// ---------------------------------------------------------------- seats behind Chai Adda

function cafe(s: Scenery) {
  const { x0, x1, z0, z1 } = CAFE
  floor(s, CAFE, Y0, 'granite', { color: '#8d9092' })
  ceiling(s, CAFE, TOP, { color: '#e9e7e0' })
  wallX(s, x1 + 0.1, z0, z1, { y: Y0, h: H, t: 0.2, color: '#f3efe4' })
  washX(s, x1, z0, z1, Y0, H, -1, 0.35)
  washZ(s, z0, x0, x1, Y0, H, 1, 0.35)
  washZ(s, z1, x0, x1, Y0, H, -1, 0.3)
  for (const [x, z] of CAFE_TABLES) s.at([x, Y0, z], 0, () => {
    s.box('plastic', [0, 0.735, 0], [1.2, 0.03, 0.7], { color: '#f4f4f0' })
    for (const q of [-0.5, 0.5]) for (const k of [-0.27, 0.27]) s.box('paint', [q, 0.36, k], [0.035, 0.72, 0.035], { color: '#8f959a', omit: 'yY' })
    s.collider([0, 0.38, 0], [1.2, 0.76, 0.7])
    s.shade([0, 0.006, 0], 1.1, 0.6, { soft: 0.35, k: 0.4 })
  })
  F.framed(s, 'todayMenu', [70.9, Y0 + 1.75, z1], 0, 1.05, 0.7, '#2b2f34')
  F.waterCooler(s, [73.18, Y0, -41.4], W)
  for (const x of [66.6, 71.4]) {
    putProp(s, 'tubeLight', [x, TOP, -42.7])
    s.glow([x, Y0 + 0.008, -42.7], 1.6, 1, { soft: 1.3, k: 0.35 })
  }
}

// ---------------------------------------------------------------- salon

/** Black frame with zebra blinds three quarters down, and the door standing open. */
function salonFront(s: Scenery) {
  const h = 2.6, l = SALON_DOOR.x - SALON_DOOR.w / 2, r = SALON_DOOR.x + SALON_DOOR.w / 2, x0 = SALON_DOOR.x - 1.88, x1 = SALON_DOOR.x + 1.88
  for (const [a, b] of [[x0, l], [r, x1]]) {
    frosted(s, [(a + b) / 2, Y0, WALL_N], 0, b - a, h, { cols: 1, frost: [0, 0.001], kerb: 0.12, color: '#17191b' })
    const low = 0.82, n = 12, d = (h - 0.08 - low) / n
    for (let i = 0; i < n * 2; i++) s.box('fabric', [(a + b) / 2, low + d * (i / 2 + 0.25), WALL_N - 0.07], [b - a - 0.1, d / 2, 0.012], { color: i % 2 ? '#51565b' : '#c9ccca', omit: 'xXyY' })
    s.box('paint', [(a + b) / 2, Y0 + low - 0.16, WALL_N - 0.07], [b - a - 0.1, 0.04, 0.03], { color: '#d9d9d4' })
  }
  frameAt(s, [SALON_DOOR.x, Y0, WALL_N], 0, SALON_DOOR.w, SALON_DOOR.h, 0.12)
  s.box('paint', [SALON_DOOR.x, Y0 + (h + SALON_DOOR.h) / 2, WALL_N], [SALON_DOOR.w, h - SALON_DOOR.h, 0.1], { color: '#17191b', omit: 'xX' })
  s.at([r - 0.04, Y0, WALL_N - 0.06], Math.PI - 1.75, () => {
    leaf(s, [0, 0, 0], 0, 1.1, 2.22, { frost: null, color: '#17191b' })
    for (let i = 0; i < 10; i++) s.box('fabric', [0.55, 0.3 + i * 0.19, 0], [0.92, 0.09, 0.01], { color: '#c9ccca', omit: 'xXyY' })
  })
}

function falseCeiling(s: Scenery, b: { x0: number; x1: number; z0: number; z1: number }, y: number, step = 0.6) {
  ceiling(s, b, y, { color: '#f7f7f4' })
  for (let x = b.x0 + step; x < b.x1; x += step) s.box('paint', [x, y - 0.002, (b.z0 + b.z1) / 2], [0.018, 0.006, b.z1 - b.z0], { color: '#c9cbca', omit: 'zZYxX' })
  for (let z = b.z0 + step; z < b.z1; z += step) s.box('paint', [(b.x0 + b.x1) / 2, y - 0.002, z], [b.x1 - b.x0, 0.006, 0.018], { color: '#c9cbca', omit: 'zZYxX' })
}
const spot = (s: Scenery, x: number, z: number, y: number, size = 0.5) => {
  s.box('light', [x, y - 0.01, z], [size, 0.02, size], { omit: 'Y' })
  s.glow([x, Y0 + 0.008, z], 0.8, 0.8, { soft: 1.1, k: 0.35 })
}

function salon(s: Scenery) {
  const { x0, x1, z0, z1 } = SALON, y = Y0, h = LOW_CEILING
  floor(s, SALON, y, 'floorTile', { color: '#eceae4' })
  falseCeiling(s, SALON, y + h)
  wallZ(s, z0 - 0.1, x0 - 0.2, x1 + 0.2, { y, h: H, t: 0.2, color: '#f2f0ea' })
  washX(s, x0, z0, z1, y, h, 1, 0.3)
  washX(s, x1 - 0.1, z0, z1, y, h, -1, 0.3)
  washZ(s, z0, x0, x1, y, h, 1, 0.3)
  for (const x of [74.5, 76.7]) for (const z of [-43.6, -41.8]) spot(s, x, z, y + h, 0.45)
  // Wood counter under two timber-framed mirrors on the far wall.
  s.at([76, y, z0], S, () => {
    s.box('timber', [0, 0.86, -0.22], [2.9, 0.05, 0.44], { color: WOODEN })
    for (const x of [-1.2, 0, 1.2]) s.box('timber', [x, 0.42, -0.2], [0.44, 0.84, 0.38], { color: '#a87d52', omit: 'yYZ' })
    for (const x of [-0.72, 0.72]) {
      s.box('timber', [x, 1.68, -0.02], [1.36, 1.36, 0.04], { color: WOODEN, omit: 'Z' })
      // The room as the glass shows it: pale ceiling, grey blinds, a dark line of counter.
      const strip = (y0: number, y1: number, c: string) => s.box('gloss', [x, (y0 + y1) / 2, -0.043], [1.26, y1 - y0, 0.006], { color: c, omit: 'xXyYZ' })
      strip(1.05, 1.12, '#8a6b4a')
      strip(1.12, 1.5, '#aeb4b4')
      for (let i = 0; i < 6; i++) strip(1.5 + i * 0.1, 1.6 + i * 0.1, i % 2 ? '#7d8386' : '#c2c7c6')
      strip(2.1, 2.31, '#e3e6e4')
      s.box('light', [x + 0.2, 2.2, -0.047], [0.2, 0.06, 0.004], { omit: 'xXyYZ' })
    }
    const c = ['#e9b52b', '#3f9a5a', '#d8362e', '#2f73b8', '#1c1f22', '#f4f1ea']
    for (let i = 0; i < 13; i++) {
      const x = -1.35 + i * 0.22, t = 0.1 + ((i * 5) % 4) * 0.035
      s.tube('plastic', [x, 0.885, -0.14 - (i % 3) * 0.07], [x, 0.885 + t, -0.14 - (i % 3) * 0.07], 0.026, { seg: 7, caps: true, color: c[(i * 5) % 6] })
      s.tube('plastic', [x, 0.885 + t, -0.14 - (i % 3) * 0.07], [x, 0.93 + t, -0.14 - (i % 3) * 0.07], 0.012, { seg: 5, color: c[(i * 3 + 1) % 6] })
    }
    s.collider([0, 0.5, -0.24], [2.9, 1, 0.48])
    s.shade([0, 0.006, -0.22], 2.9, 0.42, { soft: 0.3, k: 0.5 })
  })
  F.splitAc(s, [75.1, y + 2.62, z0], S)
  for (const x of [75.28, 76.72]) barberChair(s, [x, y, z0 + 1.15], 0)
  // Wash chair with its white basin, shelves of bottles above, and the blue curtain.
  s.at([x0, y, -42.1], E, () => {
    s.box('fabric', [0, 0.4, -1.12], [0.6, 0.16, 0.62], { color: '#5b2c1b' })
    s.box('fabric', [0, 0.72, -0.75], [0.6, 0.66, 0.14], { rot: [0.35, 0, 0], color: '#5b2c1b' })
    for (const x of [-0.34, 0.34]) s.box('fabric', [x, 0.5, -1.05], [0.09, 0.42, 0.66], { color: '#4a2214' })
    s.box('chrome', [0, 0.16, -1.05], [0.5, 0.32, 0.5], { omit: 'y' })
    s.box('gloss', [0, 0.45, -0.27], [0.5, 0.9, 0.5], { color: '#2a2320', omit: 'yZ' })
    s.tube('gloss', [0, 0.88, -0.36], [0, 1.04, -0.36], 0.18, { r2: 0.29, seg: 18, color: '#ffffff' })
    s.tube('gloss', [0, 1.035, -0.36], [0, 1.045, -0.36], 0.29, { r2: 0.25, seg: 18, color: '#ffffff' })
    s.tube('gloss', [0, 0.92, -0.36], [0, 0.93, -0.36], 0.22, { seg: 18, caps: true, color: '#dfe6e6' })
    s.tube('chrome', [0, 1, -0.14], [0, 1.16, -0.2], 0.016, { seg: 6 })
    s.collider([0, 0.55, -0.72], [0.74, 1.1, 1.42])
    s.shade([0, 0.006, -0.75], 0.68, 1.3, { soft: 0.3, k: 0.45 })
    const c = ['#d8362e', '#2fa3b5', '#e9b52b', '#1c1f22', '#f0ede6', '#7a3f8f', '#3f9a5a', '#e58fa0']
    for (let j = 0; j < 4; j++) {
      const w = j % 2 ? 1.2 : 1.5, q = j % 2 ? 0.25 : 0
      s.box('timber', [q, 1.32 + j * 0.33, -0.09], [w, 0.03, 0.18], { color: '#c9a77c' })
      for (let i = 0; i < Math.round(w / 0.095); i++) {
        const t = 0.1 + ((i * 7 + j * 3) % 5) * 0.022
        s.box('plastic', [q - w / 2 + 0.06 + i * 0.095, 1.335 + j * 0.33 + t / 2, -0.09], [0.055, t, 0.05], { color: c[(i * 3 + j * 5) % 8], omit: 'yZ' })
      }
    }
  })
  // The curtain hangs on a rail out from the far wall, between the wash corner and the counter.
  s.at([74.4, y, z0 + 0.62], E, () => {
    const n = 16
    for (let i = 0; i < n; i++) {
      const x = -0.52 + ((i + 0.5) * 1.04) / n, zz = i % 2 ? 0.03 : -0.03, turn = i % 2 ? 0.5 : -0.5
      s.box('fabric', [x, 0.99, zz], [0.086, 1.42, 0.02], { rot: [0, turn, 0], color: i % 2 ? '#2a83d6' : '#3b98ea', omit: 'yY' })
      s.box('fabric', [x, 1.97, zz], [0.086, 0.54, 0.02], { rot: [0, turn, 0], color: i % 2 ? '#e6eaeb' : '#f7f9f9', omit: 'yY' })
    }
    s.tube('chrome', [-0.6, 2.26, 0], [0.6, 2.26, 0], 0.012, { seg: 6 })
    s.tube('chrome', [-0.54, 2.26, 0], [-0.54, LOW_CEILING, 0], 0.01, { seg: 6 })
    s.collider([0, 1.1, 0], [1.04, 2.2, 0.1])
    s.shade([0, 0.006, 0], 1, 0.1, { soft: 0.2, k: 0.3 })
  })
}
function barberChair(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    const c = '#1d1f22'
    s.tube('chrome', [0, 0, 0], [0, 0.05, 0], 0.27, { seg: 20, caps: true })
    s.tube('chrome', [0, 0.05, 0], [0, 0.36, 0], 0.05, { seg: 10 })
    s.box('fabric', [0, 0.43, 0], [0.54, 0.14, 0.52], { color: c })
    s.box('fabric', [0, 0.78, 0.27], [0.52, 0.62, 0.12], { rot: [0.12, 0, 0], color: c })
    s.box('fabric', [0, 1.2, 0.33], [0.26, 0.15, 0.1], { color: c })
    for (const x of [-0.31, 0.31]) {
      s.box('chrome', [x, 0.6, 0.04], [0.02, 0.2, 0.4])
      s.box('fabric', [x, 0.71, 0], [0.08, 0.05, 0.46], { color: c })
    }
    s.box('chrome', [0, 0.18, -0.42], [0.36, 0.025, 0.16], { rot: [0.3, 0, 0] })
    s.collider([0, 0.25, 0], [0.6, 0.5, 0.6])
    s.collider([0, 0.7, 0.3], [0.56, 1.1, 0.14])
    s.shade([0, 0.006, 0], 0.5, 0.5, { soft: 0.25, k: 0.45 })
  })
}

// ---------------------------------------------------------------- wellness centre

function wellness(s: Scenery) {
  const { x0, x1, z0, z1 } = WELLNESS, y = Y0, h = LOW_CEILING, inner = { y, h, t: 0.1, color: CREAM }, zc = WARD_Z - 0.05
  floor(s, { ...WELLNESS, z0: WALL_S - 0.1 }, y, 'floorTile', { color: '#e6dfd0', ao: false })
  falseCeiling(s, WELLNESS, y + h)
  s.corners([(x0 + x1) / 2, y + 0.004, (z0 + zc) / 2], x1 - x0, zc - z0, { soft: 0.4, k: 0.28 })
  // Wall between corridor and rooms: big frosted panes and dark-framed doors.
  const sill = 0.95, tall = 1.45
  const panes: [number, number][] = [[65.3, 68.3], [71.2, 73.5], [75.5, 77.3]]
  wallZ(s, WARD_Z, x0, x1, { ...inner, back: CREAM, gaps: [...panes.map(([a, b]) => ({ at: (a + b) / 2, width: b - a, height: tall, sill })), { at: WARD_DOOR, width: 1.1, height: 2.25 }, { at: 74.5, width: 0.95, height: 2.25 }] })
  for (const [a, b] of panes) frosted(s, [(a + b) / 2, y + sill, WARD_Z], 0, b - a, tall, { cols: 1, frost: [0.06, 0.82], frame: 0.08 })
  frameAt(s, [WARD_DOOR, y, WARD_Z], 0, 1.1, 2.25, 0.12)
  leaf(s, [WARD_DOOR + 0.52, y, WARD_Z + 0.06], -1.7, 1, 2.18, { frost: [0.75, 1.6] })
  // The two consulting rooms stay shut; their glass door shows the frosted band.
  frosted(s, [74.5, y, WARD_Z], 0, 0.95, 2.25, { cols: 1, frost: [0.75, 1.6], frame: 0.09 })
  s.box('chrome', [74.86, y + 1.05, zc - 0.03], [0.025, 0.3, 0.04])
  // Oak dado below, on both sides of the corridor.
  const dado = (z: number, side: 1 | -1, a: number, b: number) => {
    s.box('timber', [(a + b) / 2, y + 0.46, z + side * 0.012], [b - a, 0.92, 0.024], { color: WOODEN, omit: side > 0 ? 'zy' : 'Zy' })
    s.box('timber', [(a + b) / 2, y + 0.935, z + side * 0.016], [b - a, 0.03, 0.036], { color: '#a87d52', omit: side > 0 ? 'z' : 'Z' })
  }
  for (const [a, b] of [[x0, WARD_DOOR - 0.55], [WARD_DOOR + 0.55, 74.02], [74.98, x1]]) dado(zc, -1, a, b)
  for (const [a, b] of [[x0, 67.4], [68.6, 75.4], [76.6, x1]]) dado(z0, 1, a, b)
  for (const [x, side] of [[x0, 1], [x1, -1]] as const) s.box('timber', [x + side * 0.012, y + 0.46, (z0 + zc) / 2], [0.024, 0.92, zc - z0], { color: WOODEN, omit: 'yzZ' })
  washZ(s, zc, x0, x1, y, h, -1, 0.3)
  washZ(s, z0, x0, x1, y, h, 1, 0.3)
  washX(s, x0, z0, z1, y, h, 1, 0.2)
  washX(s, x1, z0, z1, y, h, -1, 0.2)
  for (const x of [66.4, 69.4, 72.4, 75.4]) spot(s, x, (z0 + zc) / 2, y + h, 0.18)
  F.framed(s, 'notice', [72.3, y + 1.6, z0], S, 1.1, 0.6, '#d9d9d5')
  for (const x of [70.3, 70.95]) waiting(s, [x, y, z0 + 0.32], S)

  // Rooms.
  wallX(s, WARD.x1 + 0.05, WARD.z0, z1, inner)
  wallX(s, 74.5, WARD.z0 + 0.5, z1, inner)
  washZ(s, z1, x0, x1, y, h, -1, 0.2)
  for (const o of [...panesOf('s').filter((p) => p.b < 72 && p.y0 < 4).map((p) => ({ ...p, south: true })), ...panesOf('w').filter((p) => p.y0 < 4).map((p) => ({ ...p, south: false }))])
    F.windowTrim(s, o.south ? [(o.a + o.b) / 2, (o.y0 + Math.min(o.y1, y + h)) / 2, z1] : [x0, (o.y0 + Math.min(o.y1, y + h)) / 2, (o.a + o.b) / 2], o.south ? 0 : E, o.b - o.a, Math.min(o.y1, y + h) - o.y0)
  for (const x of WARD_BEDS) wardBed(s, [x, y, z1 - 1.12])
  s.at([67.45, y, z1 - 1.1], 0, () => {
    const n = 16
    for (let i = 0; i < n; i++) s.box('fabric', [(i % 2) * 0.05, 1.2, -0.95 + (i * 1.9) / n], [0.025, 1.75, 0.13], { color: '#a9cfd0', omit: 'yY' })
    s.tube('chrome', [0.02, 2.1, -1], [0.02, 2.1, 1], 0.012, { seg: 6 })
  })
  for (const x of [66.3, 69.2]) spot(s, x, -25, y + h, 0.4)
  s.at([69.7, y, z1 - 0.3], 0, () => {
    s.box('paint', [0, 0.5, 0], [0.8, 1, 0.42], { color: '#eef0ee', omit: 'yZ' })
    for (const q of [-0.2, 0.2]) s.box('chrome', [q, 0.62, -0.215], [0.14, 0.02, 0.02])
    s.tube('plastic', [-0.22, 1, 0], [-0.22, 1.18, 0], 0.06, { seg: 10, caps: true, color: '#e9f3f4' })
    s.box('plastic', [0.14, 1.05, 0], [0.24, 0.1, 0.18], { color: '#d8262c' })
    s.box('paint', [0.14, 1.05, -0.092], [0.1, 0.03, 0.006], { color: '#ffffff' })
    s.box('paint', [0.14, 1.05, -0.093], [0.03, 0.08, 0.006], { color: '#ffffff' })
    s.collider([0, 0.5, 0], [0.8, 1, 0.42])
  })
  for (const [x, c] of [[72.6, '#2f6f77'], [76.3, '#e2702c']] as const) {
    s.box('timber', [x, y + 0.72, -24.4], [1.4, 0.05, 0.7], { color: WOODEN, collide: true })
    s.box('paint', [x, y + 0.36, -24.4], [1.3, 0.68, 0.05], { color: '#e9e6de' })
    F.laptop(s, [x + 0.3, y + 0.745, -24.35], S, 'editor')
    F.pot(s, [x - 0.5, y + 0.745, -24.4], 1)
    for (const z of [-25.4, -23.5]) {
      s.box('fabric', [x, y + 0.45, z], [0.5, 0.1, 0.48], { color: c })
      s.box('fabric', [x, y + 0.75, z + (z < -24.4 ? -0.24 : 0.24)], [0.5, 0.5, 0.08], { color: c })
      s.tube('chrome', [x, y, z], [x, y + 0.42, z], 0.04, { seg: 8 })
    }
    spot(s, x, -24.9, y + h, 0.4)
  }
}
export const WARD_BEDS = [66.1, 68.7] as const
/** Iron bed made up in white, a folded blue blanket at its foot; the head is at the window. */
function wardBed(s: Scenery, p: P3) {
  s.at(p, 0, () => {
    for (const z of [-0.98, 0.98]) {
      for (const x of [-0.42, 0.42]) s.tube('paint', [x, 0, z], [x, z > 0 ? 1 : 0.8, z], 0.018, { seg: 6, color: '#e9ecec' })
      s.tube('paint', [-0.42, z > 0 ? 1 : 0.8, z], [0.42, z > 0 ? 1 : 0.8, z], 0.018, { seg: 6, color: '#e9ecec' })
      for (const x of [-0.2, 0, 0.2]) s.tube('paint', [x, 0.42, z], [x, z > 0 ? 1 : 0.8, z], 0.009, { seg: 5, color: '#e9ecec' })
    }
    s.box('fabric', [0, 0.5, 0], [0.86, 0.16, 1.92], { color: '#f6f7f5' })
    s.box('fabric', [0, 0.62, 0.72], [0.58, 0.1, 0.34], { color: '#ffffff' })
    s.box('fabric', [0, 0.6, -0.62], [0.88, 0.05, 0.5], { color: '#3f7fb5' })
    s.collider([0, 0.3, 0], [0.88, 0.6, 1.96])
    s.shade([0, 0.006, 0], 0.8, 1.9, { soft: 0.35, k: 0.45 })
  })
}
function waiting(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.box('plastic', [0, 0.44, 0], [0.48, 0.04, 0.44], { color: '#8f979b' })
    s.box('plastic', [0, 0.74, 0.21], [0.48, 0.42, 0.04], { rot: [0.1, 0, 0], color: '#8f979b' })
    for (const x of [-0.2, 0.2]) for (const z of [-0.17, 0.17]) s.tube('chrome', [x, 0, z], [x, 0.43, z], 0.012, { seg: 5 })
    s.collider([0, 0.23, 0], [0.48, 0.46, 0.46])
    s.shade([0, 0.006, 0], 0.44, 0.4, { soft: 0.2, k: 0.4 })
  })
}

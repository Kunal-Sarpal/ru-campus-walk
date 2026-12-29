/**
 * The mess: a two-storey glass box with a steel mezzanine over its west side. Layout follows the 2023 photos and
 * the lead video: the open half and its zigzag floor by the glazing, long white rows running in under the deck,
 * the tiled counter in a recess on the west wall, the stair with the red handrail against the south wall.
 */
import * as THREE from 'three'
import { Batch, beam, ceilingBaffles, column, putProp, railing, rng, slab, type PropItem } from '../../kit'
import type { P3 } from '../../types'
import { BLOCK_A, WALL } from '../../world/buildings'
import { roomById } from '../../world/rooms'
import type { SeatSpot } from './parts'
import { BRAND, fill, line, paragraph, plate, type Draw } from './sheet'
import { FACE, IN, LOOK, Y, framed, openStairs, shutDoor, strip, wallZ, type Space } from './space'

const R = roomById('mess')
const F = Y(0), M = Y(1)
/** Inner face of the south wall, and the outer edge of the mezzanine. */
export const SOUTH = R.z1 - 0.22
export const EDGE = -43.5
const TOP = 7.68
/** The door bay cut into the room's south-east corner, walls included. The shell owns everything in it. */
const CUT = (({ x0, z0, z1 }) => ({ x: x0 - WALL, z0: z0 - WALL, z1: z1 + WALL }))(BLOCK_A.voids.find((v) => v.id === 'mess-recess')!)
const DOOR = BLOCK_A.doors.find((d) => d.id === 'a-mess')!
const GREY = '#7b8288', DECK = '#3a3f44', TILE = '#c3ccd4'
const RED = '#d3202b', ORANGE = '#f2701d', YELLOW = '#d9a514'

/** Counter front, serving side; and the recess it stands in. */
const COUNTER = { x: -55.7, z0: 82, z1: 93.2 }
const STAIR = { x0: -41.6, z0: 94.8, run: 3.6, w: 1.5 }

const ROWS = [81.1, 83.75, 86.4, 89.05, 91.7]
const TABLES = 7, FIRST = -50.8, LEN = 1.8
const UP_ROWS = [81.3, 84.1, 86.9, 89.7, 92.5]
const UP_TABLES = 4, UP_FIRST = -51.4

export interface Mess {
  chairs: PropItem[]
  tables: PropItem[]
  fans: PropItem[]
  seats: SeatSpot[]
}

function dining(s: Space): Mess {
  const r = rng(20231), chairs: PropItem[] = [], tables: PropItem[] = [], seats: SeatSpot[] = []
  const tint = (row: number, i: number) => {
    const k = r()
    if (k > 0.9) return YELLOW
    return (row + (i >> 1)) % 2 ? (k > 0.28 ? RED : ORANGE) : k > 0.42 ? ORANGE : RED
  }
  const row = (y: number, z: number, x0: number, n: number, index: number) => {
    for (let t = 0; t < n; t++) tables.push({ p: [x0 + (t + 0.5) * LEN, y, z] })
    s.soft.patch(x0 + (n * LEN) / 2, y + 0.013, z, n * LEN + 0.9, 2.3, 0.5, 0.75)
    for (let i = 0; i < n * 3; i++) for (const side of [-1, 1]) {
      // A few chairs are pushed out or missing, as after any meal.
      if (r() < 0.035) continue
      const out = r() < 0.12 ? 0.22 : r() * 0.05, x = x0 + (i + 0.5) * (LEN / 3) + (r() - 0.5) * 0.04, cz = z + side * (0.5 + out)
      const face = (side > 0 ? LOOK.n : LOOK.s) + (r() - 0.5) * (out > 0.2 ? 0.7 : 0.16)
      chairs.push({ p: [x, y, cz], r: face, color: tint(index, i) })
      if (i % 3 === 1) seats.push({ p: [x, y + 0.46, z + side * 0.62], r: side > 0 ? LOOK.n : LOOK.s })
    }
  }
  ROWS.forEach((z, i) => row(F, z, FIRST, TABLES, i))
  row(F, 94.35, FIRST, 3, 5)
  UP_ROWS.forEach((z, i) => row(M, z, UP_FIRST, UP_TABLES, i + 2))
  const fans: PropItem[] = []
  for (const z of [82.5, 87.7, 93]) {
    for (const x of [-49.6, -45.6]) fans.push({ p: [x, M - 0.32, z], s: 1.12 })
    for (const x of [-57, -49.5, -40.6, -35.6]) fans.push({ p: [x, TOP - 0.15, z + (x < EDGE ? 1.4 : 0)], s: 1.35 })
  }
  return { chairs, tables, fans, seats }
}

// ---------------------------------------------------------------- food and small things

const FOOD = ['#c9861f', '#7f9a2c', '#e9dcc0', '#a8431c', '#f1ead8', '#8a4a20', '#d9a63c', '#5f7f2d']

/** A steel compartment thali, lying at `p`; half of them are being eaten from. */
export function thali(b: Batch, p: P3, turn: number, food: boolean, seed: number) {
  b.at(p, turn, () => {
    b.box('chrome', [0, 0.012, 0], [0.38, 0.018, 0.29], { color: '#dfe3e6', omit: 'y' })
    b.box('chrome', [0, 0.024, 0], [0.35, 0.004, 0.26], { color: '#9ea5ab', omit: 'y' })
    const wells: [number, number, number, number][] = [[-0.09, 0.055, 0.15, 0.12], [0.085, 0.055, 0.14, 0.12], [-0.115, -0.07, 0.09, 0.09], [0, -0.07, 0.1, 0.09], [0.115, -0.07, 0.09, 0.09]]
    wells.forEach(([x, z, w, d], i) => {
      b.box('paint', [x, 0.029, z], [w, food ? 0.016 : 0.002, d], { color: food ? FOOD[(i * 3 + seed) % FOOD.length] : '#c3c9cd', omit: 'y' })
    })
    b.box('chrome', [0.215, 0.02, 0.02], [0.022, 0.008, 0.17], { color: '#eef1f3' })
  })
}
const tumbler = (b: Batch, p: P3) => void b.tube('chrome', p, [p[0], p[1] + 0.11, p[2]], 0.033, { r2: 0.038, seg: 9, color: '#e4e8ea' })

function counter(s: Space) {
  const { b } = s, { x, z0, z1 } = COUNTER, len = z1 - z0, zc = (z0 + z1) / 2, r = rng(77)
  const depth = 0.85, top = 0.9
  // Granite plinth, body, and the tiled front: two courses of narrow tiles in grey, black, red and white.
  b.box('granite', [x - depth / 2, F + 0.1, zc], [depth, 0.2, len], { color: '#4b4f54', omit: 'yx' })
  b.box('paint', [x - depth / 2 - 0.01, F + 0.53, zc], [depth - 0.02, 0.68, len], { color: '#3b3e42', omit: 'yYx' })
  b.collider([x - depth / 2, F + 0.55, zc], [depth, 1.1, len])
  const tiles = ['#66696c', '#7b7e80', '#66696c', '#525558', '#7b7e80', '#3f4246', '#17181a', '#17181a', '#c81f2c', '#c81f2c', '#eeeeea']
  const strips = (at: (u: number) => P3, n: number, w: number, dir: 'e' | 's' | 'n') => {
    for (const course of [0, 1]) for (let i = 0; i < n; i++) {
      const p = at((i + 0.5) * w), y = F + 0.2 + course * 0.33 + 0.165
      const c = tiles[Math.floor(r() * tiles.length)]
      if (dir === 'e') b.box('gloss', [p[0] + 0.006, y, p[2]], [0.014, 0.325, w - 0.008], { color: c, omit: 'xyYzZ' })
      else b.box('gloss', [p[0], y, p[2] + (dir === 's' ? 0.006 : -0.006)], [w - 0.008, 0.325, 0.014], { color: c, omit: dir === 's' ? 'zyYxX' : 'ZyYxX' })
    }
  }
  const n = Math.round(len / 0.105)
  strips((u) => [x, 0, z0 + u], n, len / n, 'e')
  // Top, tray slide, wells and guard.
  b.box('chrome', [x - depth / 2, F + top - 0.012, zc], [depth + 0.04, 0.045, len], { color: '#cfd4d7' })
  for (const dx of [0.09, 0.18, 0.27]) b.tube('chrome', [x + dx, F + 0.78, z0 + 0.05], [x + dx, F + 0.78, z1 - 0.05], 0.013, { seg: 6 })
  for (let z = z0 + 0.4; z < z1; z += 1.15) b.box('chrome', [x + 0.14, F + 0.755, z], [0.3, 0.025, 0.03])
  const wells = 14, pitch = (len - 0.8) / wells
  for (let i = 0; i < wells; i++) {
    const z = z0 + 0.4 + (i + 0.5) * pitch, open = i % 5 !== 4
    b.box('chrome', [x - 0.4, F + top + 0.016, z], [0.56, 0.02, pitch - 0.07], { color: '#aab1b6', omit: 'y' })
    if (open) {
      b.box('paint', [x - 0.4, F + top + 0.022, z], [0.48, 0.016, pitch - 0.16], { color: FOOD[i % FOOD.length], omit: 'y' })
      b.tube('chrome', [x - 0.35, F + top + 0.03, z + 0.12], [x - 0.12, F + top + 0.24, z + 0.2], 0.009, { seg: 5 })
      b.geometry('chrome', DOME, [x - 0.36, F + top + 0.03, z + 0.12], { scale: 0.05 })
    } else {
      b.geometry('chrome', DOME, [x - 0.4, F + top + 0.02, z], { scale: [0.26, 0.17, pitch / 2 - 0.06], color: '#e2e6e8' })
      b.tube('paint', [x - 0.4, F + top + 0.18, z], [x - 0.4, F + top + 0.24, z], 0.022, { seg: 8, caps: true, color: '#1b1c1e' })
    }
  }
  for (let i = 0; i <= 5; i++) {
    const z = z0 + 0.12 + (i * (len - 0.24)) / 5
    b.tube('chrome', [x - 0.1, F + top, z], [x - 0.1, F + top + 0.34, z], 0.017, { seg: 8 })
    b.tube('chrome', [x - 0.1, F + top + 0.34, z], [x - 0.3, F + top + 0.62, z], 0.017, { seg: 8 })
    b.box('paint', [x - 0.16, F + top + 0.44, z], [0.07, 0.07, 0.05], { color: '#1c1d20', rot: [0, 0, 0.6] })
  }
  b.quad('clearGlass', [[x - 0.09, F + top + 0.3, z1 - 0.05], [x - 0.09, F + top + 0.3, z0 + 0.05], [x - 0.33, F + top + 0.63, z0 + 0.05], [x - 0.33, F + top + 0.63, z1 - 0.05]])
  // Plates and cutlery at the start of the line.
  for (const [k, dz] of [[0, 0.22], [1, 0.62]] as const) for (let i = 0; i < 9 - k * 3; i++) b.box('chrome', [x - 0.63, F + top + 0.02 + i * 0.016, z1 - dz], [0.29, 0.012, 0.36], { color: i % 2 ? '#dfe3e6' : '#b4babf' })

  // The recess: white tiled piers, dropped ceiling with downlights, dark splashback, back counter.
  const bx = IN.x0 + 0.08, wide = COUNTER.x + 0.35
  for (const [a, c] of [[z0 - 1.5, z0], [z1, z1 + 1.3]] as const) {
    b.box('gloss', [(IN.x0 + wide) / 2, F + 1.47, (a + c) / 2], [wide - IN.x0, 2.94, c - a], { color: '#eceae3', collide: true, omit: 'xyY' })
    for (let y = 0.3; y < 2.9; y += 0.3) b.box('paint', [wide + 0.002, F + y, (a + c) / 2], [0.004, 0.008, c - a], { color: '#c9c7c0', omit: 'x' })
    for (let z = a + 0.1; z < c; z += 0.1) b.box('paint', [wide + 0.002, F + 1.47, z], [0.004, 2.94, 0.005], { color: '#d3d1ca', omit: 'xyY' })
  }
  b.box('plaster', [(IN.x0 + wide) / 2, F + 3.22, (z0 + z1) / 2 - 0.1], [wide - IN.x0 + 0.1, 0.6, len + 2.8], { color: '#e8e6e0', collide: true })
  for (let i = 0; i < 6; i++) {
    const z = z0 + (len * (i + 0.5)) / 6
    for (const dx of [-1, -2.6]) {
      b.tube('light', [x + dx, F + 2.915, z], [x + dx, F + 2.905, z], 0.09, { seg: 14, caps: true })
      s.soft.patch(x + dx + 0.1, F + top + 0.05, z, 1.5, 1.5, [1.22, 1.18, 1.1])
    }
  }
  b.box('gloss', [bx + 0.01, F + 1.25, zc], [0.03, 0.75, len], { color: '#4a5650', omit: 'xyzZ' })
  b.box('chrome', [bx + 0.36, F + 0.86, zc], [0.7, 0.05, len - 0.1], { color: '#c4c9cc' })
  b.box('paint', [bx + 0.34, F + 0.42, zc], [0.62, 0.84, len - 0.1], { color: '#8d9398', omit: 'xyYzZ' })
  b.collider([bx + 0.36, F + 0.5, zc], [0.72, 1, len])
  for (let i = 0; i < 6; i++) {
    const z = z0 + 0.9 + i * 1.85
    b.tube('chrome', [bx + 0.36, F + 0.88, z], [bx + 0.36, F + 0.88 + 0.28 + (i % 3) * 0.07, z], 0.17 + (i % 2) * 0.05, { seg: 14, caps: true, color: '#c9ced2' })
  }
  framed(s, [bx, F + 2.02, zc - 1.2], 'e', 2.1, 0.95, noticeBoard, { frame: '#17181a', ppm: 200 })
  s.lit.sign([bx + 0.057, F + 2.02, zc + 2.2], FACE.e, 1.9, 0.95, menuScreen, 260)
  b.box('paint', [bx + 0.025, F + 2.02, zc + 2.2], [0.05, 1.02, 1.97], { color: '#0e0f11', omit: 'x' })
  // Side table with tea urns, against the north pier.
  b.box('chrome', [x + 0.1, F + 0.87, z0 - 0.75], [0.7, 0.04, 1.35], { collide: false })
  b.box('gloss', [x + 0.1, F + 0.55, z0 - 0.75], [0.6, 0.6, 1.25], { color: '#5b5e61' })
  strips((u) => [x + 0.41, 0, z0 - 1.375 + u], 12, 1.25 / 12, 'e')
  b.collider([x + 0.1, F + 0.5, z0 - 0.75], [0.72, 1, 1.4])
  for (const dz of [-1.1, -0.72]) {
    b.box('paint', [x + 0.05, F + 1.17, z0 + dz], [0.4, 0.56, 0.32], { color: '#4a2a1b' })
    b.box('paint', [x + 0.05, F + 1.47, z0 + dz], [0.42, 0.06, 0.34], { color: '#2f1b12' })
    b.tube('chrome', [x + 0.26, F + 0.98, z0 + dz], [x + 0.32, F + 0.98, z0 + dz], 0.018, { seg: 6 })
  }
  for (let i = 0; i < 8; i++) tumbler(b, [x + 0.02 + (i % 2) * 0.1, F + 0.89, z0 - 0.42 + Math.floor(i / 2) * 0.095])
  s.signs.sign([wide + 0.02, F + 1.95, z0 - 0.75], FACE.e, 0.62, 0.42, rule(['TAKE ONLY', 'WHAT YOU', 'CAN FINISH']), 300)
  s.signs.sign([wide + 0.02, F + 1.95, z1 + 0.65], FACE.e, 0.62, 0.42, rule(['PLATES BACK', 'AT THE', 'WASH-UP']), 300)
}
const DOME = new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2)

const rule = (lines: string[]): Draw => (g, w, h) => {
  fill(g, w, h, BRAND)
  lines.forEach((t, i) => line(g, t, w / 2, h * (0.24 + i * 0.26), h * 0.19, { weight: 700, max: w * 0.86, color: '#fff' }))
}
const noticeBoard: Draw = (g, w, h) => {
  fill(g, w, h, '#1d1f21')
  const sheets: [number, number, number, number, string][] = [[0.05, 0.1, 0.17, 0.5, 'MESS COMMITTEE'], [0.26, 0.08, 0.2, 0.36, 'WASTE LOG'], [0.5, 0.12, 0.2, 0.66, 'THIS WEEK'], [0.74, 0.1, 0.2, 0.62, 'FARM TO PLATE'], [0.27, 0.54, 0.18, 0.36, 'LOST: 1 STEEL BOTTLE']]
  for (const [x, y, ww, hh, title] of sheets) {
    g.fillStyle = '#f4f2ec'
    g.fillRect(x * w, y * h, ww * w, hh * h)
    line(g, title, (x + ww / 2) * w, (y + 0.07) * h, h * 0.055, { max: ww * w * 0.88, color: BRAND, weight: 700 })
    g.fillStyle = '#a5a8ab'
    for (let i = 0; i < Math.floor((hh - 0.18) / 0.055); i++) g.fillRect((x + 0.015) * w, (y + 0.14 + i * 0.055) * h, (ww - 0.03) * w * (i % 3 === 2 ? 0.6 : 0.95), h * 0.012)
  }
}
const menuScreen: Draw = (g, w, h) => {
  fill(g, w, h, '#15181b')
  g.fillStyle = BRAND
  g.fillRect(0, 0, w, h * 0.2)
  line(g, 'ON THE COUNTER', w * 0.04, h * 0.105, h * 0.11, { align: 'left', weight: 800, color: '#fff' })
  line(g, 'sample menu', w * 0.96, h * 0.105, h * 0.07, { align: 'right', weight: 500, color: '#ffd9dc' })
  const cols = [['Breakfast', 'Poha', 'Paratha, curd', 'Chai'], ['Lunch', 'Sambar, rice', 'Dal, roti', 'Seasonal sabzi'], ['Snacks', 'Pakora', 'Chai', ''], ['Dinner', 'Sambar, rice', 'Paneer, roti', 'Kheer']]
  cols.forEach((c, i) => {
    const x = w * (0.04 + i * 0.24)
    line(g, c[0], x, h * 0.33, h * 0.085, { align: 'left', weight: 700, color: '#ff9b52' })
    c.slice(1).forEach((t, k) => line(g, t, x, h * (0.47 + k * 0.125), h * 0.072, { align: 'left', weight: 500, color: '#f3f1ea', max: w * 0.225 }))
  })
  line(g, 'Sambar, always.', w * 0.04, h * 0.9, h * 0.07, { align: 'left', weight: 600, color: '#9fc46a' })
}

// ---------------------------------------------------------------- mezzanine and stair

function mezzanine(s: Space) {
  const { b } = s, x0 = IN.x0, zN = R.z0 + 0.06, tongue = { x1: STAIR.x0 - 0.1, z0: 93.25 }
  slab(b, { x: [x0, EDGE], z: [zN, SOUTH], y: M, thickness: 0.16, material: 'floorTile', color: TILE, under: 'paint', underColor: DECK, edge: 'paint' })
  slab(b, { x: [EDGE, tongue.x1], z: [tongue.z0, STAIR.z0 - 0.01], y: M, thickness: 0.16, material: 'floorTile', color: TILE, under: 'paint', underColor: DECK, edge: 'paint' })
  // Folded steel deck, joists and the deep grey edge beam with its pale lip.
  for (let z = zN + 0.15; z < SOUTH; z += 0.3) b.box('paint', [(x0 + EDGE) / 2, M - 0.185, z], [EDGE - x0, 0.055, 0.14], { color: '#33383d', omit: 'xXY' })
  for (const z of [79.9, 83.4, 86.9, 90.4, 93.9, 97.4]) b.box('paint', [(x0 + EDGE) / 2, M - 0.34, z], [EDGE - x0, 0.28, 0.14], { color: '#4a5056', omit: 'xXY' })
  b.box('paint', [-52.3, M - 0.4, (zN + SOUTH) / 2], [0.2, 0.4, SOUTH - zN], { color: '#565d63', omit: 'zZY' })
  b.box('paint', [EDGE + 0.02, M - 0.38, (zN + SOUTH) / 2], [0.16, 0.6, SOUTH - zN], { color: GREY })
  for (const y of [M - 0.09, M - 0.67]) b.box('paint', [EDGE + 0.05, y, (zN + SOUTH) / 2], [0.3, 0.045, SOUTH - zN], { color: GREY })
  b.box('paint', [EDGE + 0.12, M - 0.01, (zN + tongue.z0) / 2], [0.05, 0.16, tongue.z0 - zN], { color: '#e4e4e0' })
  b.box('paint', [EDGE + 0.12, M - 0.01, (STAIR.z0 + SOUTH) / 2], [0.05, 0.16, SOUTH - STAIR.z0], { color: '#e4e4e0' })
  b.collider([EDGE + 0.02, M - 0.42, (zN + SOUTH) / 2], [0.3, 0.55, SOUTH - zN])
  // Hangers: the zigzag of heavy members that ties the edge beam to the roof.
  const joints: [number, number][] = [[SOUTH - 0.1, M - 0.1], [94.1, TOP], [88.8, M - 0.1], [83.5, TOP], [zN + 0.15, M - 0.1]]
  for (let i = 0; i + 1 < joints.length; i++) beam(b, 'paint', [EDGE + 0.3, joints[i][1], joints[i][0]], [EDGE + 0.3, joints[i + 1][1], joints[i + 1][0]], 0.16, 0.26, { color: GREY })
  for (const [z, y] of joints.slice(1, 4)) b.box('paint', [EDGE + 0.3, y > 6 ? y - 0.2 : y - 0.05, z], [0.2, 0.55, 0.7], { color: '#666d73' })
  const glass = { style: 'glass', color: '#2b2f33', handrail: '#202327', height: 1.1 } as const
  railing(b, [[EDGE - 0.12, M, zN + 0.1], [EDGE - 0.12, M, tongue.z0]], glass)
  railing(b, [[EDGE - 0.12, M, STAIR.z0 + 0.05], [EDGE - 0.12, M, SOUTH]], glass)
  railing(b, [[EDGE - 0.05, M, tongue.z0 + 0.05], [tongue.x1 - 0.06, M, tongue.z0 + 0.05], [tongue.x1 - 0.06, M, STAIR.z0]], { color: '#43484e', handrail: BRAND, style: 'cable', height: 1.05 })
  // Stair: up to the wall on the outside, back under the deck's edge.
  const half = { width: STAIR.w, rise: (M - F) / 2 }, zl = STAIR.z0 + STAIR.run
  openStairs(b, { ...half, p: [STAIR.x0 + STAIR.w / 2, F, STAIR.z0], ry: LOOK.s })
  openStairs(b, { ...half, p: [STAIR.x0 - 0.12 - STAIR.w / 2, F + half.rise, zl], ry: LOOK.n })
  const lx0 = STAIR.x0 - 0.12 - STAIR.w, lx1 = STAIR.x0 + STAIR.w, lz = (zl + SOUTH) / 2
  b.box('paint', [(lx0 + lx1) / 2, F + half.rise - 0.05, lz], [lx1 - lx0, 0.1, SOUTH - zl], { color: '#7b8187', collide: true })
  railing(b, [[lx1 - 0.03, F + half.rise, zl], [lx1 - 0.03, F + half.rise, SOUTH]], { color: '#43484e', handrail: BRAND, style: 'cable' })
  for (const x of [lx0 + 0.1, lx1 - 0.1]) b.box('paint', [x, F + half.rise / 2, zl + 0.1], [0.12, half.rise, 0.12], { color: '#43484e', collide: true, omit: 'yY' })
  // Low headroom below the landing holds the steel tray table, so nobody walks into it.
  const tx = (lx0 + lx1) / 2, tw = lx1 - lx0 - 0.3
  for (const [y, d] of [[0.84, 1.3], [0.3, 1.2]] as const) b.box('chrome', [tx, F + y, 98.95], [tw, 0.035, d], { color: y > 0.5 ? '#d6dadd' : '#aab0b4' })
  for (const i of [-1, 0, 1]) for (const k of [-1, 1]) b.tube('chrome', [tx + i * (tw / 2 - 0.08), F, 98.95 + k * 0.56], [tx + i * (tw / 2 - 0.08), F + 0.83, 98.95 + k * 0.56], 0.022, { seg: 6, color: '#b9bfc3' })
  for (const [dx, n] of [[-1.05, 14], [-0.6, 9], [0.05, 12], [0.5, 5], [1, 11]] as const) for (let i = 0; i < n; i++) b.box('chrome', [tx + dx, F + 0.87 + i * 0.017, 98.72], [0.38, 0.012, 0.29], { color: i % 2 ? '#e1e5e7' : '#aeb5b9' })
  b.collider([(lx0 + lx1) / 2, F + 0.9, 98.9], [lx1 - lx0, 1.8, 1.5])
  // Ducts below the deck and in the roof.
  const duct = (a: P3, c: P3, r: number) => {
    b.tube('chrome', a, c, r, { seg: 16, color: '#8f969b' })
    const n = Math.floor(Math.hypot(c[0] - a[0], c[2] - a[2]) / 1.1), alongX = a[2] === c[2]
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), p: P3 = [a[0] + (c[0] - a[0]) * t, a[1], a[2] + (c[2] - a[2]) * t], d = 0.02
      b.tube('chrome', [p[0] - (alongX ? d : 0), p[1], p[2] - (alongX ? 0 : d)], [p[0] + (alongX ? d : 0), p[1], p[2] + (alongX ? 0 : d)], r + 0.02, { seg: 16, color: '#b9bfc3' })
    }
  }
  duct([-54.3, M - 0.55, 79], [-54.3, M - 0.55, 99.4], 0.26)
  duct([-54.3, M - 0.55, 88.65], [-47, M - 0.55, 88.65], 0.2)
  duct([-55.8, TOP - 0.6, 78.8], [-55.8, TOP - 0.6, 99.5], 0.34)
  for (const z of [82.4, 85.1, 87.75, 91, 93.4, 97]) strip(b, [-48, M - 0.52, z], 1.8)
  strip(b, [-57.4, M - 0.52, 97.2], 1.5)
  strip(b, [-52.6, M - 0.52, 98.4], 1.5)
}

function coffee(s: Space) {
  const { b } = s, x = -57.2, z0 = 81.6, z1 = 87, zc = (z0 + z1) / 2
  b.box('timber', [x - 0.3, M + 0.52, zc], [0.6, 1.04, z1 - z0], { color: '#7a5236', omit: 'yY', collide: true })
  b.box('gloss', [x - 0.28, M + 1.06, zc], [0.76, 0.05, z1 - z0 + 0.1], { color: '#26282b' })
  b.box('timber', [(IN.x0 + x) / 2, M + 0.52, z1 - 0.3], [x - IN.x0, 1.04, 0.6], { color: '#7a5236', omit: 'yY', collide: true })
  b.box('gloss', [(IN.x0 + x) / 2 - 0.02, M + 1.06, z1 - 0.28], [x - IN.x0, 0.05, 0.76], { color: '#26282b' })
  for (let z = z0 + 0.12; z < z1; z += 0.12) b.box('paint', [x + 0.002, M + 0.55, z], [0.01, 0.95, 0.018], { color: '#4d3222', omit: 'xyY' })
  b.collider([(IN.x0 + x) / 2, M + 0.6, z0 + 0.03], [x - IN.x0, 1.2, 0.06])
  b.box('timber', [(IN.x0 + x) / 2, M + 0.52, z0 + 0.03], [x - IN.x0, 1.04, 0.06], { color: '#7a5236', omit: 'y' })
  // Espresso machine, grinder, cups, cake cabinet.
  b.box('chrome', [x - 0.32, M + 1.3, 82.9], [0.5, 0.42, 0.85], { color: '#b9bec2' })
  b.box('paint', [x - 0.32, M + 1.52, 82.9], [0.52, 0.04, 0.88], { color: '#1b1c1e' })
  b.box('paint', [x - 0.58, M + 1.34, 82.9], [0.04, 0.12, 0.6], { color: '#b3202c' })
  for (const dz of [-0.22, 0.22]) b.tube('chrome', [x - 0.6, M + 1.2, 82.9 + dz], [x - 0.72, M + 1.18, 82.9 + dz], 0.02, { seg: 6 })
  b.tube('paint', [x - 0.3, M + 1.09, 83.7], [x - 0.3, M + 1.36, 83.7], 0.09, { seg: 10, color: '#1b1c1e' })
  b.tube('clearGlass', [x - 0.3, M + 1.36, 83.7], [x - 0.3, M + 1.6, 83.7], 0.07, { r2: 0.13, seg: 12, caps: true })
  for (let i = 0; i < 12; i++) b.tube('paint', [x - 0.42 + (i % 3) * 0.1, M + 1.54, 82.62 + Math.floor(i / 3) * 0.15], [x - 0.42 + (i % 3) * 0.1, M + 1.61, 82.62 + Math.floor(i / 3) * 0.15], 0.032, { r2: 0.042, seg: 9, caps: true, color: '#f5f2ea' })
  b.box('clearGlass', [x - 0.32, M + 1.32, 85], [0.52, 0.46, 1.1])
  b.box('paint', [x - 0.32, M + 1.56, 85], [0.54, 0.03, 1.12], { color: '#1b1c1e' })
  for (const y of [1.12, 1.33]) {
    b.box('chrome', [x - 0.32, M + y, 85], [0.48, 0.015, 1.04])
    for (let i = 0; i < 5; i++) b.tube('paint', [x - 0.32, M + y + 0.01, 84.62 + i * 0.19], [x - 0.32, M + y + 0.07, 84.62 + i * 0.19], 0.065, { seg: 10, caps: true, color: ['#6b3a1f', '#e8c98d', '#8f2430', '#d99b4a', '#f0e3c8'][(i + (y > 1.2 ? 2 : 0)) % 5] })
  }
  // Back wall: shelf, menu, sign.
  const wx = IN.x0 + 0.09
  b.box('timber', [wx + 0.012, M + 1.55, zc], [0.02, 3.1, z1 - z0], { color: '#8a6040', omit: 'xy' })
  for (const y of [1.45, 1.8]) b.box('timber', [wx + 0.14, M + y, 82.7], [0.26, 0.03, 1.8], { color: '#c59a68' })
  for (let i = 0; i < 9; i++) for (const y of [1.465, 1.815]) b.tube('paint', [wx + 0.14, M + y, 81.95 + i * 0.19], [wx + 0.14, M + y + 0.17, 81.95 + i * 0.19], 0.055, { seg: 9, caps: true, color: ['#6b4327', '#f3efe6', '#b3202c', '#2f4a3a'][(i + (y > 1.6 ? 1 : 0)) % 4] })
  s.lit.sign([wx + 0.04, M + 2.62, zc], FACE.e, 2.6, 0.62, (g, w, h) => {
    fill(g, w, h, '#1f1511')
    line(g, 'COFFEE', w / 2, h * 0.52, h * 0.72, { weight: 800, color: '#fff3dc' })
  }, 200)
  s.lit.sign([wx + 0.04, M + 1.75, 85.2], FACE.e, 1.9, 0.85, (g, w, h) => {
    fill(g, w, h, '#191512')
    const items = ['Filter coffee', 'Cappuccino', 'Cold coffee', 'Lemon iced tea', 'Muffin']
    items.forEach((t, i) => line(g, t, w * 0.07, h * (0.16 + i * 0.145), h * 0.105, { align: 'left', weight: 500, color: '#ffe9c9' }))
    line(g, 'best guess at', w * 0.93, h * 0.74, h * 0.062, { align: 'right', weight: 400, color: '#c9a77f' })
    line(g, 'the real cafe', w * 0.93, h * 0.82, h * 0.062, { align: 'right', weight: 400, color: '#c9a77f' })
  }, 260)
  s.soft.patch(x - 0.3, M + 1.09, zc, 1.6, 5.2, [1.2, 1.12, 1], 0.7)
}

// ---------------------------------------------------------------- south wall and corners

function vending(s: Space, p: P3) {
  const { b } = s, lime = '#8cc63a'
  // Faces north, back to the wall.
  b.at(p, FACE.n, () => {
    b.box('gloss', [0, 0.95, 0], [0.96, 1.86, 0.78], { color: lime, collide: true, omit: 'yZ' })
    for (const [x, y, w, h] of [[-0.455, 0.95, 0.05, 1.86], [0.33, 0.95, 0.3, 1.86], [-0.125, 1.83, 0.61, 0.1], [-0.125, 0.3, 0.61, 0.56]] as const) b.box('gloss', [x, y, 0.39], [w, h, 0.04], { color: lime, omit: 'z' })
    b.box('light', [-0.125, 1.76, 0.33], [0.58, 0.02, 0.04])
    b.box('paint', [-0.125, 1.18, 0.02], [0.61, 1.2, 0.02], { color: '#f4f4f0', omit: 'z' })
    const packs = ['#e0262b', '#f0a21c', '#2f6fb7', '#7c2f8e', '#1f8f4d', '#f2d024', '#ef6a2c', '#f4f0e6']
    for (let r = 0; r < 5; r++) {
      const y = 0.62 + r * 0.24
      b.box('chrome', [-0.125, y, 0.18], [0.6, 0.012, 0.34])
      for (let c = 0; c < 6; c++) for (const z of [0.12, 0.27]) b.box('paint', [-0.38 + c * 0.102, y + 0.085, z], [0.082, r > 2 ? 0.15 : 0.13, 0.05], { color: packs[(c * 3 + r * 5) % packs.length], rot: [-0.08, 0, 0] })
    }
    b.quad('clearGlass', [[-0.43, 0.58, 0.4], [0.18, 0.58, 0.4], [0.18, 1.78, 0.4], [-0.43, 1.78, 0.4]])
    b.box('paint', [-0.125, 0.3, 0.412], [0.5, 0.2, 0.012], { color: '#1a1c1e', omit: 'z' })
    b.box('paint', [0.33, 1.3, 0.412], [0.2, 0.34, 0.012], { color: '#1a1c1e', omit: 'z' })
    b.box('light', [0.33, 1.4, 0.42], [0.15, 0.09, 0.006], { omit: 'z', color: '#9fdcff' })
    for (let i = 0; i < 9; i++) b.box('paint', [0.28 + (i % 3) * 0.05, 1.3 - Math.floor(i / 3) * 0.05, 0.42], [0.034, 0.034, 0.008], { color: '#d9dcde', omit: 'z' })
  })
  s.signs.sign([p[0] - 0.33, p[1] + 1.66, p[2] - 0.415], FACE.n, 0.26, 0.3, (g, w, h) => {
    fill(g, w, h, lime)
    ;['SNACKS', '&', 'DRINKS'].forEach((t, i) => line(g, t, w / 2, h * (0.22 + i * 0.28), h * 0.2, { max: w * 0.88, weight: 800, color: '#fff' }))
  }, 400)
  s.soft.patch(p[0], p[1] + 0.013, p[2] - 0.2, 1.7, 1.7, 0.5, 0.6)
}

function southWall(s: Space) {
  const { b } = s, z = SOUTH, h = TOP - F
  const door = { at: -45.8, w: 2, h: 2.5 }
  wallZ(b, z + 0.09, IN.x0, IN.x1, F, h, { t: 0.18, color: '#f5f7fa', inner: '#f5f7fa', gaps: [
    { ...door, fill: 'door' }, { at: -53.1, w: 2, h: 1.05, sill: 1.05, fill: 'open' },
  ] })
  // Long painted panel at the east end, where the wall is blank.
  framed(s, [-35.6, F + 1.75, z], 'n', 4.6, 1.9, farm, { frame: '#3a3f44', ppm: 150, edge: 0.05 })
  // Wash-up hatch: a lit room behind a sill where plates go back.
  const hx = -53.1
  b.at([hx, F, z + 0.18], 0, () => {
    b.box('plaster', [0, 1.6, 1.1], [2.6, 1.5, 0.05], { color: '#dfe3e2' })
    for (const k of [-1, 1]) b.box('plaster', [k * 1.28, 1.6, 0.55], [0.05, 1.5, 1.1], { color: '#cfd4d3' })
    b.box('plaster', [0, 2.33, 0.55], [2.6, 0.05, 1.1], { color: '#e5e7e5' })
    b.box('light', [0, 2.29, 0.5], [1.6, 0.03, 0.08])
    b.box('chrome', [0, 1.0, 0.5], [2.5, 0.06, 1.1], { color: '#b5bbbf' })
    for (let i = 0; i < 3; i++) for (let k = 0; k < 7 - i * 2; k++) b.box('chrome', [-0.7 + i * 0.5, 1.045 + k * 0.018, 0.55], [0.38, 0.012, 0.29], { color: k % 2 ? '#e1e5e7' : '#b4babf' })
    b.tube('chrome', [0.85, 1.03, 0.7], [0.85, 1.45, 0.7], 0.02, { seg: 8 })
  })
  b.box('chrome', [hx, F + 1.02, z - 0.16], [2.3, 0.05, 0.5], { color: '#cdd2d5' })
  b.box('gloss', [hx, F + 0.5, z - 0.02], [2.2, 1, 0.04], { color: '#eceae3', omit: 'Z' })
  b.collider([hx, F + 0.75, z], [2.3, 1.5, 0.4])
  s.signs.sign([hx - 0.5, F + 2.32, z - 0.012], FACE.n, 0.8, 0.24, plate(['PLATES']), 300)
  s.signs.sign([hx + 0.5, F + 2.32, z - 0.012], FACE.n, 0.8, 0.24, plate(['CUTLERY']), 300)
  // Handwash trough with taps, then the water cooler and tray rack.
  const tx = -56.7
  b.box('chrome', [tx, F + 0.78, z - 0.27], [2.6, 0.05, 0.54], { color: '#c3c9cc' })
  for (const dz of [-0.53, -0.02]) b.box('chrome', [tx, F + 0.86, z + dz], [2.6, 0.16, 0.03], { color: '#cfd4d7' })
  for (const dx of [-1.29, 1.29]) b.box('chrome', [tx + dx, F + 0.43, z - 0.27], [0.03, 0.9, 0.54], { color: '#b5bbbf' })
  b.box('gloss', [tx, F + 1.35, z - 0.012], [2.7, 0.85, 0.02], { color: '#5f7a70', omit: 'Z' })
  // Grey-green tile round the wet corner.
  for (const [a, c, y0, y1] of [[-59.5, -51.6, 0, 1.0], [-59.5, -54.12, 1.0, 1.78], [-52.08, -51.6, 1.0, 1.78]] as const) b.box('gloss', [(a + c) / 2, F + (y0 + y1) / 2, z - 0.005], [c - a, y1 - y0, 0.01], { color: '#5f7a70', omit: 'Z' })
  for (let y = 0.2; y < 1.8; y += 0.2) b.box('paint', [-56.8, F + y, z - 0.0235], [5.3, 0.006, 0.002], { color: '#87a097', omit: 'Z' })
  for (let i = 0; i < 5; i++) {
    const x = tx - 1.02 + i * 0.51
    b.tube('chrome', [x, F + 1.12, z], [x, F + 1.12, z - 0.17], 0.014, { seg: 6 })
    b.tube('chrome', [x, F + 1.12, z - 0.17], [x, F + 1.04, z - 0.19], 0.014, { seg: 6 })
  }
  b.collider([tx, F + 0.5, z - 0.27], [2.64, 1, 0.56])
  s.signs.sign([tx, F + 2.02, z - 0.02], FACE.n, 1.5, 0.24, plate(['WASH HANDS HERE']), 240)
  s.soft.patch(tx, F + 0.013, z - 0.35, 3.1, 1.1, 0.55, 0.4)
  b.box('chrome', [-58.85, F + 0.72, z - 0.26], [0.62, 1.44, 0.48], { color: '#d3d8da', collide: true, omit: 'y' })
  b.box('paint', [-58.85, F + 1.18, z - 0.505], [0.56, 0.42, 0.012], { color: '#2c5f8f', omit: 'Z' })
  for (const dx of [-0.15, 0.15]) b.tube('chrome', [-58.85 + dx, F + 0.95, z - 0.5], [-58.85 + dx, F + 0.95, z - 0.58], 0.018, { seg: 6 })
  s.signs.sign([-58.85, F + 1.22, z - 0.514], FACE.n, 0.46, 0.22, plate(['DRINKING', 'WATER'], { bg: '#2c5f8f', sub: 1 }), 300)
  // Dark glazed drinks and sweets cabinet by the door, kitchen door, notices.
  b.at([-48.75, F, z - 0.36], FACE.n, () => {
    b.box('paint', [0, 0.28, 0], [1.9, 0.56, 0.66], { color: '#24272a', omit: 'y' })
    b.box('paint', [0, 1.38, 0], [1.9, 0.05, 0.66], { color: '#24272a' })
    b.box('paint', [0, 0.97, -0.31], [1.9, 0.82, 0.03], { color: '#34383c' })
    for (const x of [-0.93, 0.93]) b.box('paint', [x, 0.97, 0], [0.03, 0.82, 0.66], { color: '#24272a' })
    b.box('light', [0, 1.345, 0.2], [1.8, 0.02, 0.05])
    for (const y of [0.6, 0.95]) {
      b.box('chrome', [0, y, 0], [1.84, 0.015, 0.56])
      for (let i = 0; i < 11; i++) {
        const c = ['#d9a63c', '#e9dcc0', '#8f2430', '#e8842a', '#6b8f2d', '#f3efe6'][(i + (y > 0.7 ? 2 : 0)) % 6]
        if (y < 0.7) b.box('paint', [-0.82 + i * 0.164, y + 0.05, 0.08], [0.12, 0.08, 0.3], { color: c })
        else b.tube('gloss', [-0.82 + i * 0.164, y + 0.01, 0.08], [-0.82 + i * 0.164, y + 0.24, 0.08], 0.034, { r2: 0.022, seg: 8, caps: true, color: c })
      }
    }
    b.quad('clearGlass', [[-0.93, 0.56, 0.33], [0.93, 0.56, 0.33], [0.93, 1.36, 0.33], [-0.93, 1.36, 0.33]])
    b.collider([0, 0.7, 0], [1.9, 1.4, 0.68])
  })
  s.soft.patch(-48.75, F + 0.013, z - 0.4, 2.6, 1.3, 0.5, 0.45)
  shutDoor(s, [-50.75, F, z], 'n', { name: 'KITCHEN', w: 1, color: '#7a5236' })
  s.signs.sign([-48.1, F + 1.85, z - 0.012], FACE.n, 0.4, 0.3, rule(['QUEUE', 'FROM THE', 'LEFT']), 300)
  s.signs.sign([-45.8, F + 2.78, z - 0.012], FACE.n, 1.9, 0.26, plate(['←  RECEPTION AND LIFT'], { bg: '#2f3439' }), 220)
  putProp(b, 'planter', [-44.25, F, z - 0.45], 1)
  vending(s, [-39.35, F, z - 0.42])
  // Big quote on the white wall above, seen from the mezzanine and the open half.
  s.signs.sign([-36.3, F + 4.75, z - 0.012], FACE.n, 5.4, 1.5, (g, w, hh) => {
    fill(g, w, hh, BRAND)
    line(g, 'EAT TOGETHER.', w * 0.05, hh * 0.31, hh * 0.34, { align: 'left', weight: 800, color: '#fff', max: w * 0.9 })
    line(g, 'WASTE NOTHING.', w * 0.05, hh * 0.69, hh * 0.34, { align: 'left', weight: 800, color: '#ffc9b0', max: w * 0.9 })
  }, 150)
}

function shell(s: Space) {
  const { b } = s, [x0, x1, z0] = [IN.x0, IN.x1, R.z0]
  // Floors: zigzag tile with plain bands along the counter, the south wall and the glazing.
  const lay = (x: [number, number], z: [number, number], plain: boolean) => {
    const w = x[1] - x[0], d = z[1] - z[0]
    b.box(plain ? 'floorTile' : 'messFloor', [(x[0] + x[1]) / 2, F - 0.075, (z[0] + z[1]) / 2], [w, 0.15, d], { color: plain ? TILE : undefined, omit: 'yxXzZ' })
  }
  const bands = [-53.4, -52.4] as const
  lay([x0, bands[0]], [z0, 95.6], false)
  lay([bands[0], bands[1]], [z0, 95.6], true)
  lay([bands[1], x1], [z0, CUT.z0], false)
  lay([bands[1], CUT.x], [CUT.z0, 95.6], false)
  lay([x0, CUT.x], [95.6, R.z1], true)
  lay([CUT.x, x1], [CUT.z1, R.z1], true)
  const base = (x: [number, number], z: [number, number]) => b.collider([(x[0] + x[1]) / 2, F - 0.25, (z[0] + z[1]) / 2], [x[1] - x[0], 0.5, z[1] - z[0]])
  base([x0, CUT.x], [z0, R.z1])
  base([CUT.x, x1], [z0, CUT.z0])
  base([CUT.x, x1], [CUT.z1, R.z1])
  // Through the doorway to the court, a hair low so the shell's own threshold wins if it has one.
  b.box('granite', [DOOR.p[0] - WALL / 2, F - 0.08, DOOR.p[2]], [WALL, 0.15, DOOR.width], { color: '#8d8f92', omit: 'yxX' })
  b.collider([DOOR.p[0] - WALL / 2, F - 0.25, DOOR.p[2]], [WALL, 0.5, DOOR.width])
  b.box('fabric', [CUT.x - 1, F + 0.008, DOOR.p[2]], [1.5, 0.012, 2.3], { color: '#3a3d40', omit: 'y' })
  b.box('plaster', [x0 + 0.04, (F + TOP) / 2, (z0 + SOUTH) / 2], [0.08, TOP - F, SOUTH - z0], { color: '#f5f7fa', collide: true, omit: 'xyY' })
  // Black roof with steel, baffles and lights.
  for (const [xa, xb, za, zb] of [[x0, CUT.x, z0, SOUTH], [CUT.x, x1, z0, CUT.z0], [CUT.x, x1, CUT.z1, SOUTH]] as const) b.box('plaster', [(xa + xb) / 2, TOP + 0.05, (za + zb) / 2], [xb - xa, 0.1, zb - za], { color: '#1b1d20', collide: true, omit: 'Y' })
  for (const x of [-56.2, -52.3, -47.9, -39.6, -35.8]) b.box('paint', [x, TOP - 0.14, (z0 + SOUTH) / 2], [0.16, 0.28, SOUTH - z0], { color: '#34383d', omit: 'Y' })
  b.box('paint', [EDGE + 0.3, TOP - 0.16, (z0 + SOUTH) / 2], [0.24, 0.32, SOUTH - z0], { color: '#4a5056', omit: 'Y' })
  const boards = { spacing: 0.82, colors: ['#4b4e52', '#3f4246', '#4b4e52', '#8d9095', '#c9cacb', '#e8762a', '#e8762a'] }, split = CUT.z0 - 0.3
  ceilingBaffles(b, [(x0 + x1) / 2, TOP - 0.45, (z0 + 0.4 + split) / 2], x1 - x0 - 1, split - z0 - 0.4, { seed: 11, ...boards })
  ceilingBaffles(b, [(x0 + 0.5 + CUT.x - 0.3) / 2, TOP - 0.45, (split + SOUTH - 0.4) / 2], CUT.x - 0.8 - x0, SOUTH - 0.4 - split, { seed: 4, ...boards })
  const r = rng(5)
  for (let i = 0; i < 9; i++) for (const x of [-57.5, -51, -46.5, -40, -35.5]) {
    const z = 79.5 + i * 2.3
    strip(b, [Math.min(x + (r() - 0.5) * 1.6, z > CUT.z0 - 0.3 ? CUT.x - 1.4 : 99), TOP - 0.92, z], 2.2)
  }
  // Columns: grey concrete by the glass with steel shoes for the roof, white tile below the deck.
  const tall = (x: number, z: number) => {
    column(b, [x, F, z], TOP - F, 0.62, { color: '#d9d7d1' })
    b.box('paint', [x, TOP - 0.45, z], [0.7, 0.5, 0.7], { color: GREY, omit: 'yY' })
    for (const k of [-1, 1]) for (const dy of [-0.15, 0.15]) b.box('paint', [x + k * 0.36, TOP - 0.45 + dy, z], [0.03, 0.06, 0.4], { color: '#565d63' })
    s.soft.patch(x, F + 0.013, z, 1.5, 1.5, 0.5, 0.5)
    // The foot is clad in the counter's tiles: grey, black, red and white in two courses.
    const tile = rng(Math.round(Math.abs(x * 7 + z))), tints = ['#66696c', '#7b7e80', '#525558', '#17181a', '#c81f2c', '#c81f2c', '#eeeeea'], w = 0.62 / 6
    for (let side = 0; side < 4; side++) b.at([x, F, z], (side * Math.PI) / 2, () => {
      for (const course of [0, 1, 2]) for (let i = 0; i < 6; i++) b.box('gloss', [-0.31 + (i + 0.5) * w, 0.17 + course * 0.33, 0.316], [w - 0.006, 0.32, 0.014], { color: tints[Math.floor(tile() * tints.length)], omit: 'zyYxX' })
    })
    b.box('chrome', [x, F + 1.02, z], [0.66, 0.03, 0.66], { color: '#aab1b5' })
  }
  tall(-34.4, 84.3)
  tall(-34.4, 91.4)
  tall(-41, 79.6)
  beam(b, 'paint', [-34.4, TOP - 0.55, 84.5], [-34.4, F + 3.4, 91.1], 0.14, 0.24, { color: GREY })
  for (const z of [79.75, 90.4]) {
    column(b, [-52.75, F, z], M - F - 0.4, 0.7, { material: 'gloss', color: '#eceae3' })
    for (let y = 0.3; y < 3.3; y += 0.3) for (const k of [-1, 1]) {
      b.box('paint', [-52.75 + k * 0.352, F + y, z], [0.004, 0.008, 0.7], { color: '#c9c7c0' })
      b.box('paint', [-52.75, F + y, z + k * 0.352], [0.7, 0.008, 0.004], { color: '#c9c7c0' })
    }
    column(b, [-52.75, M, z], TOP - M, 0.62, { color: '#d9d7d1' })
    s.soft.patch(-52.75, F + 0.013, z, 1.6, 1.6, 0.5, 0.5)
    s.signs.sign([-52.75 + 0.358, F + 1.75, z], FACE.e, 0.45, 0.6, poster(z < 85 ? 0 : 1), 260)
  }
  s.signs.sign([-34.4 - 0.315, F + 1.75, 84.3], FACE.w, 0.45, 0.6, poster(2), 260)
  s.signs.sign([-34.4 - 0.315, F + 1.75, 91.4], FACE.w, 0.45, 0.6, poster(3), 260)
  // Deep shade under the deck and along the walls.
  s.soft.patch((x0 + EDGE) / 2, F + 0.011, (z0 + SOUTH) / 2, EDGE - x0 + 2.4, SOUTH - z0 + 1, 0.8, 2.6)
  s.soft.room(x0, x1, z0, SOUTH, F, TOP, { width: 1.1, floor: 0.8, open: 'e' })
  for (const [a, c] of [[z0, SOUTH]] as const) s.soft.strip([x0 + 0.09, M - 0.2, a], [x0 + 0.09, M - 0.2, c], [x0 + 0.09, F + 2.3, c], [x0 + 0.09, F + 2.3, a], 1.3, 0.62)
  s.soft.strip([x0, M - 0.16, SOUTH - 0.012], [EDGE, M - 0.16, SOUTH - 0.012], [EDGE, F + 2.1, SOUTH - 0.012], [x0, F + 2.1, SOUTH - 0.012], 1.6, 0.62)
  s.soft.patch(-35.4, F + 0.014, 86.2, 5.2, 15.8, [1.4, 1.37, 1.3], 2.4, 'day')
  s.soft.patch(-46, F + 0.0145, 79.6, 25, 3, [1.3, 1.28, 1.22], 1.4, 'day')
  s.soft.patch(-46, M + 0.0145, 79.6, 25, 3, [1.3, 1.28, 1.22], 1.4, 'day')
}

/** Campus farm to counter, in flat shapes. */
const farm: Draw = (g, w, h) => {
  fill(g, w, h, '#f0dcae')
  g.fillStyle = '#ee8a3a'
  g.beginPath()
  g.arc(w * 0.8, h * 0.34, h * 0.2, 0, 7)
  g.fill()
  for (const [y, c, k] of [[0.5, '#c9b04a', 0], [0.62, '#8fa03c', 1], [0.76, '#4f7a3a', 2]] as const) {
    g.fillStyle = c
    g.beginPath()
    g.moveTo(-4, h * 1.1)
    for (let i = 0; i <= 24; i++) g.lineTo((w * i) / 24, h * (y + 0.05 * Math.sin(i * 0.42 + k * 2)))
    g.lineTo(w + 4, h * 1.1)
    g.fill()
  }
  // Rows of crops, then a thali set down in front of them.
  g.strokeStyle = '#2f5a2c'
  g.lineWidth = h * 0.012
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) {
    const x = w * (0.02 + i * 0.039), y = h * (0.83 + 0.03 * Math.sin(i * 1.7))
    g.beginPath()
    g.moveTo(x, y + h * 0.1)
    g.quadraticCurveTo(x, y + h * 0.03, x + s * h * 0.045, y - h * 0.02)
    g.stroke()
  }
  g.fillStyle = '#c3202f'
  g.fillRect(w * 0.06, h * 0.12, w * 0.42, h * 0.33)
  line(g, 'FARM TO PLATE', w * 0.27, h * 0.24, h * 0.13, { weight: 800, color: '#fff', max: w * 0.38 })
  line(g, 'Some of today\'s greens grew on campus', w * 0.27, h * 0.37, h * 0.055, { weight: 500, color: '#ffe3e5', max: w * 0.38 })
  g.fillStyle = '#d9dee1'
  g.beginPath()
  g.ellipse(w * 0.62, h * 0.62, h * 0.24, h * 0.24, 0, 0, 7)
  g.fill()
  ;['#d98f22', '#7f9a2c', '#f6efdc', '#a8431c', '#e9c46a'].forEach((c, i) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(w * 0.62 + Math.cos(i * 1.257 - 1.57) * h * 0.135, h * 0.62 + Math.sin(i * 1.257 - 1.57) * h * 0.135, h * 0.068, 0, 7)
    g.fill()
  })
}

const POSTERS = [
  ['NO FOOD', 'LEFT BEHIND', 'Weigh your plate today'],
  ['MESS', 'COMMITTEE', 'Bring your ideas for next week'],
  ['DRINK', 'WATER', 'Bottles welcome'],
  ['GROWN', 'ON CAMPUS', 'From the farm to the counter'],
]
const poster = (i: number): Draw => (g, w, h) => {
  const [a, c, sub] = POSTERS[i]
  fill(g, w, h, BRAND)
  g.fillStyle = 'rgba(255,255,255,.14)'
  g.beginPath()
  g.arc(w * 0.5, h * 0.72, w * 0.3, 0, 7)
  g.arc(w * 0.5, h * 0.72, w * 0.2, 0, 7, true)
  g.fill()
  line(g, a, w * 0.5, h * 0.17, h * 0.13, { max: w * 0.84, weight: 800, color: '#fff' })
  line(g, c, w * 0.5, h * 0.31, h * 0.13, { max: w * 0.84, weight: 800, color: '#fff' })
  g.textAlign = 'left'
  paragraph(g, sub, w * 0.12, h * 0.8, h * 0.055, w * 0.78, { color: '#ffe3e5', weight: 500 })
}

function upstairs(s: Space) {
  const { b } = s
  // Racks and steel tables at the far end, as in the photo from the mezzanine.
  for (const x of [-54.6, -52.9, -51.2]) {
    for (const dx of [-0.7, 0.7]) for (const dz of [-0.45, -0.05]) b.box('paint', [x + dx, M + 0.9, SOUTH + dz], [0.04, 1.8, 0.04], { color: '#5b6269', omit: 'yY' })
    for (const y of [0.25, 0.85, 1.45, 1.78]) b.box('paint', [x, M + y, SOUTH - 0.25], [1.44, 0.03, 0.44], { color: '#8d949a' })
    for (let i = 0; i < 4; i++) b.tube('chrome', [x - 0.5 + i * 0.33, M + 0.87, SOUTH - 0.25], [x - 0.5 + i * 0.33, M + 1.08 + (i % 2) * 0.1, SOUTH - 0.25], 0.13, { seg: 12, caps: true, color: '#cfd4d7' })
    b.collider([x, M + 0.9, SOUTH - 0.25], [1.5, 1.8, 0.5])
  }
  b.box('chrome', [-48.6, M + 0.86, SOUTH - 0.4], [2.6, 0.04, 0.7], { color: '#c9ced2' })
  b.box('fabric', [-48.6, M + 0.62, SOUTH - 0.4], [2.5, 0.44, 0.6], { color: '#eceae4' })
  for (const dx of [-1.2, 1.2]) b.box('chrome', [-48.6 + dx, M + 0.42, SOUTH - 0.4], [0.04, 0.84, 0.6])
  b.collider([-48.6, M + 0.45, SOUTH - 0.4], [2.6, 0.9, 0.7])
  for (const z of [78.95, 98.6]) putProp(b, 'planter', [-59, M, z], z)
  shutDoor(s, [-45.8, M, SOUTH], 'n', { name: 'LEVEL 1', leaves: 2, w: 1.8, h: 2.3, color: '#5d646b', glazed: true })
  s.signs.sign([-44.1, M + 1.9, SOUTH - 0.012], FACE.n, 0.9, 0.6, rule(['PLEASE CLEAR', 'YOUR', 'TABLE']), 200)
}

export function buildMess(s: Space): Mess {
  shell(s)
  mezzanine(s)
  counter(s)
  coffee(s)
  southWall(s)
  upstairs(s)
  const mess = dining(s)
  // Meals in progress.
  const r = rng(909)
  for (const { p } of mess.tables) for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    if (r() > 0.2) continue
    const x = p[0] - 0.6 + i * 0.6, z = p[2] + side * 0.2
    thali(s.b, [x, p[1] + 0.763, z], (side > 0 ? 0 : Math.PI) + (r() - 0.5) * 0.3, r() < 0.75, Math.floor(r() * 8))
    if (r() < 0.6) tumbler(s.b, [x + 0.23, p[1] + 0.763, z - side * 0.13])
  }
  return mess
}

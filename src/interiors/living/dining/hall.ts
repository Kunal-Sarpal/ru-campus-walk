import * as THREE from 'three'
import { doorLeaf, putProp, rng } from '../../../kit'
import { PODIUM } from '../../../world/buildings'
import type { P3 } from '../../../types'
import type { Cell } from '../common/atlas'
import * as F from '../common/furniture'
import type { Scenery } from '../common/scenery'
import { skirtX, skirtZ, wallX, wallZ, washX, washZ } from '../common/walls'
import {
  BASINS, BAYS, BENCH, BOOTHS, BOOTH_TABLE, COLUMNS, COUNTER, GLASS_ROW, HALL, LINE, LOBBY, PANELS, PIER, PIERS, RADIUS, ROW_X, ROW_Z, SOFFIT, TABLE, TABLES, Y,
} from './plan'

const E = -Math.PI / 2, W = Math.PI / 2, S = Math.PI, T = 0.12
const { x0, x1, z0, z1 } = HALL, MZ = (z0 + z1) / 2, LEN = z1 - z0
const CREAM = '#efe7d6', TILE = '#f1f0ea', GROUT = '#c9c8c1', BLACK = '#26292b', ORANGE = '#ee6a1c'
/** Height of a wall up to the soffit. */
const H = SOFFIT - Y

// ---------------------------------------------------------------- shell of the room

const STONES = ['#beb2a4', '#cdc2b4', '#a89c90', '#8b8480', '#5d5b5e', '#b8ab9d', '#4c4b4f', '#d2c8bb']
/** Long tiles in strips down the hall, each strip out of step with the next. */
function floors(s: Scenery) {
  s.collider([(x0 + x1) / 2, Y - 0.13, MZ], [x1 - x0, 0.26, LEN])
  const q = rng(41), n = 16, w = (x1 - x0) / n
  for (let i = 0; i < n; i++) {
    let z = z0 - q() * 1.8, last = -1
    while (z < z1) {
      const e = Math.min(z1, z + 2.1), a = Math.max(z, z0)
      let k = Math.floor(q() * STONES.length)
      if (k === last) k = (k + 3) % STONES.length
      last = k
      if (e - a > 0.02) s.quad('floorTile', [[x0 + i * w, Y, e], [x0 + (i + 1) * w, Y, e], [x0 + (i + 1) * w, Y, a], [x0 + i * w, Y, a]], { color: STONES[k] })
      z += 2.1
    }
  }
  s.corners([(x0 + x1) / 2, Y + 0.004, MZ], x1 - x0, LEN, { soft: 0.9, k: 0.35 })
}

const FELT = { maroon: '#c23a58', mustard: '#f09a26', charcoal: '#4a5155' }
/** Rows of felt panels hung under a black soffit, with slim lights in the gaps. The duct along the columns divides them. */
function ceilings(s: Scenery) {
  s.box('paint', [(x0 + x1) / 2, SOFFIT + 0.05, MZ], [x1 - x0, 0.1, LEN], { color: '#17191b', omit: 'xXzZY', collide: true })
  // The glass runs on above the ceiling: a dark band shuts it off.
  s.box('paint', [x1 + 0.02, (SOFFIT + PODIUM.glassTop) / 2, MZ], [0.05, PODIUM.glassTop - SOFFIT + 0.1, LEN], { color: '#1d2022', omit: 'yYzZ' })
  const q = rng(7), kinds = Object.values(FELT), pitch = 2.52, n = Math.floor((LEN - 0.2) / pitch), start = z0 + (LEN - n * pitch) / 2
  const rows: { x: number; w: number; light: boolean }[] = []
  for (let i = 0; i < 5; i++) rows.push({ x: x0 + 0.85 + i * 1.44, w: 1.2, light: i === 1 || i === 3 })
  for (let i = 0; i < 4; i++) rows.push({ x: LINE + 1.4 + i * 1.44, w: 1.2, light: i === 0 || i === 2 })
  rows.forEach(({ x, w, light }, i) => {
    let k = i % 3
    for (let j = 0; j < n; j++) {
      const z = start + (j + 0.5) * pitch
      // Colours come in runs of one to three, as they were hung.
      if (q() < 0.72) k = (k + 1 + Math.floor(q() * 1.7)) % 3
      const drop = q() < 0.16 ? 0.12 : 0
      const c = new THREE.Color(kinds[k]).multiplyScalar(0.94 + q() * 0.12), y = PANELS + drop, l = pitch - 0.14, a = w / 2, b = l / 2, u = 0.05
      // The edge leans in towards the top.
      s.at([x, y, z], 0, () => {
        s.quad('fabric', [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]], { color: c })
        const side = c.clone().multiplyScalar(0.72)
        s.quad('fabric', [[a, 0, b], [a, 0, -b], [a - u, 0.15, -b + u], [a - u, 0.15, b - u]], { color: side })
        s.quad('fabric', [[-a, 0, -b], [-a, 0, b], [-a + u, 0.15, b - u], [-a + u, 0.15, -b + u]], { color: side })
        s.quad('fabric', [[-a, 0, b], [a, 0, b], [a - u, 0.15, b - u], [-a + u, 0.15, b - u]], { color: side })
        s.quad('fabric', [[a, 0, -b], [-a, 0, -b], [-a + u, 0.15, -b + u], [a - u, 0.15, -b + u]], { color: side })
      })
      if (light && j % 2 === 0) {
        s.box('light', [x + 0.72, PANELS + 0.02, z + 0.5], [0.055, 0.05, 2.3], { omit: 'Y' })
        s.glow([x + 0.72, Y + 0.008, z + 0.5], 0.5, 2, { soft: 1.5, k: 0.2 })
      }
    }
  })
  // Grey duct along the round columns, with its glossy black edge and two steel pipes.
  s.box('paint', [LINE + 0.05, (PANELS - 0.1 + SOFFIT) / 2, MZ], [0.95, SOFFIT - PANELS + 0.1, LEN], { color: '#6d7476', omit: 'YzZ' })
  s.box('gloss', [LINE - 0.55, PANELS + 0.05, MZ], [0.26, 0.3, LEN], { color: '#1b1d1f', omit: 'XzZ' })
  for (const [dx, dy, r] of [[0.68, 0.1, 0.05], [0.8, 0.16, 0.035]] as const) s.tube('chrome', [LINE + dx, PANELS + dy, z0], [LINE + dx, PANELS + dy, z1], r, { seg: 8 })
  // Fans hang through the gaps in step with the columns.
  for (let z = z0 + 4; z < z1 - 1; z += 6) for (const x of [-47.1, -38.72]) {
    s.tube('paint', [x, PANELS - 0.02, z], [x, SOFFIT, z], 0.012, { seg: 5, color: '#e9e8e3' })
    putProp(s, 'ceilingFan', [x, PANELS + 0.12, z])
  }
}

const FACETS = 26
/** Round column clad in upright tiles: black foot, grey to elbow height, white above, plain plaster over that. */
function column(s: Scenery, x: number, z: number, notice: boolean) {
  const joint = 0.006, step = (Math.PI * 2) / FACETS
  s.tube('paint', [x, Y, z], [x, Y + 2.72, z], RADIUS - 0.008, { seg: FACETS, color: '#a9aaa4' })
  s.tube('plaster', [x, Y + 2.72, z], [x, SOFFIT, z], RADIUS - 0.004, { seg: FACETS, color: CREAM })
  const row = (y0: number, y1: number, color: string, k: number) => {
    const c = new THREE.Color(color), shades = [1, 0.965, 1.02, 0.985].map((m) => c.clone().multiplyScalar(m))
    for (let i = 0; i < FACETS; i++) {
      const a = i * step + joint / RADIUS, b = (i + 1) * step - joint / RADIUS, r = RADIUS + 0.002
      const p = (t: number, y: number): P3 => [x + Math.sin(t) * r, Y + y, z + Math.cos(t) * r]
      s.quad('gloss', [p(a, y0 + joint), p(b, y0 + joint), p(b, y1 - joint), p(a, y1 - joint)], { color: shades[(i * 5 + k * 3) % 4] })
    }
  }
  for (let k = 0; k < 2; k++) row(k * 0.3, (k + 1) * 0.3, '#2b3336', k)
  for (let k = 0; k < 3; k++) row(0.6 + k * 0.3, 0.6 + (k + 1) * 0.3, '#bcc0ba', k)
  for (let k = 0; k < 4; k++) row(1.5 + k * 0.305, 1.5 + (k + 1) * 0.305, '#f4f3ec', k)
  for (const a of [0, Math.PI / 4]) s.collider([x, Y + H / 2, z], [RADIUS * 1.76, H, RADIUS * 1.76 * (a ? 1 : 0.94)], [0, a, 0])
  s.shade([x, Y + 0.005, z], RADIUS * 1.5, RADIUS * 1.5, { soft: 0.6, k: 0.5 })
  if (notice) {
    s.box('paint', [x, Y + 1.72, z + RADIUS + 0.008], [0.4, 0.52, 0.012], { color: '#8fc3de' })
    s.art('notice', [x, Y + 1.74, z + RADIUS + 0.016], 0.35, 0.36)
  }
}

/** Joints of large white tiles over a plain face, in the local xy plane facing -z. */
function joints(s: Scenery, w: number, y0: number, y1: number, z: number, tile: [number, number]) {
  const nx = Math.round(w / tile[0]), ny = Math.max(1, Math.round((y1 - y0) / tile[1]))
  const line = (a: number, b: number, c: number, d: number) => s.quad('paint', [[b, c, z], [a, c, z], [a, d, z], [b, d, z]], { color: GROUT })
  for (let i = 1; i < nx; i++) line(-w / 2 + (i * w) / nx - 0.004, -w / 2 + (i * w) / nx + 0.004, y0, y1)
  for (let j = 1; j < ny; j++) line(-w / 2, w / 2, y0 + ((y1 - y0) * j) / ny - 0.004, y0 + ((y1 - y0) * j) / ny + 0.004)
}

const CREAMY = '#f3e3cb', PATTERN = ['#ec6b25', '#d3272f', '#f0b03e', '#ee7a35', '#c9252e', '#f2be5a']
/** Folding partition across the north end: leaves of cream squares with triangles in orange, red and mustard. */
function triangleWall(s: Scenery) {
  const w = x1 - x0, n = 14, leaf = w / n, top = PANELS + 0.1, foot = Y + 0.05, rows = 7, h = (top - foot) / rows
  const q = rng(23), zf = z0 + 0.09
  s.box('paint', [(x0 + x1) / 2, (Y + SOFFIT) / 2, z0 + 0.035], [w, H, 0.07], { color: '#33302e', omit: 'xXyYz' })
  s.box('chrome', [(x0 + x1) / 2, top + 0.05, z0 + 0.09], [w, 0.09, 0.12], { omit: 'xXz' })
  for (let i = 0; i < n; i++) {
    const a = x0 + i * leaf + 0.012, z = zf + (i % 2) * 0.014, cw = (leaf - 0.024) / 2
    s.box('paint', [a + cw, (foot + top) / 2, z - 0.02], [cw * 2, top - foot, 0.036], { color: '#3a3330', omit: 'zyY' })
    for (let j = 0; j < rows; j++) for (const c of [0, 1]) {
      const l = a + c * cw, r = l + cw, b = foot + j * h, t = b + h, m = z + 0.001
      const A: P3 = [l, b, m], B: P3 = [r, b, m], C: P3 = [r, t, m], D: P3 = [l, t, m]
      const pick = () => PATTERN[Math.floor(q() * PATTERN.length)], flip = (i * 2 + c + j) % 2 === 0
      const one = pick(), two = q() < 0.72 ? CREAMY : pick(), k = q()
      if (k < 0.13) s.quad('paint', [A, B, C, D], { color: CREAMY })
      else if (k < 0.2) s.quad('paint', [A, B, C, D], { color: one })
      else if (flip) {
        s.quad('paint', [A, B, C, C], { color: k < 0.62 ? one : two })
        s.quad('paint', [A, C, D, D], { color: k < 0.62 ? two : one })
      } else {
        s.quad('paint', [A, B, D, D], { color: k < 0.62 ? one : two })
        s.quad('paint', [B, C, D, D], { color: k < 0.62 ? two : one })
      }
    }
    if (i === 8) s.box('chrome', [a + 0.12, Y + 1.05, z + 0.03], [0.03, 0.2, 0.04])
  }
  s.collider([(x0 + x1) / 2, Y + H / 2, z0 - 0.02], [w, H, 0.24])
}

// ---------------------------------------------------------------- food

const FOOD: Cell[] = ['dal', 'rice', 'paneer', 'sabzi']
/** Pressed steel tray with its compartments filled. */
function tray(s: Scenery, p: P3, r: number, seed: number, full = true) {
  s.at(p, r, () => {
    s.box('chrome', [0, 0.008, 0], [0.38, 0.014, 0.28], { omit: 'y' })
    for (const x of [-1, 1]) s.box('chrome', [x * 0.186, 0.017, 0], [0.01, 0.02, 0.28], { omit: 'y' })
    for (const z of [-1, 1]) s.box('chrome', [0, 0.017, z * 0.136], [0.38, 0.02, 0.01], { omit: 'yxX' })
    if (!full) return
    const cup = (cell: Cell, x: number, z: number, w: number, d: number) => s.artFlat(cell, [x, 0.0175, z], w, d)
    cup('rice', -0.085, 0.052, 0.15, 0.13)
    cup('roti', 0.095, 0.055, 0.14, 0.12)
    cup(FOOD[seed % 3 === 1 ? 2 : 0], -0.12, -0.072, 0.1, 0.1)
    cup('sabzi', 0, -0.072, 0.1, 0.1)
    cup(seed % 2 ? 'sweet' : 'salad', 0.12, -0.072, 0.1, 0.1)
  })
}
const tumbler = (s: Scenery, p: P3) => s.tube('chrome', p, [p[0], p[1] + 0.11, p[2]], 0.028, { r2: 0.036, seg: 9 })
function jug(s: Scenery, p: P3) {
  s.tube('chrome', p, [p[0], p[1] + 0.2, p[2]], 0.075, { r2: 0.055, seg: 12 })
  s.tube('chrome', [p[0], p[1] + 0.2, p[2]], [p[0], p[1] + 0.23, p[2]], 0.055, { r2: 0.068, seg: 12 })
  s.box('chrome', [p[0], p[1] + 0.13, p[2] + 0.095], [0.016, 0.14, 0.02])
}
/** Deep serving pan with a lid pushed half off, and a ladle. */
function pan(s: Scenery, x: number, y: number, z: number, cell: Cell, lid: boolean) {
  s.tube('chrome', [x, y, z], [x, y + 0.17, z], 0.225, { r2: 0.245, seg: 20 })
  s.tube('chrome', [x, y + 0.16, z], [x, y + 0.175, z], 0.262, { seg: 20 })
  s.geometry('paint', new THREE.CircleGeometry(0.236, 20).rotateX(-Math.PI / 2), [x, y + 0.125, z], { color: '#6b4524' })
  s.artFlat(cell, [x, y + 0.13, z], 0.33, 0.33)
  s.tube('chrome', [x + 0.05, y + 0.14, z - 0.05], [x + 0.2, y + 0.36, z + 0.16], 0.008, { seg: 5 })
  if (lid) s.at([x - 0.13, y + 0.18, z + 0.1], [0.1, 0, -0.12], () => {
    s.tube('chrome', [0, 0, 0], [0, 0.045, 0], 0.25, { r2: 0.1, seg: 20, caps: true })
    s.tube('paint', [0, 0.045, 0], [0, 0.075, 0], 0.022, { seg: 8, caps: true, color: F.DARK })
  })
}

/** White-tiled counter with a black top. Along it from the south: trays, hot dishes, breads, salad, water. */
function serving(s: Scenery) {
  const { front, depth, z0: a, z1: b } = COUNTER, len = b - a, top = 0.92
  // Customers stand on the local -z side, and local x runs south.
  s.at([front - depth / 2, Y, (a + b) / 2], E, () => {
    s.box('gloss', [0, 0.49, 0], [len, 0.78, depth - 0.05], { color: TILE, omit: 'yYZ' })
    joints(s, len, 0.1, 0.88, -depth / 2 + 0.022, [0.62, 0.39])
    s.box('paint', [0, 0.05, 0.02], [len - 0.04, 0.1, depth - 0.1], { color: BLACK, omit: 'yYZ' })
    s.box('granite', [0, top - 0.02, 0], [len + 0.06, 0.045, depth + 0.06], { color: '#2c2f32' })
    s.collider([0, 0.5, 0], [len, 1, depth])
    s.shade([0, 0.005, 0], len, depth, { soft: 0.45, k: 0.5 })
    // Trays and tumblers.
    for (let k = 0; k < 4; k++) for (let j = 0; j < 7 + ((k * 3) % 5); j++) tray(s, [len / 2 - 0.35 - k * 0.45, top + 0.004 + j * 0.022, 0.02], 0, 0, false)
    for (let k = 0; k < 18; k++) tumbler(s, [len / 2 - 2.05 - (k % 6) * 0.085, top + 0.003, -0.12 + Math.floor(k / 6) * 0.09])
    // Hot dishes in pairs, each pair on its steel warmer.
    const dishes: Cell[] = ['dal', 'dal', 'paneer', 'paneer', 'sabzi', 'sabzi', 'rice', 'rice']
    dishes.forEach((cell, i) => {
      const x = len / 2 - 3.15 - i * 0.58
      if (i % 2 === 0) {
        s.box('chrome', [x - 0.29, top + 0.045, 0.02], [1.1, 0.08, 0.6], { omit: 'y' })
        s.box('paint', [x - 0.29, top + 0.28, -0.32], [0.3, 0.09, 0.008], { rot: [-0.2, 0, 0], color: '#fbf6ea' })
        s.box('chrome', [x - 0.29, top + 0.16, -0.315], [0.012, 0.18, 0.012])
      }
      pan(s, x, top + 0.085, 0.02, cell, i % 3 === 2)
    })
    // Rotis in cloth-lined baskets, then salad bowls.
    for (let k = 0; k < 2; k++) {
      const x = -1.95 - k * 0.62
      s.tube('paint', [x, top, 0], [x, top + 0.13, 0], 0.2, { r2: 0.26, seg: 18, color: '#b98645' })
      s.geometry('fabric', new THREE.CylinderGeometry(0.25, 0.2, 0.05, 18, 1, true), [x, top + 0.125, 0], { color: '#f1ead9' })
      for (let j = 0; j < 7; j++) s.artFlat('roti', [x + ((j * 7) % 3 - 1) * 0.02, top + 0.08 + j * 0.011, ((j * 5) % 3 - 1) * 0.02], 0.34, 0.34, j)
    }
    for (let k = 0; k < 3; k++) {
      const x = -3.25 - k * 0.5
      s.tube('chrome', [x, top, 0], [x, top + 0.13, 0], 0.13, { r2: 0.21, seg: 18 })
      s.geometry('paint', new THREE.CircleGeometry(0.195, 18).rotateX(-Math.PI / 2), [x, top + 0.11, 0], { color: '#7fa04a' })
      s.artFlat((['salad', 'chaas', 'sweet'] as const)[k], [x, top + 0.115, 0], 0.28, 0.28)
    }
    for (let k = 0; k < 2; k++) jug(s, [-4.75 - k * 0.24, top, -0.05])
    s.glow([0.5, top + 0.006, 0], len - 2, 0.5, { soft: 0.3, k: 0.35, color: '#ffe2b4' })
  })
  // Tiled wall behind, with a prep bench and hanging ladles.
  s.at([x0, Y, 54.4], E, () => {
    s.box('gloss', [0, 1.35, -0.012], [13.2, 2.7, 0.024], { color: TILE, omit: 'Zy' })
    joints(s, 13.2, 0, 2.7, -0.0255, [0.6, 0.3])
    F.plaque(s, 'serve', [0.4, 2.25, -0.024], 0, 1.3, 0.24, 0.3)
    F.framed(s, 'todayMenu', [-3.4, 1.9, -0.024], 0, 1.05, 0.7, '#7a4a2a')
    for (const cx of [-2.8, 1.6]) {
      s.box('chrome', [cx, 1.42, -0.17], [2.6, 0.03, 0.28])
      for (const a2 of [-1.2, 1.2]) s.box('chrome', [cx + a2, 1.34, -0.12], [0.03, 0.14, 0.2])
      for (let k = 0; k < 5; k++) {
        const r = 0.09 + ((k * 3) % 4) * 0.018, h = 0.12 + (k % 3) * 0.05
        s.tube('chrome', [cx - 1.05 + k * 0.5, 1.435, -0.17], [cx - 1.05 + k * 0.5, 1.435 + h, -0.17], r, { seg: 14, caps: true })
      }
    }
    F.plaque(s, 'waste', [3.6, 1.75, -0.024], 0, 0.95, 0.29, 0.05)
  })
  // Way to the kitchen: grey leaves with a narrow pane, always shut.
  s.at([x0, Y, 61.75], E, () => {
    s.box('paint', [0, 1.1, -0.02], [1.6, 2.2, 0.05], { color: '#4d5356', omit: 'yZ' })
    for (const k of [-1, 1]) {
      doorLeaf(s, [k * 0.37, 0, -0.06], 0.72, 2.12, { color: '#8b9296', collide: false })
      s.box('paint', [k * 0.16, 1.42, -0.09], [0.1, 0.62, 0.012], { color: '#22282b' })
    }
    s.at([0, 2.36, 0], 0, () => F.plaque(s, 'kitchen', [0, 0, 0], 0, 0.7, 0.18, 0.15))
  })
  F.waterCooler(s, [x0 + 0.24, Y, 47.3], E)
  s.glow([front + 0.9, Y + 0.009, 54], 1.2, 9, { soft: 1, k: 0.16 })
}

/** Steel wire rack with stacked trays, crates and jars. */
function rack(s: Scenery, p: P3, r: number, seed: number) {
  const w = 1.5, d = 0.5, h = 1.5
  s.at(p, r, () => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) s.box('chrome', [x * (w / 2 - 0.02), h / 2, z * (d / 2 - 0.02)], [0.03, h, 0.03], { omit: 'y' })
    const levels = [0.2, 0.62, 1.04, 1.46]
    for (const y of levels) {
      for (const z of [-1, 1]) s.box('chrome', [0, y, z * (d / 2 - 0.02)], [w, 0.025, 0.02])
      for (let i = 0; i < 9; i++) s.box('chrome', [-w / 2 + 0.1 + i * 0.1625, y, 0], [0.012, 0.012, d - 0.04], { omit: 'zZ' })
    }
    const colors = ['#3f7fb5', '#d9a02c', '#c5342f', '#5a8f4c']
    for (const [k, y] of [[0, levels[0]], [1, levels[1]]] as const) for (const x of [-0.42, 0.1, 0.52]) {
      if ((k + seed + Math.round(x * 10)) % 3) s.box('plastic', [x, y + 0.14, 0], [0.38, 0.24, 0.36], { color: colors[(k + seed + Math.round(x * 3) + 8) % 4], omit: 'y' })
      else for (let j = 0; j < 8; j++) tray(s, [x, y + 0.015 + j * 0.022, 0], 0, 0, false)
    }
    for (const x of [-0.45, 0, 0.45]) for (let j = 0; j < 5 + ((seed + Math.round(x * 4) + 8) % 4); j++) tray(s, [x, levels[2] + 0.015 + j * 0.022, 0], 0, 0, false)
    s.collider([0, h / 2, 0], [w, h, d])
    s.shade([0, 0.005, 0], w, d, { soft: 0.3, k: 0.45 })
  })
}

/** Hand wash in the north-west corner, plates back on the racks beside it. */
function washing(s: Scenery) {
  const { depth, z0: a, z1: b } = BASINS, len = b - a
  s.at([x0, Y, (a + b) / 2], E, () => {
    s.box('gloss', [0, 1.2, -0.012], [len + 0.4, 2.4, 0.024], { color: TILE, omit: 'Zy' })
    joints(s, len + 0.4, 0.94, 2.4, -0.0255, [0.6, 0.3])
    s.box('gloss', [0, 0.47, -depth / 2], [len, 0.76, depth - 0.05], { color: TILE, omit: 'yYZ' })
    joints(s, len, 0.1, 0.84, -depth + 0.022, [0.6, 0.37])
    s.box('paint', [0, 0.05, -depth / 2 + 0.02], [len - 0.04, 0.1, depth - 0.08], { color: BLACK, omit: 'yYZ' })
    s.box('granite', [0, 0.86, -depth / 2], [len + 0.04, 0.045, depth + 0.04], { color: '#2c2f32' })
    s.collider([0, 0.45, -depth / 2], [len, 0.9, depth])
    s.shade([0, 0.005, -depth / 2], len, depth, { soft: 0.35, k: 0.45 })
    for (let i = 0; i < 4; i++) {
      const x = -1.62 + i * 1.08
      s.tube('gloss', [x, 0.884, -0.33], [x, 0.9, -0.33], 0.185, { r2: 0.2, seg: 18, color: '#ffffff' })
      s.geometry('paint', new THREE.CircleGeometry(0.17, 18).rotateX(-Math.PI / 2), [x, 0.892, -0.33], { color: '#c6cecf' })
      s.tube('chrome', [x, 0.884, -0.1], [x, 1.08, -0.1], 0.014)
      s.tube('chrome', [x, 1.08, -0.1], [x, 1.05, -0.24], 0.011)
      s.box('plastic', [x + 0.36, 1.2, -0.07], [0.09, 0.17, 0.09], { color: '#fbfaf6' })
    }
    F.plaque(s, 'wash', [0, 1.95, -0.024], 0, 0.95, 0.25, 0.25)
  })
  rack(s, [-45.6, Y, z0 + 0.5], S, 1)
  rack(s, [-43.9, Y, z0 + 0.5], S, 2)
  rack(s, [-39.4, Y, z0 + 0.5], S, 3)
  s.at([-44.75, Y, z0 + 0.13], S, () => F.plaque(s, 'trays', [0, 1.95, 0], 0, 1.1, 0.24, 0.25))
  putProp(s, 'dustbin', [-46.85, Y, z0 + 0.55], 0)
  putProp(s, 'dustbin', [-42.7, Y, z0 + 0.55], 0)
}

// ---------------------------------------------------------------- seating

/** White laminate top on splayed steel legs. Long side along x. */
function table(s: Scenery, p: P3, r = 0, l = TABLE.l, w = TABLE.w) {
  s.at(p, r, () => {
    const h = TABLE.h
    s.box('gloss', [0, h - 0.016, 0], [l - 0.012, 0.032, w], { color: '#f2f1ed' })
    for (const x of [-1, 1]) {
      const at = x * (l / 2 - 0.2)
      s.tube('chrome', [at, 0.2, 0], [at, h - 0.03, 0], 0.024, { seg: 8 })
      s.box('chrome', [at, h - 0.045, 0], [0.05, 0.025, w - 0.16], { omit: 'Y' })
      for (const z of [-1, 1]) {
        s.tube('chrome', [at, 0.22, 0], [at, 0.07, z * w * 0.3], 0.018, { seg: 6 })
        s.tube('chrome', [at, 0.07, z * w * 0.3], [at, 0.015, z * w * 0.44], 0.018, { r2: 0.013, seg: 6 })
      }
    }
  })
}

function tables(s: Scenery) {
  const r = rng(12), top = Y + TABLE.h + 0.002
  for (const p of TABLES) table(s, p)
  for (const z of ROW_Z) for (const [a, b] of ROW_X) {
    const m = (a + b) / 2, l = b - a
    s.collider([m, Y + 0.38, z], [l - 0.05, 0.76, TABLE.w - 0.06])
    // The chairs count as solid only up to the seat, and only where they are pushed in.
    s.collider([m, Y + 0.22, z], [l - 0.2, 0.44, TABLE.w + 0.62])
    s.shade([m, Y + 0.005, z], l, 1.2, { soft: 0.4, k: 0.32 })
  }
  TABLES.forEach(([x, , z], i) => {
    if (i % 9 === 0) jug(s, [x + 0.62, top, z])
    if (i % 7 === 3) F.bottle(s, [x - 0.6, top, z + 0.05], ['#3f7fb5', '#d5522f', '#4f9a6a'][i % 3])
    // About one place in six is laid.
    for (const side of [-1, 1]) for (const k of [-0.37, 0.37]) if (r() < 0.16) {
      tray(s, [x + k, top, z + side * 0.18], side > 0 ? 0 : S, i)
      tumbler(s, [x + k + 0.24, top, z + side * 0.24])
    }
  })
}

/** Booths between square piers: channelled orange upholstery, a wood panel behind, white tables. */
function booths(s: Scenery) {
  for (const z of PIERS) {
    s.box('plaster', [x0 + PIER.depth / 2, Y + H / 2, z], [PIER.depth, H, PIER.w], { color: CREAM, omit: 'xyY', collide: true })
    s.shade([x0 + PIER.depth / 2, Y + 0.005, z], PIER.depth, PIER.w, { soft: 0.4, k: 0.42 })
    s.box('granite', [x0 + PIER.depth / 2, Y + 0.05, z], [PIER.depth + 0.02, 0.1, PIER.w + 0.02], { color: '#8b8d90', omit: 'xyY' })
  }
  for (const { z0: a, z1: b } of BAYS) {
    const len = b - a, n = Math.round(len / 0.125), w = len / n, { depth, seat, back } = BENCH
    s.at([x0, Y, (a + b) / 2], E, () => {
      // Greige wall with a pale laminate panel, edged and divided by thin timber beads.
      const lo = 1.62, hi = 3.1, bead = '#a4663a'
      s.box('plaster', [0, (hi + 0.42 + back) / 2, -0.006], [len, hi + 0.42 - back, 0.012], { color: '#cdc6bb', omit: 'Zy' })
      s.box('plastic', [0, (lo + hi) / 2, -0.02], [len, hi - lo, 0.02], { color: '#d8c2a2', omit: 'ZxX' })
      for (const y of [lo, hi]) s.box('timber', [0, y, -0.03], [len, 0.028, 0.03], { color: bead, omit: 'ZxX' })
      for (let i = 0; i < 4; i++) s.box('timber', [-len / 2 + 0.014 + (i * (len - 0.028)) / 3, (lo + hi) / 2, -0.03], [0.028, hi - lo, 0.03], { color: bead, omit: 'ZyY' })
      s.box('plastic', [len / 2 - 0.55, 1.38, -0.02], [0.26, 0.09, 0.014], { color: '#f6f5f1', omit: 'Z' })
      s.box('paint', [0, 0.06, -depth / 2 + 0.03], [len, 0.12, depth - 0.1], { color: BLACK, omit: 'yYZxX' })
      s.box('fabric', [0, (seat + 0.12) / 2, -depth / 2], [len, seat - 0.12, depth - 0.04], { color: '#c9500f', omit: 'yYZxX' })
      const pipe = (y0: number, y1: number, from: number, to: number) => {
        // Each channel is a shallow three-sided roll.
        for (let i = 0; i < n; i++) {
          const l = -len / 2 + i * w, p = 0.022
          const c = [0.86, 1.06, 0.92]
          for (const k of [0, 1, 2]) {
            const u0 = l + [0.004, 0.3, 0.7][k] * w, u1 = l + [0.3, 0.7, 0.996][k] * w, d0 = k === 0 ? 0 : p, d1 = k === 2 ? 0 : p
            s.quad('fabric', [[u1, y0, from - d1], [u0, y0, from - d0], [u0, y1, to - d0], [u1, y1, to - d1]], { color: new THREE.Color(ORANGE).multiplyScalar(c[k]) })
          }
        }
      }
      pipe(seat, back, -0.17, -0.1)
      s.box('fabric', [0, back + 0.01, -0.07], [len, 0.06, 0.13], { color: ORANGE, omit: 'Zy' })
      s.box('fabric', [0, seat - 0.045, -depth / 2 - 0.02], [len, 0.1, depth], { color: ORANGE, omit: 'Zy' })
      s.collider([0, seat / 2, -depth / 2], [len, seat, depth])
      s.collider([0, back / 2, -0.08], [len, back, 0.16])
      s.shade([0, 0.005, -depth / 2], len, depth, { soft: 0.3, k: 0.45 })
      s.shade([0, seat + 0.008, -0.2], len - 0.1, 0.06, { soft: 0.12, k: 0.4 })
    })
  }
  BOOTHS.forEach((p, i) => {
    const { l, w } = BOOTH_TABLE, top = Y + TABLE.h + 0.002
    table(s, p, W, l, w)
    s.collider([p[0], Y + 0.38, p[2]], [w - 0.06, 0.76, l - 0.06])
    s.shade([p[0], Y + 0.005, p[2]], w, l, { soft: 0.35, k: 0.34 })
    if (i % 3 === 0) { tray(s, [p[0] + 0.12, top, p[2] + 0.28], W, i); tumbler(s, [p[0] + 0.15, top, p[2] + 0.02]) }
    if (i % 3 === 1) F.laptop(s, [p[0] - 0.05, top, p[2] - 0.25], E, 'editor')
    if (i % 4 === 2) F.mug(s, [p[0], top, p[2] + 0.1], '#c5342f')
  })
}

// ---------------------------------------------------------------- ends and the glass lobby

const TEAL = '#7fb6b8'
/** Vestibule at the south door: teal glass on three sides, open in the middle towards the hall. */
function lobby(s: Scenery) {
  const { x0: a, x1: b, z0: c, z1: d, top } = LOBBY, m = -40.6, gap = 1, h = top - Y, frame = (p: P3, size: P3) => s.box('paint', p, size, { color: '#2a2e31' })
  const pane = (u0: number, u1: number, z: number) => {
    s.box('clearGlass', [(u0 + u1) / 2, Y + h / 2, z], [u1 - u0, h - 0.1, 0.014], { color: TEAL })
    s.collider([(u0 + u1) / 2, Y + h / 2, z], [u1 - u0, h, 0.06])
    for (const u of [u0, u1]) frame([u, Y + h / 2, z], [0.06, h, 0.08])
    frame([(u0 + u1) / 2, Y + 0.05, z], [u1 - u0, 0.1, 0.07])
  }
  pane(a, m - gap, c)
  pane(m + gap, b, c)
  frame([(a + b) / 2, top - 0.05, c], [b - a, 0.1, 0.09])
  for (const x of [a, b]) {
    s.box('clearGlass', [x, Y + h / 2, (c + d) / 2], [0.014, h - 0.1, d - c], { color: TEAL })
    s.collider([x, Y + h / 2, (c + d) / 2], [0.06, h, d - c])
    for (const y of [Y + 0.05, top - 0.05]) frame([x, y, (c + d) / 2], [0.07, 0.1, d - c])
    frame([x, Y + h / 2, (c + d) / 2], [0.05, h, 0.05])
    // A frosted band at eye height, so nobody walks into it.
    s.box('paint', [x, Y + 1.35, (c + d) / 2], [0.016, 0.05, d - c - 0.1], { color: '#dfe9e8' })
  }
  s.box('paint', [(a + b) / 2, top + 0.03, (c + d) / 2], [b - a + 0.08, 0.06, d - c], { color: '#2a2e31' })
  for (const x of [m - 0.8, m + 0.8]) s.box('light', [x, top - 0.012, (c + d) / 2], [0.09, 0.02, 1.7], { omit: 'Y' })
  s.box('fabric', [m, Y + 0.008, d - 0.75], [1.9, 0.016, 1.1], { color: '#3f4346', omit: 'y' })
  s.glow([m, Y + 0.02, (c + d) / 2], 1.6, 1.6, { soft: 0.8, k: 0.3 })
  for (const x of [a - 0.42, b + 0.42]) F.planter(s, [x, Y, c + 0.35])
}

/** Everything in the dining hall but the chairs, which are instanced. */
export function buildHall(s: Scenery) {
  floors(s)
  ceilings(s)
  COLUMNS.forEach((z, i) => {
    column(s, LINE, z, i % 2 === 1)
    column(s, GLASS_ROW, z, false)
  })
  const wall = { y: Y, t: T, h: H, color: CREAM }
  wallX(s, x0 - T / 2, z0, z1 + T, wall)
  wallZ(s, z1 + T / 2, x0, LINE - 0.35, wall)
  // Lining of the podium's own south wall, open at the door.
  wallZ(s, z1 - 0.012, LINE - 0.35, x1, { ...wall, t: 0.024, collide: false, gaps: [{ at: -40.6, width: 2, height: 2.6 }] })
  washX(s, x0, z0, z1, Y, H, 1, 0.3)
  washZ(s, z1 - 0.026, x0, x1, Y, H, -1, 0.3)
  skirtX(s, x0, 62.6, z1, Y, 1)
  skirtZ(s, z1, x0, LOBBY.x0, Y, -1)
  skirtZ(s, z1 - 0.025, LOBBY.x1, x1, Y, -1)
  triangleWall(s)
  booths(s)
  serving(s)
  washing(s)
  tables(s)
  lobby(s)
  // Daylight from the long glass wall.
  s.glow([x1 - 1.6, Y + 0.011, MZ], 2.6, LEN - 1.5, { soft: 1.6, k: 0.5, when: 'day', color: '#fff6e6' })
  // Extinguisher by the wash basins, a floor mat and plants at the main door.
  s.tube('gloss', [x0 + 0.12, Y + 1.1, 25.35], [x0 + 0.12, Y + 1.55, 25.35], 0.075, { seg: 12, caps: true, color: '#c5202b' })
  s.tube('paint', [x0 + 0.12, Y + 1.55, 25.35], [x0 + 0.12, Y + 1.66, 25.35], 0.03, { seg: 8, caps: true, color: BLACK })
  s.box('fabric', [x1 - 0.95, Y + 0.008, 56], [1.3, 0.016, 2.3], { color: '#3f4346', omit: 'y' })
  s.at([-37.2, Y, z1 - 0.025], 0, () => F.framed(s, 'notice', [0, 1.65, 0], 0, 1.5, 0.82))
  s.at([-45.2, Y, z1], 0, () => {
    F.framed(s, 'chai', [-1.5, 1.8, 0], 0, 0.9, 1.26, '#7a4a2a')
    F.framed(s, 'mandala', [0, 1.8, 0], 0, 0.9, 1.26, '#7a4a2a')
    F.framed(s, 'leafy', [1.5, 1.8, 0], 0, 0.9, 1.26, '#7a4a2a')
  })
}

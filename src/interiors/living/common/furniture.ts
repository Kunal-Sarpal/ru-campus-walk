import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { beam, putProp, rng } from '../../../kit'
import type { P3 } from '../../../types'
import type { Cell } from './atlas'
import type { Scenery } from './scenery'

/**
 * Hostel things the kit does not have. Like the kit's props they stand on y = 0, face local -z and have their back at +z.
 * Everything takes a floor point and a heading.
 */
type Color = THREE.ColorRepresentation
export const WOOD = '#c08a56'
export const DARK = '#23262a'
export const ORANGE = '#db5a14'
export const CREAM = '#ede6d8'
const STEEL = '#b9bfc3'

const legs = (s: Scenery, w: number, d: number, h: number, t: number, color: Color) => {
  for (const x of [-1, 1]) for (const z of [-1, 1]) s.box('paint', [x * (w / 2 - t / 2), h / 2, z * (d / 2 - t / 2)], [t, h, t], { color, omit: 'yY' })
}

// ---------------------------------------------------------------- sleeping

/** A single mattress, 0.915 x 1.98 m, and how high its top lies above the floor. */
export const MATTRESS = { w: 0.915, l: 1.98, h: 0.18 }
export const BED_TOP = { wood: 0.47, white: 0.5 }
export interface Bedding {
  sheet?: Color
  /** Pattern printed on the sheet. */
  print?: Cell
  pillow?: Color
  blanket: Color
  /** Kicked back, thrown over smoothly, or folded in a pile at the foot. */
  how?: 'rumpled' | 'smooth' | 'folded'
  seed?: number
}

/** Box with soft edges, by centre: mattresses, cushions, folded cloth. */
export function softBox(s: Scenery, p: P3, size: P3, color: Color, o: { r?: number; seg?: number; rot?: P3 } = {}) {
  const { r = 0.04, seg = 2, rot } = o
  s.geometry('fabric', new RoundedBoxGeometry(...size, seg, Math.min(r, ...size.map((v) => v / 2 - 0.001))), p, { color, rot })
}
/** Plump pillow with thin corners, by the middle of its underside. */
export function pillow(s: Scenery, p: P3, color: Color, rot: P3 = [0, 0, 0], w = 0.62, d = 0.38, h = 0.13) {
  const g = new RoundedBoxGeometry(w, h, d, 3, h / 2 - 0.002), q = g.getAttribute('position')
  for (let i = 0; i < q.count; i++) {
    const u = (q.getX(i) * 2) / w, k = (q.getZ(i) * 2) / d
    q.setY(i, h / 2 + q.getY(i) * (0.35 + 0.65 * (1 - u ** 4) * (1 - k ** 4)))
  }
  s.geometry('fabric', g, p, { color, rot })
}

/** Blanket lying over a mattress from z0 to z1, hanging down both long sides, with creases and an uneven hem. */
function drape(s: Scenery, top: number, z0: number, z1: number, color: Color, seed: number, loose: number) {
  const nx = 20, nz = 16, half = MATTRESS.w / 2 + 0.01, r = 0.05, q = rng(seed), f = [q() * 6, q() * 6, q() * 6, q() * 6]
  const drop = [0.17 + q() * 0.09 * loose, 0.17 + q() * 0.09 * loose], pos: number[] = [], idx: number[] = []
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const t = j / nz, u = (i / nx) * 2 - 1, side = u < 0 ? -1 : 1
    const reach = half + drop[u < 0 ? 0 : 1] * (1 + 0.2 * loose * Math.sin(t * 7 + f[0] + side)), a = Math.abs(u) * reach, d = a - (half - r)
    const turn = Math.min(Math.max(d / r, 0), Math.PI / 2), nX = Math.sin(turn), nY = Math.cos(turn)
    const x = d <= 0 ? a : half - r + r * nX, y = d <= 0 ? 0 : -r + r * nY - Math.max(0, d - (r * Math.PI) / 2)
    // Long folds across the bed, finer ones along it, and the thrown-back edge piled up near the pillow.
    const crease = 0.5 + 0.28 * Math.sin(t * 17 + u * 3 * side + f[1]) + 0.22 * Math.sin(u * 9 + t * 6 + f[2])
    const pile = Math.exp(-(((t - 0.88) / 0.09) ** 2)) * (0.75 + 0.25 * Math.sin(u * 8 + f[3])) * nY
    const up = 0.006 + crease * (0.006 + 0.02 * loose) + pile * 0.075 * loose
    // Over the edge it swings clear of the frame below.
    const flare = 0.04 * Math.min(1, Math.max(0, d) / 0.12)
    pos.push(side * (x + flare + nX * up), top + y + nY * up, z0 + (z1 - z0) * t + loose * t * 0.07 * Math.sin(u * 4 + f[0]))
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * (nx + 1) + i, m = k + nx + 1
    idx.push(k, m, k + 1, k + 1, m, m + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  s.geometry('fabric', g, [0, 0, 0], { color })
}

/** Mattress in its fitted sheet, pillow and blanket. Head at +z; `top` is the height of the mattress top. */
export function bedding(s: Scenery, top: number, o: Bedding) {
  const { sheet = '#f1eee6', pillow: slip = '#f7f5ef', how = 'rumpled', seed = 1 } = o, { w, l, h } = MATTRESS
  softBox(s, [0, top - h / 2, 0], [w, h, l], sheet, { r: 0.05, seg: 3 })
  if (o.print) s.artFlat(o.print, [0, top + 0.002, 0], w - 0.08, l - 0.08)
  pillow(s, [0.02, top - 0.006, l / 2 - 0.27], slip, [-0.12, 0.05 * (seed % 3 - 1), 0])
  if (how === 'folded') {
    // Folded in three, with a thinner one on top.
    softBox(s, [0, top + 0.035, -l / 2 + 0.33], [w - 0.08, 0.075, 0.52], o.blanket, { r: 0.034 })
    softBox(s, [0.03, top + 0.095, -l / 2 + 0.32], [w - 0.2, 0.05, 0.44], new THREE.Color(o.blanket).lerp(new THREE.Color('#f4efe4'), 0.45), { r: 0.024, rot: [0, 0.05, 0] })
  } else if (how === 'smooth') {
    drape(s, top, -l / 2 + 0.02, 0.36, o.blanket, seed, 0.12)
    // Top edge turned down.
    softBox(s, [0, top + 0.022, 0.29], [w + 0.03, 0.03, 0.24], sheet, { r: 0.014 })
  } else drape(s, top, -l / 2 + 0.02, 0.22, o.blanket, seed, 1)
}

/** White bed with drawers, as in the Old Hostel. Pillow at +z. */
export function bedWhite(s: Scenery, p: P3, r: number, o: Bedding) {
  s.at(p, r, () => {
    const top = BED_TOP.white, base = top - MATTRESS.h + 0.02
    s.box('paint', [0, base / 2, 0], [0.95, base, 2.02], { color: '#efeeea', omit: 'y' })
    s.box('paint', [0, 0.43, 1.0], [0.95, 0.86, 0.035], { color: '#f4f3ef', omit: 'y' })
    for (const x of [-1, 1]) for (const z of [-0.5, 0.5]) {
      s.box('paint', [x * 0.481, base / 2, z], [0.012, base - 0.07, 0.94], { color: '#f8f7f4' })
      s.box('chrome', [x * 0.492, base - 0.07, z], [0.012, 0.014, 0.16])
    }
    s.collider([0, 0.26, 0], [0.95, 0.52, 2.02])
    bedding(s, top, o)
    s.shade([0, 0.006, 0], 0.95, 2.02, { soft: 0.28, k: 0.5 })
  })
}

/** Low bed on a pale wooden box, as in R1. `panel` lines the wall beside it: -1 or 1 is the side along local x. */
export function bedWood(s: Scenery, p: P3, r: number, o: Bedding & { panel?: -1 | 0 | 1 }) {
  s.at(p, r, () => {
    const top = BED_TOP.wood, base = top - MATTRESS.h + 0.02, { panel = 0 } = o
    s.box('timber', [0, base / 2 + 0.02, 0], [0.95, base - 0.04, 2.02], { color: WOOD, omit: 'y' })
    s.box('paint', [0, 0.02, 0], [0.87, 0.04, 1.94], { color: '#4a3a2c', omit: 'yY' })
    s.box('timber', [0, 0.41, 1.0], [0.95, 0.82, 0.035], { color: WOOD, omit: 'y' })
    if (panel) s.box('timber', [panel * 0.475, 0.41, 0], [0.025, 0.82, 1.98], { color: WOOD, omit: 'y' })
    s.collider([0, 0.25, 0], [0.95, 0.5, 2.03])
    bedding(s, top, o)
    s.shade([0, 0.006, 0], 0.95, 2.02, { soft: 0.28, k: 0.52 })
  })
}

// ---------------------------------------------------------------- study

export function deskWood(s: Scenery, p: P3, r: number, w = 1) {
  s.at(p, r, () => {
    s.box('timber', [0, 0.735, 0], [w, 0.035, 0.58], { color: WOOD })
    for (const x of [-1, 1]) s.box('timber', [x * (w / 2 - 0.02), 0.36, 0], [0.035, 0.72, 0.56], { color: WOOD, omit: 'yY' })
    s.box('timber', [0, 0.5, 0.26], [w - 0.07, 0.4, 0.02], { color: '#a87443', omit: 'xX' })
    s.box('timber', [w / 2 - 0.24, 0.56, -0.01], [0.42, 0.3, 0.52], { color: '#cc9964' })
    for (const y of [0.49, 0.63]) s.box('chrome', [w / 2 - 0.24, y, -0.278], [0.12, 0.012, 0.012])
    s.collider([0, 0.38, 0], [w, 0.76, 0.58])
    s.shade([0, 0.006, 0], w, 0.58, { soft: 0.3, k: 0.5 })
  })
}

/** White A-frame ladder shelf with wooden boards. */
export function ladderShelf(s: Scenery, p: P3, r: number, h = 1.95) {
  s.at(p, r, () => {
    for (const x of [-0.31, 0.31]) {
      beam(s, 'paint', [x, 0, -0.34], [x, h, 0.2], 0.03, 0.045, { color: '#f4f3ef' })
      beam(s, 'paint', [x, 0, 0.24], [x, h, 0.24], 0.03, 0.045, { color: '#f4f3ef' })
    }
    const boards = [0.32, 0.78, 1.22, 1.62]
    boards.forEach((y, i) => {
      const front = -0.34 + (0.54 * y) / h, d = 0.24 - front + 0.03
      s.box('timber', [0, y, (front + 0.25) / 2], [0.6, 0.025, d], { color: WOOD })
      if (i < 3) s.artQuad('spines', [[-0.26, y + 0.014, front + 0.09], [0.08 + i * 0.05, y + 0.014, front + 0.09], [0.08 + i * 0.05, y + 0.25, front + 0.09], [-0.26, y + 0.25, front + 0.09]], { part: [i * 0.3, 0, i * 0.3 + 0.4, 1] })
    })
    s.box('paint', [0.19, 0.42, 0.06], [0.17, 0.17, 0.2], { color: '#e2b23b' })
    s.box('paint', [0.18, 1.72, 0.12], [0.13, 0.17, 0.13], { color: '#2f7f86' })
    s.collider([0, h / 2, 0.02], [0.66, h, 0.5])
    s.shade([0, 0.006, -0.04], 0.62, 0.56, { soft: 0.25, k: 0.4 })
  })
}

/** Plain wooden chair. */
export function chairWood(s: Scenery, p: P3, r: number, seat: Color = '#e2b23b') {
  s.at(p, r, () => {
    legs(s, 0.42, 0.42, 0.43, 0.035, '#8a5a34')
    s.box('paint', [0, 0.445, 0], [0.44, 0.04, 0.44], { color: seat })
    for (const x of [-1, 1]) s.box('paint', [x * 0.19, 0.67, 0.2], [0.035, 0.44, 0.03], { rot: [0.1, 0, 0], color: '#8a5a34' })
    s.box('paint', [0, 0.8, 0.215], [0.36, 0.17, 0.02], { rot: [0.1, 0, 0], color: seat })
    s.shade([0, 0.006, 0], 0.4, 0.4, { soft: 0.2, k: 0.35 })
  })
}

export function laptop(s: Scenery, p: P3, r: number, screen: 'editor' | 'lofi') {
  s.at(p, r, () => {
    s.box('paint', [0, 0.01, 0], [0.34, 0.018, 0.24], { color: '#8d9197' })
    s.artFlat('keys', [0, 0.02, -0.02], 0.3, 0.13, Math.PI)
    s.at([0, 0.02, 0.115], [0.28, 0, 0], () => {
      s.box('paint', [0, 0.11, 0.006], [0.34, 0.22, 0.01], { color: '#7c8086' })
      s.art(screen, [0, 0.112, -0.0005], 0.32, 0.2, { rot: [0, Math.PI, 0], glow: 0.75 })
    })
  })
}

export function deskLamp(s: Scenery, p: P3, r: number, color: Color = '#d5522f') {
  s.at(p, r, () => {
    s.tube('paint', [0, 0, 0], [0, 0.02, 0], 0.075, { seg: 14, caps: true, color })
    s.tube('paint', [0, 0.02, 0], [0.02, 0.26, 0.08], 0.008, { color: STEEL })
    s.tube('paint', [0.02, 0.26, 0.08], [0, 0.4, -0.07], 0.008, { color: STEEL })
    s.tube('paint', [0, 0.41, -0.07], [0, 0.35, -0.12], 0.025, { r2: 0.07, seg: 12, color })
    s.tube('light', [0, 0.352, -0.118], [0, 0.35, -0.12], 0.058, { seg: 10, caps: true })
    s.glow([0, 0.004, -0.15], 0.16, 0.1, { soft: 0.26, k: 0.7, color: '#ffd9a0' })
  })
}

export function books(s: Scenery, p: P3, r: number, n = 4, seed = 1) {
  const q = rng(seed), c = ['#b3262e', '#2f5f8f', '#e2a93b', '#3f7f5a', '#5b3a6b', '#d5522f']
  s.at(p, r, () => {
    for (let i = 0; i < n; i++) s.box('paint', [0, 0.014 + i * 0.028, 0], [0.2 - i * 0.008, 0.026, 0.27 - i * 0.012], { rot: [0, (q() - 0.5) * 0.5, 0], color: c[Math.floor(q() * 6)], omit: i ? '' : 'y' })
  })
}

export function openBook(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    for (const x of [-1, 1]) s.box('paint', [x * 0.075, 0.012, 0], [0.15, 0.012, 0.21], { rot: [0, 0, x * 0.09], color: '#f6f2e6' })
    s.box('paint', [0.04, 0.03, 0.02], [0.012, 0.012, 0.15], { rot: [0, 0.7, 0], color: '#2f5f8f' })
  })
}

export function bottle(s: Scenery, p: P3, color: Color, h = 0.24) {
  s.tube('plastic', p, [p[0], p[1] + h * 0.8, p[2]], 0.035, { seg: 10, color })
  s.tube('plastic', [p[0], p[1] + h * 0.8, p[2]], [p[0], p[1] + h * 0.9, p[2]], 0.035, { r2: 0.016, seg: 10, color })
  s.tube('paint', [p[0], p[1] + h * 0.88, p[2]], [p[0], p[1] + h, p[2]], 0.019, { seg: 8, caps: true, color: DARK })
}
export function mug(s: Scenery, p: P3, color: Color) {
  s.tube('plastic', p, [p[0], p[1] + 0.09, p[2]], 0.038, { seg: 10, color })
  s.tube('paint', [p[0], p[1] + 0.07, p[2]], [p[0], p[1] + 0.074, p[2]], 0.036, { seg: 10, caps: true, color: '#8a5230' })
  s.box('plastic', [p[0] + 0.048, p[1] + 0.045, p[2]], [0.02, 0.05, 0.01], { color })
}
/** Electric kettle on its base. */
export function kettle(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.tube('paint', [0, 0, 0], [0, 0.02, 0], 0.09, { seg: 14, caps: true, color: DARK })
    s.tube('chrome', [0, 0.02, 0], [0, 0.2, 0], 0.08, { r2: 0.062, seg: 16 })
    s.tube('paint', [0, 0.2, 0], [0, 0.225, 0], 0.062, { r2: 0.03, seg: 14, caps: true, color: DARK })
    s.box('paint', [0, 0.13, 0.1], [0.025, 0.15, 0.022], { color: DARK })
    for (const y of [0.06, 0.2]) s.box('paint', [0, y, 0.082], [0.025, 0.02, 0.05], { color: DARK })
    s.box('chrome', [0, 0.18, -0.075], [0.03, 0.03, 0.04], { rot: [0.5, 0, 0] })
    s.box('paint', [0, 0.035, 0.105], [0.02, 0.012, 0.02], { color: '#e8452c' })
  })
}

// ---------------------------------------------------------------- clutter

export function backpack(s: Scenery, p: P3, r: number, color: Color) {
  s.at(p, r, () => {
    s.box('fabric', [0, 0.23, 0], [0.32, 0.44, 0.17], { rot: [0.14, 0, 0], color })
    s.box('fabric', [0, 0.17, -0.12], [0.25, 0.24, 0.08], { rot: [0.14, 0, 0], color })
    s.box('paint', [0, 0.17, -0.165], [0.18, 0.012, 0.012], { rot: [0.14, 0, 0], color: '#d8b04a' })
    s.box('paint', [0, 0.47, 0.03], [0.09, 0.05, 0.02], { color: DARK })
    s.shade([0, 0.006, 0], 0.32, 0.2, { soft: 0.16, k: 0.45 })
  })
}
export function slippers(s: Scenery, p: P3, r: number, color: Color) {
  s.at(p, r, () => {
    for (const x of [-1, 1]) {
      s.box('plastic', [x * 0.07, 0.012, x * 0.02], [0.09, 0.022, 0.26], { rot: [0, x * 0.1, 0], color })
      s.box('plastic', [x * 0.07, 0.045, -0.05 + x * 0.02], [0.1, 0.015, 0.05], { rot: [0.3, x * 0.1, 0], color: DARK })
    }
    s.shade([0, 0.005, 0], 0.24, 0.24, { soft: 0.08, k: 0.35 })
  })
}
/** Cloth laundry bag tied at the neck. */
export function laundryBag(s: Scenery, p: P3, r: number, color: Color, k = 1) {
  s.at(p, r, () => {
    s.geometry('fabric', new THREE.SphereGeometry(0.2 * k, 10, 7), [0, 0.19 * k, 0], { scale: [1, 1, 0.84], color })
    s.tube('fabric', [0, 0.34 * k, 0], [0.02, 0.48 * k, 0], 0.09 * k, { r2: 0.13 * k, seg: 9, color })
    s.tube('paint', [0, 0.355 * k, 0], [0, 0.375 * k, 0], 0.092 * k, { seg: 9, color: '#f3efe2' })
    s.box('paint', [0.05, 0.28 * k, -0.172 * k], [0.09, 0.06, 0.004], { rot: [0.2, 0, 0.2], color: '#fbf6ea' })
  })
}
/** Folding clothes rack with washing on it. */
export function dryingRack(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    for (const z of [-0.42, 0.42]) for (const d of [-1, 1]) s.tube('paint', [-0.24 * d, 0, z], [0.24 * d, 0.92, z], 0.01, { color: '#d9dcde' })
    for (let i = 0; i < 5; i++) s.tube('paint', [-0.24 + i * 0.12, 0.92, -0.44], [-0.24 + i * 0.12, 0.92, 0.44], 0.006, { color: '#d9dcde' })
    const hang = (x: number, z: number, w: number, h: number, cell: Cell, tint?: Color) => {
      for (const q of [-1, 1]) s.artQuad(cell, q < 0
        ? [[x - 0.012, 0.925 - h, z - w / 2], [x - 0.012, 0.925 - h, z + w / 2], [x, 0.93, z + w / 2], [x, 0.93, z - w / 2]]
        : [[x + 0.012, 0.925 - h * 0.8, z + w / 2], [x + 0.012, 0.925 - h * 0.8, z - w / 2], [x, 0.93, z - w / 2], [x, 0.93, z + w / 2]], { tint })
    }
    hang(-0.24, -0.12, 0.5, 0.52, 'stripes')
    hang(-0.12, 0.22, 0.4, 0.44, 'white', '#3c6f8f')
    hang(0, -0.2, 0.36, 0.5, 'white', '#c94f45')
    hang(0.12, 0.14, 0.5, 0.36, 'checks')
    hang(0.24, -0.15, 0.42, 0.56, 'white', '#e8d9b4')
    s.shade([0, 0.006, 0], 0.5, 0.86, { soft: 0.25, k: 0.35 })
    s.collider([0, 0.46, 0], [0.56, 0.92, 0.9])
  })
}
/** Wall hooks with a shirt, a towel and a hoodie. */
export function hooks(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.box('timber', [0, 0, -0.012], [0.9, 0.07, 0.022], { color: WOOD })
    const cloth = (x: number, w: number, h: number, color: Color) => {
      s.box('chrome', [x, -0.01, -0.045], [0.015, 0.015, 0.05])
      s.box('fabric', [x, -0.02 - h / 2, -0.055], [w, h, 0.05], { color })
      s.box('fabric', [x, -0.04 - h * 0.3, -0.06], [w * 1.25, h * 0.45, 0.03], { rot: [0, 0, 0.05], color })
    }
    cloth(-0.3, 0.24, 0.66, '#2f4a63')
    cloth(0.02, 0.2, 0.58, '#d8c9a6')
    cloth(0.32, 0.26, 0.7, '#7a2f38')
  })
}
export function guitar(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => s.at([0, 0, 0], [0.2, 0, 0], () => {
    const g = new THREE.CylinderGeometry(0.19, 0.19, 0.09, 18).rotateX(Math.PI / 2)
    s.geometry('gloss', g, [0, 0.22, 0], { color: '#c9803a' })
    s.geometry('gloss', new THREE.CylinderGeometry(0.145, 0.145, 0.088, 16).rotateX(Math.PI / 2), [0, 0.46, 0], { color: '#c9803a' })
    s.geometry('paint', new THREE.CylinderGeometry(0.045, 0.045, 0.004, 14).rotateX(Math.PI / 2), [0, 0.4, -0.047], { color: '#2a1a10' })
    s.box('paint', [0, 0.2, -0.05], [0.13, 0.02, 0.012], { color: '#2a1a10' })
    s.box('paint', [0, 0.78, -0.035], [0.05, 0.56, 0.025], { color: '#4a2d1a' })
    s.box('paint', [0, 1.11, -0.03], [0.075, 0.14, 0.02], { color: '#2a1a10' })
    s.shade([0, 0.012, 0], 0.3, 0.1, { soft: 0.14, k: 0.4 })
  }))
}
export function cricketBat(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => s.at([0, 0, 0], [0.16, 0, 0.05], () => {
    s.box('paint', [0, 0.3, 0], [0.108, 0.58, 0.045], { color: '#e3c691', omit: 'y' })
    s.box('paint', [0, 0.45, -0.024], [0.09, 0.14, 0.003], { color: '#b3262e' })
    s.tube('paint', [0, 0.58, 0], [0, 0.86, 0], 0.017, { seg: 8, caps: true, color: DARK })
  }))
  s.at(p, r, () => s.geometry('paint', new THREE.SphereGeometry(0.036, 10, 8), [0.17, 0.036, -0.06], { color: '#b3262e' }))
}
export function headphones(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.geometry('paint', new THREE.TorusGeometry(0.08, 0.009, 6, 14, Math.PI).rotateX(-Math.PI / 2 + 0.25), [0, 0.015, 0], { color: DARK })
    for (const x of [-1, 1]) s.tube('paint', [x * 0.08, 0.005, 0], [x * 0.08, 0.04, 0], 0.035, { seg: 10, caps: true, color: '#2f7f86' })
  })
}
export function pot(s: Scenery, p: P3, k = 1, color: Color = '#c4663a') {
  s.at(p, 0, () => {
    s.tube('paint', [0, 0, 0], [0, 0.12 * k, 0], 0.045 * k, { r2: 0.065 * k, seg: 10, color })
    const q = rng(Math.round(p[0] * 10 + p[2] * 7))
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, l = (0.1 + q() * 0.09) * k, up = (0.13 + q() * 0.1) * k
      const x = Math.cos(a), z = Math.sin(a), m = 0.024 * k
      s.quad('plastic', [[-z * m, 0.11 * k, x * m], [x * l * 0.6 - z * m, up + 0.03 * k, z * l * 0.6 + x * m], [x * l, up, z * l], [x * l * 0.6 + z * m, up + 0.03 * k, z * l * 0.6 - x * m]], { color: i % 3 ? '#4f8a45' : '#7aa653' })
    }
  })
}

/** Bulbs on a wire that sags between fixed points. */
export function fairyLights(s: Scenery, path: readonly P3[], o: { sag?: number; gap?: number; colors?: string[] } = {}) {
  const { sag = 0.09, gap = 0.17, colors = ['#ffd58a', '#ffb35c', '#ffe9bd'] } = o
  let k = 0
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, c] = [path[i], path[i + 1]], len = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), n = Math.max(2, Math.round(len / gap))
    const at = (t: number): P3 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (c[2] - a[2]) * t]
    for (let j = 0; j < n; j++) {
      const p = at(j / n), q = at((j + 1) / n)
      s.tube('paint', p, q, 0.0025, { seg: 3, color: '#3d4a3a' })
      s.artBox('white', [p[0], p[1] - 0.018, p[2]], [0.02, 0.03, 0.02], { tint: colors[k++ % colors.length], glow: 2.2 })
    }
  }
}

// ---------------------------------------------------------------- fitted things

/** Split air conditioner, by the middle of its back. */
export function splitAc(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.box('paint', [0, 0, -0.1], [0.84, 0.28, 0.2], { color: '#f6f6f3' })
    s.box('paint', [0, -0.125, -0.17], [0.76, 0.03, 0.07], { rot: [0.5, 0, 0], color: '#d9dbdb' })
    s.artQuad('white', [[0.33, 0.02, -0.201], [0.29, 0.02, -0.201], [0.29, 0.035, -0.201], [0.33, 0.035, -0.201]], { tint: '#7fe0a0', glow: 1 })
    s.shade([0, -0.2, -0.004], 0.8, 0.1, { rot: [0, Math.PI, 0], soft: 0.2, k: 0.25 })
  })
}

/** Pleated curtain on a rod, by the middle of its top edge; `open` is how far each half is drawn back, 0 to 1. */
export function curtains(s: Scenery, p: P3, r: number, w: number, h: number, color: Color, open = 0.55) {
  s.at(p, r, () => {
    s.tube('chrome', [-w / 2 - 0.1, 0, -0.05], [w / 2 + 0.1, 0, -0.05], 0.012, { seg: 8, caps: true })
    const base = new THREE.Color(color)
    for (const side of [-1, 1]) {
      const span = (w / 2) * (1 - open), folds = Math.max(4, Math.round((w / 2) / 0.11)), step = span / folds
      for (let i = 0; i < folds; i++) {
        const x = side * (w / 2 - i * step), x2 = side * (w / 2 - (i + 1) * step), z = i % 2 ? -0.025 : -0.085, z2 = i % 2 ? -0.085 : -0.025
        const [l, zl, q, zq] = side > 0 ? [x, z, x2, z2] : [x2, z2, x, z]
        // Faces the room (-z), so left and right swap.
        s.quad('fabric', [[l, -h, zl], [q, -h, zq], [q, 0.03, zq], [l, 0.03, zl]], { color: base.clone().multiplyScalar(i % 2 ? 0.82 : 1.05) })
      }
    }
  })
}

/** Lines the inside of a window the shell already glazed: stone sill and painted reveals. By centre, on the wall's inner face, facing the room (local -z). */
export function windowTrim(s: Scenery, p: P3, r: number, w: number, h: number, sill = true) {
  s.at(p, r, () => {
    const d = 0.11, c = '#f3efe4'
    for (const x of [-1, 1]) s.box('paint', [x * (w / 2 - 0.006), 0, d / 2 - 0.004], [0.014, h, d], { color: c, omit: 'yYZ' })
    s.box('paint', [0, h / 2 - 0.006, d / 2 - 0.004], [w, 0.014, d], { color: c, omit: 'xXZ' })
    if (sill) s.box('granite', [0, -h / 2 + 0.002, d / 2 - 0.05], [w + 0.1, 0.03, d + 0.09], { color: '#8d8f92' })
  })
}

export function wardrobe(s: Scenery, p: P3, r: number, o: { w?: number; h?: number; d?: number; wood?: boolean } = {}) {
  const { w = 0.9, h = 2, d = 0.525, wood = true } = o, m = wood ? 'timber' : 'paint', c = wood ? WOOD : '#efeeea', door = wood ? '#cb9862' : '#f8f7f3'
  s.at(p, r, () => {
    s.box(m, [0, h / 2, 0], [w, h, d], { color: c, omit: 'y' })
    for (const x of [-1, 1]) {
      s.box(m, [x * w * 0.247, h / 2 + 0.03, -d / 2 - 0.005], [w * 0.48, h - 0.14, 0.014], { color: door })
      s.box('chrome', [x * 0.045, h * 0.47, -d / 2 - 0.022], [0.014, 0.24, 0.02])
    }
    s.collider([0, h / 2, 0], [w, h, d])
    s.shade([0, 0.006, 0], w, d, { soft: 0.3, k: 0.5 })
  })
}

// ---------------------------------------------------------------- bathroom

/** Toilet with its cistern against the wall behind it. */
export function toilet(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    const white = '#f6f6f3'
    s.geometry('gloss', new THREE.CylinderGeometry(0.185, 0.12, 0.36, 18), [0, 0.2, -0.36], { scale: [1, 1, 1.25], color: white })
    s.box('gloss', [0, 0.19, -0.16], [0.22, 0.36, 0.2], { color: white, omit: 'y' })
    s.geometry('gloss', new THREE.CylinderGeometry(0.2, 0.2, 0.035, 20), [0, 0.4, -0.36], { scale: [1, 1, 1.2], color: '#fbfbf9' })
    s.box('gloss', [0, 0.62, -0.09], [0.38, 0.42, 0.17], { color: white })
    s.box('chrome', [0, 0.835, -0.09], [0.07, 0.012, 0.05])
    s.collider([0, 0.4, -0.3], [0.4, 0.8, 0.6])
    s.shade([0, 0.006, -0.34], 0.3, 0.46, { soft: 0.14, k: 0.4 })
  })
}
/** Wall basin with a tap, a mirror over it and a shelf of small things. */
export function washBasin(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    const g = new THREE.CylinderGeometry(0.22, 0.13, 0.15, 20, 1, true)
    s.geometry('plastic', g, [0, 0.76, -0.21], { scale: [1, 1, 0.86], color: '#f6f6f3' })
    s.tube('gloss', [0, 0.725, -0.21], [0, 0.735, -0.21], 0.16, { seg: 18, caps: true, color: '#e9e9e5' })
    s.box('gloss', [0, 0.8, -0.04], [0.44, 0.08, 0.08], { color: '#f6f6f3' })
    s.box('gloss', [0, 0.36, -0.1], [0.16, 0.72, 0.16], { color: '#efefeb', omit: 'yY' })
    s.tube('chrome', [0, 0.83, -0.05], [0, 0.97, -0.05], 0.013, { seg: 8 })
    s.tube('chrome', [0, 0.965, -0.045], [0, 0.945, -0.17], 0.011, { seg: 8, caps: true })
    s.box('paint', [0, 1.5, -0.008], [0.5, 0.66, 0.016], { color: '#8f959a', omit: 'Z' })
    s.box('chrome', [0, 1.5, -0.018], [0.46, 0.62, 0.006], { color: '#e6eef0', omit: 'Z' })
    s.box('chrome', [0, 1.1, -0.06], [0.44, 0.012, 0.11])
    bottle(s, [-0.14, 1.106, -0.06], '#3f7fb5', 0.15)
    s.tube('plastic', [0.1, 1.106, -0.06], [0.1, 1.2, -0.06], 0.03, { seg: 10, color: '#e8762a' })
    s.box('paint', [0.105, 1.23, -0.055], [0.01, 0.1, 0.01], { rot: [0.1, 0, -0.2], color: '#3f7f5a' })
    s.collider([0, 0.45, -0.19], [0.42, 0.9, 0.38])
  })
}
/** Shower head, mixer and a second tap low on the wall, with a bucket and mug under it. By floor point at the wall. */
export function shower(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.tube('chrome', [0, 1.05, -0.03], [0, 2.02, -0.03], 0.011, { seg: 8 })
    s.tube('chrome', [0, 2.02, -0.03], [0, 2.06, -0.28], 0.011, { seg: 8 })
    s.tube('chrome', [0, 2.06, -0.28], [0, 2.03, -0.3], 0.03, { r2: 0.085, seg: 16 })
    s.tube('chrome', [0, 2.026, -0.302], [0, 2.03, -0.3], 0.085, { seg: 16, caps: true })
    s.box('chrome', [0, 1.05, -0.04], [0.2, 0.05, 0.07])
    for (const x of [-0.12, 0.12]) s.tube('chrome', [x, 1.05, -0.04], [x, 1.05, -0.1], 0.022, { seg: 10, caps: true })
    s.tube('chrome', [0, 0.62, 0], [0, 0.6, -0.13], 0.012, { seg: 8 })
    s.tube('chrome', [0, 0.6, -0.13], [0, 0.56, -0.13], 0.012, { seg: 8 })
    s.tube('plastic', [0.02, 0.01, -0.24], [0.02, 0.3, -0.24], 0.125, { r2: 0.16, seg: 16, color: '#c8262e' })
    s.tube('plastic', [0.02, 0.012, -0.24], [0.02, 0.02, -0.24], 0.12, { seg: 14, caps: true, color: '#8f1a21' })
    s.geometry('paint', new THREE.TorusGeometry(0.155, 0.004, 5, 18, Math.PI), [0.02, 0.3, -0.24], { rot: [1.9, 0, 0], color: '#d9dcde' })
    s.tube('plastic', [0.3, 0.01, -0.2], [0.3, 0.12, -0.2], 0.05, { r2: 0.06, seg: 12, color: '#3f7fb5' })
    s.shade([0.02, 0.006, -0.24], 0.24, 0.24, { soft: 0.12, k: 0.4 })
  })
}
/** Rail with two towels, by the middle of the rail, on a wall behind it. */
export function towelRail(s: Scenery, p: P3, r: number, w = 0.6, colors: readonly [Color, Color] = ['#e9b44c', '#3f7f86']) {
  s.at(p, r, () => {
    s.tube('chrome', [-w / 2, 0, -0.07], [w / 2, 0, -0.07], 0.01, { seg: 8, caps: true })
    for (const x of [-1, 1]) s.tube('chrome', [(x * w) / 2, 0, 0], [(x * w) / 2, 0, -0.07], 0.008, { seg: 6 })
    colors.forEach((c, i) => {
      const x = (i ? 1 : -1) * w * 0.23, long = 0.5 - i * 0.1
      softBox(s, [x, -long / 2 + 0.015, -0.085], [w * 0.38, long, 0.024], c, { r: 0.011, seg: 1 })
      softBox(s, [x, -long * 0.36, -0.05], [w * 0.38, long * 0.75, 0.02], c, { r: 0.009, seg: 1 })
    })
  })
}
/** Desk board carried by a white A-frame ladder with shelves over it and an orange back panel, against a wall. */
export function ladderDesk(s: Scenery, p: P3, r: number, seed = 1, w = 0.95) {
  s.at(p, r, () => {
    const white = '#f4f3ef', h = 1.9
    for (const x of [-1, 1]) {
      const q = x * (w / 2 - 0.02)
      beam(s, 'paint', [q, 0, -0.3], [q, h, 0.18], 0.03, 0.045, { color: white })
      beam(s, 'paint', [q, 0, 0.28], [q, h, 0.28], 0.03, 0.045, { color: white })
    }
    s.box('paint', [0, 1.02, 0.29], [w - 0.06, 0.5, 0.012], { color: ORANGE })
    s.box('timber', [0, 0.735, -0.01], [w, 0.03, 0.6], { color: WOOD })
    for (const [i, y] of [1.32, 1.68].entries()) {
      const front = -0.3 + (0.48 * y) / h
      s.box('timber', [0, y, (front + 0.28) / 2], [w - 0.07, 0.024, 0.3 - front], { color: WOOD })
      const at = -0.32 + ((seed + i) % 3) * 0.12
      s.artQuad('spines', [[at + 0.34, y + 0.013, front + 0.08], [at, y + 0.013, front + 0.08], [at, y + 0.24, front + 0.08], [at + 0.34, y + 0.24, front + 0.08]], { part: [((seed + i) % 3) * 0.25, 0, ((seed + i) % 3) * 0.25 + 0.4, 1] })
      s.box('paint', [at + 0.17, y + 0.12, front + 0.17], [0.34, 0.215, 0.17], { color: '#d8cfbe', omit: 'z' })
    }
    s.collider([0, 0.38, 0], [w, 0.76, 0.6])
    s.shade([0, 0.006, 0], w, 0.58, { soft: 0.3, k: 0.45 })
  })
}

// ---------------------------------------------------------------- common rooms and lobbies

export function fridge(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.box('paint', [0, 0.82, 0], [0.6, 1.62, 0.6], { color: '#c4c9cd', omit: 'yz' })
    s.art('fridge', [0, 0.82, -0.301], 0.6, 1.62, { rot: [0, Math.PI, 0] })
    s.collider([0, 0.82, 0], [0.6, 1.64, 0.6])
    s.shade([0, 0.006, 0], 0.6, 0.6, { soft: 0.25, k: 0.5 })
  })
}
export function vending(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.box('paint', [0, 0.92, 0], [1, 1.82, 0.75], { color: '#1f2a33', omit: 'yz' })
    s.art('vending', [0, 0.92, -0.376], 1, 1.82, { rot: [0, Math.PI, 0], glow: 0.35 })
    s.collider([0, 0.92, 0], [1, 1.84, 0.76])
    s.shade([0, 0.006, 0], 1, 0.75, { soft: 0.3, k: 0.5 })
    s.glow([0, 0.008, -0.7], 0.9, 0.3, { soft: 0.5, k: 0.3, color: '#dff2ff' })
  })
}
export function washer(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.box('paint', [0, 0.43, 0], [0.62, 0.86, 0.6], { color: '#e6e8e8', omit: 'yz' })
    s.art('washer', [0, 0.43, -0.301], 0.62, 0.86, { rot: [0, Math.PI, 0] })
    s.collider([0, 0.43, 0], [0.62, 0.86, 0.6])
    s.shade([0, 0.006, 0], 0.62, 0.6, { soft: 0.2, k: 0.5 })
  })
}
export function microwave(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.box('paint', [0, 0.15, 0], [0.5, 0.29, 0.36], { color: '#22252a', omit: 'yz' })
    s.art('oven', [0, 0.15, -0.181], 0.5, 0.29, { rot: [0, Math.PI, 0], glow: 0.15 })
  })
}
export function waterCooler(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.box('chrome', [0, 0.65, 0], [0.5, 1.3, 0.42], { omit: 'y' })
    s.box('paint', [0, 0.98, -0.212], [0.42, 0.2, 0.006], { color: '#4a5157' })
    s.box('chrome', [0, 0.72, -0.27], [0.46, 0.03, 0.14])
    for (const [x, c] of [[-0.12, '#3f7fb5'], [0.12, '#b3262e']] as const) {
      s.tube('chrome', [x, 0.92, -0.21], [x, 0.88, -0.28], 0.012)
      s.box('paint', [x, 0.94, -0.25], [0.03, 0.03, 0.05], { color: c })
    }
    s.collider([0, 0.65, 0], [0.5, 1.3, 0.42])
    s.shade([0, 0.006, 0], 0.5, 0.42, { soft: 0.2, k: 0.5 })
  })
}
/** Framed notice or picture on a wall, by centre. */
export function framed(s: Scenery, cell: Cell, p: P3, r: number, w: number, h: number, color: Color = '#4a3a2c') {
  s.at(p, r, () => {
    s.box('paint', [0, 0, -0.014], [w + 0.07, h + 0.07, 0.028], { color, omit: 'Z' })
    s.art(cell, [0, 0, -0.03], w, h, { rot: [0, Math.PI, 0] })
    s.shade([0, -0.04, -0.003], w, h, { rot: [0, Math.PI, 0], soft: 0.1, k: 0.35 })
  })
}
/** A wall sign on a thin plate, by centre. Red ones are lightly lit, as on campus. */
export function plaque(s: Scenery, cell: Cell, p: P3, r: number, w: number, h: number, glow = 0.12) {
  s.at(p, r, () => {
    s.box('paint', [0, 0, -0.012], [w + 0.015, h + 0.015, 0.024], { color: '#8d9296', omit: 'Zz' })
    s.art(cell, [0, 0, -0.025], w, h, { rot: [0, Math.PI, 0], glow })
  })
}
/** Taped-up paper: nothing behind it. By centre, on a wall whose room side is local -z. */
export const taped = (s: Scenery, cell: Cell, p: P3, r: number, w: number, h: number, tilt = 0) =>
  s.at(p, r, () => s.art(cell, [0, 0, -0.006], w, h, { rot: [0, Math.PI, tilt] }))

export function mopBucket(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    s.tube('plastic', [0, 0, 0], [0, 0.26, 0], 0.12, { r2: 0.15, seg: 12, color: '#3f7fb5' })
    s.tube('paint', [0.05, 0.1, 0], [0.24, 1.35, 0.2], 0.012, { color: '#e2b23b' })
    s.shade([0, 0.006, 0], 0.22, 0.22, { soft: 0.12, k: 0.45 })
  })
}
export function lowTable(s: Scenery, p: P3, r: number, w = 1, d = 0.55) {
  s.at(p, r, () => {
    s.box('timber', [0, 0.38, 0], [w, 0.04, d], { color: WOOD })
    legs(s, w - 0.1, d - 0.1, 0.36, 0.04, DARK)
    s.collider([0, 0.2, 0], [w, 0.4, d])
    s.shade([0, 0.006, 0], w, d, { soft: 0.3, k: 0.4 })
  })
}
export const softSofa = (s: Scenery, p: P3, r: number, color: Color) => {
  putProp(s, 'sofa', p, r, { color })
  s.at(p, r, () => s.shade([0, 0.006, 0], 1.7, 0.78, { soft: 0.3, k: 0.5 }))
}
export const planter = (s: Scenery, p: P3) => {
  putProp(s, 'planter', p)
  s.shade([p[0], p[1] + 0.006, p[2]], 0.4, 0.4, { soft: 0.2, k: 0.5 })
}

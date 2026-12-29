/** Furniture and fittings that the library and Block C share or repeat. World coordinates unless a wall frame is named. */
import * as THREE from 'three'
import type { ColorRepresentation } from 'three'
import { beam, putProp, rng, type Batch, type PropItem } from '../../kit'
import type { P3 } from '../../types'
import type { Seat } from './pieces'
import { C } from './shared'

const N = 0, S = Math.PI, W = Math.PI / 2, E = -Math.PI / 2

export interface Furniture { chairs: PropItem[]; shelves: PropItem[]; seats: Seat[] }

/** Cork and felt triangles on a square grid, in a wall frame. */
export function triangles(b: Batch, x0: number, x1: number, y0: number, y1: number, cell: number, colors: readonly string[], seed: number) {
  const r = rng(seed), nx = Math.round((x1 - x0) / cell), ny = Math.round((y1 - y0) / cell), w = (x1 - x0) / nx, h = (y1 - y0) / ny, z = 0.05
  b.box('paint', [(x0 + x1) / 2, (y0 + y1) / 2, z / 2 - 0.003], [x1 - x0 + 0.06, y1 - y0 + 0.06, z], { color: C.dark, omit: 'z' })
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const [a, c, d, e] = [x0 + i * w + 0.008, x0 + (i + 1) * w - 0.008, y0 + j * h + 0.008, y0 + (j + 1) * h - 0.008]
    const P: P3[] = [[a, d, z], [c, d, z], [c, e, z], [a, e, z]], k = Math.floor(r() * 4), pick = () => colors[Math.floor(r() * colors.length)]
    b.quad('fabric', [P[k], P[(k + 1) % 4], P[(k + 2) % 4], P[(k + 2) % 4]], { color: pick() })
    b.quad('fabric', [P[(k + 2) % 4], P[(k + 3) % 4], P[k], P[k]], { color: pick() })
  }
}

/** Open timber lattice hung under the dark ceiling, with two light bars. */
export function raft(b: Batch, x: number, z: number, w: number, d: number, y: number) {
  const color = '#dcb98a'
  for (const s of [-1, 1]) {
    b.box('timber', [x, y, z + (s * d) / 2], [w, 0.16, 0.05], { color })
    b.box('timber', [x + (s * w) / 2, y, z], [0.05, 0.16, d], { color })
    for (const t of [-0.32, 0.32]) b.box('paint', [x + s * w * 0.36, y + 0.25, z + t * d], [0.012, 0.4, 0.012], { color: '#2a2c2e', omit: 'yY' })
  }
  for (let i = 1, n = Math.round(w / 0.32); i < n; i++) b.box('timber', [x - w / 2 + (w * i) / n, y, z], [0.03, 0.1, d - 0.05], { color, omit: 'zZ' })
  for (let i = 1, n = Math.round(d / 0.32); i < n; i++) b.box('timber', [x, y + 0.03, z - d / 2 + (d * i) / n], [w - 0.05, 0.07, 0.03], { color, omit: 'xX' })
  for (const s of [-0.22, 0.22]) b.box('light', [x, y - 0.1, z + s * d], [w * 0.55, 0.04, 0.07])
}

/** Round acoustic disc on wires with a lamp in the middle. */
export function disc(b: Batch, x: number, y: number, z: number, r: number, color: ColorRepresentation, up: number) {
  b.tube('fabric', [x, y, z], [x, y + 0.07, z], r, { seg: 26, caps: true, color })
  b.tube('light', [x, y - 0.008, z], [x, y, z], 0.13, { seg: 14, caps: true })
  for (let i = 0; i < 3; i++) beam(b, 'paint', [x + Math.cos(i * 2.1) * r * 0.7, y + 0.07, z + Math.sin(i * 2.1) * r * 0.7], [x + Math.cos(i * 2.1) * r * 0.7, up, z + Math.sin(i * 2.1) * r * 0.7 + 0.001], 0.008, 0.008, { color: '#4a4d50' })
}

/** Ceiling cassette. */
export function cassette(b: Batch, x: number, y: number, z: number) {
  b.box('paint', [x, y - 0.05, z], [0.92, 0.1, 0.92], { color: '#eceae5', omit: 'Y' })
  b.box('paint', [x, y - 0.103, z], [0.5, 0.01, 0.5], { color: '#b9bbb8', omit: 'Y' })
  for (const s of [-1, 1]) {
    b.box('paint', [x + s * 0.36, y - 0.104, z], [0.06, 0.01, 0.62], { color: '#4b4f52', omit: 'Y' })
    b.box('paint', [x, y - 0.104, z + s * 0.36], [0.62, 0.01, 0.06], { color: '#4b4f52', omit: 'Y' })
  }
}

/** Drum stool. */
export const pouffe = (b: Batch, p: P3, color: string) => {
  b.tube('fabric', p, [p[0], p[1] + 0.42, p[2]], 0.27, { seg: 18, caps: true, color })
  b.collider([p[0], p[1] + 0.21, p[2]], [0.46, 0.42, 0.46])
}

/** White table with chairs along both long sides. `turn` runs it north-south. */
export function readingTable(b: Batch, f: Furniture, x: number, y: number, z: number, turn: boolean, colors: readonly string[], sides: readonly number[] = [-1, 1]) {
  putProp(b, 'messTable', [x, y, z], turn ? W : N)
  let k = Math.round(x * 3 + z)
  for (const s of sides) for (const a of [-0.45, 0.45]) {
    const color = colors[Math.abs(k++) % colors.length]
    if (turn) chair(f, [x + s * 0.68, y, z + a], s > 0 ? W : E, color)
    else chair(f, [x + a, y, z + s * 0.68], s > 0 ? N : S, color)
  }
}
/** Library chair facing `h`, also offered as a seat. */
export function chair(f: Furniture, p: P3, h: number, color: string) {
  f.chairs.push({ p, r: h, color })
  f.seats.push({ p, h })
}

/** Turning rack of magazines. */
export function magazines(b: Batch, [x, y, z]: P3) {
  b.tube('paint', [x, y, z], [x, y + 1.75, z], 0.025, { seg: 8, color: '#3a3e42' })
  b.tube('paint', [x, y, z], [x, y + 0.05, z], 0.28, { seg: 16, caps: true, color: '#3a3e42' })
  const tints = ['#c8323c', '#2f6f9a', '#e8c24a', '#f2efe8', '#3f8a4c', '#7a4a86']
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.at([x, y + 0.45 + j * 0.36, z], (i * Math.PI) / 2, () => {
    b.box('paint', [0, 0, 0.17], [0.22, 0.29, 0.012], { rot: [-0.18, 0, 0], color: tints[(i * 5 + j * 2) % 6] })
    b.box('paint', [0, 0.09, 0.158], [0.17, 0.05, 0.004], { rot: [-0.18, 0, 0], color: '#ffffff' })
  })
  b.collider([x, y + 0.9, z], [0.5, 1.8, 0.5])
}

/** Round table with a timber top on a dark stem. */
export function woodTable(b: Batch, [x, y, z]: P3) {
  b.tube('timber', [x, y + 0.7, z], [x, y + 0.74, z], 0.56, { seg: 24, caps: true, color: '#d9a870' })
  b.tube('paint', [x, y, z], [x, y + 0.7, z], 0.04, { seg: 8, color: '#2b2e31' })
  b.tube('paint', [x, y, z], [x, y + 0.03, z], 0.3, { seg: 18, caps: true, color: '#2b2e31' })
  b.collider([x, y + 0.37, z], [0.86, 0.74, 0.86])
}

/** Low chairs round a small table: a place to sit and read. */
export function corner(b: Batch, f: Furniture, x: number, y: number, z: number, tints: readonly string[], turn = 0) {
  woodTable(b, [x, y, z])
  for (let k = 0; k < 4; k++) {
    const t = turn + (k * Math.PI) / 2, p: P3 = [x + Math.cos(t) * 1.12, y, z + Math.sin(t) * 1.12], h = Math.atan2(Math.cos(t), Math.sin(t))
    putProp(b, 'tubChair', p, h, { color: tints[k % tints.length] })
    f.seats.push({ p, h })
  }
}

/** Round pot with a rubber plant: a few stems and broad glossy leaves. */
export function potted(b: Batch, [x, y, z]: P3, turn: number, o: { pot?: ColorRepresentation; tall?: number; ribs?: boolean } = {}) {
  const { pot = '#f1efea', tall = 1.25, ribs = false } = o
  b.tube('paint', [x, y, z], [x, y + 0.42, z], 0.17, { r2: 0.25, seg: 16, color: pot })
  b.tube('paint', [x, y + 0.4, z], [x, y + 0.46, z], 0.27, { seg: 16, caps: true, color: pot })
  if (ribs) for (const h of [0.1, 0.18, 0.26, 0.34]) b.tube('paint', [x, y + h, z], [x, y + h + 0.025, z], 0.19 + h * 0.2, { seg: 16, caps: true, color: pot })
  b.tube('earth', [x, y + 0.458, z], [x, y + 0.465, z], 0.21, { seg: 12, caps: true })
  for (let s = 0; s < 3; s++) {
    const a = turn + s * 2.1, lean = 0.1 + s * 0.03, h = tall * (1 - s * 0.16), foot = 0.05
    const stem = (t: number): P3 => [x + Math.cos(a) * (foot + lean * t), y + 0.46 + (h - 0.46) * t, z + Math.sin(a) * (foot + lean * t)]
    b.tube('paint', stem(0), stem(1), 0.011, { seg: 5, color: '#5d5236' })
    for (let i = 0; i < 6; i++) {
      const c = stem(0.2 + i * 0.16), t = a + i * 2.4, up = 0.1 + i * 0.13, len = 0.27 - i * 0.014, w = 0.062
      const [dx, dz] = [Math.cos(t), Math.sin(t)], tip: P3 = [c[0] + dx * len, c[1] + up * len * 1.5 - 0.02, c[2] + dz * len]
      const side = (k: number): P3 => [c[0] + dx * len * 0.52 - dz * w * k, c[1] + up * len + 0.015, c[2] + dz * len * 0.52 + dx * w * k]
      const color = ['#2f5a34', '#3a6b3c', '#275030'][(i + s) % 3]
      b.quad('paint', [c, side(1), tip, side(-1)], { color })
      b.quad('paint', [c, side(-1), tip, side(1)], { color })
    }
  }
  b.collider([x, y + 0.4, z], [0.46, 0.8, 0.46])
}

/** Timber leaf with a long steel pull on both faces. Hinge point, heading, height; it reaches along local +x. */
export function timberLeaf(b: Batch, hinge: P3, heading: number, w: number, h: number, collide = true, color = '#9a6b44') {
  b.at(hinge, heading, () => {
    b.box('timber', [w / 2, h / 2 + 0.01, 0], [w, h - 0.02, 0.05], { color, collide })
    for (const f of [-1, 1]) {
      b.tube('chrome', [w - 0.13, 0.62, f * 0.085], [w - 0.13, 1.72, f * 0.085], 0.016, { seg: 8, caps: true })
      for (const up of [0.75, 1.59]) b.tube('chrome', [w - 0.13, up, f * 0.02], [w - 0.13, up, f * 0.085], 0.011)
      b.box('paint', [w / 2, 0.13, f * 0.027], [w - 0.04, 0.2, 0.005], { color: '#9aa1a5' })
    }
  })
}

/** Slab with rounded corners lying flat: width along x, depth along z, thickness up from 0. */
const cushion = (w: number, d: number, t: number, r: number, bevel: number) => {
  const s = new THREE.Shape(), [a, c] = [w / 2 - bevel, d / 2 - bevel]
  s.moveTo(-a + r, -c)
  s.lineTo(a - r, -c); s.quadraticCurveTo(a, -c, a, -c + r)
  s.lineTo(a, c - r); s.quadraticCurveTo(a, c, a - r, c)
  s.lineTo(-a + r, c); s.quadraticCurveTo(-a, c, -a, c - r)
  s.lineTo(-a, -c + r); s.quadraticCurveTo(-a, -c, -a + r, -c)
  return new THREE.ExtrudeGeometry(s, { depth: t - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 3 }).rotateX(-Math.PI / 2).translate(0, bevel, 0)
}

/** Two-seat sofa whose back runs round into the arms in one curve, on thin chrome legs. The sitter faces `h`. */
export function curvedSofa(b: Batch, f: Furniture, p: P3, h: number, color = '#cbbfac') {
  const W2 = 0.84, D0 = -0.36, D1 = 0.36, R = 0.3, T = 0.13
  // The path of the back, seen from above: up one arm, round the corner, along, and down the other arm.
  const line: [x: number, z: number, nx: number, nz: number, top: number][] = []
  const half = (s: 1 | -1) => {
    const out: typeof line = [[s * W2, D0, s, 0, 0.62], [s * W2, D0 + 0.2, s, 0, 0.66]]
    for (let i = 0; i <= 5; i++) {
      const a = (i / 5) * (Math.PI / 2)
      out.push([s * (W2 - R + R * Math.cos(a)), D1 - R + R * Math.sin(a), s * Math.cos(a), Math.sin(a), 0.7 + 0.09 * (i / 5)])
    }
    return out
  }
  line.push(...half(-1), [0, D1, 0, 1, 0.81], ...half(1).reverse())
  const pos: number[] = [], idx: number[] = [], low = 0.2, flare = 0.05
  // Rows across: outside foot, outside shoulder, crown, inside shoulder, inside foot.
  for (const [x, z, nx, nz, top] of line) for (const [off, y] of [[0, low], [flare, top - 0.03], [flare - T * 0.5, top], [flare - T, top - 0.03], [-T - 0.02, 0.4]]) pos.push(x + nx * off, y, z + nz * off)
  for (let i = 0; i + 1 < line.length; i++) for (let j = 0; j < 4; j++) {
    const a = i * 5 + j, c = a + 5
    idx.push(a, c, a + 1, a + 1, c, c + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  b.at(p, h, () => {
    b.geometry('fabric', g, [0, 0, 0], { color })
    // Closed fronts of both arms.
    for (const s of [-1, 1]) {
      const [a, c, z] = [W2 * s, (W2 - T) * s, D0]
      const q: [P3, P3, P3, P3] = [[Math.min(a, c), low, z], [Math.max(a, c), low, z], [Math.max(a, c) + (s > 0 ? flare : 0.04), 0.61, z], [Math.min(a, c) - (s > 0 ? -0.04 : flare), 0.61, z]]
      b.quad('fabric', [q[1], q[0], q[3], q[2]], { color })
    }
    b.geometry('fabric', cushion(1.46, 0.68, 0.24, 0.08, 0.035), [0, 0.2, -0.03], { color })
    b.box('fabric', [0, 0.442, -0.05], [0.01, 0.006, 0.58], { color: '#8d8371' })
    for (const x of [-0.7, 0.7]) for (const z of [-0.28, 0.28]) b.tube('chrome', [x, 0, z * 1.12], [x, 0.21, z], 0.014, { seg: 6 })
    b.collider([0, 0.4, 0.03], [1.78, 0.8, 0.82])
  })
  for (const s of [-0.36, 0.36]) f.seats.push({ p: [p[0] + Math.cos(h) * s, p[1], p[2] - Math.sin(h) * s], h })
}

/** Low round table: walnut top on splayed legs. */
export function lowTable(b: Batch, [x, y, z]: P3, r = 0.42) {
  b.tube('timber', [x, y + 0.42, z], [x, y + 0.46, z], r, { seg: 26, caps: true, color: '#8a5a3c' })
  for (let i = 0; i < 3; i++) {
    const a = 0.4 + (i * Math.PI * 2) / 3
    b.tube('paint', [x + Math.cos(a) * r * 0.8, y, z + Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 0.45, y + 0.42, z + Math.sin(a) * r * 0.45], 0.018, { seg: 6, color: '#d8d6d0' })
  }
  b.collider([x, y + 0.23, z], [r * 1.6, 0.46, r * 1.6])
}

/** Crimson lecture chair on a bent steel sled, with a pale wood tablet on the right arm. The sitter faces `h`. */
export function tabletChair(b: Batch, f: Furniture, p: P3, h: number, color = '#c5283a') {
  b.at(p, h, () => {
    b.geometry('fabric', SEAT_PAD, [0, 0.43, 0], { color })
    b.geometry('fabric', BACK_PAD, [0, 0.72, 0.235], { color, rot: [Math.PI / 2 - 0.16, 0, 0] })
    const tube = (a: P3, c: P3) => b.tube('chrome', a, c, 0.011, { seg: 5 })
    for (const s of [-0.235, 0.235]) {
      tube([s, 0.42, -0.2], [s, 0.012, -0.24])
      tube([s, 0.012, -0.24], [s, 0.012, 0.26])
      tube([s, 0.012, 0.26], [s, 0.95, 0.27])
    }
    tube([0.235, 0.42, -0.05], [0.29, 0.69, -0.12])
    b.geometry('timber', TABLET, [0.17, 0.69, -0.2], { color: '#dfb67c' })
  })
  f.seats.push({ p, h })
}
const SEAT_PAD = cushion(0.47, 0.45, 0.07, 0.07, 0.02), BACK_PAD = cushion(0.44, 0.38, 0.05, 0.07, 0.018), TABLET = cushion(0.3, 0.42, 0.022, 0.07, 0.004)

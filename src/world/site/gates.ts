import { beam, doorLeaf, type Batch } from '../../kit'
import type { P2, P3 } from '../../types'
import { GATE, HOARDING, SHELLS, SOUTH_WALL_Z } from './data'
import { word } from './letters'
import type { Nets } from './nets'
import { COPING, pier } from './walls'

const RUST = '#5b3a28', STEEL = '#5d656c'
/** The see-through brown canopy over the drive, just inside Gate 2. */
export const GATE_CANOPY = { x0: 42.6, x1: 50.8, z0: 156, z1: 163, y: 3.35 } as const
/** Red pots along the hoarding under the canopy, and down the lane beside Block B. */
export const POTS: P2[] = [
  ...Array.from({ length: 6 }, (_, i): P2 => [HOARDING[0][0] - 0.55, 154 + i * 0.95]),
  ...Array.from({ length: 15 }, (_, i): P2 => [-8 + i * 1.95, 159.88]),
]

/** Steel leaf standing open, with two rows of interlaced arches between its uprights. */
function latticeLeaf(b: Batch, p: P2, q: P2, height: number): void {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1])
  b.at([p[0], 0, p[1]], Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
    const mid = height * 0.52
    for (const y of [0.16, mid, height]) b.box('paint', [len / 2, y, 0], [len, 0.06, 0.06], { color: STEEL })
    for (const x of [0.03, len / 2, len - 0.03]) b.box('paint', [x, height / 2 + 0.08, 0], [0.07, height - 0.1, 0.07], { color: STEEL })
    b.quiet(() => {
      const n = Math.round(len / 0.2)
      for (let k = 1; k < n; k++) b.box('paint', [(len * k) / n, height / 2 + 0.08, 0], [0.02, height - 0.16, 0.02], { color: STEEL, omit: 'yY' })
      // Pointed arches, each reaching across the next two, so they weave.
      const reach = 0.42, step = 0.21
      for (const [y0, y1] of [[0.2, mid - 0.35], [mid + 0.05, height - 0.3]]) for (let x = 0; x + 2 * reach <= len + 0.01; x += step) {
        const top: P3 = [x + reach, y1, 0]
        for (const s of [-1, 1]) {
          const k: P3 = [x + reach + s * reach * 0.62, y0 + (y1 - y0) * 0.62, 0]
          b.tube('paint', [x + reach + s * reach, y0, 0], k, 0.012, { seg: 3, color: STEEL })
          b.tube('paint', k, top, 0.012, { seg: 3, color: STEEL })
        }
      }
    })
    b.collider([len / 2, height / 2, 0], [len, height, 0.1])
  })
}

/** Brick lodge with a flat roof beside the gate: a white 2 by its doorway, a shaded window next to it. */
function lodge(b: Batch): void {
  const r = SHELLS.gateCabin, w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, h = 3.7
  b.box('brick', [cx, h / 2, cz], [w, h, d], { omit: 'yY', collide: true })
  b.box('concrete', [cx, h + 0.06, cz], [w + 0.16, 0.12, d + 0.16], { color: COPING })
  b.at([r.x0, 0, r.z1], 0, () => {
    word(b, '2', [0.72, 2.72, 0.05], 0.72, { color: '#f4f3ef', stroke: 0.2, depth: 0.08 })
    // Doorway: a dark reveal with a plain leaf, then the window under its slab.
    b.box('paint', [1.85, 1.22, 0.02], [1.3, 2.44, 0.05], { color: '#3a3f44', omit: 'yz' })
    doorLeaf(b, [1.85, 0.05, 0.06], 1.1, 2.25, { color: '#7b6a58', collide: false })
    b.pane('glass', [4.1, 1.75, 0.02], 1.7, 1.1)
    for (const dx of [-0.85, 0, 0.85]) b.box('paint', [4.1 + dx, 1.75, 0.04], [0.06, 1.1, 0.06], { color: '#3a4046', omit: 'zyY' })
    for (const y of [1.18, 2.32]) b.box('paint', [4.1, y, 0.04], [1.76, 0.06, 0.06], { color: '#3a4046', omit: 'z' })
    b.box('concrete', [4.1, 2.62, 0.3], [2.3, 0.1, 0.6], { color: '#8d9194', omit: 'z' })
    b.box('lampGlow', [1.85, 2.62, 0.09], [0.4, 0.07, 0.1], { omit: 'z' })
  })
}

/** Rust-brown frame on thin posts. The sheets are fine mesh in many layers: brown, and the sky shows through. */
function sheetCanopy(b: Batch, nets: Nets): void {
  const { x0, x1, z0, z1, y } = GATE_CANOPY, mid = (x0 + x1) / 2, rise = 0.28
  const roof = (x: number) => y + rise * (1 - Math.abs(x - mid) / (mid - x0))
  const zs = [z0 + 0.3, (z0 + z1) / 2, z1 - 0.3]
  for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of zs) {
    b.box('paint', [x, roof(x) / 2, z], [0.08, roof(x), 0.08], { color: RUST, omit: 'yY' })
    b.collider([x, 1.7, z], [0.1, 3.4, 0.1])
  }
  for (const z of zs) for (const x of [x0, x1]) beam(b, 'paint', [x, roof(x) - 0.05, z], [mid, roof(mid) - 0.05, z], 0.07, 0.1, { color: RUST })
  for (let i = 0; i <= 6; i++) {
    const x = x0 + ((x1 - x0) * i) / 6
    b.box('paint', [x, roof(x) + 0.01, (z0 + z1) / 2], [0.05, 0.05, z1 - z0], { color: RUST })
  }
  for (const [a, c] of [[x0, mid], [mid, x1]]) for (let k = 0; k < 7; k++) {
    const dy = 0.045 + k * 0.004, e = k * 0.012
    nets.panel([[a, roof(a) + dy, z1 + 0.1 - e], [c, roof(c) + dy, z1 + 0.1 - e], [c, roof(c) + dy, z0 - 0.1 + e], [a, roof(a) + dy, z0 - 0.1 + e]], k % 2 ? '#a8662f' : '#8a4f22', 0.006)
  }
  for (const z of [zs[0], zs[2]]) b.box('lampGlow', [mid, roof(mid) - 0.14, z], [0.9, 0.05, 0.12], { color: '#ffe2b8' })
  const m = (z0 + z1) / 2
  b.quad('lampPool', [[x0 - 1, 0.03, m + 6], [x1 + 1, 0.03, m + 6], [x1 + 1, 0.03, m - 6], [x0 - 1, 0.03, m - 6]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
}

/** A red pot with soil. What grows in it comes with the plants. */
function pot(b: Batch, [x, z]: P2): void {
  b.tube('paint', [x, 0, z], [x, 0.36, z], 0.15, { r2: 0.21, seg: 10, color: '#c1242b' })
  b.tube('paint', [x, 0.34, z], [x, 0.4, z], 0.235, { seg: 10, color: '#d02c33' })
  b.tube('earth', [x, 0.3, z], [x, 0.36, z], 0.2, { seg: 8, caps: true, color: '#7d654d' })
  b.collider([x, 0.2, z], [0.4, 0.4, 0.4])
}

/** Gate 2, open: the way in from the approach road. */
export function buildGate2(b: Batch, nets: Nets): void {
  const z = SOUTH_WALL_Z
  pier(b, [GATE.x0 - 0.55, z], 1.1, 3.4)
  pier(b, [GATE.x1 + 0.55, z], 1.1, 3.4)
  latticeLeaf(b, [GATE.x0 + 0.1, z - 0.4], [GATE.x0 + 0.1, z - 4.7], 2.25)
  latticeLeaf(b, [GATE.x1 - 0.1, z - 0.4], [GATE.x1 - 0.1, z - 4.7], 2.25)
  lodge(b)
  sheetCanopy(b, nets)
  for (const p of POTS) pot(b, p)
}

/**
 * Gate 1, where the approach road leaves the highway: dark slats between two brick walls, the name standing on top.
 * It lies far outside the wall, so it is only ever seen from a distance. Its size is a best guess.
 */
export function buildGate1(b: Batch): void {
  const X = -307, Z0 = 178, Z1 = 187.2, D = 7, H = 4.6, BRICK = '#a4553d', SLAT = '#33302f'
  for (const [a, c] of [[Z0 - 2.6, Z0], [Z1, Z1 + 9]]) {
    b.box('plaster', [X, 2.4, (a + c) / 2], [0.7, 4.8, c - a], { color: BRICK, omit: 'y' })
    b.box('concrete', [X, 4.86, (a + c) / 2], [0.9, 0.12, c - a + 0.2], { color: COPING })
  }
  for (const z of [Z0 - 0.4, Z1 + 0.4]) b.box('plaster', [X, 2.7, z], [D, 5.4, 0.8], { color: BRICK, omit: 'y' })
  for (const x of [-D / 2, D / 2]) b.box('paint', [X + x, H, (Z0 + Z1) / 2], [0.18, 0.4, Z1 - Z0], { color: SLAT })
  for (let i = 0; i < 26; i++) b.box('paint', [X, H + 0.1, Z0 + ((Z1 - Z0) * (i + 0.5)) / 26], [D, 0.16, 0.1], { color: SLAT })
  for (const [x, ry] of [[-D / 2, -Math.PI / 2], [D / 2, Math.PI / 2]]) b.at([X + x, H + 0.36, (Z0 + Z1) / 2], ry, () => word(b, 'rishihood university', [0, 0.3, 0], 0.86, { color: '#f1efe9', depth: 0.1 }))
}

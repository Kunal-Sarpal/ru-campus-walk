import { doorLeaf, putProp, type Batch, type MatKey } from '../../kit'
import type { P2, P3 } from '../../types'
import { PYLONS, SHELLS, WAREHOUSES, type Rect } from './data'

type Side = 'n' | 's' | 'e' | 'w'
const HEADING: Record<Side, number> = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 }
const FRAME = '#3a4046'

/** Works on one outside face: x from 0 at its left corner, y up, +z out. */
function onFace(b: Batch, r: Rect, side: Side, build: (len: number) => void): void {
  const p: P3 = { s: [r.x0, 0, r.z1] as P3, e: [r.x1, 0, r.z1] as P3, n: [r.x1, 0, r.z0] as P3, w: [r.x0, 0, r.z0] as P3 }[side]
  b.at(p, HEADING[side], () => build(side === 'n' || side === 's' ? r.x1 - r.x0 : r.z1 - r.z0))
}
const SIDES: Side[] = ['n', 's', 'e', 'w']

/** Solid body with a flat roof and parapet. */
function body(b: Batch, r: Rect, h: number, mat: MatKey, o: { color?: string; parapet?: number; roof?: string; collide?: boolean } = {}): void {
  const { parapet = 0.5, collide = true } = o, w = r.x1 - r.x0, d = r.z1 - r.z0, c: P3 = [(r.x0 + r.x1) / 2, h / 2, (r.z0 + r.z1) / 2]
  b.box(mat, [c[0], c[1] - 0.1, c[2]], [w, h + 0.2, d], { color: o.color, omit: 'yY' })
  b.box('concrete', [c[0], h - parapet, c[2]], [w - 0.3, 0.05, d - 0.3], { color: o.roof ?? '#b4b0a6', omit: 'yxXzZ' })
  for (const s of [-1, 1]) {
    b.box(mat, [c[0], h - parapet / 2, c[2] + s * (d / 2 - 0.12)], [w, parapet, 0.24], { color: o.color, omit: s < 0 ? 'yYz' : 'yYZ' })
    b.box(mat, [c[0] + s * (w / 2 - 0.12), h - parapet / 2, c[2]], [0.24, parapet, d], { color: o.color, omit: s < 0 ? 'yYx' : 'yYX' })
    b.box('concrete', [c[0], h + 0.04, c[2] + s * (d / 2 - 0.12)], [w + 0.12, 0.08, 0.36], { color: '#c4bfb4' })
    b.box('concrete', [c[0] + s * (w / 2 - 0.12), h + 0.04, c[2]], [0.36, 0.08, d - 0.6], { color: '#c4bfb4', omit: 'zZ' })
  }
  if (collide) b.collider([c[0], h / 2, c[2]], [w, h, d])
}

/** Light window for buildings nobody goes near: pane, head, sill, one mullion. */
function pane(b: Batch, x: number, y: number, w: number, h: number): void {
  b.pane('glass', [x, y, 0.02], w, h)
  b.box('concrete', [x, y - h / 2 - 0.05, 0.06], [w + 0.2, 0.1, 0.16], { color: '#c9c4b7', omit: 'zxX' })
  b.box('paint', [x, y + h / 2, 0.04], [w + 0.08, 0.07, 0.08], { color: FRAME, omit: 'zxXY' })
  for (const dx of [-w / 2, 0, w / 2]) b.box('paint', [x + dx, y, 0.04], [0.05, h, 0.06], { color: FRAME, omit: dx ? 'zyYxX' : 'zyY' })
}

/** Long low annexe: brick, deep openings, solar panels on the roof. */
function annex(b: Batch): void {
  const r = SHELLS.annexW, h = 4.6
  body(b, r, h, 'brick', { parapet: 0.4 })
  for (const side of SIDES) onFace(b, r, side, (len) => {
    b.box('concrete', [len / 2, 3.35, 0.03], [len, 0.3, 0.1], { color: '#cdc7ba', omit: 'z' })
    const n = Math.floor(len / 4.4)
    for (let i = 0; i < n; i++) {
      const x = (len * (i + 0.5)) / n
      if (side === 'e' && i === 5) doorLeaf(b, [x, 0.05, 0.04], 1.6, 2.4, { color: '#59626a', collide: false })
      else pane(b, x, 2.05, 2.5, 1.5)
    }
  })
  for (let i = 0; i < 4; i++) for (let k = 0; k < 13; k++) putProp(b, 'solarPanel', [r.x0 + 3.4 + i * 4.4, h - 0.36, r.z0 + 3.6 + k * 3], Math.PI)
}

/** Portal-frame shed with a shallow gable, ridge along its longer side. */
function shed(b: Batch, r: Rect, h: number, o: { wall: string; roof: string; mat?: MatKey; doors?: number; collide?: boolean; strip?: boolean; far?: boolean }): void {
  const w = r.x1 - r.x0, d = r.z1 - r.z0, along = w > d, L = Math.max(w, d), S = Math.min(w, d), rise = Math.min(3.2, S * 0.09), mat = o.mat ?? 'plaster'
  // Local frame: x runs along the ridge.
  b.at([(r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2], along ? 0 : Math.PI / 2, () => {
    b.box(mat, [0, h / 2 - 0.1, 0], [L, h + 0.2, S], { color: o.wall, omit: 'yY' })
    const e = 0.4
    for (const s of [-1, 1]) {
      const eave: [P3, P3] = [[-L / 2 - e, h - 0.05, s * (S / 2 + e)], [L / 2 + e, h - 0.05, s * (S / 2 + e)]], ridge: [P3, P3] = [[-L / 2 - e, h + rise, 0], [L / 2 + e, h + rise, 0]]
      b.quad('paint', s > 0 ? [eave[0], eave[1], ridge[1], ridge[0]] : [eave[1], eave[0], ridge[0], ridge[1]], { color: o.roof })
      const g = s * (L / 2)
      b.quad(mat, s > 0 ? [[g, h, S / 2], [g, h, -S / 2], [g, h + rise, 0], [g, h + rise, 0]] : [[g, h, -S / 2], [g, h, S / 2], [g, h + rise, 0], [g, h + rise, 0]], { color: o.wall })
      b.box('paint', [0, h - 0.08, s * (S / 2 + e)], [L + 2 * e, 0.16, 0.06], { color: '#8d9397' })
      if (o.strip) b.box('paint', [0, h - 1.4, s * (S / 2 + 0.02)], [L - 2, 1, 0.04], { color: '#5f8896', omit: s > 0 ? 'z' : 'Z' })
      if (o.strip) b.box('paint', [0, 0.7, s * (S / 2 + 0.02)], [L, 1.4, 0.04], { color: '#a7a9a6', omit: s > 0 ? 'z' : 'Z' })
      const n = o.doors ?? 0
      for (let i = 0; i < n; i++) b.box('paint', [-L / 2 + (L * (i + 0.5)) / n, 2, s * (S / 2 + 0.05)], [4, 4, 0.05], { color: '#6d7a84', omit: s > 0 ? 'yz' : 'yZ' })
    }
    b.box('paint', [0, h + rise + 0.05, 0], [L + 2 * e, 0.12, 0.5], { color: '#c9cdcf', omit: 'y' })
    if (o.collide) b.collider([0, (h + rise) / 2, 0], [L, h + rise, S])
  })
}

/** Four-storey brick block: rows of windows between pale bands. Unnamed, use unknown. */
function block(b: Batch, r: Rect): void {
  const storey = 3.15, floors = 4, h = storey * floors + 0.7
  body(b, r, h, 'brick', { parapet: 0.7 })
  for (const side of SIDES) onFace(b, r, side, (len) => {
    for (let f = 0; f <= floors; f++) b.box('concrete', [len / 2, f * storey + 0.12, 0.03], [len, 0.24, 0.1], { color: '#cdc7ba', omit: 'z' })
    const n = Math.round(len / 3.6)
    for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
      const x = (len * (i + 0.5)) / n
      if (f === 0 && side === 'e' && i === Math.floor(n / 2)) {
        doorLeaf(b, [x, 0.24, 0.05], 1.8, 2.3, { color: '#59626a', collide: false })
        b.box('concrete', [x, 2.85, 0.7], [3, 0.14, 1.4], { color: '#c4bfb4' })
      } else pane(b, x, f * storey + 1.75, 1.7, 1.4)
    }
  })
  b.box('brick', [r.x0 + 5, h + 0.9, (r.z0 + r.z1) / 2], [4, 2.6, 4], { omit: 'y' })
}

/** Cabin with a flat slab roof: hut, store. */
function cabin(b: Batch, r: Rect, h: number, mat: MatKey, o: { color?: string; door: Side; windows: Side[]; roof?: string }): void {
  body(b, r, h, mat, { color: o.color, parapet: 0.05, roof: o.roof })
  const w = r.x1 - r.x0, d = r.z1 - r.z0
  b.box('concrete', [(r.x0 + r.x1) / 2, h + 0.1, (r.z0 + r.z1) / 2], [w + 0.9, 0.2, d + 0.9], { color: o.roof ?? '#c4bfb4' })
  onFace(b, r, o.door, (len) => doorLeaf(b, [len * 0.24, 0.05, 0.04], 1, 2.15, { color: '#59626a', collide: false }))
  for (const s of o.windows) onFace(b, r, s, (len) => pane(b, s === o.door ? len * 0.66 : len / 2, 1.65, Math.min(2.2, len * 0.42), 1.15))
}

/** Lattice transmission tower. */
export const PYLON_HEIGHT = 46
const ARMS: [y: number, reach: number][] = [[28, 7.5], [34.5, 6.6], [41, 5.6]]
function pylon(b: Batch, [x, z]: P2, ry: number): void {
  const c = '#8b9298', half = (y: number) => (y < 26 ? 4.2 - (y / 26) * 3 : 1.2 - ((y - 26) / (PYLON_HEIGHT - 26)) * 0.8)
  const levels = [0, 7, 13, 18, 22, 26, 30, 34.5, 38, 41.5, PYLON_HEIGHT]
  b.at([x, 0, z], ry, () => {
    const bar = (p: P3, q: P3, w = 0.14) => b.tube('paint', p, q, w * 0.6, { seg: 3, color: c })
    const corner = (i: number, y: number): P3 => [half(y) * (i === 0 || i === 3 ? -1 : 1), y, half(y) * (i < 2 ? -1 : 1)]
    for (let k = 0; k + 1 < levels.length; k++) for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, [y0, y1] = [levels[k], levels[k + 1]]
      bar(corner(i, y0), corner(i, y1), 0.2)
      bar(corner(i, y0), corner(j, y1))
      bar(corner(j, y0), corner(i, y1))
      bar(corner(i, y1), corner(j, y1), 0.1)
    }
    for (const [y, reach] of ARMS) for (const s of [-1, 1]) {
      const tip: P3 = [s * reach, y, 0]
      for (const d of [-1, 1]) {
        bar([s * half(y), y, d * half(y)], tip, 0.12)
        bar([s * half(y + 1.8), y + 1.8, d * half(y + 1.8)], tip, 0.1)
      }
      b.tube('paint', tip, [tip[0], y - 2, 0], 0.14, { seg: 5, color: '#6b4c3a' })
    }
  })
}
function powerLine(b: Batch): void {
  const [p, q] = [PYLONS[0], PYLONS[PYLONS.length - 1]], ry = Math.atan2(q[0] - p[0], q[1] - p[1])
  // Local x lies across the line, so the arms reach out sideways.
  for (const t of PYLONS) pylon(b, t, ry)
  const across = [Math.cos(ry), -Math.sin(ry)]
  for (let i = 0; i + 1 < PYLONS.length; i++) for (const [y, reach] of [...ARMS.map(([a, r]) => [a - 2, r]), [PYLON_HEIGHT, 0]]) for (const s of reach ? [-1, 1] : [0]) {
    const at = (t: number): P3 => [
      PYLONS[i][0] + (PYLONS[i + 1][0] - PYLONS[i][0]) * t + across[0] * s * reach, y - 9 * 4 * t * (1 - t) * (reach ? 1 : 0.8), PYLONS[i][1] + (PYLONS[i + 1][1] - PYLONS[i][1]) * t + across[1] * s * reach,
    ]
    for (let k = 0; k < 14; k++) b.tube('paint', at(k / 14), at((k + 1) / 14), 0.022, { seg: 3, color: '#3c4246' })
  }
}

/** Unnamed buildings on the campus that nobody enters. */
export function buildShells(b: Batch): void {
  annex(b)
  shed(b, SHELLS.shedNW, 4.2, { wall: '#cfd3d2', roof: '#dfe3e4', doors: 2, collide: true, strip: true })
  body(b, SHELLS.shedNE, 3.9, 'plaster', { color: '#ddd3bf', parapet: 0.35 })
  onFace(b, SHELLS.shedNE, 's', (len) => {
    for (let i = 0; i < 7; i++) {
      const x = (len * (i + 0.5)) / 7
      if (i % 3 === 1) doorLeaf(b, [x, 0.05, 0.04], 1.5, 2.3, { color: '#5b6d78', collide: false })
      else pane(b, x, 1.95, 2, 1.2)
    }
    b.box('concrete', [len / 2, 2.95, 0.5], [len, 0.12, 1], { color: '#c4bfb4' })
  })
  cabin(b, SHELLS.cabinE, 2.9, 'plaster', { color: '#eceae4', door: 'w', windows: ['w', 's', 'n'] })
  cabin(b, SHELLS.hutS, 3.1, 'plaster', { color: '#e0d5c0', door: 'e', windows: ['e', 'n'] })
  block(b, SHELLS.blockS1)
  block(b, SHELLS.blockS2)
  shed(b, SHELLS.newStructureW, 5, { wall: '#c7cdd0', roof: '#eef1f2', doors: 3, collide: true })
}

/** The end of the ground that can be walked on: a field fence all the way round, with a barrier where a road goes on. */
export const FIELD: Rect = { x0: -119.4, x1: 131, z0: -205, z1: 285 }
const ROAD_ENDS: { side: 'n' | 's' | 'w'; at: number; half: number }[] = [{ side: 's', at: 118.2, half: 4 }, { side: 'n', at: 125.1, half: 4 }, { side: 'w', at: 189.6, half: 5.5 }]
function fieldFence(b: Batch): void {
  const { x0, x1, z0, z1 } = FIELD, w = x1 - x0, d = z1 - z0, STEP = 5
  // Each run is drawn along its own local x, starting at the first corner.
  const runs = [{ side: 'n', p: [x0, z0], ry: 0, len: w, from: x0 }, { side: 's', p: [x0, z1], ry: 0, len: w, from: x0 }, { side: 'w', p: [x0, z0], ry: -Math.PI / 2, len: d, from: z0 }, { side: 'e', p: [x1, z0], ry: -Math.PI / 2, len: d, from: z0 }] as const
  for (const { side, p, ry, len, from } of runs) b.at([p[0], 0, p[1]], ry, () => {
    const gate = ROAD_ENDS.find((r) => r.side === side), a = gate ? gate.at - from - gate.half : len, c = gate ? gate.at - from + gate.half : len
    for (const [s0, s1] of [[0, a], [c, len]]) if (s1 - s0 > 0.5) {
      const n = Math.max(1, Math.round((s1 - s0) / STEP))
      for (let i = 0; i <= n; i++) b.box('concrete', [s0 + ((s1 - s0) * i) / n, 0.7, 0], [0.13, 1.4, 0.13], { color: '#b8b3a6', omit: 'y' })
      for (const y of [0.35, 0.72, 1.09, 1.34]) b.box('paint', [(s0 + s1) / 2, y, 0.075], [s1 - s0, 0.022, 0.022], { color: '#6d6f6c', omit: 'xX' })
    }
    if (gate) {
      // A shut barrier: red and white boards between two posts.
      for (const s of [a, c]) b.box('concrete', [s, 0.75, 0], [0.4, 1.5, 0.4], { color: '#c9c4b8', omit: 'y' })
      const n = Math.round((c - a) / 0.9)
      for (const y of [0.5, 1.05]) for (let i = 0; i < n; i++) b.box('paint', [a + ((c - a) * (i + 0.5)) / n, y, 0], [(c - a) / n, 0.26, 0.05], { color: (i + (y < 1 ? 1 : 0)) % 2 ? '#c3202f' : '#f1efe9', omit: 'xX' })
    }
    // Short pieces: the physics engine is less exact with very long boxes.
    const n = Math.ceil(len / 40)
    for (let i = 0; i < n; i++) b.collider([(len * (i + 0.5)) / n, 5, 0], [len / n + 0.2, 12, 0.4])
  })
}

/** The country beyond the wall: warehouses, pylons and their wires. */
export function buildSurroundings(b: Batch): void {
  const roofs = ['#d9dcdc', '#c9d0d2', '#e3e4e0', '#b9c6cc'], walls = ['#d2cfc6', '#c3c7c8', '#d8d2c2', '#b9c0c2']
  WAREHOUSES.forEach((r, i) => shed(b, r, 8 + (i % 3) * 1.2, { wall: walls[i % 4], roof: roofs[(i * 3 + 1) % 4], doors: 4, strip: true }))
  powerLine(b)
  fieldFence(b)
}

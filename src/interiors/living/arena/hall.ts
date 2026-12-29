import { beam, court, putProp, rng, slab, subtractRects, windowUnit } from '../../../kit'
import type { P3 } from '../../../types'
import * as F from '../common/furniture'
import type { Scenery } from '../common/scenery'
import { ceiling, wallX } from '../common/walls'
import { DARK, W as WEST, frosted, leaf } from './common'
import { COURTS, HALL, HALL_GLASS, HALL_CEILING, ROOM_CEILING, WALL_X, Y1 } from './plan'
import { panesOf } from './windows'

const E = -Math.PI / 2, W = Math.PI / 2, S = Math.PI
const RED = '#b0142c', MAROON = '#571022', CREAM = '#dfc59a', BOARD = '#d8c3a0', FLOOR = '#f1e2c4'
interface Hole { x0: number; x1: number; y0: number; y1: number }

/** Tiers of the acoustic panels from the boards up: tall ones, with short ones between them where the colours trade places. */
const TIERS = [1.55, 0.42, 0.5, 1.6, 0.42, 1.5, 0.45]
/** Lower boards with fine ribs, and tall narrow panels of cream, crimson and maroon above. Local x runs along the wall, +z into the hall. */
function panelling(s: Scenery, len: number, holes: readonly Hole[], seed: number) {
  const r = rng(seed), top = 12.95, split = Y1 + 3.05
  // Column edges: every window side, and more in between where the gap is wide.
  const cuts = [0, len, ...holes.flatMap((h) => [h.x0, h.x1])].sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 0.05)
  const xs: number[] = []
  cuts.forEach((c, i) => {
    xs.push(c)
    const gap = (cuts[i + 1] ?? c) - c, n = Math.max(1, Math.round(gap / 0.46))
    for (let k = 1; k < n; k++) xs.push(c + (gap * (k + (r() - 0.5) * 0.3)) / n)
  })
  const boards = subtractRects({ x0: 0, x1: len, y0: Y1, y1: split }, holes)
  for (const q of boards) s.box('plaster', [(q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, 0.02], [q.x1 - q.x0, q.y1 - q.y0, 0.04], { color: BOARD, omit: 'z' })
  for (let x = 0.24; x < len; x += 0.24) {
    const over = holes.find((h) => x > h.x0 - 0.02 && x < h.x1 + 0.02 && h.y0 < split)
    s.box('paint', [x, (Y1 + (over ? over.y0 : split)) / 2, 0.041], [0.025, (over ? over.y0 : split) - Y1, 0.004], { color: '#a98f68', omit: 'zxXyY' })
  }
  s.box('timber', [len / 2, split, 0.035], [len, 0.07, 0.07], { color: '#8a5a34', omit: 'zxX' })
  s.box('paint', [len / 2, Y1 + 0.07, 0.03], [len, 0.14, 0.06], { color: '#3a2a22', omit: 'zxXy' })
  const unit = (top - split) / TIERS.reduce((t, k) => t + k, 0)
  for (let i = 0; i + 1 < xs.length; i++) {
    const mid = (xs[i] + xs[i + 1]) / 2, blocks = holes.filter((h) => h.x0 < mid && h.x1 > mid), dark = r() < 0.42 ? MAROON : RED
    let y = split + 0.035
    TIERS.forEach((tall, k) => {
      const y1 = k === TIERS.length - 1 ? top : y + tall * unit * (0.94 + r() * 0.12)
      // Cream and red stand side by side, swap in the short tiers, and now and then break the rule.
      const cream = (i + (tall < 1 ? k + 1 : 0)) % 2 === 0 !== r() < 0.16
      const color = cream ? CREAM : r() < 0.2 ? (dark === RED ? MAROON : RED) : dark, deep = 0.03 + Math.floor(r() * 2) * 0.03
      for (const q of subtractRects({ x0: xs[i], x1: xs[i + 1], y0: y, y1 }, blocks)) {
        s.box('fabric', [(q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, deep / 2], [q.x1 - q.x0 - 0.012, q.y1 - q.y0 - 0.012, deep], { color, omit: 'z' })
      }
      y = y1
    })
  }
  const rest = HALL_CEILING - top
  s.box('plaster', [len / 2, top + rest / 2, 0.015], [len, rest, 0.03], { color: '#3a3634', omit: 'zxXy' })
  s.corners([len / 2, (Y1 + HALL_CEILING) / 2, 0.115], len, HALL_CEILING - Y1, { rot: [0, 0, 0], soft: 1.6, k: 0.34 })
}

export function buildHall(s: Scenery) {
  const { x0, x1, z0, z1 } = HALL, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2
  const cw = 8.1, cl = 15.8
  slab(s, { x: [WALL_X, x1], z: [z0, z1], y: Y1, material: 'timber', color: FLOOR, collide: false, holes: COURTS.map(([x, , z]) => ({ x, z, w: cw, d: cl })) })
  s.collider([(WALL_X + x1) / 2, Y1 - 0.125, mz], [x1 - WALL_X, 0.25, d])
  s.corners([mx, Y1 + 0.009, mz], w, d, { soft: 1.6, k: 0.3 })
  for (const p of COURTS) {
    court(s, 'badminton', p, W, { inner: '#fff3da', outer: FLOOR })
    net(s, p)
  }
  // One volleyball court in red across the middle, as many halls have.
  const line = (cx: number, cz: number, lx: number, lz: number) => s.quad('line', [[cx - lx / 2, Y1 + 0.0075, cz + lz / 2], [cx + lx / 2, Y1 + 0.0075, cz + lz / 2], [cx + lx / 2, Y1 + 0.0075, cz - lz / 2], [cx - lx / 2, Y1 + 0.0075, cz - lz / 2]], { color: '#c23a36' })
  for (const q of [-1, 1]) {
    line(95.7 + q * 4.5, -38.55, 0.05, 18)
    line(95.7, -38.55 + q * 9, 9, 0.05)
    line(95.7, -38.55 + q * 3, 9, 0.05)
  }

  // ---- walls
  const holesOn = (side: 'n' | 's' | 'e', u: (v: number) => number, len: number): Hole[] => panesOf(side).filter((o) => o.y0 > 4.9)
    .map((o) => ({ x0: Math.min(u(o.a), u(o.b)), x1: Math.max(u(o.a), u(o.b)), y0: o.y0, y1: o.y1 })).filter((h) => h.x0 > 0 && h.x1 < len)
  const trims = (p: P3, r: number, holes: Hole[]) => s.at(p, r, () => holes.forEach((h) => {
    F.windowTrim(s, [(h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, 0], S, h.x1 - h.x0, h.y1 - h.y0, false)
    // Day through the tall panes reaches the boards beside them and the floor below.
    if (h.y0 < 8) s.glow([(h.x0 + h.x1) / 2, Y1 + 0.013, 3.2], 1.2, 2.6, { soft: 0.8, k: 0.5, when: 'day', color: '#fff4e0' })
  }))
  const north = holesOn('n', (v) => v - x0, w), south = holesOn('s', (v) => x1 - v, w), east = holesOn('e', (v) => v - z0, d)
  s.at([x0, 0, z0], 0, () => panelling(s, w, north, 3))
  trims([x0, 0, z0], 0, north)
  s.at([x1, 0, z1], S, () => panelling(s, w, south, 8))
  trims([x1, 0, z1], S, south)
  s.at([x1, 0, z0], E, () => panelling(s, d, east, 21))
  trims([x1, 0, z0], E, east)

  // Front towards the lobby: dark-framed glass with a white pier in it, and a dark gallery high up.
  const f = HALL_GLASS, gaps = [{ at: (f.z0 + f.z1) / 2, width: f.z1 - f.z0, height: f.h }]
  wallX(s, WALL_X, z0, z1, { y: Y1 - 0.25, h: ROOM_CEILING - Y1 + 0.25, t: 0.2, color: '#f3f2ee', gaps: gaps.map((g) => ({ ...g, height: g.height + 0.25 })) })
  s.box('timber', [WALL_X, Y1 - 0.125, gaps[0].at], [0.2, 0.25, gaps[0].width], { color: '#3a3e42', omit: 'zZy' })
  s.box('plaster', [WALL_X, (ROOM_CEILING + HALL_CEILING) / 2, mz], [0.2, HALL_CEILING - ROOM_CEILING, d], { color: '#cfc8ba', omit: 'yzZ', collide: true })
  const flip = (v: number) => z1 - v
  const inner: Hole[] = gaps.map((g) => ({ x0: flip(g.at + g.width / 2), x1: flip(g.at - g.width / 2), y0: Y1, y1: Y1 + g.height }))
  const gallery: Hole[] = [-50.5, -44.3, -38.1, -31.9, -26].map((z) => ({ x0: flip(z) - 2.4, x1: flip(z) + 2.4, y0: 10.4, y1: 12.4 }))
  s.at([x0, 0, z1], W, () => {
    panelling(s, d, [...inner, ...gallery], 14)
    for (const h of gallery) {
      s.box('paint', [(h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, 0.004], [h.x1 - h.x0, h.y1 - h.y0, 0.008], { color: '#1c2327', omit: 'zxXyY' })
      windowUnit(s, [(h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, 0.05], h.x1 - h.x0, h.y1 - h.y0, { cols: 4, clear: true, color: '#22262a' })
    }
  })
  glassWall(s)

  // ---- roof
  ceiling(s, HALL, HALL_CEILING, { color: '#4a4744', ao: false })
  const truss = 6
  for (let i = 0; i < truss; i++) {
    const z = z0 + ((i + 0.5) * d) / truss, hi = HALL_CEILING - 0.15, lo = HALL_CEILING - 1.25, n = 10
    for (const y of [hi, lo]) s.box('paint', [mx, y, z], [w, 0.14, 0.14], { color: '#17191b', omit: 'xX' })
    for (let k = 0; k < n; k++) {
      const a = x0 + (k * w) / n, c = x0 + ((k + 1) * w) / n
      beam(s, 'paint', [a, k % 2 ? hi : lo, z], [c, k % 2 ? lo : hi, z], 0.07, 0.07, { color: '#17191b' })
    }
  }
  for (let i = 0; i < 9; i++) s.box('paint', [x0 + 1.5 + i * ((w - 3) / 8), HALL_CEILING - 0.03, mz], [0.09, 0.12, d], { color: '#1d2022', omit: 'zZY' })
  // Line lights hung between the trusses, two over each court.
  for (const x of [88.6, 93.8, 97.6, 102.8]) for (let i = 0; i < truss - 1; i++) {
    const z = z0 + ((i + 1) * d) / truss, y = HALL_CEILING - 1.5
    s.box('paint', [x, y + 0.05, z], [0.1, 0.06, 3.4], { color: '#17191b' })
    s.box('light', [x, y + 0.005, z], [0.075, 0.03, 3.36], { omit: 'Y' })
    for (const q of [-1.5, 1.5]) s.box('paint', [x, HALL_CEILING - 0.72, z + q], [0.012, 1.46, 0.012], { color: '#17191b', omit: 'yY' })
    s.glow([x, Y1 + 0.011, z], 1.2, 2.6, { soft: 2.2, k: 0.3, color: '#ffffff' })
  }

  // ---- things round the courts
  s.at([mx, 0, z0 + 0.12], S, () => {
    F.plaque(s, 'hall', [0, Y1 + 2.45, 0], 0, 5, 0.76, 0.3)
  })
  s.at([x1 - 0.13, Y1, -42], W, () => {
    s.box('paint', [0, 2.35, -0.05], [2.5, 1.3, 0.1], { color: '#14171b' })
    s.art('score', [0, 2.35, -0.105], 2.4, 1.2, { rot: [0, S, 0], glow: 0.8 })
  })
  s.at([mx, Y1, z1 - 0.13], 0, () => s.art('quote', [0, 2.2, -0.01], 5.6, 1.26, { rot: [0, S, 0] }))
  for (const z of [-50.6, -46.4, -30.4, -26.2]) bench(s, [x1 - 0.55, Y1, z], W, z)
  for (const z of [-27.6, -48.6]) bench(s, [x0 + 0.65, Y1, z], E, z)
  umpire(s, [95.7, Y1, -46.5], E)
  umpire(s, [95.7, Y1, -30.6], W)
  shuttles(s, [104.9, Y1 + 0.02, -36.4])
  s.box('plastic', [106.4, Y1 + 0.32, -36.2], [0.7, 0.62, 0.5], { color: '#1f6fb0', collide: true, omit: 'y' })
  for (let i = 0; i < 4; i++) racket(s, [106.2 + i * 0.13, Y1 + 0.55, -36.2 + (i % 2) * 0.1], [0.1, i * 0.9, 0.12 - i * 0.05], [RED, '#1f6fb0', '#e2b23b', '#3f9a5a'][i])
  s.shade([106.4, Y1 + 0.012, -36.2], 0.7, 0.5, { soft: 0.3, k: 0.45 })
  putProp(s, 'dustbin', [83.8, Y1, -24], 0)
}

function glassWall(s: Scenery) {
  const { z0, z1, h, door, width, doorHeight, pier } = HALL_GLASS, d0 = door - width / 2, d1 = door + width / 2
  const part = (a: number, c: number, cols: number) => frosted(s, [WALL_X, Y1, (a + c) / 2], WEST, c - a, h, { cols, transom: doorHeight, kerb: 0.1, frost: [0.16, 1.72] })
  part(z0, pier[0], 3)
  part(pier[1], d0, 2)
  if (z1 - d1 > 0.05) part(d1, z1, 1)
  frosted(s, [WALL_X, Y1 + doorHeight, door], WEST, width, h - doorHeight, { cols: 2, frost: [0, 0.001] })
  s.box('plaster', [WALL_X, Y1 + h / 2, (pier[0] + pier[1]) / 2], [0.34, h, pier[1] - pier[0]], { color: '#f3f2ee', omit: 'yY', collide: true })
  s.box('paint', [WALL_X, Y1 + 0.07, (pier[0] + pier[1]) / 2], [0.36, 0.14, pier[1] - pier[0] + 0.02], { color: DARK, omit: 'yY' })
  // Both leaves stand open into the hall.
  leaf(s, [WALL_X + 0.1, Y1, d0 + 0.05], 0.12, width / 2 - 0.06, doorHeight - 0.08, { frost: [0.14, 1.72] })
  leaf(s, [WALL_X + 0.1, Y1, d1 - 0.05], -0.12, width / 2 - 0.06, doorHeight - 0.08, { frost: [0.14, 1.72] })
}

/** Badminton net with posts, across a court whose length runs north to south. */
function net(s: Scenery, [x, y, z]: P3) {
  const half = 3.05, top = 1.55, low = 0.79
  for (const q of [-1, 1]) {
    s.tube('paint', [x + q * half, y, z], [x + q * half, y + top, z], 0.022, { seg: 8, color: '#2b2f34' })
    s.box('paint', [x + q * half, y + 0.05, z], [0.24, 0.1, 0.5], { color: '#2b2f34', omit: 'y' })
    s.collider([x + q * half, y + 0.78, z], [0.12, 1.56, 0.12])
    s.shade([x + q * half, y + 0.01, z], 0.24, 0.5, { soft: 0.15, k: 0.45 })
  }
  s.collider([x, y + 0.78, z], [half * 2, 1.56, 0.06])
  s.box('fabric', [x, y + top - 0.035, z], [half * 2, 0.075, 0.014], { color: '#ffffff' })
  for (let v = low; v < top - 0.08; v += 0.085) s.box('fabric', [x, y + v, z], [half * 2, 0.007, 0.005], { color: '#4a2f26', omit: 'xX' })
  for (let i = 1; i < 60; i++) s.box('fabric', [x - half + (i * half * 2) / 60, y + (low + top) / 2 - 0.03, z], [0.007, top - low - 0.06, 0.005], { color: '#4a2f26', omit: 'yY' })
  s.shade([x, y + 0.01, z], half * 2, 0.02, { soft: 0.12, k: 0.2 })
}
function bench(s: Scenery, p: P3, r: number, seed: number) {
  s.at(p, r, () => {
    s.box('timber', [0, 0.44, 0], [2.6, 0.05, 0.4], { color: '#c08a56' })
    for (const x of [-1.05, 1.05]) s.box('paint', [x, 0.21, 0], [0.05, 0.42, 0.36], { color: '#22262a', omit: 'y' })
    s.collider([0, 0.24, 0], [2.6, 0.48, 0.42])
    s.shade([0, 0.01, 0], 2.6, 0.38, { soft: 0.25, k: 0.4 })
    const k = Math.round(-seed) % 3
    F.backpack(s, [-0.7 + k * 0.5, 0.465, 0], 0.2, ['#b21d30', '#1f6fb0', '#33383e'][k])
    F.bottle(s, [0.75, 0.465, 0.05], ['#5db3cf', '#f2c233', '#d8262c'][k])
    s.artBox('stripes', [0.3, 0.5, 0], [0.34, 0.07, 0.3])
  })
}
function umpire(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    const c = '#2b2f34'
    for (const x of [-0.26, 0.26]) {
      beam(s, 'paint', [x, 0, -0.42], [x, 1.45, -0.12], 0.035, 0.035, { color: c })
      beam(s, 'paint', [x, 0, 0.42], [x, 1.45, 0.14], 0.035, 0.035, { color: c })
      s.box('paint', [x, 1.72, 0.0], [0.035, 0.04, 0.4], { color: c })
    }
    for (let i = 1; i < 5; i++) s.box('paint', [0, i * 0.29, -0.42 + i * 0.06], [0.5, 0.03, 0.05], { color: c })
    s.box('plastic', [0, 1.47, 0.02], [0.52, 0.04, 0.42], { color: RED })
    s.box('plastic', [0, 1.8, 0.24], [0.52, 0.42, 0.035], { rot: [0.12, 0, 0], color: RED })
    s.collider([0, 0.75, 0], [0.56, 1.5, 0.86])
    s.shade([0, 0.01, 0], 0.5, 0.84, { soft: 0.2, k: 0.4 })
  })
}
function racket(s: Scenery, p: P3, rot: P3, color: string) {
  s.at(p, rot, () => {
    s.tube('paint', [0, 0, 0], [0, 0.18, 0], 0.014, { seg: 6, color: '#22262a' })
    s.tube('chrome', [0, 0.18, 0], [0, 0.42, 0], 0.005, { seg: 5 })
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6, c = ((i + 1) * Math.PI) / 6
      s.tube('paint', [Math.sin(a) * 0.1, 0.55 - Math.cos(a) * 0.125, 0], [Math.sin(c) * 0.1, 0.55 - Math.cos(c) * 0.125, 0], 0.006, { seg: 4, color })
    }
  })
}
function shuttles(s: Scenery, [x, y, z]: P3) {
  const r = rng(4)
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.28, px = x + (r() - 0.5) * 1.5, pz = z + (r() - 0.5) * 1.5
    s.tube('fabric', [px, y + 0.02, pz], [px + Math.cos(a) * 0.075, y + 0.028, pz + Math.sin(a) * 0.075], 0.012, { r2: 0.033, seg: 8, color: '#ffffff' })
  }
}

/** Parts shared by the design floor and the levels above it: dashed floors, two-tone walls, room plates and glass fronts. */
import type { Batch } from '../../kit'
import type { P3 } from '../../types'
import { BRAND, fill, line, type Draw } from './sheet'
import { FACE, INK, type Dir, type Space } from './space'

export const HALL = 3.3, ROOM = 3.45
/** Light upper and darker lower half of the walls on levels 4 and 5, and the height where they meet. */
export const PALE = '#cfd0cc', SLATE = '#8d8f8b', BAND = 1.12
export const RIB = '#cdbfb0'
const OUT: Record<Dir, readonly [number, number]> = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] }

/** The campus's orange floor dashes: three broken lines, each piece a little askew. */
export function dashes(b: Batch, x: number, z0: number, z1: number, y: number, o: { rows?: readonly number[]; alongX?: boolean } = {}) {
  const { rows = [-0.72, 0, 0.72], alongX } = o, len = 1.35, step = 1.85, w = 0.05, h = y + 0.003
  rows.forEach((d, r) => {
    for (let a = z0 + 0.25 + r * 0.6, i = r; a + len < z1; a += step, i++) {
      const k = i % 2 ? 0.055 : -0.055, [p, q] = [x + d - k, x + d + k]
      const at = (u: number, v: number): P3 => (alongX ? [v, h, u] : [u, h, v])
      const c = [at(p - w, a + len), at(p + w, a + len), at(q + w, a), at(q - w, a)] as const
      b.quad('gloss', alongX ? [c[3], c[2], c[1], c[0]] : [c[0], c[1], c[2], c[3]], { color: '#d3843a' })
    }
  })
}

/** Darker lower half on the face of a wall along z, left out at the given gaps. `dir` is the way the face looks. */
export function band(b: Batch, x: number, dir: 'e' | 'w', z0: number, z1: number, y: number, gaps: readonly (readonly [number, number])[] = [], color = SLATE, h = BAND) {
  let from = z0
  for (const [a, c] of [...gaps].sort((p, q) => p[0] - q[0]).concat([[z1, z1]])) {
    if (a - from > 0.02) b.box('paint', [x + (dir === 'e' ? 0.005 : -0.005), y + h / 2, (from + a) / 2], [0.01, h, a - from], { color, omit: dir === 'e' ? 'xyzZ' : 'XyzZ' })
    from = Math.max(from, c)
  }
}
/** The same on a wall along x. */
export function bandX(b: Batch, z: number, dir: 'n' | 's', x0: number, x1: number, y: number, color = SLATE, h = BAND) {
  b.box('paint', [(x0 + x1) / 2, y + h / 2, z + (dir === 's' ? 0.005 : -0.005)], [x1 - x0, h, 0.01], { color, omit: dir === 's' ? 'zyxX' : 'ZyxX' })
}

/** Upright ribs on a wall along x (`dir` n or s) or z (`dir` e or w), between two places along it. */
export function ribs(b: Batch, at: number, dir: Dir, from: number, to: number, y0: number, y1: number, color = RIB, pitch = 0.11) {
  const ew = dir === 'e' || dir === 'w', k = OUT[dir][0] + OUT[dir][1], h = y1 - y0, m = (y0 + y1) / 2, mid = (from + to) / 2, len = to - from
  const omit = { e: 'xy', w: 'Xy', s: 'zy', n: 'Zy' }[dir]
  b.box('paint', ew ? [at + k * 0.006, m, mid] : [mid, m, at + k * 0.006], ew ? [0.012, h, len] : [len, h, 0.012], { color: '#8f8378', omit })
  const n = Math.max(1, Math.round(len / pitch)), p = len / n
  for (let i = 0; i < n; i++) {
    const u = from + (i + 0.5) * p
    b.box('paint', ew ? [at + k * 0.022, m, u] : [u, m, at + k * 0.022], ew ? [0.034, h, p * 0.62] : [p * 0.62, h, 0.034], { color, omit })
  }
}

/** Soft round lights in a ceiling. */
export function downlights(b: Batch, xs: readonly number[], zs: readonly number[], y: number, r = 0.11) {
  for (const x of xs) for (const z of zs) {
    b.tube('paint', [x, y - 0.004, z], [x, y - 0.014, z], r + 0.03, { seg: 14, caps: true, color: '#e6e7e6' })
    b.tube('light', [x, y - 0.012, z], [x, y - 0.02, z], r, { seg: 12, caps: true })
  }
}

/** The red plate beside a public room: number, use and seats. */
export const roomPlate = (number: string, use?: string, seats?: number): Draw => (g, w, h) => {
  fill(g, w, h, BRAND)
  g.strokeStyle = '#d8d8d6'
  g.lineWidth = h * 0.04
  g.strokeRect(h * 0.02, h * 0.02, w - h * 0.04, h - h * 0.04)
  const o = { align: 'left', color: '#fff' } as const, x = w * 0.07
  line(g, number, x, h * 0.3, h * 0.36, { ...o, weight: 800 })
  if (use) line(g, use, x, h * 0.6, h * 0.17, { ...o, weight: 600, max: w * 0.86 })
  if (!seats) return
  const px = x + h * 0.06, py = h * 0.82
  g.beginPath()
  g.arc(px, py - h * 0.05, h * 0.035, 0, 7)
  g.fill()
  g.beginPath()
  g.arc(px, py + h * 0.055, h * 0.06, Math.PI, 0)
  g.fill()
  line(g, String(seats), px + h * 0.12, py, h * 0.15, { ...o, weight: 600 })
}
export const hangPlate = (s: Space, p: P3, dir: Dir, number: string, use?: string, seats?: number) => {
  const [ox, oz] = OUT[dir]
  s.b.at(p, FACE[dir], () => s.b.box('chrome', [0, 0, 0.008], [0.66, 0.26, 0.016], { color: '#c4c8ca', omit: 'z' }))
  s.signs.sign([p[0] + ox * 0.018, p[1], p[2] + oz * 0.018], FACE[dir], 0.64, 0.24, roomPlate(number, use, seats), 300)
}

/** A framed pane in a gap of a wall along z, centred on `x`; `cols` panes across. */
export function paneX(b: Batch, x: number, at: number, w: number, y0: number, y1: number, o: { cols?: number; frame?: string; collide?: boolean } = {}) {
  const { cols = 1, frame = INK, collide = true } = o, h = y1 - y0, m = (y0 + y1) / 2, f = 0.06
  b.quad('clearGlass', [[x, y0, at + w / 2], [x, y0, at - w / 2], [x, y1, at - w / 2], [x, y1, at + w / 2]])
  for (const y of [y0 + f / 2, y1 - f / 2]) b.box('paint', [x, y, at], [0.17, f, w], { color: frame, omit: 'zZ' })
  for (let i = 0; i <= cols; i++) b.box('paint', [x, m, at - w / 2 + f / 2 + (i * (w - f)) / cols], [i % cols ? 0.07 : 0.17, h, f], { color: frame, omit: 'yY' })
  if (collide) b.collider([x, m, at], [0.12, h, w])
}

/** Glass leaf in a dark frame standing open: hinge on the floor, and the way the leaf points. */
export function glassLeaf(b: Batch, hinge: P3, along: Dir, w = 0.9, h = 2.25) {
  const [ox, oz] = OUT[along], f = 0.08
  b.at([hinge[0] + (ox * w) / 2, hinge[1] + 0.012, hinge[2] + (oz * w) / 2], FACE[along] - Math.PI / 2, () => {
    b.quad('clearGlass', [[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]])
    for (const k of [-1, 1]) b.box('paint', [k * (w / 2 - f / 2), h / 2, 0], [f, h, 0.05], { color: INK })
    for (const [y, t] of [[0.06, 0.12], [h - 0.04, 0.08]] as const) b.box('paint', [0, y, 0], [w - f * 2, t, 0.05], { color: INK, omit: 'xX' })
    for (const k of [-1, 1]) b.tube('chrome', [w / 2 - 0.14, 0.75, k * 0.06], [w / 2 - 0.14, 1.35, k * 0.06], 0.014, { seg: 6 })
    b.collider([0, h / 2, 0], [w, h, 0.05])
  })
}

/** Dark-framed glass doors with daylight behind them, closing a corridor. `x0`..`x1` on a wall along x. */
export function brightEnd(s: Space, z: number, dir: 'n' | 's', x0: number, x1: number, F: number, glow = '#eef3f4') {
  const w = x1 - x0, h = 2.7, m = (x0 + x1) / 2, k = dir === 's' ? 1 : -1
  s.lit.sign([m, F + h / 2, z + k * 0.012], FACE[dir], w, h, (g, cw, ch) => {
    fill(g, cw, ch, glow)
    const down = g.createLinearGradient(0, 0, 0, ch)
    down.addColorStop(0, 'rgba(255,255,255,0.75)')
    down.addColorStop(1, 'rgba(120,130,130,0.35)')
    g.fillStyle = down
    g.fillRect(0, 0, cw, ch)
  }, 50)
  s.b.at([m, F, z], FACE[dir], () => {
    for (const u of [-w / 2 + 0.04, -w * 0.22, 0, w * 0.22, w / 2 - 0.04]) s.b.box('paint', [u, h / 2, 0.03], [u ? 0.07 : 0.11, h, 0.06], { color: INK, omit: 'zyY' })
    for (const y of [0.06, 2.2, h - 0.03]) s.b.box('paint', [0, y, 0.03], [w, y < 1 ? 0.12 : 0.07, 0.06], { color: INK, omit: 'z' })
    for (const u of [-0.12, 0.12]) s.b.tube('chrome', [u, 0.8, 0.1], [u, 1.4, 0.1], 0.015, { seg: 6 })
  })
  s.soft.patch(m, F + 0.014, z + k * 1.7, w, 3, [1.45, 1.44, 1.4], 1.1)
}

/** Rows of a red direction board: words and the arrow beside them. */
export const directory = (rows: [string, string][], bg = BRAND): Draw => (g, w, h) => {
  fill(g, w, h, bg)
  const px = Math.min(h / rows.length, w * 0.2)
  rows.forEach(([t, a], i) => {
    const y = h * ((i + 0.5) / rows.length)
    line(g, a, w * 0.09, y, px * 0.5, { weight: 700, color: '#fff' })
    line(g, t, w * 0.19, y, px * 0.42, { align: 'left', weight: 600, color: '#fff', max: w * 0.77 })
  })
}

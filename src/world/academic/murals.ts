/**
 * Murals and red signs of the academic blocks, all in one texture so they cost one draw call.
 * Every picture here is original and drawn in code: the real walls carry a mountain mural, a square orange
 * portrait and a blue folk painting, and these only echo their subject and colours. The portrait is a faceless shape.
 */
import * as THREE from 'three'
import type { Batch } from '../../kit'
import { rng } from '../../kit'
import type { P3 } from '../../types'
import { BASE, BLOCK_A, BLOCK_B, BLOCK_C, floorY, type Side } from '../buildings'
import { MURAL_WALL } from './blockA'
import { HEADING, onSide, along } from './parts'

export const ATLAS = 2048
type Px = [x: number, y: number, w: number, h: number]
type Ctx = CanvasRenderingContext2D

const CELLS = {
  mountain: [0, 0, 1020, 680], glow: [1028, 0, 332, 332], dining: [1028, 340, 332, 340], portrait: [1368, 0, 680, 680], folk: [0, 688, 2048, 590],
  boardA: [0, 1286, 480, 756], boardB: [488, 1286, 480, 756], boardC: [976, 1286, 480, 756],
  push: [1464, 1286, 584, 180], auditorium: [1464, 1474, 584, 180], library: [1464, 1662, 584, 180], reception: [1464, 1850, 584, 180],
} satisfies Record<string, Px>
type Cell = keyof typeof CELLS

/** Wood doors of the auditorium: the leaves lie open on the wall, this far out. */
const LEAF = 0.012

export interface Panel { cell: Cell; side: Side; /** Plane of the wall. */ at: number; /** Centre along the wall and up. */ t: number; y: number; w: number; h: number }
const [a, b, c] = [BLOCK_A, BLOCK_B, BLOCK_C]
const door = (id: string) => [...a.doors, ...b.doors, ...c.doors].find((d) => d.id === id)!.p
const under = a.voids[0], pass = b.voids[0]

export const PANELS: Panel[] = [
  // Both hang at first floor height, where they face each other across the undercroft and people pass below.
  { cell: 'mountain', side: 'n', at: MURAL_WALL.z0, t: -35.9, y: floorY(a, 1) + 1.42, w: 4.7, h: 3.13 },
  { cell: 'glow', side: 's', at: under.z0 + 0.3, t: -35.9, y: floorY(a, 1) + 1.4, w: 2.9, h: 2.9 },
  { cell: 'portrait', side: 'n', at: pass.z1 - 0.3, t: -14.45, y: 3.9, w: 3.6, h: 3.6 },
  { cell: 'folk', side: 'w', at: pass.x1, t: 137.2, y: 5.65, w: 9.6, h: 2.77 },
  { cell: 'boardA', side: 'e', at: under.x0, t: 128.9, y: 1.95, w: 1.35, h: 2.13 },
  { cell: 'boardB', side: 'w', at: pass.x1, t: 127.7, y: 1.75, w: 1.35, h: 2.13 },
  { cell: 'boardC', side: 's', at: c.rect.z1, t: 1.8, y: 1.75, w: 1.35, h: 2.13 },
  // Square sign on the glass over the mess door.
  { cell: 'dining', side: 'e', at: door('a-mess')[0] - 0.06, t: door('a-mess')[2], y: 3.85, w: 1.12, h: 1.15 },
  ...[-1, 1].map((s): Panel => ({ cell: 'push', side: 'w', at: pass.x1 - 0.022 - LEAF, t: door('b-auditorium-passage')[2] + s * (1.41 + 0.18), y: BASE + 1.32, w: 0.24, h: 0.074 })),
  { cell: 'auditorium', side: 'n', at: b.rect.z0, t: door('b-auditorium')[0] - 2.6, y: 2.2, w: 1.95, h: 0.6 },
  { cell: 'library', side: 'w', at: pass.x1, t: door('b-terrace')[2], y: floorY(b, 2) + 2.8, w: 1.95, h: 0.6 },
  { cell: 'reception', side: 's', at: c.rect.z1, t: door('c-main')[0] + 2.3, y: 2.35, w: 1.95, h: 0.6 },
]

/** Thin backing boards, so the pictures have an edge. */
export function panelBacks(batch: Batch) {
  for (const p of PANELS) onSide(batch, p.side, p.at, () => batch.box('paint', [along(p.side, p.t), p.y, 0.025], [p.w + 0.06, p.h + 0.06, 0.05], { color: p.cell === 'folk' ? '#1e4f86' : p.cell === 'mountain' || p.cell === 'portrait' || p.cell === 'glow' ? '#8d4a2c' : '#8f1524', omit: 'z' }))
}

export function panelGeometry(): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = []
  const up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3()
  for (const p of PANELS) {
    const ry = HEADING[p.side], x = along(p.side, p.t), z = 0.056, base = pos.length / 3
    const [cx, cy, cw, ch] = CELLS[p.cell], origin: P3 = p.side === 'e' || p.side === 'w' ? [p.at, 0, 0] : [0, 0, p.at]
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      v.set(x + (sx * p.w) / 2, p.y + (sy * p.h) / 2, z).applyAxisAngle(up, ry)
      pos.push(v.x + origin[0], v.y, v.z + origin[2])
      v.set(0, 0, 1).applyAxisAngle(up, ry)
      nor.push(v.x, v.y, v.z)
      uv.push((cx + (sx > 0 ? cw - 1 : 1)) / ATLAS, 1 - (cy + (sy > 0 ? 1 : ch - 1)) / ATLAS)
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

// ---------------------------------------------------------------- painting

/** Floors and rooms as the interiors have them; office names are generic and no room numbers appear. */
const BOARDS: Record<'boardA' | 'boardB' | 'boardC', { title: string; floors: [string, string[]][] }> = {
  boardA: { title: 'BLOCK A', floors: [
    ['GROUND', ['Reception', 'Dining Hall']], ['FIRST', ['Gallery', 'Lecture Theatre']], ['SECOND', ['Design Studios']],
    ['THIRD', ['Mini Auditorium', 'Psychology Lab']], ['FOURTH', ['Robotics, Terrace Garden']], ['FIFTH', ['Classrooms']],
  ] },
  boardB: { title: 'BLOCK B', floors: [['GROUND', ['Auditorium']], ['SECOND FLOOR', ['Ashok Goel Library', 'Open Library Terrace']], ['THIRD FLOOR', ['Library Reading Rooms']]] },
  boardC: { title: 'BLOCK C', floors: [['GROUND', ['Reception', 'Academic Affairs', 'Admissions, IT', 'Classrooms']], ['UPPER FLOORS', ['Seminar Hall', 'Faculty Rooms']]] },
}
const font = (weight: number, px: number) => `${weight} ${px}px "Helvetica Neue", "Segoe UI", Arial, sans-serif`

export function paintAtlas(g: Ctx) {
  g.fillStyle = '#7d1220'
  g.fillRect(0, 0, ATLAS, ATLAS)
  const cell = (k: Cell, draw: (g: Ctx, w: number, h: number) => void) => {
    const [x, y, w, h] = CELLS[k]
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    g.translate(x, y)
    draw(g, w, h)
    g.restore()
  }
  cell('mountain', mountain)
  cell('portrait', portrait)
  cell('glow', glow)
  cell('dining', (c2, w, h) => {
    c2.fillStyle = '#c0202f'
    c2.fillRect(0, 0, w, h)
    c2.strokeStyle = '#ffffff'
    c2.lineWidth = 5
    c2.strokeRect(13, 13, w - 26, h - 26)
    c2.fillStyle = '#ffffff'
    c2.font = font(800, 76)
    c2.textAlign = 'center'
    c2.textBaseline = 'middle'
    c2.fillText('DINING', w / 2, h * 0.37)
    c2.fillText('HALL', w / 2, h * 0.66)
  })
  cell('folk', folk)
  for (const k of ['boardA', 'boardB', 'boardC'] as const) cell(k, (c2, w, h) => board(c2, w, h, BOARDS[k]))
  for (const [k, t] of [['push', 'PUSH'], ['auditorium', 'AUDITORIUM'], ['library', 'LIBRARY'], ['reception', 'RECEPTION']] as const) cell(k, (c2, w, h) => {
    c2.fillStyle = '#b31a2c'
    c2.fillRect(0, 0, w, h)
    c2.fillStyle = '#ffffff'
    c2.font = font(700, t.length > 8 ? 78 : 92)
    c2.textAlign = 'center'
    c2.textBaseline = 'middle'
    c2.fillText(t, w / 2, h / 2 + 4)
  })
}

function board(g: Ctx, w: number, h: number, o: { title: string; floors: [string, string[]][] }) {
  g.fillStyle = '#b31a2c'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#f5efe4'
  g.fillRect(0, 0, w, 132)
  g.fillStyle = '#8f1524'
  g.font = font(800, 76)
  g.textBaseline = 'middle'
  g.fillText(o.title, 34, 70)
  let y = 172
  for (const [floor, rooms] of o.floors) {
    g.fillStyle = '#ffd9b0'
    g.font = font(700, 25)
    g.fillText(floor, 34, y)
    g.fillStyle = 'rgba(255,255,255,0.35)'
    g.fillRect(34, y + 19, w - 68, 2)
    y += 48
    g.fillStyle = '#ffffff'
    g.font = font(500, 36)
    for (const r of rooms) {
      g.fillText(r, 34, y)
      y += 45
    }
    y += 14
  }
}

/** Layered ridges under a low sun, in reds and oranges, with a small walker in a robe on the near slope. */
function mountain(g: Ctx, w: number, h: number) {
  const r = rng(41), sky = g.createLinearGradient(0, 0, 0, h)
  for (const [t, col] of [[0, '#7c1d2a'], [0.35, '#c8402a'], [0.62, '#f0852f'], [0.8, '#f8bf5c']] as const) sky.addColorStop(t, col)
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  for (let i = 9; i > 0; i--) {
    g.fillStyle = `rgba(255,${190 + i * 5},${110 + i * 8},${i === 1 ? 0.95 : 0.09})`
    g.beginPath()
    g.arc(w * 0.64, h * 0.4, 52 + i * i * 4.2, 0, Math.PI * 2)
    g.fill()
  }
  const ridge = (base: number, rough: number, peaks: [number, number][], col: string, light: string) => {
    const top = (x: number) => base - peaks.reduce((m, [p, k]) => Math.max(m, k - Math.abs(x - p) * (0.62 + 0.1 * Math.sin(p))), 0)
    g.fillStyle = col
    g.beginPath()
    g.moveTo(0, h)
    const pts: [number, number][] = []
    for (let x = 0; x <= w; x += 14) pts.push([x, top(x) + (r() - 0.5) * rough])
    pts.forEach(([x, y]) => g.lineTo(x, y))
    g.lineTo(w, h)
    g.fill()
    // Brush strokes down the sunlit flanks.
    g.strokeStyle = light
    g.lineCap = 'round'
    for (let i = 0; i < 90; i++) {
      const [x, y] = pts[Math.floor(r() * pts.length)], len = 24 + r() * 90
      g.lineWidth = 3 + r() * 8
      g.globalAlpha = 0.16 + r() * 0.3
      g.beginPath()
      g.moveTo(x, y + 6 + r() * 20)
      g.lineTo(x + len * (r() < 0.7 ? 0.7 : -0.6), y + 10 + len)
      g.stroke()
    }
    g.globalAlpha = 1
  }
  ridge(h * 0.78, 10, [[150, 250], [430, 330], [760, 210], [1060, 300], [1330, 240]], '#a63a35', '#ffb469')
  ridge(h * 0.88, 12, [[40, 210], [290, 170], [610, 300], [930, 180], [1210, 260]], '#7a2230', '#f07b3a')
  ridge(h * 1.02, 14, [[180, 230], [520, 120], [820, 190], [1130, 290], [1400, 330]], '#451225', '#c43f35')
  g.strokeStyle = '#2a0b1b'
  g.lineWidth = 5
  for (const [x, y, s] of [[250, 120, 1], [320, 150, 0.7], [390, 105, 0.8], [900, 95, 0.7]]) {
    g.beginPath()
    g.moveTo(x - 26 * s, y - 8 * s)
    g.quadraticCurveTo(x - 10 * s, y - 14 * s, x, y)
    g.quadraticCurveTo(x + 10 * s, y - 14 * s, x + 26 * s, y - 8 * s)
    g.stroke()
  }
  const fx = 395, fy = h - 62
  g.fillStyle = '#ffb347'
  g.beginPath()
  g.moveTo(fx - 13, fy - 128)
  g.quadraticCurveTo(fx - 44, fy - 40, fx - 46, fy + 22)
  g.lineTo(fx + 44, fy + 22)
  g.quadraticCurveTo(fx + 34, fy - 60, fx + 15, fy - 128)
  g.fill()
  g.strokeStyle = '#c9531f'
  g.lineWidth = 5
  for (const k of [-20, -4, 14]) {
    g.beginPath()
    g.moveTo(fx + k * 0.4, fy - 112)
    g.quadraticCurveTo(fx + k, fy - 40, fx + k * 1.4, fy + 16)
    g.stroke()
  }
  g.fillStyle = '#5a1d1f'
  g.beginPath()
  g.arc(fx + 1, fy - 145, 19, 0, Math.PI * 2)
  g.fill()
  g.lineWidth = 6
  g.strokeStyle = '#2a0b1b'
  g.beginPath()
  g.moveTo(fx + 50, fy - 128)
  g.lineTo(fx + 58, fy + 22)
  g.stroke()
}

/** Dark red ground with a gold light opening in the middle of it, broken by loose strokes. */
function glow(g: Ctx, w: number, h: number) {
  const r = rng(59)
  g.fillStyle = '#5a0f18'
  g.fillRect(0, 0, w, h)
  const light = g.createRadialGradient(w * 0.52, h * 0.55, 8, w * 0.52, h * 0.55, w * 0.62)
  for (const [t, col] of [[0, '#ffe9a6'], [0.16, '#f6b93f'], [0.42, '#c5521f'], [0.75, '#7d1a1c'], [1, '#430a13']] as const) light.addColorStop(t, col)
  g.fillStyle = light
  g.fillRect(0, 0, w, h)
  g.lineCap = 'round'
  for (let i = 0; i < 150; i++) {
    const q = r() * Math.PI * 2, d = 34 + r() * w * 0.55, x = w * 0.52 + Math.cos(q) * d, y = h * 0.55 + Math.sin(q) * d, len = 0.16 + r() * 0.3
    g.globalAlpha = 0.18 + r() * 0.35
    g.strokeStyle = d < w * 0.25 ? '#ffd878' : r() < 0.5 ? '#e0762b' : '#2f0710'
    g.lineWidth = 2 + r() * 6
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(w * 0.52 + Math.cos(q + len / 2) * d * 1.06, h * 0.55 + Math.sin(q + len / 2) * d * 1.06, w * 0.52 + Math.cos(q + len) * d, h * 0.55 + Math.sin(q + len) * d)
    g.stroke()
  }
  g.globalAlpha = 1
}

/** Head and shoulders as flat shapes, no features, with rings of dots behind. */
function portrait(g: Ctx, w: number, h: number) {
  g.fillStyle = '#e8701f'
  g.fillRect(0, 0, w, h)
  const cx = w * 0.5, cy = h * 0.42
  for (let k = 0; k < 9; k++) {
    const R = 190 + k * 38, n = 34 + k * 7
    g.fillStyle = k % 2 ? '#ffb256' : '#c74d12'
    for (let i = 0; i < n; i++) {
      const q = ((i + (k % 2) / 2) / n) * Math.PI * 2
      g.beginPath()
      g.arc(cx + Math.cos(q) * R, cy + Math.sin(q) * R, 6 + k * 0.7, 0, Math.PI * 2)
      g.fill()
    }
  }
  const shape = (col: string, pts: number[][]) => {
    g.fillStyle = col
    g.beginPath()
    g.moveTo(pts[0][0] * w, pts[0][1] * h)
    for (const p of pts.slice(1)) p.length === 2 ? g.lineTo(p[0] * w, p[1] * h) : g.bezierCurveTo(p[0] * w, p[1] * h, p[2] * w, p[3] * h, p[4] * w, p[5] * h)
    g.fill()
  }
  shape('#6d1f1a', [[0.06, 1], [0.1, 0.8, 0.26, 0.74, 0.41, 0.69], [0.42, 0.55], [0.58, 0.55], [0.59, 0.69], [0.74, 0.74, 0.9, 0.8, 0.94, 1]])
  shape('#a93a17', [[0.5, 1], [0.41, 0.69], [0.5, 0.78], [0.59, 0.69], [0.74, 0.74, 0.9, 0.8, 0.94, 1]])
  shape('#7f2a1c', [[0.36, 0.36], [0.35, 0.55, 0.42, 0.64, 0.5, 0.64], [0.58, 0.64, 0.65, 0.55, 0.64, 0.36]])
  // Wrapped cloth over the head.
  shape('#ffc46b', [[0.32, 0.4], [0.27, 0.2, 0.4, 0.12, 0.52, 0.13], [0.67, 0.13, 0.73, 0.26, 0.68, 0.4], [0.58, 0.33, 0.42, 0.33, 0.32, 0.4]])
  g.strokeStyle = '#d9771f'
  g.lineWidth = 9
  for (const k of [0, 1, 2]) {
    g.beginPath()
    g.moveTo(w * (0.33 + k * 0.03), h * (0.35 - k * 0.05))
    g.quadraticCurveTo(w * 0.52, h * (0.24 - k * 0.05), w * (0.67 - k * 0.02), h * (0.31 - k * 0.05))
    g.stroke()
  }
}

/** Blue wall with a branching tree, elephants, deer, birds and fish, every body filled with dots and dashes. */
function folk(g: Ctx, w: number, h: number) {
  const r = rng(77)
  g.fillStyle = '#1f5fa3'
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(255,255,255,0.13)'
  for (let i = 0; i < 900; i++) g.fillRect(r() * w, r() * h, 5, 5)
  g.fillStyle = '#174a83'
  g.beginPath()
  g.moveTo(0, h)
  for (let x = 0; x <= w; x += 32) g.lineTo(x, h - 66 - Math.sin(x * 0.011) * 22)
  g.lineTo(w, h)
  g.fill()

  const LEAF = ['#f2a03d', '#f7d06a', '#f4f0e2', '#7fc3b0', '#e2622c']
  const tree = (x: number, y: number, s: number) => {
    const limb = (px: number, py: number, a: number, len: number, d: number) => {
      const qx = px + Math.cos(a) * len, qy = py + Math.sin(a) * len
      g.strokeStyle = '#f4f0e2'
      g.lineWidth = d * 4.4 * s
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(px, py)
      g.quadraticCurveTo(px + Math.cos(a - 0.3) * len * 0.5, py + Math.sin(a - 0.3) * len * 0.5, qx, qy)
      g.stroke()
      if (d <= 1) {
        for (let i = 0; i < 7; i++) {
          g.fillStyle = LEAF[Math.floor(r() * LEAF.length)]
          g.save()
          g.translate(qx + (r() - 0.5) * 64 * s, qy + (r() - 0.5) * 54 * s)
          g.rotate(r() * 6)
          g.beginPath()
          g.ellipse(0, 0, 15 * s, 6.5 * s, 0, 0, Math.PI * 2)
          g.fill()
          g.restore()
        }
        return
      }
      const n = d > 3 ? 3 : 2
      for (let i = 0; i < n; i++) limb(qx, qy, a + (i - (n - 1) / 2) * 0.72 + (r() - 0.5) * 0.24, len * 0.76, d - 1)
    }
    limb(x, y, -Math.PI / 2, 118 * s, 5)
  }
  /** Fills a body, then dots inside it. */
  const body = (path: () => void, fill: string, ink: string, box: [number, number, number, number]) => {
    g.save()
    g.beginPath()
    path()
    g.fillStyle = fill
    g.fill()
    g.lineWidth = 6
    g.strokeStyle = '#f7f2e2'
    g.stroke()
    g.clip()
    g.fillStyle = ink
    for (let yy = box[1], k = 0; yy < box[3]; yy += 13, k++) for (let xx = box[0] + (k % 2) * 8; xx < box[2]; xx += 16) {
      g.beginPath()
      g.ellipse(xx, yy, 5, 2.4, k * 0.5, 0, Math.PI * 2)
      g.fill()
    }
    g.restore()
  }
  const eye = (x: number, y: number) => {
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(x, y, 7, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#16202c'
    g.beginPath()
    g.arc(x, y, 3.4, 0, Math.PI * 2)
    g.fill()
  }
  const placed = (x: number, y: number, s: number, flip: boolean, draw: () => void) => {
    g.save()
    g.translate(x, y)
    g.scale(flip ? -s : s, s)
    draw()
    g.restore()
  }
  const elephant = () => {
    body(() => {
      g.moveTo(-120, 0)
      g.lineTo(-120, -90)
      g.bezierCurveTo(-120, -190, 40, -200, 70, -160)
      g.bezierCurveTo(130, -190, 180, -140, 168, -80)
      g.bezierCurveTo(166, -40, 178, -14, 204, -22)
      g.lineTo(206, -4)
      g.bezierCurveTo(158, 14, 138, -20, 136, -66)
      g.lineTo(92, -62)
      g.lineTo(92, 0)
      g.lineTo(48, 0)
      g.lineTo(44, -58)
      g.lineTo(-62, -58)
      g.lineTo(-70, 0)
      g.closePath()
    }, '#e2622c', '#ffd98a', [-130, -200, 210, 10])
    body(() => g.ellipse(76, -116, 34, 46, 0.2, 0, Math.PI * 2), '#f2a03d', '#8d2d17', [36, -170, 116, -60])
    eye(134, -122)
  }
  const deer = () => {
    body(() => {
      g.moveTo(-72, 0)
      g.lineTo(-66, -92)
      g.bezierCurveTo(-40, -122, 22, -112, 40, -106)
      g.lineTo(66, -170)
      g.lineTo(112, -158)
      g.lineTo(104, -138)
      g.lineTo(82, -138)
      g.lineTo(62, -62)
      g.lineTo(60, 0)
      g.lineTo(44, 0)
      g.lineTo(36, -56)
      g.lineTo(-44, -56)
      g.lineTo(-56, 0)
      g.closePath()
    }, '#f7d06a', '#b4481f', [-80, -180, 120, 6])
    g.strokeStyle = '#f7f2e2'
    g.lineWidth = 6
    for (const k of [0, 14]) {
      g.beginPath()
      g.moveTo(70 + k, -168)
      g.bezierCurveTo(56 + k, -210, 78 + k, -222, 66 + k, -252)
      g.moveTo(66 + k, -206)
      g.lineTo(90 + k, -230)
      g.stroke()
    }
    eye(88, -154)
  }
  const peacock = () => {
    for (let i = 0; i < 9; i++) {
      const q = Math.PI * (0.62 + i * 0.075)
      g.strokeStyle = '#7fc3b0'
      g.lineWidth = 7
      g.beginPath()
      g.moveTo(-20, -52)
      g.lineTo(-20 + Math.cos(q) * 168, -52 - Math.sin(q) * 168)
      g.stroke()
      g.fillStyle = LEAF[i % LEAF.length]
      g.beginPath()
      g.arc(-20 + Math.cos(q) * 174, -52 - Math.sin(q) * 174, 15, 0, Math.PI * 2)
      g.fill()
    }
    body(() => {
      g.moveTo(-50, -46)
      g.bezierCurveTo(-20, -96, 30, -76, 36, -110)
      g.bezierCurveTo(38, -152, 76, -152, 76, -128)
      g.lineTo(98, -120)
      g.lineTo(74, -114)
      g.bezierCurveTo(76, -40, 20, -10, -50, -46)
    }, '#2f9c8c', '#f7d06a', [-60, -160, 100, 0])
    eye(62, -130)
    g.strokeStyle = '#f7f2e2'
    g.lineWidth = 5
    for (const k of [0, 18]) {
      g.beginPath()
      g.moveTo(6 + k, -26)
      g.lineTo(6 + k, 0)
      g.stroke()
    }
  }
  const fish = (fill: string) => () => {
    body(() => {
      g.moveTo(70, 0)
      g.bezierCurveTo(40, -44, -20, -40, -48, 0)
      g.lineTo(-86, -28)
      g.lineTo(-86, 28)
      g.lineTo(-48, 0)
      g.bezierCurveTo(-20, 40, 40, 44, 70, 0)
    }, fill, '#17406f', [-90, -46, 74, 46])
    eye(42, -6)
  }
  tree(1010, h - 58, 1.16)
  tree(330, h - 60, 0.84)
  tree(1690, h - 60, 0.88)
  placed(690, h - 46, 1.12, false, elephant)
  placed(1360, h - 46, 0.92, true, elephant)
  placed(130, h - 52, 1, false, deer)
  placed(1905, h - 52, 1, true, deer)
  placed(500, h - 58, 0.86, false, peacock)
  placed(1530, h - 58, 0.86, true, peacock)
  for (const [x, y, s, f, col] of [[600, 92, 0.9, false, '#f2a03d'], [760, 176, 0.7, false, '#f4f0e2'], [1330, 84, 0.9, true, '#7fc3b0'], [1230, 186, 0.7, true, '#f7d06a'], [90, 110, 0.8, false, '#f7d06a'], [1950, 120, 0.8, true, '#f2a03d']] as const) placed(x, y, s, f, fish(col))
  g.strokeStyle = '#f7d06a'
  g.lineWidth = 8
  g.strokeRect(12, 12, w - 24, h - 24)
  g.fillStyle = '#e2622c'
  for (let x = 32; x < w - 20; x += 40) for (const y of [26, h - 26]) {
    g.beginPath()
    g.moveTo(x - 12, y + (y < 100 ? -6 : 6))
    g.lineTo(x + 12, y + (y < 100 ? -6 : 6))
    g.lineTo(x, y + (y < 100 ? 12 : -12))
    g.fill()
  }
}

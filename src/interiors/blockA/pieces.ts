/** Furniture and studio objects the kit has no prop for. `r` follows the props: 0 faces north (-z). */
import * as THREE from 'three'
import type { Batch } from '../../kit'
import type { P3 } from '../../types'
import type { Cell, Draw } from './sheet'
import { fill } from './sheet'
import type { Space } from './space'

export function stool(b: Batch, p: P3, color = '#b98a58', h = 0.46) {
  b.tube('timber', [p[0], p[1] + h - 0.035, p[2]], [p[0], p[1] + h, p[2]], 0.17, { seg: 14, caps: true, color })
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a)
    b.tube('timber', [p[0] + c * 0.17, p[1], p[2] + s * 0.17], [p[0] + c * 0.11, p[1] + h - 0.03, p[2] + s * 0.11], 0.014, { seg: 5, color })
  }
  b.collider([p[0], p[1] + h / 2, p[2]], [0.3, h, 0.3])
}

/** A-frame easel with a canvas; the picture looks along `r`. */
export function easel(s: Space, p: P3, r: number, draw: Draw, w = 0.62, h = 0.8) {
  const { b } = s, c = '#a87c50', lean = 0.2
  b.at(p, r, () => {
    for (const k of [-1, 1]) b.tube('timber', [k * 0.34, 0, -0.18], [k * 0.05, 1.75, 0.16], 0.018, { seg: 5, color: c })
    b.tube('timber', [0, 0, 0.55], [0, 1.68, 0.15], 0.018, { seg: 5, color: c })
    b.box('timber', [0, 0.74, -0.09], [0.6, 0.035, 0.08], { color: c })
    b.box('timber', [0, 0.3, -0.12], [0.5, 0.03, 0.02], { color: c })
    b.box('paint', [0, 0.77 + h / 2, -0.045 + (h / 2) * lean], [w, h, 0.025], { color: '#efeae0', rot: [lean, 0, 0] })
  })
  const cell = s.signs.cell(w - 0.02, h - 0.02, draw, 190), n = 0.018
  const at = (x: number, y: number): P3 => {
    const z = -0.045 + (h / 2) * lean + y * Math.sin(lean) - n * Math.cos(lean), yy = 0.77 + h / 2 + y * Math.cos(lean) + n * Math.sin(lean)
    return [p[0] + x * Math.cos(r) + z * Math.sin(r), p[1] + yy, p[2] - x * Math.sin(r) + z * Math.cos(r)]
  }
  const [hw, hh] = [w / 2 - 0.01, h / 2 - 0.01]
  s.signs.panel(cell, [at(hw, -hh), at(-hw, -hh), at(-hw, hh), at(hw, hh)])
  b.collider([p[0], p[1] + 0.8, p[2]], [0.62, 1.6, 0.62])
}

const profile = (pts: [number, number][], seg = 18) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)
export const POTS = [
  profile([[0, 0], [0.09, 0], [0.16, 0.1], [0.17, 0.2], [0.1, 0.32], [0.07, 0.36], [0.09, 0.4]]),
  profile([[0, 0], [0.07, 0], [0.12, 0.08], [0.11, 0.16], [0.13, 0.18]]),
  profile([[0, 0], [0.08, 0], [0.09, 0.25], [0.05, 0.42], [0.05, 0.5], [0.07, 0.52]]),
  profile([[0, 0], [0.1, 0], [0.19, 0.1], [0.21, 0.13]]),
]
export const pot = (b: Batch, i: number, p: P3, scale = 1, color = '#c79f6e') => void b.geometry('paint', POTS[i % POTS.length], p, { scale, color })

export interface Bench { w: number; d: number; h?: number; top?: string; leg?: string; shelf?: boolean; cupboard?: string }
export function bench(b: Batch, p: P3, r: number, o: Bench) {
  const { w, d, h = 0.88, top = '#f1f0ec', leg = '#3d4247', shelf, cupboard } = o
  b.at(p, r, () => {
    b.box('gloss', [0, h - 0.02, 0], [w, 0.04, d], { color: top })
    if (cupboard) b.box('paint', [0, (h - 0.04) / 2, 0], [w - 0.1, h - 0.04, d - 0.1], { color: cupboard, omit: 'yY' })
    else {
      for (const i of [-1, 1]) for (const k of [-1, 1]) b.box('paint', [i * (w / 2 - 0.05), (h - 0.04) / 2, k * (d / 2 - 0.05)], [0.05, h - 0.04, 0.05], { color: leg, omit: 'yY' })
      if (shelf) b.box('paint', [0, 0.22, 0], [w - 0.1, 0.03, d - 0.1], { color: leg })
    }
    b.collider([0, h / 2, 0], [w, h, d])
  })
}

/** All-in-one computer on a table at height `h`; screen towards the sitter, who faces along `r`. */
export function computer(s: Space, p: P3, r: number, screen: Cell) {
  const { b } = s
  b.at(p, r, () => {
    b.box('chrome', [0, 0.01, 0], [0.2, 0.012, 0.17], { color: '#d5d9dc' })
    b.box('chrome', [0, 0.1, -0.05], [0.06, 0.18, 0.012], { color: '#d5d9dc' })
    b.box('paint', [0, 0.33, -0.01], [0.56, 0.36, 0.022], { color: '#d9dcdf' })
    b.box('paint', [0, 0.345, 0.0025], [0.545, 0.325, 0.002], { color: '#0f1113', omit: 'z' })
    b.box('paint', [0, 0.008, 0.24], [0.4, 0.012, 0.12], { color: '#eceeef', omit: 'y' })
    b.box('paint', [0.28, 0.01, 0.24], [0.05, 0.016, 0.09], { color: '#eceeef', omit: 'y' })
  })
  const z = 0.006
  s.lit.hang(screen, [p[0] + z * Math.sin(r), p[1] + 0.345, p[2] + z * Math.cos(r)], r, 0.51, 0.29)
}

/** Wall-mounted screen centred at `p` on a wall it looks away from. */
export function wallScreen(s: Space, p: P3, ry: number, w: number, h: number, draw: Draw, ppm = 260) {
  const n: P3 = [Math.sin(ry), 0, Math.cos(ry)]
  s.b.at([p[0], p[1], p[2]], ry, () => s.b.box('paint', [0, 0, 0.03], [w + 0.06, h + 0.06, 0.06], { color: '#0f1113', omit: 'z' }))
  s.lit.sign([p[0] + n[0] * 0.066, p[1], p[2] + n[2] * 0.066], ry, w, h, draw, ppm)
}

/** Paintings that do not copy anyone's: bands, discs, folds and strokes from a seed. */
export const abstract = (seed: number, ground: string, colors: readonly string[]): Draw => (g, w, h) => {
  fill(g, w, h, ground)
  let k = seed * 9301 + 49297
  const r = () => (k = (k * 9301 + 49297) % 233280) / 233280
  const kind = seed % 4
  for (let i = 0; i < (kind === 3 ? 26 : 11); i++) {
    g.fillStyle = g.strokeStyle = colors[Math.floor(r() * colors.length)]
    g.globalAlpha = 0.72 + r() * 0.28
    const x = r() * w, y = r() * h, q = (0.08 + r() * 0.24) * h
    g.beginPath()
    if (kind === 0) {
      g.arc(x, y, q, r() * 6, r() * 6 + 3.6)
      g.fill()
    } else if (kind === 1) {
      g.moveTo(x, y)
      for (let n = 0; n < 3; n++) g.lineTo(x + (r() - 0.5) * q * 4, y + (r() - 0.5) * q * 4)
      g.fill()
    } else if (kind === 2) {
      g.lineWidth = q * 0.3
      g.moveTo(-10, y)
      g.bezierCurveTo(w * 0.3, y - q * 2, w * 0.6, y + q * 2, w + 10, r() * h)
      g.stroke()
    } else {
      g.lineWidth = q * 0.12
      g.lineCap = 'round'
      g.moveTo(x, y)
      g.quadraticCurveTo(x + (r() - 0.5) * w * 0.5, y - q, x + (r() - 0.5) * w * 0.6, y + (r() - 0.3) * h * 0.4)
      g.stroke()
    }
  }
  g.globalAlpha = 1
}

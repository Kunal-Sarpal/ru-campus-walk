/** Measures, colours and shapes shared by the parts of the design floor and the levels above it. */
import * as THREE from 'three'
import type { Batch } from '../../kit'
import type { P3 } from '../../types'
import { SUNK } from '../../world/rooms'
import { IN, Y } from './space'

/** Faces of the corridor, and the walls that carry them. */
export const HALL_W = -47.05, HALL_E = -44.55
export const WW = -47.125, WE = -44.475
export const NORTH = 100.45, SOUTH = 158.4
export const CREAM = '#f6f1e6', DOOR = '#73777b'
export const E0 = -44.4, E1 = IN.x1
export const F2 = Y(2)
/** Floor to ceiling where the lecture theatre above sinks into this storey: lowest under its screen, then a step a row. */
export const clearAt = (z: number) => Math.min(3.45, 3.9 - SUNK.slab - SUNK.step * Math.max(0, SUNK.rows - Math.max(0, Math.floor(z - (SUNK.front + 1) + 1e-6) + 1)))

export const BALL = new THREE.SphereGeometry(1, 12, 8)
const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 14)
/** Dress form and a flared skirt, standing on their own zero. */
export const FORM = lathe([[0.02, 0], [0.17, 0.0], [0.185, 0.1], [0.13, 0.27], [0.175, 0.44], [0.19, 0.54], [0.13, 0.64], [0.055, 0.68], [0.05, 0.75], [0, 0.76]])
export const SKIRT = lathe([[0.36, 0], [0.33, 0.2], [0.22, 0.45], [0.18, 0.56]])

export interface Outfit { top: string; skirt: string; trim?: string; kind: 'gown' | 'tiers' | 'trousers' | 'blouse' }
/** A dressed form on its stand. `ry` turns its front, which looks south at 0. */
export function outfit(b: Batch, p: P3, ry: number, { top, skirt, trim = skirt, kind }: Outfit) {
  b.at(p, ry, () => {
    const skin = '#e8dcc6', cloth = { color: skirt }
    b.geometry('fabric', FORM, [0, 0.84, 0], { scale: [1, 1, 0.76], color: top })
    b.tube('fabric', [0, 1.52, 0], [0, 1.64, 0], 0.05, { seg: 10, caps: true, color: skin })
    b.tube('timber', [0, 1.64, 0], [0, 1.69, 0], 0.02, { r2: 0.012, seg: 6, caps: true, color: '#8d6a48' })
    for (const k of [-1, 1]) b.tube('fabric', [k * 0.17, 1.4, 0], [k * 0.26, kind === 'blouse' ? 0.86 : 1.02, 0.05], 0.06, { r2: kind === 'gown' ? 0.09 : 0.05, seg: 8, caps: true, color: kind === 'tiers' ? skin : top })
    if (kind === 'gown') {
      b.tube('fabric', [0, 0.05, 0.02], [0, 0.96, 0], 0.4, { r2: 0.15, seg: 14, ...cloth })
      b.tube('fabric', [0, 0.93, 0], [0, 0.99, 0], 0.165, { seg: 12, color: trim })
    } else if (kind === 'tiers') for (const [i, r] of [0.33, 0.28, 0.23].entries()) b.tube('fabric', [0, 0.32 + i * 0.2, 0], [0, 0.56 + i * 0.2, 0], r, { r2: r - 0.1, seg: 14, color: i % 2 ? trim : skirt })
    else if (kind === 'trousers') for (const k of [-1, 1]) {
      b.tube('fabric', [k * 0.1, 0.06, 0], [k * 0.085, 0.92, 0], 0.12, { r2: 0.09, seg: 10, ...cloth })
      b.box('fabric', [k * 0.2, 0.48, 0], [0.02, 0.8, 0.05], { color: trim })
    }
    b.tube('chrome', [0, 0.04, 0], [0, 0.86, 0], 0.018, { seg: 6 })
    for (let i = 0; i < 2; i++) b.box('paint', [0, 0.03, 0], [0.42, 0.03, 0.04], { rot: [0, 0.78 + i * 1.57, 0], color: '#26282b', omit: 'y' })
  })
}

/** Doll-sized chair, as the students make them. */
export function tinyChair(b: Batch, p: P3, rot: P3, color: string, k = 1) {
  b.at(p, rot, () => {
    b.box('paint', [0, 0.07 * k, 0], [0.1 * k, 0.012 * k, 0.1 * k], { color })
    b.box('paint', [0, 0.13 * k, 0.045 * k], [0.1 * k, 0.11 * k, 0.01 * k], { color })
    for (const i of [-1, 1]) for (const n of [-1, 1]) b.box('paint', [i * 0.042 * k, 0.032 * k, n * 0.042 * k], [0.01 * k, 0.064 * k, 0.01 * k], { color, omit: 'yY' })
  })
}

/** Broad-leaved plant in a terracotta pot. `k` scales it. */
export function leafy(b: Batch, p: P3, k = 1, seed = 0) {
  b.tube('stone', p, [p[0], p[1] + 0.3 * k, p[2]], 0.14 * k, { r2: 0.19 * k, seg: 14, color: '#a8583c' })
  b.tube('paint', [p[0], p[1] + 0.26 * k, p[2]], [p[0], p[1] + 0.27 * k, p[2]], 0.17 * k, { seg: 12, caps: true, color: '#3c2d22' })
  for (let i = 0; i < 13; i++) {
    const a = seed + i * 2.4, up = (0.3 + ((i * 5) % 7) * 0.075) * k, out = (0.42 - up * 0.35) * k, w = 0.075 * k, c = Math.cos(a), s = Math.sin(a), y = p[1] + 0.26 * k
    const at = (d: number, side: number, h: number): P3 => [p[0] + c * d - s * side, y + h, p[2] + s * d + c * side]
    b.quad('fabric', [at(0.02 * k, 0, 0), at(out * 0.6, w, up), at(out, 0, up * 0.92), at(out * 0.6, -w, up)], { color: ['#5d8f3a', '#7dab46', '#3f7436'][i % 3] })
  }
  b.collider([p[0], p[1] + 0.35 * k, p[2]], [0.36 * k, 0.7 * k, 0.36 * k])
}

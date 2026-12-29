/**
 * A 314, the curved lecture theatre between levels 2 and 3. You come in behind the top row and walk down.
 * Every row, step edge and ceiling band is an arc round one point north of the screen wall. The sunken floor and its
 * straight underside follow the shared contract; the arcs only ever add floor on top of that.
 */
import { putProp, type Batch, type MatKey } from '../../kit'
import type { P3 } from '../../types'
import { SUNK, roomById } from '../../world/rooms'
import type { SeatSpot } from './parts'
import { wallScreen } from './pieces'
import { BRAND, fill, line, plate, type Draw } from './sheet'
import { FACE, Y, ceiling, openLeaf, shutDoor, strip, wallZ, windowWall, type Space } from './space'
import { DOOR, E0, E1, ROOM, WE } from './studios'
import { ribs } from './upperKit'

const X1 = E1 - 0.2, CX = (E0 + X1) / 2
const { rows: ROWS, step: STEP, top: TOP, depth: DEPTH } = SUNK
/** Radius of the top step's edge; each step down is a metre less. */
const R0 = 17, CZ = TOP - R0
/** Seats to a row, their spacing, and where in its step a row's desk and seats stand. */
export const PER_ROW = 15
const PITCH = 0.6, DESK = [0.05, 0.42] as const, SEAT = 0.72
const WOOD = '#dcbd8c', TAN = '#d9c4a2', RUST = '#a9634f', RED = '#a01f2e', CARPET = '#a1968a', RIBS = '#d3c3b0'

const edge = (k: number) => R0 + 1 - k
const arcZ = (r: number, x: number) => CZ + Math.sqrt(r * r - (x - CX) ** 2)
/** Half the angle a row spans. */
const span = (row: number) => (PER_ROW / 2) * (PITCH / (edge(row + 1) + SEAT))

interface Ring { r0: number; r1: number; y0: number; y1: number; a0: number; a1: number; n: number; color?: string; omit?: string }
/** A bar bent round the room's centre. Faces: Y top, y bottom, i inside, o outside, a and b its two ends. */
export function ring(b: Batch, mat: MatKey, { r0, r1, y0, y1, a0, a1, n, color, omit = '' }: Ring) {
  const at = (r: number, a: number, y: number): P3 => [CX + r * Math.sin(a), y, CZ + r * Math.cos(a)], o = { color }
  for (let i = 0; i < n; i++) {
    const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n, u0 = p * r1, u1 = q * r1
    const uv = [[u0, r1], [u1, r1], [u1, r0], [u0, r0]] as const
    if (!omit.includes('Y')) b.quad(mat, [at(r1, p, y1), at(r1, q, y1), at(r0, q, y1), at(r0, p, y1)], { ...o, uv })
    if (!omit.includes('y')) b.quad(mat, [at(r0, p, y0), at(r0, q, y0), at(r1, q, y0), at(r1, p, y0)], { ...o, uv })
    if (!omit.includes('o')) b.quad(mat, [at(r1, p, y0), at(r1, q, y0), at(r1, q, y1), at(r1, p, y1)], o)
    if (!omit.includes('i')) b.quad(mat, [at(r0, q, y0), at(r0, p, y0), at(r0, p, y1), at(r0, q, y1)], o)
  }
  if (!omit.includes('a')) b.quad(mat, [at(r0, a0, y0), at(r1, a0, y0), at(r1, a0, y1), at(r0, a0, y1)], o)
  if (!omit.includes('b')) b.quad(mat, [at(r1, a1, y0), at(r0, a1, y0), at(r0, a1, y1), at(r1, a1, y1)], o)
}

function tiers(s: Space, F: number) {
  const { b } = s, { z0, z1 } = roomById(SUNK.room)
  const cuts = [E0, -43.8, -43.2, -41.4, -39.6, -37.8, -36, -34.2, -33.6, X1]
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [xa, xb] = [cuts[i], cuts[i + 1]], n = xb - xa > 1 ? 3 : 1
    for (let k = 0; k <= ROWS; k++) {
      const y = F - STEP * k
      const north = (x: number) => (k === ROWS ? z0 : arcZ(edge(k + 1), x)), south = (x: number) => (k ? arcZ(edge(k), x) : z1 + 0.15)
      for (let j = 0; j < n; j++) {
        const p = xa + ((xb - xa) * j) / n, q = xa + ((xb - xa) * (j + 1)) / n
        b.quad('fabric', [[p, y, south(p)], [q, y, south(q)], [q, y, north(q)], [p, y, north(p)]], { color: CARPET, uv: [[p, -south(p)], [q, -south(q)], [q, -north(q)], [p, -north(p)]] })
        if (k) b.quad('fabric', [[q, y, south(q)], [p, y, south(p)], [p, y + STEP, south(p)], [q, y + STEP, south(q)]], { color: '#857a6f' })
      }
      const m = (xa + xb) / 2, a = north(m), c = south(m)
      b.collider([m, y - 0.08, (a + c) / 2], [xb - xa, 0.16, c - a])
    }
  }
  b.quad('fabric', [[WE, F, 147.4], [E0, F, 147.4], [E0, F, 145.6], [WE, F, 145.6]], { color: CARPET })
  b.collider([(WE + E0) / 2, F - 0.08, 146.5], [E0 - WE, 0.16, 1.8])
  // Pale nosing on the two aisles, so every step reads on the way down.
  for (let k = 1; k <= ROWS; k++) for (const e of [-1, 1]) {
    const r = edge(k), y = F - STEP * (k - 1), out = Math.asin(5.68 / r), a = span(k - 1) + 0.012
    ring(b, 'paint', { r0: r, r1: r + 0.05, y0: y, y1: y + 0.005, a0: e > 0 ? a : -out, a1: e > 0 ? out : -a, n: 2, color: '#e9dcc0', omit: 'yab' })
  }
}

function rows(s: Space, F: number): SeatSpot[] {
  const { b } = s, seats: SeatSpot[] = []
  for (let row = 0; row < ROWS; row++) {
    const R = edge(row + 1), y = F - STEP * row, half = span(row), one = (half * 2) / PER_ROW
    // One unbroken curved desk with a lip, and the panel that closes its front.
    ring(b, 'paint', { r0: R + DESK[0], r1: R + DESK[1], y0: y + 0.7, y1: y + 0.74, a0: -half, a1: half, n: 15, color: WOOD })
    ring(b, 'paint', { r0: R + DESK[0] + 0.02, r1: R + DESK[0] + 0.05, y0: y + 0.06, y1: y + 0.7, a0: -half, a1: half, n: 15, color: '#d2b27f', omit: 'yYab' })
    for (let i = 0; i <= 5; i++) {
      const a = -half + (i * half * 2) / 5
      b.at([CX + (R + 0.24) * Math.sin(a), y, CZ + (R + 0.24) * Math.cos(a)], a, () => b.box('paint', [i === 0 ? 0.015 : i === 5 ? -0.015 : 0, 0.35, 0], [0.03, 0.7, 0.32], { color: '#c9c4bb', omit: 'yY' }))
    }
    for (let i = 0; i < PER_ROW; i++) {
      const a = (i - (PER_ROW - 1) / 2) * one, r = R + SEAT, p: P3 = [CX + r * Math.sin(a), y, CZ + r * Math.cos(a)]
      b.at(p, a, () => {
        b.box('fabric', [0, 0.68, 0.13], [0.5, 0.5, 0.07], { rot: [0.12, 0, 0], color: RED, omit: 'Zy' })
        b.box('paint', [0, 0.7, 0.185], [0.56, 0.56, 0.025], { rot: [0.12, 0, 0], color: WOOD, omit: 'zy' })
        // Tipped up, as a folding seat rests when no one sits on it.
        b.box('fabric', [0, 0.52, 0.03], [0.46, 0.36, 0.09], { rot: [0.2, 0, 0], color: RED, omit: 'Z' })
        b.box('paint', [0.3, 0.33, 0.08], [0.045, 0.62, 0.3], { color: '#1a1a1d', omit: 'y' })
        if (i === 0) b.box('paint', [-0.3, 0.33, 0.08], [0.045, 0.62, 0.3], { color: '#1a1a1d', omit: 'y' })
      })
      if (i === 0 || i === PER_ROW - 1) seats.push({ p: [p[0], y + 0.45, p[2]], r: a })
    }
    for (let i = 0; i < 5; i++) {
      const w = (half * 2) / 5, a = -half + (i + 0.5) * w, r = R + 0.5
      b.collider([CX + r * Math.sin(a), y + 0.48, CZ + r * Math.cos(a)], [w * r + 0.02, 0.96, 0.88], [0, a, 0])
      // Shade under the desk, following the bend.
      const [p, q] = [a - w / 2, a + w / 2], at = (rr: number, t: number): P3 => [CX + rr * Math.sin(t), y + 0.012, CZ + rr * Math.cos(t)]
      const [n, f] = [R + 0.02, R + 0.99], [u, v] = [p * r, q * r]
      s.soft.quad([at(f, p), at(f, q), at(n, q), at(n, p)], [[u, 0.485], [v, 0.485], [v, -0.485], [u, -0.485]], [half * r + 0.05, 0.485, 0.2], 0.5)
    }
  }
  return seats
}

const slide: Draw = (g, w, h) => {
  fill(g, w, h, '#eaf3e6')
  g.fillStyle = '#ffffff'
  g.fillRect(w * 0.05, h * 0.1, w * 0.56, h * 0.8)
  g.fillStyle = '#4d7a4a'
  g.fillRect(w * 0.66, h * 0.1, w * 0.29, h * 0.8)
  line(g, 'What will you build', w * 0.09, h * 0.28, h * 0.1, { align: 'left', weight: 800, color: '#22262a', max: w * 0.48 })
  line(g, 'this semester?', w * 0.09, h * 0.42, h * 0.1, { align: 'left', weight: 800, color: BRAND, max: w * 0.48 })
  line(g, 'Open floor, five minutes each', w * 0.09, h * 0.62, h * 0.05, { align: 'left', weight: 500, color: '#5a5f64', max: w * 0.48 })
  g.fillStyle = '#f7f3ea'
  g.beginPath()
  g.arc(w * 0.805, h * 0.5, h * 0.17, 0, 7)
  g.fill()
}

/** Walls, ceiling, screen and seats of A 314. */
export function lectureHall(s: Space): SeatSpot[] {
  const { b } = s, F = Y(3), low = F - DEPTH, { z0, z1 } = roomById(SUNK.room), top = F + ROOM, zf = z0 + 0.05
  tiers(s, F)
  ceiling(s, WE, E1, z0 - 0.15, z1 + 0.15, top, { color: '#f3efe6' })
  wallZ(b, z1 + 0.075, WE, E1, F, ROOM + 0.05, { inner: '#e5d8c2' })
  const blind = { color: '#a8705f', drop: 0.96 }
  windowWall(s, 'e', z0, z1, F, ROOM, [{ at: 144.2, w: 3.6, sill: 1.15, h: 1.75, cols: 3, blind }, { at: 138.6, w: 3.6, sill: 1.15, h: 1.75, cols: 3, blind }], { color: '#e5d8c2' })
  // The walls of the sunken part, below level 3.
  const deep = DEPTH + 0.16, my = F - deep / 2 + 0.005
  b.box('plaster', [E0 - 0.03, my, (z0 + 145.55) / 2], [0.09, deep, 145.55 - z0], { color: RIBS, collide: true, omit: 'xyzZ' })
  b.box('plaster', [X1 + 0.03, my, (z0 + 145.55) / 2], [0.09, deep, 145.55 - z0], { color: RIBS, collide: true, omit: 'XyzZ' })
  // Front wall: tan tiles over a ribbed dado.
  b.box('plaster', [CX, (low + top) / 2 - 0.05, z0 + 0.02], [X1 - E0, top - low + 0.1, 0.06], { color: TAN, collide: true, omit: 'zyYxX' })
  for (let i = 1; i < 6; i++) b.box('paint', [CX, low + 0.95 + i * 0.62, zf + 0.001], [X1 - E0, 0.012, 0.004], { color: '#b0966f', omit: 'z' })
  for (let i = 1; i < 10; i++) b.box('paint', [E0 + i * 1.14, (low + 0.95 + top) / 2, zf + 0.001], [0.012, top - low - 0.95, 0.004], { color: '#b0966f', omit: 'z' })
  ribs(b, zf, 's', -42.7, X1, low, low + 0.95, RIBS, 0.12)
  b.box('paint', [(-42.7 + X1) / 2, low + 0.97, zf + 0.03], [X1 + 42.7, 0.04, 0.06], { color: WOOD, omit: 'z' })
  // Terracotta padded panels beside the screen, on the long wall and behind the last row.
  const pad = (p: P3, w: number, h: number, dir: 'n' | 's' | 'e') => b.at(p, FACE[dir], () => {
    b.box('plaster', [0, 0, 0.02], [w - 0.025, h - 0.025, 0.04], { color: RUST, omit: 'z' })
  })
  for (const x of [-42.1, -41.05]) for (const i of [0, 1, 2]) pad([x, low + 1.42 + i * 0.95, zf], 1.03, 0.93, 's')
  shutDoor(s, [-43.4, low, zf], 's', { color: DOOR, w: 0.95, h: 2.1 })
  // Along the corridor wall: ribs below, padding above, up to the door.
  ribs(b, E0 + 0.016, 'e', z0 + 0.1, 145.5, low, F + 0.75, RIBS, 0.14)
  b.box('paint', [E0 + 0.04, F + 0.77, (z0 + 145.5) / 2], [0.07, 0.04, 145.5 - z0], { color: WOOD, omit: 'x' })
  for (let i = 0; i < 8; i++) for (const k of [0, 1]) pad([E0 + 0.002, F + 1.38 + k * 1.15, z0 + 0.8 + i * 1.42], 1.4, 1.13, 'e')
  ribs(b, X1 - 0.016, 'w', z0 + 0.1, z1 - 0.05, low, F + 0.95, RIBS, 0.14)
  for (let i = 0; i < 8; i++) pad([E0 + 0.75 + i * 1.42, F + 2.1, z1], 1.4, 1.1, 'n')
  ribs(b, z1, 'n', E0, X1, F, F + 1.5, RIBS, 0.14)
  // Screen, the black display to its right, and the red lectern.
  b.box('paint', [-38.3, low + 2.55, zf + 0.012], [3.72, 2.17, 0.024], { color: '#f6f6f2', omit: 'z' })
  b.box('paint', [-38.3, low + 3.7, zf + 0.08], [3.9, 0.13, 0.16], { color: '#f0f0ec', omit: 'z' })
  s.lit.sign([-38.3, low + 2.55, zf + 0.028], FACE.s, 3.5, 1.97, slide, 190)
  wallScreen(s, [-34.7, low + 2.25, zf], FACE.s, 2.4, 1.35, (g, w, h) => {
    fill(g, w, h, '#0c0e11')
    line(g, 'A 314', w / 2, h * 0.44, h * 0.2, { weight: 700, color: '#e9e4da' })
    line(g, 'Mini auditorium', w / 2, h * 0.64, h * 0.08, { weight: 400, color: '#a7a297' })
  }, 160)
  const lx = -36.1, lz = z0 + 1.35
  b.box('gloss', [lx, low + 0.52, lz], [0.6, 1.04, 0.42], { color: BRAND, omit: 'y' })
  b.box('gloss', [lx, low + 1.12, lz], [0.74, 0.17, 0.54], { color: '#f6f6f4', rot: [0.16, 0, 0] })
  b.collider([lx, low + 0.6, lz], [0.74, 1.2, 0.54])
  b.tube('chrome', [lx - 0.12, low + 1.18, lz + 0.1], [lx - 0.12, low + 1.46, lz - 0.05], 0.008, { seg: 5 })
  s.signs.sign([lx, low + 0.72, lz + 0.215], FACE.s, 0.48, 0.2, plate(['RISHIHOOD', 'UNIVERSITY'], { sub: 1 }), 260)
  s.soft.patch(lx, low + 0.013, lz, 1.6, 1.4, 0.5)
  b.box('gloss', [-41.2, low + 0.42, z0 + 1], [1.1, 0.84, 0.5], { color: '#eceae5', collide: true, omit: 'y' })
  s.soft.patch(-41.2, low + 0.013, z0 + 1, 1.8, 1.2, 0.5)
  const seats = rows(s, F)
  // Wide tan bands floating under the white ceiling, bent like the rows, with slim lights between.
  for (const r of [7.4, 10.6, 13.8, 17]) {
    const a = Math.min(Math.asin(5.6 / (r + 1.75)), Math.acos((z0 + 0.15 - CZ) / r))
    ring(b, 'plaster', { r0: r, r1: r + 1.75, y0: top - 0.16, y1: top - 0.1, a0: -a, a1: a, n: 14, color: '#d0a878', omit: 'Y' })
  }
  for (const r of [9.9, 13.1, 16.3]) for (const x of [-42.2, CX, -35.2]) strip(b, [x, top - 0.06, arcZ(r, x)], 1.5, false, 0.12)
  for (const r of [11.5, 14.7]) for (const x of [-41.3, -36.1]) putProp(b, 'ceilingFan', [x, top - 0.1, arcZ(r, x)], x + r)
  // Square white ducts and cooling boxes along the back and the window side.
  b.box('paint', [CX, top - 0.28, z1 - 0.45], [X1 - E0, 0.5, 0.55], { color: '#eef0f1', omit: 'YxXZ' })
  b.box('paint', [X1 - 0.35, top - 0.26, (z0 + z1) / 2 - 0.4], [0.5, 0.42, z1 - z0 - 1], { color: '#e8eaeb', omit: 'YX' })
  for (let i = 0; i < 4; i++) {
    b.box('paint', [E0 + 1.6 + i * 2.75, top - 0.33, z1 - 0.76], [1.15, 0.3, 0.1], { color: '#d9dcde' })
    for (let k = 0; k < 4; k++) b.box('paint', [E0 + 1.6 + i * 2.75, top - 0.43 + k * 0.065, z1 - 0.815], [1.05, 0.02, 0.02], { color: '#8f9599', omit: 'Z' })
  }
  b.box('paint', [CX, top - 0.42, 140.6], [0.36, 0.14, 0.32], { color: '#f4f5f5' })
  b.tube('paint', [CX, top, 140.6], [CX, top - 0.36, 140.6], 0.025, { seg: 6, color: '#c7cacc' })
  // Both leaves of the door stand open: one against the back of the wall, one square to it at the top of the aisle.
  openLeaf(b, [E0 + 0.1, F, 145.57], 'n', { w: 0.9, h: 2.25, color: DOOR })
  openLeaf(b, [E0 + 0.06, F, 147.44], 'e', { w: 0.88, h: 2.25, color: DOOR })
  s.soft.room(E0, X1, z0, z1, low, top, { floor: 1 })
  s.soft.patch(-43.6, F + 0.013, 146.6, 2.4, 2.4, [1.25, 1.2, 1.1])
  return seats
}

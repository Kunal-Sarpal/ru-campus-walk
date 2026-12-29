/** The stepped classrooms of levels 4 and 5: long white desks for 120 under a ceiling of coloured panels. */
import { putProp, type Batch } from '../../kit'
import type { P3 } from '../../types'
import type { SeatSpot } from './parts'
import { fill, line, type Draw } from './sheet'
import { FACE, LOOK, ceiling, floor, strip, windowWall, type Bay, type Space } from './space'
import { E0, E1, ROOM, WE } from './studios'
import { PALE, RIB, SLATE, bandX, ribs } from './upperKit'

const X1 = E1 - 0.2, CX = (E0 + X1) / 2, ROWS = 8, RISE = 0.1, GREY = '#8b8e90'
/** Two blocks of desks with the stepped aisle between: seats and x range of each. */
const BLOCKS = [{ n: 8, x0: E0 + 0.16, x1: E0 + 5.36 }, { n: 7, x0: X1 - 4.7, x1: X1 - 0.16 }] as const
export const CLASS_SEATS = ROWS * (BLOCKS[0].n + BLOCKS[1].n)

export interface ClassRoom {
  z0: number
  z1: number
  /** Which end the teacher stands at. */
  front: 'n' | 's'
  /** Metres kept clear at the front, and from row to row. */
  clear: number
  pitch: number
  bays: Bay[]
  /** Ceiling panel colours, most used first. */
  panels: readonly string[]
  /** Colour of the padded panels on the back wall. */
  pad: string
  board: Draw
}

function chair(b: Batch, p: P3, r: number) {
  b.at(p, r, () => {
    b.box('gloss', [0, 0.46, 0], [0.44, 0.05, 0.42], { color: GREY })
    b.box('gloss', [0, 0.72, 0.2], [0.42, 0.36, 0.035], { rot: [0.14, 0, 0], color: GREY })
    b.box('paint', [0, 0.52, 0.2], [0.07, 0.16, 0.03], { color: '#55595c', omit: 'yY' })
    b.box('paint', [0, 0.26, 0], [0.05, 0.36, 0.05], { color: '#3a3d40', omit: 'yY' })
    for (const k of [-1, 1]) b.box('paint', [0, 0.06, 0], [0.52, 0.045, 0.05], { rot: [0, k * 0.8, 0], color: '#c9cdd0', omit: 'y' })
  })
}

/** Floor, ceiling, desks and all the walls but the one to the corridor, whose lining and glass the hall brings. */
export function classroom(s: Space, F: number, o: ClassRoom): SeatSpot[] {
  const { b } = s, { z0, z1, front, clear, pitch } = o, top = F + ROOM, seats: SeatSpot[] = []
  const south = front === 's', k = south ? -1 : 1, zf = south ? z1 : z0, zb = south ? z0 : z1, look = south ? 's' : 'n'
  /** World z of a distance from the front wall. */
  const at = (u: number) => zf + k * u
  const depth = z1 - z0, inward = south ? 'n' : 's'
  floor(b, WE, E1, z0 - 0.15, z1 + 0.15, F, 'fabric', '#55585d')
  ceiling(s, WE, E1, z0 - 0.15, z1 + 0.15, top, { color: '#3a3d41' })
  windowWall(s, 'e', z0, z1, F, ROOM, o.bays, { color: PALE })
  // Two-tone walls: the lower half darker on the window side.
  b.box('paint', [X1 - 0.005, F + 0.34, (z0 + z1) / 2], [0.01, 0.68, depth], { color: SLATE, omit: 'XyzZ' })
  // Front wall: pale glass boards either side of the white screen, over a ribbed dado.
  bandX(b, zf, inward, E0, X1, F, '#a3a5a4', ROOM)
  ribs(b, zf + k * 0.01, inward, E0, X1, F + 0.08, F + 0.98, RIB)
  b.box('paint', [CX, F + 0.04, zf + k * 0.03], [X1 - E0, 0.08, 0.06], { color: '#e9eaea' })
  b.box('paint', [CX, F + 1, zf + k * 0.03], [X1 - E0, 0.04, 0.06], { color: RIB })
  for (const x of [E0 + 2, X1 - 1.5]) b.box('gloss', [x, F + 2.02, zf + k * 0.025], [2.3, 1.9, 0.02], { color: '#d3e6e0', omit: south ? 'Z' : 'z' })
  b.box('paint', [CX + 0.35, F + 2.05, zf + k * 0.03], [4.3, 1.95, 0.03], { color: '#f8f9f9', omit: south ? 'Z' : 'z' })
  s.lit.sign([CX + 0.35, F + 2.08, zf + k * 0.05], FACE[inward], 3.1, 1.74, o.board, 170)
  // Lectern on the window side, a black slate on its front.
  const lx = X1 - 1.7, lz = at(1.35)
  b.box('gloss', [lx, F + 0.5, lz], [0.62, 1, 0.45], { color: '#eef0f0', omit: 'y' })
  b.box('gloss', [lx, F + 1.07, lz], [0.8, 0.14, 0.56], { color: '#f8f9f9', rot: [k * 0.14, 0, 0] })
  b.collider([lx, F + 0.57, lz], [0.8, 1.14, 0.56])
  s.signs.sign([lx, F + 0.5, lz + k * 0.232], FACE[inward], 0.5, 0.36, (g, w, h) => {
    fill(g, w, h, '#17181a')
    line(g, 'CLASS IN', w / 2, h * 0.34, h * 0.2, { weight: 500, color: '#eef0f0' })
    line(g, 'SESSION', w / 2, h * 0.64, h * 0.2, { weight: 500, color: '#eef0f0' })
  }, 200)
  s.soft.patch(lx, F + 0.013, lz, 1.7, 1.4, 0.5)
  // Back wall: padded panels between white and charcoal ones.
  const kb = -k
  for (let i = 0; i < 12; i++) {
    const w = (X1 - E0) / 12, c = i % 3 === 0 ? '#eceeef' : i % 3 === 1 ? o.pad : i % 2 ? o.pad : '#4a4d51'
    b.box('fabric', [E0 + (i + 0.5) * w, F + 1.95, zb + kb * 0.02], [w - 0.03, i % 3 ? 2.3 : 1.7, 0.04], { color: c, omit: south ? 'z' : 'Z' })
  }
  // Steps: each row stands a little above the one in front.
  for (let r = 1; r < ROWS; r++) {
    const a = clear + r * pitch, e = r === ROWS - 1 ? depth : a + pitch, h = r * RISE, m = (at(a) + at(e)) / 2
    b.box('fabric', [CX, F + h / 2, m], [X1 - E0, h, e - a], { color: '#55585d', collide: true, omit: south ? 'yxXz' : 'yxXZ' })
    b.box('paint', [(BLOCKS[0].x1 + BLOCKS[1].x0) / 2, F + h - RISE / 2 + 0.004, at(a) - k * 0.004], [BLOCKS[1].x0 - BLOCKS[0].x1, RISE - 0.012, 0.012], { color: '#b9bcbe', omit: 'xX' })
  }
  for (let r = 0; r < ROWS; r++) {
    const y = F + r * RISE, zd = at(clear + r * pitch + 0.27), zs = at(clear + r * pitch + 0.74)
    for (const [j, { n, x0, x1 }] of BLOCKS.entries()) {
      const m = (x0 + x1) / 2, w = x1 - x0, one = w / n
      b.box('gloss', [m, y + 0.735, zd], [w, 0.035, 0.46], { color: '#f6f7f7' })
      b.box('gloss', [m, y + 0.5, zd - k * 0.2], [w - 0.04, 0.42, 0.02], { color: '#eceeee' })
      for (let i = 0; i <= 3; i++) b.box('paint', [x0 + 0.04 + (i * (w - 0.08)) / 3, y + 0.36, zd], [0.05, 0.72, 0.36], { color: '#a4a8ab', omit: 'yY' })
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * one, turn = (((r * 5 + i * 3 + j) % 7) - 3) * 0.07
        chair(b, [x, y, zs], LOOK[look] + turn)
        if (i === (j ? 0 : n - 1)) seats.push({ p: [x, y + 0.48, zs], r: LOOK[look] })
      }
      b.collider([m, y + 0.44, (zd + zs) / 2], [w, 0.88, 0.86])
      s.soft.patch(m, y + 0.012, (zd + zs) / 2, w + 0.4, pitch - 0.02, 0.55, 0.3)
    }
  }
  // Coloured panels hung in rows below a dark ceiling, with light lines in the gaps.
  const nz = Math.round(depth / 1.95), dz = depth / nz, nx = 4, dx = (X1 - E0) / nx, mix = [0, 1, 0, 2, 0, 0, 1, 3]
  for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) {
    const c = o.panels[mix[(i * 3 + j * 5 + (i >> 1)) % 8] % o.panels.length]
    b.box('plaster', [E0 + (j + 0.5) * dx, top - 0.23, z0 + (i + 0.5) * dz], [dx - 0.34, 0.05, dz - 0.16], { color: c })
  }
  for (let j = 1; j < nx; j++) for (let i = 0; i < 3; i++) strip(b, [E0 + j * dx, top - 0.22, z0 + (depth * (i + 0.5)) / 3], depth / 3 - 0.5, true, 0.08)
  // White cassettes, fans and the projector.
  for (const [j, i] of [[0, 1], [2, 1], [1, nz - 2], [3, nz - 2]] as const) {
    const p: P3 = [E0 + (j + 0.5) * dx, top - 0.275, z0 + (i + 0.5) * dz]
    b.box('paint', p, [0.95, 0.05, 0.95], { color: '#f4f5f5' })
    b.box('paint', [p[0], p[1] - 0.03, p[2]], [0.56, 0.012, 0.56], { color: '#c3c7c9' })
    for (const q of [-1, 1]) b.box('paint', [p[0] + q * 0.38, p[1] - 0.028, p[2]], [0.05, 0.01, 0.7], { color: '#83888b' })
  }
  for (const [j, i] of [[1, 2], [2, nz - 3]] as const) putProp(b, 'ceilingFan', [E0 + (j + 0.5) * dx, top - 0.2, z0 + (i + 0.5) * dz], i)
  b.box('paint', [CX + 0.35, top - 0.42, at(3.4)], [0.38, 0.14, 0.32], { color: '#f4f5f5' })
  b.box('paint', [CX + 0.35, top - 0.3, at(3.4)], [0.04, 0.14, 0.04], { color: '#c3c7c9' })
  s.soft.room(E0, X1, z0, z1, F, top, { ceiling: 1, floor: 0.85 })
  return seats
}

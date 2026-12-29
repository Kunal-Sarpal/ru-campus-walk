/**
 * Block B's stair with the red bars: up east from the lobby to a shut first floor, a turn, then west to the library
 * landing. Flat bars, red and dark grey by turns, fill its open side up to the ceiling; the other side is white wall.
 * The run and rise are from the contract (`FLIGHTS`), the look is from video.
 */
import { beam, slab, stairs, wall, type Batch } from '../../kit'
import { FLIGHTS } from '../../world/rooms'
import type { P3 } from '../../types'
import { decal, type Atlas } from './atlas'
import { C, SLAB, Y, onWall, shutDoor } from './shared'
import { CEILING } from './sizes'

const pick = (id: string) => FLIGHTS.find((f) => f.id === id)!
const UP = pick('b-red-1'), ON = pick('b-red-2')
/** Edges of the well, and of the landing where the stair turns. */
export const WELL = { x0: UP.x0, x1: UP.x1, z0: UP.z0, z1: ON.z1, turn: UP.x1 + 1.6, mid: (UP.z1 + ON.z0) / 2 }

const RISER = (Y[1] - Y[0]) / UP.steps
const PALE = '#e6e2d8', DARK = '#3b3d42', RED = '#bf2f38', SLATE = '#59646c', BAR = 0.19

/** Bars from a sloping foot to a level head, on a plane of constant z. `foot(x)` is the height of the foot. */
function bars(b: Batch, x0: number, x1: number, z: number, foot: (x: number) => number, top: number) {
  const n = Math.round((x1 - x0) / BAR)
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, y = foot(x)
    if (top - y > 0.12) b.box('paint', [x, (y + top) / 2, z], [0.07, top - y, 0.028], { color: i % 2 ? RED : SLATE, omit: 'Y' })
  }
}

/** One flight with dark risers and a dark stepped skirting. `side` is where the bars stand, seen climbing. */
function flight(b: Batch, f: typeof UP, side: 1 | -1) {
  const east = f === UP, x = east ? f.x0 : f.x1, z = (f.z0 + f.z1) / 2, width = f.z1 - f.z0, y0 = east ? Y[0] : Y[1]
  const s = stairs(b, { p: [x, y0, z], ry: east ? -Math.PI / 2 : Math.PI / 2, width, rise: Y[1] - Y[0], tread: f.tread, material: 'granite', color: PALE, rails: 'none', solid: false })
  b.at([x, y0, z], east ? -Math.PI / 2 : Math.PI / 2, () => {
    for (let i = 0; i < s.steps; i++) {
      const y = (i + 1) * s.riser, v = -i * s.tread
      b.box('paint', [0, y - s.riser / 2 - 0.015, v + 0.004], [width, s.riser - 0.03, 0.008], { color: '#4a4c51', omit: 'zxXyY' })
      for (const k of [-1, 1]) b.box('paint', [k * (width / 2 - 0.012), y + 0.05, v - s.tread / 2 + 0.02], [0.024, s.riser + 0.1, s.tread], { color: '#4a4c51', omit: 'y' })
    }
    // White stringer that carries the bars, and a smooth soffit.
    const u = side * (width / 2 + 0.05)
    beam(b, 'paint', [u, s.riser - 0.21, 0], [u, s.riser * s.steps + s.riser - 0.21, -s.run], 0.1, 0.68, { color: C.white })
    const w = width / 2, low = -0.34
    b.quad('paint', [[-w, low, 0], [w, low, 0], [w, low + s.riser * s.steps, -s.run], [-w, low + s.riser * s.steps, -s.run]].reverse() as [P3, P3, P3, P3], { color: '#ecebe6' })
  })
}

export function buildRedStair(b: Batch, art: Batch, atlas: Atlas) {
  const { x0, x1, z0, z1, turn, mid } = WELL, head = Y[2] - SLAB, slope = (UP.steps * RISER) / (x1 - x0)
  /** Line of the nosings above a point of each flight. */
  const first = (x: number) => Y[0] + RISER + (x - x0) * slope, second = (x: number) => Y[1] + RISER + (x1 - x) * slope
  flight(b, UP, -1)
  flight(b, ON, 1)

  // Bars beside the first flight up to the lobby's ceiling, and beside the second up to the landing's.
  bars(b, x0 + 0.05, x1, z0 - 0.05, (x) => first(x) + 0.05, CEILING[0])
  bars(b, x0 + 0.05, x1 - 0.05, mid, (x) => second(x) + 0.05, CEILING[2])
  // Solid all the way, so nobody steps through between two bars.
  b.collider([(x0 + x1) / 2, (Y[0] + CEILING[0]) / 2, z0 - 0.05], [x1 - x0, CEILING[0] - Y[0], 0.08])
  b.collider([(x0 + x1) / 2, (Y[0] + CEILING[2]) / 2, mid], [x1 - x0, CEILING[2] - Y[0], 0.09])

  // The white wall between the flights: right up beside the first one, then along under the second.
  const wallTo = (z: number, dir: number) => {
    const p: P3[] = [[x0, Y[0], z], [x1, Y[0], z], [x1, second(x1) - 0.1, z], [x0, second(x0) - 0.1, z]]
    b.quad('plaster', (dir > 0 ? p : [p[1], p[0], p[3], p[2]]) as [P3, P3, P3, P3], { color: C.white })
  }
  wallTo(mid - 0.05, -1)
  wallTo(mid + 0.049, 1)
  for (const [x, top] of [[x0, second(x0) - 0.1], [x1, second(x1) - 0.1]] as const) b.box('plaster', [x, (Y[0] + top) / 2, mid], [0.004, top - Y[0], 0.1], { color: C.white, omit: 'yYzZ' })

  // The low space under the first flight is shut off by a white triangle; beyond it stands a red bench.
  const open = x0 + 3.7, under = (x: number) => first(x) - 0.4
  b.quad('plaster', [[x0, Y[0], z0 - 0.02], [open, Y[0], z0 - 0.02], [open, under(open), z0 - 0.02], [x0, under(x0), z0 - 0.02]], { color: C.white })
  b.box('plaster', [open, (Y[0] + under(open)) / 2, (z0 + mid) / 2], [0.06, under(open) - Y[0], mid - z0], { color: C.white, omit: 'yYzZ' })
  b.box('paint', [(x0 + open) / 2, Y[0] + 0.06, z0 - 0.03], [open - x0, 0.12, 0.03], { color: '#4a4c51', omit: 'z' })
  b.collider([(x0 + open) / 2, Y[0] + 1, (z0 + mid) / 2], [open - x0 - 0.9, 0.5, 0.5])
  b.box('paint', [x1 - 1.35, Y[0] + 0.44, mid - 0.42], [1.9, 0.07, 0.46], { color: '#c0202f' })
  for (const dx of [-0.75, 0.75]) b.box('paint', [x1 - 1.35 + dx, Y[0] + 0.2, mid - 0.42], [0.07, 0.4, 0.4], { color: DARK, omit: 'yY' })

  // Shaft on the shut first floor: white walls and a pair of doors that stay closed.
  const shaft = { y: Y[1], height: head - Y[1], thickness: 0.1, material: 'plaster', color: C.white } as const
  wall(b, { ...shaft, from: [x0 - 0.1, z0 - 0.05], to: [turn + 0.1, z0 - 0.05] })
  wall(b, { ...shaft, from: [turn + 0.1, z1 + 0.05], to: [x0 - 0.1, z1 + 0.05] })
  wall(b, { ...shaft, from: [turn + 0.05, z0 - 0.1], to: [turn + 0.05, z1 + 0.1] })
  wall(b, { ...shaft, from: [x0 - 0.05, z1 + 0.1], to: [x0 - 0.05, z0 - 0.1] })
  onWall(b, [turn, z0], [turn, z1], Y[1], (n) => {
    shutDoor(b, n / 2, 0, { w: 0.85, h: 2.2, pair: true, glazed: true, color: '#8d9398', frame: DARK })
    b.box('light', [n / 2, 3.05, 0.02], [1.5, 0.07, 0.03], { omit: 'z' })
  })
  decal(art, atlas, 'closed', [turn - 0.02, Y[1] + 2.52, (z0 + z1) / 2], -Math.PI / 2, 1.5, 0.32)
  b.box('light', [x0 + 2.2, Y[1] + 3.2, z0 + 0.02], [1.5, 0.07, 0.03], { omit: 'z' })

  // Floor of the shut storey: the lobby's ceiling, and the landing where the stair turns.
  slab(b, { x: [-9.7, 11.9], z: [123.8, 132.3], y: Y[1], thickness: SLAB, material: 'granite', color: '#cfccc5', underColor: C.white, edge: 'plaster', holes: [{ x: (x0 + x1) / 2, z: (z0 + UP.z1) / 2, w: x1 - x0, d: UP.z1 - z0 }] })
}

/** Waist-high bars round the open well on the landing's floor, open where the second flight arrives. */
export function wellRails(b: Batch) {
  const { x0, x1, z0, z1, mid } = WELL, y = Y[2], h = 1.05
  const run = (ax: number, az: number, cx: number, cz: number) => {
    const long = Math.abs(cx - ax) > Math.abs(cz - az), n = Math.round(Math.hypot(cx - ax, cz - az) / BAR)
    for (let i = 0; i <= n; i++) {
      b.box('paint', [ax + ((cx - ax) * i) / n, y + h / 2, az + ((cz - az) * i) / n], long ? [0.07, h, 0.028] : [0.028, h, 0.07], { color: i % 2 ? RED : SLATE, omit: 'yY' })
    }
    const p: P3 = [(ax + cx) / 2, 0, (az + cz) / 2], len: P3 = long ? [Math.abs(cx - ax) + 0.07, 0.05, 0.07] : [0.07, 0.05, Math.abs(cz - az) + 0.07]
    b.box('paint', [p[0], y + h, p[2]], len, { color: DARK })
    b.box('paint', [p[0], y + 0.03, p[2]], [len[0], 0.06, len[2]], { color: '#e9e6df' })
    b.collider([p[0], y + h / 2, p[2]], [len[0], h, len[2]])
  }
  run(x0 - 0.06, z0 - 0.06, x1 + 0.06, z0 - 0.06)
  run(x0 - 0.06, z0 - 0.06, x0 - 0.06, mid)
  run(x1 + 0.06, z0 - 0.06, x1 + 0.06, z1)
}

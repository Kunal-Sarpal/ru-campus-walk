/** Stairs and lift of Block A: the same plan on every level, built one storey at a time by whichever part owns it. */
import { railing, slab, stairPlan, stairs, type MatKey } from '../../kit'
import type { P3 } from '../../types'
import { BLOCK_A } from '../../world/buildings'
import type { LiftStop } from '../../world/lift'
import { BRAND, fill, line, plate, type Draw } from './sheet'
import { FACE, INK, LOOK, WHITE, Y, ceiling, shutDoor, wallX, wallZ, type Space } from './space'

const { core: C, storey } = BLOCK_A
const WIDTH = 1.5, GAP = 0.12, LANDING = 1.4
const HALF = stairPlan(storey / 2)
/** East edge of the stair: where flights start and arrive. */
export const STAIR_X = C.x0 + 0.1 + LANDING + HALF.run
const Z0 = C.z0 + 0.06, Z1 = Z0 + WIDTH * 2 + GAP
/** South face of the core's own lobby; the wall behind it belongs to the core too. */
export const CORE_S = 134.8
export const LIFT = { x: STAIR_X + 0.04, z: 131.4 }
/** The opening in every slab the stair passes through. */
export const WELL = { x0: C.x0, x1: STAIR_X, z0: C.z0, z1: Z1 }

const spawn = (level: number): P3 => [LIFT.x + 1.5, Y(level), LIFT.z]
export const LIFT_STOPS: LiftStop[] = ([
  [0, 'Reception and mess'], [1, 'Gallery and lecture rooms'], [2, 'Design floor'], [3, 'Mini auditorium and psychology'], [4, 'Data Science Zone'], [5, 'Classrooms'],
] as const)
  .map(([level, label]) => ({ level, label, spawn: spawn(level), heading: LOOK.e }))

/** Words of the block's own level board, as it read in 2025. It stops at 4, although level 5 is in use. */
const BOARD = [['ADMIN OFFICES', 'DINING HALL'], ['FACULTY OFFICES', 'STUDIOS & LABS'], ['PERFORMING ARTS', 'STUDIOS & LABS'], ['RASHTRAM', 'STUDIOS & LABS'], ['STUDIOS & LABS', 'TERRACE GARDEN']] as const
/** The red level board; the level it hangs on is the white row. About 2 wide to 3 high. */
export const levelBoard = (level: number): Draw => (g, w, h) => {
  fill(g, w, h, BRAND)
  const row = h / 6.2, top = row * 0.35, box = row * 0.72
  BOARD.forEach(([a, c], i) => {
    const y = top + (i + 0.5) * row, here = i === level, ink = here ? BRAND : '#fff', back = here ? '#fff' : BRAND
    if (here) {
      g.fillStyle = '#fff'
      g.fillRect(-4, y - row / 2, w + 8, row)
    }
    g.fillStyle = ink
    g.fillRect(w * 0.1, y - box / 2, box, box)
    line(g, String(i), w * 0.1 + box / 2, y + box * 0.04, box * 0.86, { weight: 800, color: back })
    for (const [t, k] of [[a, -1], [c, 1]] as const) line(g, t, w * 0.38, y + k * row * 0.21, row * 0.3, { align: 'left', weight: 700, color: ink, max: w * 0.56 })
  })
}

export interface CoreOpts {
  floor?: MatKey
  /** Below the core's ceiling at the top level. */
  top?: boolean
  /** What the wall towards the building looks like: open all along, a gap (z from, to), or shut. */
  east: 'open' | readonly [number, number] | 'shut'
}

/** One level: its floor, walls, lift front and the stairs up to the next level. */
export function core(s: Space, level: number, o: CoreOpts) {
  const { b } = s, y = Y(level), { floor = 'granite', top = false, east } = o, h = storey - 0.2
  const [x0, x1] = [C.x0, C.x1]
  if (level === 0) slab(b, { x: [x0, x1], z: [C.z0, CORE_S], y, thickness: 0.15, material: floor })
  else {
    const lay = (x: [number, number], z: [number, number]) => slab(b, { x, z, y, thickness: 0.2, material: floor, color: '#c9c7c2' })
    lay([STAIR_X, x1], [C.z0, CORE_S])
    b.box('concrete', [STAIR_X - 0.01, y - 0.1, (Z0 + Z1) / 2], [0.03, 0.2, Z1 - Z0], { color: '#8b8d8f' })
  }
  // Walls: north, west, south.
  wallZ(b, C.z0 - 0.1, x0, x1, y, top ? h : storey, { t: 0.2, color: WHITE, inner: WHITE })
  b.box('plaster', [x0 + 0.03, y + h / 2 - 0.1, (C.z0 + Z1) / 2], [0.06, h + 0.2, Z1 - C.z0], { color: BRAND, collide: true, omit: 'xyY' })
  wallZ(b, Z1 + 0.09, x0, STAIR_X, y - (level ? 0.2 : 0), h + (level ? 0.2 : 0), { t: 0.12, color: WHITE, inner: WHITE })
  wallZ(b, CORE_S + 0.1, x0, x1, y, h, { t: 0.2, color: WHITE, inner: WHITE })
  // Lift front with its doors, and the washroom beside it.
  wallX(b, STAIR_X - 0.06, Z1 + 0.03, CORE_S, y, h, { t: 0.12, color: '#e9e4da', inner: WHITE })
  const lx = STAIR_X, lz = LIFT.z
  b.box('chrome', [lx + 0.012, y + 1.12, lz], [0.025, 2.3, 1.36], { color: '#8f959a', omit: 'xy' })
  for (const k of [-1, 1]) b.box('chrome', [lx + 0.03, y + 1.05, lz + k * 0.27], [0.02, 2.08, 0.525], { color: '#d9dde0', omit: 'xy' })
  b.box('paint', [lx + 0.012, y + 1.15, lz + 0.98], [0.02, 0.28, 0.13], { color: '#23262a', omit: 'x' })
  b.box('light', [lx + 0.026, y + 1.2, lz + 0.98], [0.008, 0.035, 0.035], { omit: 'x' })
  s.lit.sign([lx + 0.028, y + 2.42, lz], FACE.e, 0.42, 0.16, plate([`▲ ${level}`], { bg: '#120c0a', fg: '#ff8a3c' }), 200)
  shutDoor(s, [lx, y, 133.75], 'e', { name: 'WASHROOM', w: 0.95, color: '#6b4a33' })
  // Big floor numeral where the stairs arrive.
  s.signs.sign([(STAIR_X + x1) / 2, y + 1.75, C.z0 + 0.01], FACE.s, 0.9, 1.1, (g, w, hh) => {
    fill(g, w, hh, BRAND)
    line(g, String(level), w / 2, hh * 0.45, hh * 0.72, { weight: 800, color: '#fff' })
    line(g, level === 0 ? 'GROUND FLOOR' : 'FLOOR', w / 2, hh * 0.87, hh * 0.1, { weight: 600, max: w * 0.8 })
  }, 200)
  // The level board, on the wall you face as you step off the stairs.
  b.box('paint', [(STAIR_X + x1) / 2, y + 1.68, CORE_S - 0.012], [0.96, 1.44, 0.024], { color: '#d7dadb', omit: 'Z' })
  s.signs.sign([(STAIR_X + x1) / 2, y + 1.68, CORE_S - 0.028], FACE.n, 0.94, 1.42, levelBoard(level), 250)
  if (!top) {
    const rail = { color: INK, handrail: BRAND, bars: 0.16 }, z = (Z0 + Z1) / 2, off = (WIDTH + GAP) / 2, flight = { width: WIDTH, rise: storey / 2, material: 'granite' as const, color: '#b9b7b2', solid: false, rail, rails: 'left' as const }
    stairs(b, { ...flight, p: [STAIR_X, y, z - off], ry: LOOK.w })
    b.box('granite', [STAIR_X - HALF.run - LANDING / 2, y + storey / 2 - 0.1, z], [LANDING, 0.2, WIDTH * 2 + GAP], { color: '#b9b7b2', collide: true })
    stairs(b, { ...flight, p: [STAIR_X - HALF.run, y + storey / 2, z + off], ry: LOOK.e })
    s.b.box('light', [x0 + 0.09, y + storey / 2 + 2.1, z], [0.05, 0.12, 1.4], { omit: 'x' })
  } else {
    railing(b, [[STAIR_X, y, Z0], [STAIR_X, y, Z0 + WIDTH + GAP]], { color: INK, handrail: BRAND })
    ceiling(s, x0, x1, C.z0, CORE_S, y + h - 0.25)
  }
  // Under the returning flight at the bottom: closed off instead of a head-height trap.
  if (level === 0) wallX(b, STAIR_X - 0.05, Z0 + WIDTH + GAP / 2, Z1 + 0.05, y, h - 0.25, { t: 0.08, color: '#eceef0' })
  s.b.box('light', [(STAIR_X + x1) / 2, y + h - (top ? 0.27 : 0.03), 130.6], [0.5, 0.03, 2.4], { omit: 'Y' })
  s.soft.room(STAIR_X, x1, C.z0, CORE_S, y, y + h - (top ? 0.25 : 0), { width: 0.7, open: east === 'open' ? 'ew' : 'w' })
  if (east === 'open') return
  const gap = east === 'shut' ? [] : [{ at: (east[0] + east[1]) / 2, w: east[1] - east[0], h: 2.7, fill: 'open' as const }]
  wallX(b, x1 + 0.1, C.z0, CORE_S, y, h, { t: 0.2, gaps: gap })
}

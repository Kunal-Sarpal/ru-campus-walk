/**
 * Level 1: the gallery over the reception, open to the court; the Wall of Failures north of it; the lift lobby and
 * the corridor to A 103 south of it. Looks follow video frames of the real floor. Where the rooms lie along the
 * corridors is worked out, not seen, and `rooms.ts` tags them so.
 */
import { putProp, slab } from '../../kit'
import type { P3 } from '../../types'
import { INNER_DOORS, PASSAGES, roomById } from '../../world/rooms'
import { core } from './core'
import { FAILURES } from './failures'
import { TREE_GREY, collaboration, doorPlate, failurePoster, failureTitle, hangingSign, leaves, mountains, papers, screenToday, whiteTree } from './firstArt'
import { lectureTheatre } from './firstRoom'
import type { SeatSpot } from './parts'
import { plate } from './sheet'
import { FACE, INK, LOOK, Space, Y, ceiling, floor, framed, shutDoor, skirting, strip, wallX, wallZ } from './space'

const F = Y(1), G = roomById('a1-gallery'), W = roomById('a-corridor')
const passage = (id: string) => PASSAGES.find((p) => p.id === id)!
const LIFTS = passage('a1-lift-lobby'), HALL = passage('a1-corridor')
const way = (id: string) => INNER_DOORS.find((d) => d.id === id)!
/** Ceilings: the gallery, with beams below it, and the corridors. */
const HIGH = 3.5, LOW = 2.9
/** East face of the lift core's wall; the gallery's west wall runs on flush with it. */
const X0 = LIFTS.x0 + 0.2
const FLOOR = '#a4aba9', CREAM = '#fbf4e6', DOOR = '#5d646b', SKIRT = '#5a5f63'
const ORANGE = '#e0852c', RED = '#d3202b', SHELL_ORANGE = '#ee5a24'

/** Orange dashes let into the grey floor, in lanes along z. */
function lanes(s: Space, xs: readonly number[], z0: number, z1: number) {
  xs.forEach((x, k) => {
    let z = z0 + 0.25 + ((k * 0.83) % 1.6)
    for (let i = 0; z < z1 - 0.9; i++) {
      const len = Math.min(i % 3 === 1 ? 1.15 : 2.1, z1 - 0.2 - z)
      s.b.box('paint', [x + (i % 2 ? 0.09 : -0.09), F + 0.0015, z + len / 2], [0.085, 0.003, len], { color: ORANGE, omit: 'yxXzZ', rot: [0, (k % 2 ? -1 : 1) * 0.035, 0] })
      z += len + (i % 3 === 0 ? 0.12 : 0.55)
    }
  })
}

/** Red table on crossed timber legs with shell chairs round it. */
function table(s: Space, seats: SeatSpot[], x: number, z: number, color: string, turns: readonly number[]) {
  const { b } = s, wood = '#b98d5c', top = 0.74, half = 0.42
  b.at([x, F, z], 0, () => {
    b.box('plastic', [0, top - 0.018, 0], [half * 2, 0.036, half * 2 - 0.24], { color })
    for (const k of [-1, 1]) b.box('plastic', [0, top - 0.018, k * (half - 0.06)], [half * 2 - 0.24, 0.036, 0.12], { color })
    for (const k of [-1, 1]) {
      b.tube('timber', [-0.3, 0, k * 0.24], [0.3, top - 0.04, k * 0.24], 0.022, { seg: 6, color: wood })
      b.tube('timber', [0.3, 0, k * 0.24], [-0.3, top - 0.04, k * 0.24], 0.022, { seg: 6, color: wood })
    }
    b.tube('timber', [0, 0.36, -0.24], [0, 0.36, 0.24], 0.018, { seg: 6, color: wood })
    b.collider([0, top / 2, 0], [half * 2 - 0.1, top, half * 2 - 0.1])
  })
  s.soft.patch(x, F + 0.013, z, 2.5, 2.5, 0.62, 0.9)
  turns.forEach((r, i) => {
    // `r` is the way the sitter faces: towards the table, a little loose.
    const away = 0.74, turn = r + (((i * 5 + Math.round(x * 3)) % 5) - 2) * 0.05, p: P3 = [x + Math.sin(r) * away, F, z + Math.cos(r) * away]
    putProp(b, 'shellChair', p, turn, { color })
    seats.push({ p: [p[0], F + 0.44, p[2]], r: turn })
  })
}

function gallery(s: Space): SeatSpot[] {
  const { b } = s, { x1, z0, z1 } = G, seats: SeatSpot[] = [], top = F + HIGH, edge = x1 - 0.1
  slab(b, { x: [X0 - 0.2, x1], z: [z0 - 0.2, z1 + 0.2], y: F, thickness: 0.2, material: 'granite', color: FLOOR })
  lanes(s, [-51, -49.6, -48.2, -46.8, -45.4, -44, -42.6, -41.2, -39.9], z0, z1 + 0.2)
  ceiling(s, X0 - 0.2, x1, z0 - 0.15, z1 + 0.2, top, { color: '#ffffff' })
  // One deep beam along the open side and three across.
  b.box('plaster', [-41.9, top - 0.16, (z0 + z1) / 2], [0.7, 0.32, z1 - z0], { color: '#efece5', omit: 'YzZ' })
  for (const z of [113.1, 118.1, 123.1]) b.box('plaster', [(X0 + x1) / 2, top - 0.13, z], [x1 - X0, 0.26, 0.42], { color: '#efece5', omit: 'YxX' })
  for (const x of [-49.4, -44.7, -40.3]) for (const z of [110.6, 115.6, 120.6, 125.6]) strip(b, [x, top - 0.043, z], x < -41 ? 1.5 : 1.2, false, 0.12)
  for (const [x, z] of [[-46.8, 115.6], [-46.8, 120.6]] as const) putProp(b, 'ceilingFan', [x, top, z], x)

  // North wall: cream west of the corridor, grey with the tree east of it.
  const gap = way('a1-failures'), g0 = gap.p[0] - gap.width / 2, g1 = gap.p[0] + gap.width / 2
  wallZ(b, z0 - 0.1, X0 - 0.2, x1, F, HIGH, { t: 0.2, color: CREAM, inner: CREAM, gaps: [{ at: gap.p[0], w: gap.width, h: gap.height, fill: 'open' }] })
  const tx0 = g1 + 0.42, tw = x1 - tx0, th = HIGH - 0.02
  b.box('plaster', [tx0 + tw / 2, F + HIGH / 2, z0 + 0.01], [tw, HIGH, 0.02], { color: TREE_GREY, omit: 'zyYX' })
  s.signs.sign([tx0 + tw / 2, F + th / 2, z0 + 0.024], FACE.s, tw, th, whiteTree, 176)
  s.soft.glow([tx0 + tw / 2, F + 2, z0 + 0.03], [0, 1], tw, 3.2, [1.14, 1.13, 1.1], 1.3)
  // South wall: the way to the lift, and the mountains.
  const lift = way('a1-in'), m0 = lift.p[0] + lift.width / 2 + 0.12, mw = x1 - 0.05 - m0, mh = HIGH - 0.16
  wallZ(b, z1 + 0.1, X0 - 0.2, x1, F, HIGH, { t: 0.2, color: CREAM, inner: CREAM, gaps: [{ at: lift.p[0], w: lift.width, h: lift.height, fill: 'open' }] })
  s.signs.sign([m0 + mw / 2, F + 0.11 + mh / 2, z1 - 0.012], FACE.n, mw, mh, mountains, 172)
  // West wall: offices behind shut doors, a screen, a board, leaves.
  wallX(b, X0 - 0.1, z0 - 0.2, 126, F, HIGH, { t: 0.2, color: CREAM })
  // The core's own wall continues it, in the same paint.
  b.box('plaster', [X0 + 0.004, F + HIGH / 2, (125.99 + z1) / 2], [0.008, HIGH, z1 - 125.99], { color: CREAM, omit: 'xyY' })
  shutDoor(s, [X0, F, 111.6], 'e', { name: 'FACULTY OFFICES', color: DOOR, glazed: true, leaves: 2 })
  shutDoor(s, [X0, F, 118.6], 'e', { name: 'STUDIO', color: DOOR, glazed: true })
  shutDoor(s, [X0, F, 125], 'e', { name: 'FACULTY OFFICES', color: DOOR, glazed: true })
  framed(s, [X0, F + 1.7, 115.2], 'e', 2.3, 1.15, papers(3, 'NOTICES'), { frame: '#b9bdc0', ppm: 170 })
  framed(s, [X0, F + 1.78, 121.8], 'e', 1.75, 0.98, screenToday, { frame: '#101214', edge: 0.05, ppm: 200, depth: 0.05 })
  framed(s, [-49.6, F + 1.65, z0], 's', 0.9, 1.3, leaves, { frame: '#f7f4ec', edge: 0.01, ppm: 190, depth: 0.012 })

  // Balustrade on the open side: steel posts and rail, white glass inside, red to the court, on a dark kerb.
  const r0 = z0 + 0.02, r1 = z1 - 0.02, n = 13, step = (r1 - r0) / n, mid = (r0 + r1) / 2
  b.box('paint', [edge - 0.12, F + 0.03, mid], [0.44, 0.06, r1 - r0], { color: '#4c5155', omit: 'yzZ' })
  for (let i = 0; i <= n; i++) {
    const z = Math.min(r1 - 0.03, Math.max(r0 + 0.03, r0 + i * step))
    b.box('chrome', [edge - 0.07, F + 0.56, z], [0.045, 1.06, 0.06], { color: '#b4babd', omit: 'yY' })
    if (i === n) continue
    const c = r0 + (i + 0.5) * step, w = step - 0.07
    b.box('paint', [edge, F + 0.56, c], [0.018, 0.84, w], { color: '#f3f4f2', omit: 'X' })
    b.box('paint', [edge + 0.017, F + 0.56, c], [0.014, 0.84, w], { color: '#b81d2e', omit: 'x' })
    for (const k of [-1, 1]) for (const y of [0.32, 0.8]) b.box('chrome', [edge - 0.035, F + y, c + k * (w / 2 - 0.05)], [0.05, 0.05, 0.06], { color: '#7d8488', omit: 'X' })
  }
  b.tube('chrome', [edge - 0.07, F + 1.1, r0], [edge - 0.07, F + 1.1, r1], 0.03, { seg: 10, color: '#cdd2d4' })
  b.collider([edge - 0.03, F + 0.56, mid], [0.16, 1.12, z1 - z0])

  // Tables: orange chairs by the tree, red ones down the open side.
  const all = [LOOK.n, LOOK.w, LOOK.s, LOOK.e]
  table(s, seats, -41.6, 110.2, SHELL_ORANGE, all)
  table(s, seats, -41.4, 114.6, RED, all)
  table(s, seats, -41.3, 119.4, RED, [LOOK.n, LOOK.s, LOOK.e])
  table(s, seats, -41.4, 124.2, RED, all)
  table(s, seats, -49.3, 114.3, SHELL_ORANGE, [LOOK.w, LOOK.n, LOOK.s])
  for (const [x, z] of [[X0 + 0.45, 109], [X0 + 0.45, 120.1], [-44.6, 127.5]] as const) {
    putProp(b, 'planter', [x, F, z], x + z)
    s.soft.patch(x, F + 0.013, z, 1.1, 1.1, 0.5)
  }
  // The level sign hangs before the corridor. From the lift the stairs are behind you.
  const hx = gap.p[0], hz = z0 + 1.15, hy = F + 2.72
  b.box('paint', [hx, hy, hz], [2.3, 0.44, 0.05], { color: '#cfd3d5' })
  for (const k of [-1, 1]) b.box('paint', [hx + k * 0.95, (hy + 0.22 + top) / 2, hz], [0.012, top - hy - 0.22, 0.012], { color: '#6d7276', omit: 'yY' })
  s.signs.sign([hx, hy, hz + 0.028], FACE.s, 2.28, 0.42, hangingSign(1, false), 210)
  s.signs.sign([hx, hy, hz - 0.028], FACE.n, 2.28, 0.42, hangingSign(1, true), 210)

  skirting(b, X0, x1, z0, z1, F, [['n', g0, g1], ['s', lift.p[0] - lift.width / 2, lift.p[0] + lift.width / 2], ['e', z0, z1]], SKIRT, 0.12)
  s.soft.room(X0, x1, z0, z1, F, top, { open: 'e' })
  s.soft.patch(x1 - 1.6, F + 0.0145, mid, 4.6, z1 - z0, [1.42, 1.38, 1.3], 2, 'day')
  return seats
}

/** The Wall of Failures: ten posters under a white title, facing the pitching room. */
function failures(s: Space) {
  const { b } = s, { x0, x1, z0, z1 } = W, top = F + LOW, xm = (x0 + x1) / 2, end = z1 + 0.05
  floor(b, x0 - 0.15, x1 + 0.15, z0, z1 + 0.02, F, 'granite', FLOOR)
  lanes(s, [x0 + 0.42, x1 - 0.42], z0, z1 + 0.2)
  wallX(b, x0 - 0.075, z0, end, F, LOW, { color: CREAM })
  wallX(b, x1 + 0.075, z0, end, F, LOW, { color: CREAM })
  // The mess has its own wall here; this side of it carries the shut door to the mezzanine.
  b.box('plaster', [xm, F + LOW / 2, z0 + 0.03], [x1 - x0, LOW, 0.06], { color: CREAM, collide: true, omit: 'zxXyY' })
  shutDoor(s, [way('a1-mezzanine').p[0], F, z0 + 0.06], 's', { name: 'MESS MEZZANINE', leaves: 2, w: 1.8, h: 2.3, color: DOOR, glazed: true })
  ceiling(s, x0, x1, z0, z1, top, { color: '#ffffff' })
  for (const z of [101.6, 104.1, 106.6]) b.box('light', [xm, top - 0.01, z], [0.62, 0.02, 0.62], { omit: 'Y' })

  const w = 0.66, h = 1.12, pitch = 0.755, first = (z0 + 0.06 + z1) / 2 - (pitch * (FAILURES.length - 1)) / 2
  for (let i = 0; i < FAILURES.length; i++) {
    const z = first + i * pitch
    b.box('paint', [x1 - 0.008, F + 1.42, z], [0.016, h + 0.012, w + 0.012], { color: '#d9d8d3', omit: 'X' })
    s.signs.sign([x1 - 0.019, F + 1.42, z], FACE.w, w, h, failurePoster(i), 356)
  }
  b.box('paint', [x1 - 0.012, F + 2.33, (z0 + z1) / 2], [0.024, 0.3, 2.9], { color: '#c9cccd', omit: 'X' })
  s.signs.sign([x1 - 0.027, F + 2.33, (z0 + z1) / 2], FACE.w, 2.86, 0.27, failureTitle, 170)
  s.soft.glow([x1 - 0.02, F + 1.5, (z0 + z1) / 2], [-1, 0], z1 - z0, 2.2, [1.16, 1.14, 1.08], 0.7)

  shutDoor(s, [x0, F, 106.5], 'e', { name: 'PITCHING ROOM', color: DOOR, glazed: true, w: 1.1 })
  framed(s, [x0, F + 1.82, 105.15], 'e', 1.1, 0.8, collaboration, { frame: '#26305f', edge: 0.008, ppm: 190, depth: 0.016 })
  framed(s, [x0, F + 1.55, 103.5], 'e', 1.7, 1.1, papers(9, 'WORK WITH INDUSTRY'), { frame: '#b9bdc0', ppm: 170 })
  shutDoor(s, [x0, F, 101.5], 'e', { name: 'FACULTY OFFICES', color: DOOR, glazed: true })
  skirting(b, x0, x1, z0 + 0.06, z1, F, [['s', x0, x1]], SKIRT, 0.12)
  s.soft.room(x0, x1, z0 + 0.06, z1, F, top, { width: 0.6, open: 's' })
}

/** Out of the lift: the gallery ahead on the left, the lecture theatre on the right. */
function lifts(s: Space) {
  const { b } = s, { x1, z0, z1 } = LIFTS, h = HALL, top = F + LOW, xm = (h.x0 + h.x1) / 2
  floor(b, X0 - 0.2, x1 + 0.15, z0, z1, F, 'granite', FLOOR)
  floor(b, h.x0 - 0.1, h.x1 + 0.15, h.z0, h.z1 + 0.1, F, 'granite', FLOOR)
  lanes(s, [h.x0 + 0.42, h.x1 - 0.42], z0, h.z1)
  lanes(s, [-49.2], z0, z1)
  ceiling(s, X0 - 0.2, x1 + 0.1, z0, z1, top, { color: '#ffffff' })
  ceiling(s, h.x0, h.x1 + 0.1, z1, h.z1, top, { color: '#ffffff' })
  for (const [x, z] of [[-50.2, 131.5], [-47.9, 131.5], [xm, 131.5], [xm, 137.5], [xm, 140.7], [xm, 143.9]] as const) b.box('light', [x, top - 0.01, z], [0.62, 0.02, 0.62], { omit: 'Y' })
  // South wall of the lobby, which is also the wall behind the lecture theatre's board.
  wallZ(b, z1 + 0.1, X0 - 0.2, h.x0, F, HIGH, { t: 0.2, color: CREAM, inner: CREAM })
  framed(s, [-49.6, F + 1.6, z1], 'n', 2, 1.15, papers(21, 'TIMETABLES'), { frame: '#b9bdc0', ppm: 150 })
  wallX(b, x1 + 0.075, z0, h.z1, F, LOW, { color: CREAM })
  s.signs.sign([x1 - 0.012, F + 2.3, 131.5], FACE.w, 2.2, 0.3, plate(['←  GALLERY          A 103  →'], { bg: INK }), 180)
  shutDoor(s, [x1, F, 133.6], 'w', { name: 'STUDIO', color: DOOR, glazed: true })
  // East side of the corridor: frosted office fronts in dark frames.
  const a = 135.6, c = 145.8, n = 6, step = (c - a) / n
  for (let i = 0; i < n; i++) {
    const z = a + (i + 0.5) * step
    b.box('gloss', [x1 - 0.012, F + 1.2, z], [0.024, 2.3, step - 0.06], { color: '#4d5a5c', omit: 'XyYzZ' })
    b.box('gloss', [x1 - 0.026, F + 1.05, z], [0.006, 1.15, step - 0.06], { color: '#b3c0bd', omit: 'XyYzZ' })
  }
  for (let i = 0; i <= n; i++) b.box('paint', [x1 - 0.03, F + 1.2, a + i * step], [0.06, 2.4, 0.06], { color: INK, omit: 'Xy' })
  for (const y of [0.05, 2.4]) b.box('paint', [x1 - 0.03, F + y, (a + c) / 2], [0.06, 0.09, c - a], { color: INK, omit: 'XzZ' })
  s.signs.sign([x1 - 0.03, F + 1.95, 138.2], FACE.w, 0.6, 0.2, plate(['OFFICES']), 220)
  skirting(b, h.x0, h.x1, z1, h.z1, F, [['n', h.x0, h.x1], ['w', 136.15, 137.45], ['e', a, c]], SKIRT, 0.12)
  skirting(b, X0, x1, z0, z1, F, [['n', X0, x1], ['w', z0, z1], ['s', h.x0, h.x1]], SKIRT, 0.12)
  s.soft.room(X0, x1, z0, z1, F, top, { width: 0.6, open: 'nw' })
  s.soft.room(h.x0, h.x1, z1, h.z1, F, top, { width: 0.6, open: 'n' })
  // The plate stands on the left of the door as you face it.
  const d = way('a103')
  s.signs.sign([h.x0 + 0.012, F + 1.95, d.p[2] + 1.12], FACE.e, 0.72, 0.36, doorPlate('A 103', 'LECTURE THEATRE', 60), 300)
}

export interface FirstPlan {
  /** Gallery, both corridors and the lift lobby. */
  floor: Space
  theatre: Space
  coreSpace: Space
  seats: SeatSpot[]
  deskSeats: SeatSpot[]
}

export function buildFirst(): FirstPlan {
  const s = new Space(2048, 256), theatre = new Space(1024, 256), coreSpace = new Space(512, 256)
  const seats = gallery(s)
  failures(s)
  lifts(s)
  const deskSeats = lectureTheatre(theatre, way('a103'), HALL)
  core(coreSpace, 1, { east: [128.4, 134.6] })
  // Sun comes in over the balustrade and nowhere else.
  const [lo, hi] = [F - 0.2, F + 3.84]
  s.shade.alongX(-59.68, 100, 158.7, lo, hi)
  s.shade.alongX(-38.86, 100, G.z0, lo, hi)
  s.shade.alongX(-38.86, G.z1, 158.7, lo, hi)
  s.shade.alongZ(158.6, -59.7, -38.8, lo, hi)
  s.shade.top(hi, -59.7, -38.8, 100, 158.6)
  return { floor: s, theatre, coreSpace, seats, deskSeats }
}

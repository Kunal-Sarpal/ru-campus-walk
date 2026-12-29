/** What levels 3 to 5 share: corridor, core lobby, landing and the glazed rooms along the grey corridors. */
import type { Batch } from '../../kit'
import type { P3 } from '../../types'
import { BRAND, fill, line, plate, type Draw } from './sheet'
import { FACE, INK, ceiling, floor, panels, skirting, strip, wallX, wallZ, windowWall, type Bay, type Gap, type Space } from './space'
import { CREAM, E0, E1, HALL_E, HALL_W, WE, WW, shutOut } from './studios'
import { BAND, HALL, PALE, ROOM, SLATE, band, brightEnd, dashes, directory, downlights, paneX, ribs } from './upperKit'

export const S = 148.15
/** The open landing between the rooms on the east side. */
export const LAND = [122.15, 133.85] as const
const X1 = E1 - 0.2

export const doorway = (at: number, w = 1.3): Gap => ({ at, w, h: 2.35 })
/** Window from the corridor into a room, clear of the darker lower wall. */
export const lookIn = (at: number, w = 1.2): Gap => ({ at, w, h: 1.35, sill: BAND + 0.04, fill: 'open' })

export interface Hall {
  /** Inner face of the north end. */
  north: number
  floor: string
  wall: string
  /** Two-tone grey walls and round lights, as on levels 4 and 5. */
  grey?: boolean
  east: Gap[]
  west?: Gap[]
  /** The landing opposite the lift: open all along, a room behind a wall, or shut off. */
  land: 'open' | 'nook' | 'shut'
  bays?: Bay[]
  /** Colours of the landing's end walls towards the rooms north and south of it. */
  ends?: readonly [north: string, south: string]
  /** A way out in the north end. */
  exit?: { at: number; w: number; h: number }
}

export function hall(s: Space, F: number, o: Hall) {
  const { b } = s, top = F + HALL, N = o.north, [L0, L1] = LAND, grey = o.grey, foot = grey ? '#3c3f42' : '#7d8084', rooms = grey ? PALE : CREAM
  const [endN, endS] = o.ends ?? [rooms, rooms], west = o.west ?? []
  floor(b, WW, WE, o.exit ? N - 0.45 : N - 0.15, S + 0.15, F, 'granite', o.floor)
  floor(b, -52, WW, 125.8, 135, F, 'granite', o.floor)
  ceiling(s, WW, WE, N - 0.15, S + 0.15, top)
  ceiling(s, -52, WW, 125.8, 135, top)
  dashes(b, -45.8, N + 0.1, S - 0.1, F)
  if (grey) for (let z = N + 1.4; z < S - 0.6; z += 2.9) {
    downlights(b, [-45.8], [z], top)
    s.soft.patch(-45.8, F + 0.013, z, 2.3, 2.7, [1.16, 1.15, 1.12])
  } else for (const z of [111.6, 114.9, 118.2, 121.5, 137.5, 140.8, 144.1, 147]) strip(b, [-45.8, top - 0.05, z], 1.5, true, 0.14)
  panels(b, [-50, -47.4], [127.4, 132.4], top, 1.15, 0.28)
  wallZ(b, N - 0.075, WW, WE, F, HALL, { color: o.wall, gaps: o.exit ? [{ ...o.exit, fill: 'open' }] : [] })
  wallZ(b, S + 0.075, WW, WE, F, HALL, { inner: o.wall })
  const end = o.land === 'shut' ? L1 : L0
  wallX(b, WE, N, end, F, HALL, { color: rooms, inner: o.wall, gaps: o.east.filter((g) => g.at < 126) })
  wallX(b, WE, L1, S, F, HALL, { color: rooms, inner: o.wall, gaps: o.east.filter((g) => g.at > 126) })
  wallX(b, WW, N, 125.9, F, HALL, { color: o.wall, inner: rooms, gaps: west.filter((g) => g.at < 126) })
  wallX(b, WW, 134.9, S, F, HALL, { color: o.wall, inner: rooms, gaps: west.filter((g) => g.at > 126) })
  // Rooms are taller than the corridor: carry its walls up to their ceilings on the room side.
  for (const [x, a, c] of [[WE + 0.04, N, S], [WW - 0.04, N, 125.9], [WW - 0.04, 134.9, S]] as const) b.box('plaster', [x, F + HALL + 0.1, (a + c) / 2], [0.07, 0.2, c - a], { color: rooms, omit: 'yYzZ' })
  wallZ(b, 125.9, -52, WW + 0.075, F, HALL, { t: 0.2, color: o.wall })
  wallZ(b, 134.9, -52, WW + 0.075, F, HALL, { t: 0.2, inner: o.wall, color: rooms })
  // The landing's own ends also close the rooms beside it, up to their higher ceilings.
  if (o.land !== 'shut') wallZ(b, 122.075, WE - 0.075, E1, F, ROOM + 0.05, { color: grey ? PALE : o.wall, inner: endN })
  wallZ(b, 133.925, WE - 0.075, E1, F, ROOM + 0.05, { color: endS, inner: grey ? PALE : o.wall })
  if (o.land !== 'shut') {
    floor(b, WE, E1, L0 - 0.05, L1 + 0.05, F, 'granite', o.floor)
    ceiling(s, WE, E1, L0 - 0.05, L1 + 0.05, top)
    panels(b, [-43.2, -40.4, -37.6, -34.8], [127.4, 132.4], top, 1.15, 0.28)
    windowWall(s, 'e', L0, L1, F, HALL, o.bays ?? [], { color: grey ? PALE : o.wall })
    skirting(b, E0, X1, L0, L1, F, o.land === 'open' ? [['w', L0, L1]] : [['w', L0, 125.85]], foot)
    s.soft.room(E0, X1, L0, L1, F, top, { width: 0.6, open: o.land === 'open' ? 'w' : '' })
  }
  // Skirting and the darker lower wall, broken at every way through.
  const cut = (side: 'e' | 'w', gaps: Gap[]) => gaps.filter((g) => !g.sill).map((g) => [side, g.at - g.w / 2, g.at + g.w / 2] as const)
  const cuts = [...cut('e', o.east), ...cut('w', west)], out = o.exit ? [['n', o.exit.at - o.exit.w / 2, o.exit.at + o.exit.w / 2] as const] : []
  skirting(b, HALL_W, HALL_E, N, end, F, [...out, ['s', HALL_W, HALL_E], ...cuts, ['w', 126, 134.8]], foot)
  skirting(b, HALL_W, HALL_E, o.land === 'shut' ? 134.8 : 135, S, F, [['n', HALL_W, HALL_E], ...cuts], foot)
  if (grey) {
    const at = (side: 'e' | 'w') => cuts.filter((c) => c[0] === side).map((c) => [c[1], c[2]] as const)
    band(b, HALL_W, 'e', N, 126, F, at('w'))
    band(b, HALL_W, 'e', 134.8, S, F, at('w'))
    band(b, HALL_E, 'w', N, end, F, at('e'))
    band(b, HALL_E, 'w', L1, S, F, at('e'))
    // The same on the classroom side of those walls.
    band(b, E0, 'e', 108, 122, F, at('e'), SLATE, 0.68)
    band(b, E0, 'e', 134, 146, F, at('e'), SLATE, 0.68)
    for (const z of [126, 134.8]) b.box('paint', [-49.55, F + BAND / 2, z + (z < 130 ? 0.005 : -0.005)], [4.9, BAND, 0.01], { color: SLATE, omit: z < 130 ? 'zyxX' : 'ZyxX' })
  }
  for (const g of [...o.east, ...west]) if (g.sill && g.w < 3) paneX(b, west.includes(g) ? WW : WE, g.at, g.w, F + g.sill, F + g.sill + g.h)
  s.soft.room(HALL_W, HALL_E, N, end, F, top, { width: 0.55, open: 's' })
  s.soft.room(HALL_W, HALL_E, 135, S, F, top, { width: 0.55, open: 'n' })
  s.soft.room(-52, HALL_W, 126, 134.8, F, top, { width: 0.6, open: 'ew' })
  shutOut(s, F)
}

/** Glass-fronted room beside the corridor's west wall, with sliding leaves that stay shut. */
export function glassRoom(s: Space, F: number, z0: number, z1: number, draw: Draw, wood = '#e9e4da') {
  const { b } = s, x0 = WW - 3.3, zc = (z0 + z1) / 2, len = z1 - z0, top = F + 2.95, h = 2.55
  floor(b, x0 - 0.1, WW, z0 - 0.1, z1 + 0.1, F, 'fabric', '#6b6f73')
  wallX(b, x0 - 0.075, z0 - 0.15, z1 + 0.15, F, HALL, { color: PALE })
  wallZ(b, z0 - 0.075, x0, WW - 0.075, F, HALL, { color: PALE })
  wallZ(b, z1 + 0.075, x0, WW - 0.075, F, HALL, { inner: PALE })
  ceiling(s, x0, WW - 0.075, z0, z1, top)
  // Front: slim dark frames, two broad leaves with bar handles.
  const n = Math.round(len / 1.3), w = len / n
  b.quad('clearGlass', [[WW, F + 0.06, z1], [WW, F + 0.06, z0], [WW, F + h, z0], [WW, F + h, z1]])
  b.collider([WW, F + h / 2, zc], [0.12, h, len])
  for (const y of [0.04, h]) b.box('paint', [WW, F + y, zc], [0.13, 0.08, len], { color: INK, omit: 'zZ' })
  for (let i = 0; i <= n; i++) b.box('paint', [WW, F + h / 2, z0 + 0.03 + i * (w - 0.06 / n)], [0.08, h, 0.06], { color: INK, omit: 'yY' })
  for (const k of [-1, 1]) b.tube('chrome', [WW + 0.09, F + 0.8, z0 + w * Math.floor(n / 2) + k * 0.12], [WW + 0.09, F + 1.4, z0 + w * Math.floor(n / 2) + k * 0.12], 0.014, { seg: 6 })
  // A long table with chairs, a board on the back wall.
  b.box('gloss', [x0 + 1.6, F + 0.73, zc], [1.15, 0.04, len - 2.6], { color: wood })
  for (const z of [z0 + 1.7, zc, z1 - 1.7]) b.box('paint', [x0 + 1.6, F + 0.36, z], [0.7, 0.71, 0.06], { color: '#8b9197', omit: 'yY' })
  const seats = Math.floor((len - 2.8) / 0.85)
  for (let i = 0; i < seats; i++) for (const k of [-1, 1]) {
    const z = zc + (i - (seats - 1) / 2) * 0.85, x = x0 + 1.6 + k * 0.85
    b.box('gloss', [x, F + 0.46, z], [0.42, 0.05, 0.44], { color: '#3f4449' })
    b.box('gloss', [x + k * 0.2, F + 0.74, z], [0.035, 0.38, 0.42], { rot: [0, 0, -k * 0.13], color: '#3f4449' })
    b.box('paint', [x, F + 0.24, z], [0.05, 0.42, 0.05], { color: '#25282b', omit: 'yY' })
    b.box('paint', [x, F + 0.05, z], [0.46, 0.04, 0.46], { color: '#25282b', omit: 'y' })
  }
  b.box('paint', [x0 + 0.012, F + 1.7, zc], [0.024, 1.3, 3], { color: '#f8f9f9', omit: 'x' })
  s.signs.sign([x0 + 0.028, F + 1.7, zc], FACE.e, 2.8, 1.15, draw, 110)
  downlights(b, [x0 + 1.6], [z0 + 1.2, zc, z1 - 1.2], top)
  s.soft.patch(x0 + 1.6, F + 0.013, zc, 3, len - 0.8, 0.6, 0.9)
}

/** The dark glass screen with both doors open, between the lift lobby and the corridor north of it. */
export function glassScreen(s: Space, F: number, z: number) {
  const { b } = s, w = HALL_E - HALL_W, m = (HALL_E + HALL_W) / 2, way = 1.72, side = (w - way) / 2, h = 2.35
  b.at([m, F, z], 0, () => {
    for (const k of [-1, 1]) {
      const x = k * (way / 2 + side / 2)
      b.quad('clearGlass', [[x - side / 2, 0.06, 0], [x + side / 2, 0.06, 0], [x + side / 2, h, 0], [x - side / 2, h, 0]])
      b.box('paint', [k * (way / 2 + 0.03), h / 2, 0], [0.06, h, 0.1], { color: INK, omit: 'yY' })
      b.box('paint', [x, 0.05, 0], [side, 0.1, 0.08], { color: INK, omit: 'xX' })
      b.collider([x + k * 0.01, HALL / 2, 0], [side, HALL, 0.1])
    }
    b.quad('clearGlass', [[-w / 2, h, 0], [w / 2, h, 0], [w / 2, HALL, 0], [-w / 2, HALL, 0]])
    b.box('paint', [0, h, 0], [w, 0.08, 0.1], { color: INK, omit: 'xX' })
    b.box('paint', [0, HALL - 0.03, 0], [w, 0.06, 0.1], { color: INK, omit: 'xXY' })
    b.collider([0, (h + HALL) / 2, 0], [w, HALL - h, 0.1])
  })
}

const STROKES: Record<string, readonly (readonly [number, number, number, number])[]> = {
  D: [[0, 0, 0, 1], [0, 1, 0.76, 1], [0.76, 1, 1, 0.8], [1, 0.8, 1, 0.2], [1, 0.2, 0.76, 0], [0.76, 0, 0, 0]],
  A: [[0, 0, 0.52, 1], [0.52, 1, 1, 1], [1, 1, 1, 0], [0.26, 0.32, 1, 0.32]],
  T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]],
  C: [[1, 1, 0.2, 1], [0.2, 1, 0, 0.8], [0, 0.8, 0, 0.2], [0, 0.2, 0.2, 0], [0.2, 0, 1, 0]],
  R: [[0, 0, 0, 1], [0, 1, 0.82, 1], [0.82, 1, 1, 0.84], [1, 0.84, 1, 0.56], [1, 0.56, 0.82, 0.42], [0.82, 0.42, 0, 0.42], [0.5, 0.42, 1, 0]],
  O: [[0.2, 0, 0, 0.2], [0, 0.2, 0, 0.8], [0, 0.8, 0.2, 1], [0.2, 1, 0.8, 1], [0.8, 1, 1, 0.8], [1, 0.8, 1, 0.2], [1, 0.2, 0.8, 0], [0.8, 0, 0.2, 0]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
}
/** Solid block letters standing off a wall: middle of the word's foot, the way they face, and letter size. */
export function blockLetters(b: Batch, word: string, p: P3, ry: number, w: number, h: number, pitch: number, color: string) {
  const t = h * 0.17
  b.at(p, ry, () => [...word].forEach((c, i) => {
    const x0 = (i - (word.length - 1) / 2) * pitch - (w - t) / 2
    for (const [a, e, c1, d] of STROKES[c]) {
      const [px, py, qx, qy] = [x0 + a * (w - t), t / 2 + e * (h - t), x0 + c1 * (w - t), t / 2 + d * (h - t)]
      b.box('gloss', [(px + qx) / 2, (py + qy) / 2, 0.04], [Math.hypot(qx - px, qy - py) + t * (a === c1 || e === d ? 1 : 0.55), t, 0.08], { rot: [0, 0, Math.atan2(qy - py, qx - px)], color, omit: 'z' })
    }
  }))
}

/** The wall straight ahead of the lift on level 4: black letters on ribs, and the board that names the floor. */
export function letterWall(s: Space, F: number) {
  const { b } = s, z0 = LAND[0] + 3.7, z1 = LAND[1], zc = 130.2, x = HALL_E, h = 1.35
  wallX(b, WE, z0, z1, F, HALL, { color: PALE, inner: '#969894' })
  b.box('paint', [WE, F + HALL / 2, z0 - 0.006], [0.15, HALL, 0.012], { color: '#969894', omit: 'Zy' })
  b.box('paint', [x - 0.004, F + HALL / 2, z1 + 0.07], [0.008, HALL, 0.17], { color: '#969894', omit: 'XyY' })
  ribs(b, x, 'w', z0, z1 + 0.15, F + 0.1, F + h, '#d2c4b8', 0.1)
  b.box('paint', [x - 0.03, F + 0.05, (z0 + z1) / 2], [0.06, 0.1, z1 - z0], { color: '#3c3f42', omit: 'Xy' })
  blockLetters(b, 'DATACRON', [x - 0.04, F + 0.45, zc], FACE.w, 0.55, 0.58, 0.68, '#101113')
  b.box('gloss', [x - 0.015, F + 2.2, zc], [0.03, 1.3, 3], { color: '#fbfaf7', omit: 'X' })
  s.signs.sign([x - 0.034, F + 2.2, zc], FACE.w, 2.98, 1.28, (g, w, hh) => {
    fill(g, w, hh, '#fbfaf7')
    g.strokeStyle = BRAND
    g.lineWidth = hh * 0.018
    const [m, r] = [hh * 0.09, hh * 0.13]
    g.beginPath()
    g.moveTo(m + r, m)
    g.arcTo(w - m, m, w - m, hh - m, r)
    g.arcTo(w - m, hh - m, m, hh - m, r)
    g.arcTo(m, hh - m, m, m, r)
    g.arcTo(m, m, w - m, m, r)
    g.closePath()
    g.stroke()
    line(g, 'FOURTH FLOOR', w / 2, hh * 0.44, hh * 0.15, { weight: 600, color: '#26292d', max: w * 0.82 })
    line(g, 'Rishihood University', w / 2, hh * 0.68, hh * 0.08, { weight: 500, color: '#8a4248' })
  }, 220)
  s.signs.sign([x - 0.012, F + 2.1, 132.85], FACE.w, 1.45, 0.98, directory([['A 409', '←'], ['Terrace garden', '←'], ['Student lounge', '→'], ['Robotics lab', '→']]), 200)
  s.soft.glow([x - 0.05, F + 1.7, zc], [-1, 0], 6, 2.8, [1.18, 1.16, 1.12], 1)
}

/** Name plate beside an open door in the corridor. */
export const nameplate = (s: Space, F: number, z: number, side: 'e' | 'w', text: string[], bg = BRAND) =>
  s.signs.sign([side === 'e' ? HALL_E - 0.014 : HALL_W + 0.014, F + 1.65, z], side === 'e' ? FACE.w : FACE.e, 0.5, 0.32, plate(text, { sub: 1, bg }), 300)
export { brightEnd }

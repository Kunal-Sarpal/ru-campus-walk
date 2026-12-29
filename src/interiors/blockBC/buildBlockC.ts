/** Block C: reception with its lounge, corridor and orange pinboard room on level 0, galleries to the bridges on levels 2 and 3. */
import { Batch, putProp, rng, slab, wall } from '../../kit'
import { BLOCK_C, inner } from '../../world/buildings'
import { INNER_DOORS } from '../../world/rooms'
import type { P2, P3 } from '../../types'
import { Atlas, decal, starLines, text, type Cells } from './atlas'
import { buildCore, coreCells, type CoreDoor } from './core'
import { campusPainting } from './campusArt'
import { curvedSofa, lowTable, magazines, timberLeaf, type Furniture } from './furniture'
import { buildOrangeRoom } from './orangeRoom'
import { C, SLAB, Y, blindWindow, lining, onWall, patch, shutDoor, skirting, slats, soffit } from './shared'
import { CEILING } from './sizes'

const E = inner(BLOCK_C)
/** Reception's east wall, its north wall, the corridor's north wall and the orange room's front wall. */
const EAST = BLOCK_C.core.x0 - 0.2, NORTH = 97, HALL = 93.2, FRONT = 8
const way = (id: string) => INNER_DOORS.find((d) => d.id === id)!, FROSTED = way('frosted-doors'), ORANGE = way('orange-door')
/** The upstairs gallery: a south walk to the stairs and a short leg north. */
const GALLERY = { x0: -2.6, x1: 1, z0: 97, z1: 106.2 }
export const BLOCK_C_ROOMS = { ...E, EAST, NORTH, HALL, FRONT, GALLERY }
const Y0 = Y[0], RED = '#c3202e'
const W = Math.PI / 2, S = Math.PI, FACE_W = -Math.PI / 2

const FLOORS = [['0', 'Reception'], ['1', 'Closed'], ['2', 'Bridge to Block B'], ['3', 'Bridge to Block B']] as const
const DOORS: CoreDoor[] = [
  { level: 0, z: 104.2, width: 2, height: 2.4, open: true },
  { level: 1, z: 108, width: 2, height: 2.1, open: false },
  { level: 2, z: 108, width: 1.8, height: 2.4, open: true },
  { level: 3, z: 108, width: 1.8, height: 2.4, open: true },
]
const plate = (name: string): Cells[string] => [230, 46, text([name], { color: '#ffffff', background: '#a81f2d', weight: 600, pad: 0.14 })]
/** Black and white pattern sheet, as a design class would pin up. */
const sheet = (k: number): Cells[string] => [110, 110, (g, w, h) => {
  g.fillStyle = '#f6f4ee'
  g.fillRect(-4, -4, w + 8, h + 8)
  g.fillStyle = '#1d1e20'
  const n = 6, s = w / n
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const [x, y] = [i * s, j * s]
    g.beginPath()
    if (k === 0) { if ((i + j) % 2) g.arc(x + s / 2, y + s / 2, s * 0.42, 0, 7) }
    else if (k === 1) { g.moveTo(x, y); g.lineTo(x + s, y + ((i + j) % 2 ? s : 0)); g.lineTo(x, y + s) }
    else g.rect(x + ((i * j) % 3) * 2, y + 2, s * (0.25 + ((i + j) % 4) * 0.17), s - 4)
    g.fill()
  }
}]

/** Loose abstract for the corridor's frames. */
const abstract = (k: number): Cells[string] => [128, 170, (g, w, h) => {
  const inks = [['#e8b83a', '#c8442f', '#2d5f56', '#223a55'], ['#d9d2c0', '#7a3b33', '#c98a3d', '#3b4a45'], ['#efe6d2', '#3f6f8c', '#d0573c', '#e3b04b']][k], r = rng(k * 7 + 3)
  g.fillStyle = inks[0]
  g.fillRect(-4, -4, w + 8, h + 8)
  for (let i = 0; i < 9; i++) {
    g.fillStyle = inks[1 + (i % 3)]
    g.globalAlpha = 0.85
    g.fillRect(r() * w * 0.75, r() * h * 0.8, w * (0.12 + r() * 0.3), h * (0.08 + r() * 0.24))
  }
  g.globalAlpha = 1
}]
/** Etched lattice on the glass doors: pale frost under grey lines, clear above a slanting edge. */
const frost: Cells[string] = [190, 281, (g, w, h) => {
  g.beginPath()
  g.moveTo(-4, 26); g.lineTo(w + 4, 4); g.lineTo(w + 4, h + 4); g.lineTo(-4, h + 4)
  g.closePath()
  g.clip()
  g.fillStyle = 'rgba(226,233,232,.8)'
  g.fillRect(-4, -4, w + 8, h + 8)
  g.strokeStyle = 'rgba(128,140,142,.8)'
  g.lineWidth = 1.6
  const s = 58
  for (let y = -s; y < h + s; y += s) for (let x = -s; x < w + s; x += s) for (const turn of [0.2, 0.2 + Math.PI / 4]) for (const R of [0.62, 0.5]) {
    g.beginPath()
    for (let i = 0; i < 4; i++) g[i ? 'lineTo' : 'moveTo'](x + Math.cos(turn + (i * Math.PI) / 2) * s * R, y + Math.sin(turn + (i * Math.PI) / 2) * s * R)
    g.closePath()
    g.stroke()
  }
}]
const push: Cells[string] = [80, 230, (g, w, h) => {
  g.fillStyle = '#d42438'
  g.fillRect(-4, -4, w + 8, h + 8)
  g.strokeStyle = 'rgba(255,255,255,.7)'
  g.lineWidth = 2
  g.strokeRect(5, 5, w - 10, h - 10)
  text(['P', 'U', 'S', 'H'], { color: '#ffffff', weight: 800, sizes: [1, 1, 1, 1], pad: 0.12 })(g, w, h)
}]

export const NAMES = {
  0: { academic: 'Office of Academic Affairs', av: 'AV Room', admissions: 'Admissions Office', it: 'IT Office' },
  2: { seminar: 'Seminar Hall', faculty: 'Faculty Room', meeting: 'Meeting Room' },
  3: { class: 'Classroom', tutorial: 'Tutorial Room', project: 'Project Room' },
} as const
export const blockCAtlas = new Atlas(1024, 2048, {
  ...coreCells('c', FLOORS),
  impact: [810, 272, (g, w, h) => {
    starLines('#d98d90', '#fbf8f4', 64)(g, w, h)
    text(['education for impact'], { color: RED, weight: 600, italic: true, pad: 0.16 })(g, w, h)
  }],
  stars: [500, 281, starLines('#d98d90', '#fbf8f4', 57)],
  painting: [980, 320, campusPainting],
  frost, push,
  abstract0: abstract(0), abstract1: abstract(1), abstract2: abstract(2),
  lesson: [400, 236, (g, w, h) => {
    g.fillStyle = '#f7f8f6'
    g.fillRect(-4, -4, w + 8, h + 8)
    text(['Notice. Ask. Try. Learn.', 'What would you change on this campus?'], { color: '#28343c', sizes: [1, 0.5], pad: 0.12 })(g, w, h * 0.62)
    g.strokeStyle = RED
    g.lineWidth = 5
    for (let i = 0; i < 4; i++) {
      g.beginPath()
      g.arc(w * (0.2 + i * 0.2), h * 0.77, 22, 0, 7)
      if (i < 3) { g.moveTo(w * (0.2 + i * 0.2) + 26, h * 0.77); g.lineTo(w * (0.4 + i * 0.2) - 26, h * 0.77) }
      g.stroke()
    }
  }],
  sheet0: sheet(0), sheet1: sheet(1), sheet2: sheet(2),
  ...Object.fromEntries(Object.values(NAMES).flatMap((n) => Object.entries(n)).map(([k, name]) => [k, plate(name)])),
})
const A = blockCAtlas

/** A wall of closed doors, each with its name above. */
interface Way { from: P2; to: P2; y: number; doors: readonly (readonly [at: number, name: string])[]; color?: string }
function namedDoors(b: Batch, art: Batch, o: Way) {
  const dx = o.to[0] - o.from[0], dz = o.to[1] - o.from[1], n = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx)
  onWall(b, o.from, o.to, o.y, () => {
    let done = 0
    for (const [at] of o.doors) {
      shutDoor(b, at, 0, { w: 1, h: 2.1, color: o.color ?? '#8a9095', glazed: true, frame: '#5a6066' })
      skirting(b, done, at - 0.57)
      done = at + 0.57
    }
    skirting(b, done, n)
  })
  for (const [at, name] of o.doors) {
    decal(art, A, name, [o.from[0] + (dx / n) * at + Math.sin(ry) * 0.02, o.y + 2.36, o.from[1] + (dz / n) * at + Math.cos(ry) * 0.02], ry, 1.1, 0.22)
  }
}

/** Linings, partitions, floor and ceiling of level 0, with its windows. */
function groundWalls(b: Batch, day: Batch) {
  const y = Y0, h = CEILING[0] - y, color = C.white, main = BLOCK_C.doors[0]
  lining(b, { from: [E.x0, E.z1 - 0.025], to: [EAST, E.z1 - 0.025], y, height: h, color, openings: [{ at: main.p[0] - E.x0, width: main.width + 0.1, height: main.height + 0.05 }] })
  lining(b, { from: [E.x1, E.z0 + 0.025], to: [E.x0, E.z0 + 0.025], y, height: h, color })
  lining(b, { from: [E.x0 + 0.025, E.z0], to: [E.x0 + 0.025, E.z1], y, height: h, color })
  lining(b, { from: [E.x1 - 0.025, BLOCK_C.core.z0], to: [E.x1 - 0.025, E.z0], y, height: h, color })
  // Reception | corridor, corridor | orange room, orange room | void, reception | void.
  wall(b, { from: [E.x0, NORTH - 0.1], to: [E.x1, NORTH - 0.1], y, height: h, color, openings: [{ at: FROSTED.p[0] - E.x0, width: FROSTED.width, height: FROSTED.height, fill: 'open' }] })
  wall(b, { from: [E.x0, HALL - 0.1], to: [E.x1, HALL - 0.1], y, height: h, color, openings: [{ at: ORANGE.p[0] - E.x0, width: ORANGE.width, height: ORANGE.height, fill: 'open' }] })
  wall(b, { from: [FRONT + 0.1, HALL - 0.2], to: [FRONT + 0.1, E.z0], y, height: h, color })
  wall(b, { from: [EAST + 0.1, NORTH], to: [EAST + 0.1, BLOCK_C.core.z0], y, height: h, color })
  soffit(b, 'plaster', [E.x0, E.x1], [E.z0, E.z1], CEILING[0], C.white)
  slab(b, { x: [E.x0, EAST + 0.1], z: [NORTH - 0.2, E.z1], y, thickness: 0.3, material: 'marble', color: '#dfc7a8' })
  slab(b, { x: [E.x0, E.x1], z: [E.z0, NORTH - 0.2], y, thickness: 0.3, material: 'granite' })
  const windows = (from: P2, to: P2, list: readonly (readonly [number, number])[], sill = 0.35, high = 2.5) => onWall(b, from, to, y, () => {
    day.at([from[0], y, from[1]], Math.atan2(-(to[1] - from[1]), to[0] - from[0]), () => { for (const [at, w] of list) blindWindow(b, day, at, sill, w, high, { transom: 0.9 }) })
  })
  // Reception: south either side of the door, and west. Corridor ends.
  const s = (x: number) => E.x1 - x
  windows([E.x1, E.z1 - 0.05], [E.x0, E.z1 - 0.05], [[s(9), 3.8], [s(1.2), 3.6], [s(-3.1), 3.4]])
  windows([E.x0 + 0.05, E.z1], [E.x0 + 0.05, E.z0], [[3.4, 3.6], [8.6, 3.6], [E.z1 - 95, 2]])
  windows([E.x1 - 0.05, E.z0], [E.x1 - 0.05, E.z1], [[95 - E.z0, 2]])
}

/** Middle of the reception desk and of the painted campus, along the north wall. */
const DESK = 6.75, PICTURE = 0.35
function reception(b: Batch, art: Batch, f: Furniture) {
  const y = Y0, top = CEILING[0]
  // Dark inlays scattered in the polished floor, as in the photo.
  for (const [x, z, long] of [[-3, 100.6, 1], [-0.6, 103, 0], [1.4, 105.6, 1], [3.2, 102, 0], [5.6, 104.2, 1], [8, 101.6, 0], [9.6, 104.8, 1], [-2.4, 107, 0], [6.8, 107.4, 0]] as const) {
    patch(b, 'granite', long ? [x - 0.45, x + 0.45] : [x - 0.06, x + 0.06], long ? [z - 0.06, z + 0.06] : [z - 0.45, z + 0.45], y + 0.003, '#3a2c26')
  }
  // North wall: slats, with the painted campus over the lounge and a panel of red star lines behind the desk.
  onWall(b, [E.x0, NORTH], [EAST, NORTH], y, () => {
    const at = (x: number) => x - E.x0
    slats(b, at(-2.55), at(EAST), 0, 3.1)
    slats(b, 0, at(-4.65), 0, 3.1)
    for (const s of [-1, 1]) b.box('timber', [at(-3.6) + s * 0.97, 1.24, 0.05], [0.14, 2.48, 0.12], { color: '#cf9c66', omit: 'zy' })
    b.box('timber', [at(-3.6), 2.46, 0.05], [1.8, 0.12, 0.12], { color: '#cf9c66', omit: 'zxX' })
    b.box('paint', [at(DESK), 1.72, 0.07], [5.4, 1.52, 0.02], { color: '#fbf8f4', omit: 'z' })
    b.box('paint', [at(PICTURE), 1.78, 0.07], [4.7, 1.55, 0.02], { color: '#f4f5f0', omit: 'z' })
  })
  for (const i of [0, 1]) decal(art, A, 'stars', [DESK + (i - 0.5) * 2.67, y + 1.72, NORTH + 0.085], 0, 2.63, 1.48)
  decal(art, A, 'painting', [PICTURE, y + 1.78, NORTH + 0.085], 0, 4.62, 1.525)
  // East wall: slats, the motto, and the way to stairs and lift in a timber frame.
  onWall(b, [EAST, NORTH], [EAST, E.z1], y, (n) => {
    const at = (z: number) => z - NORTH
    slats(b, 0, at(103.05), 0, 3.1)
    slats(b, at(105.35), at(106.4), 0, 3.1)
    for (const s of [-1, 1]) b.box('timber', [at(104.2) + s * 1.08, 1.26, 0.06], [0.16, 2.52, 0.16], { color: '#cf9c66', omit: 'zy' })
    b.box('timber', [at(104.2), 2.48, 0.06], [2, 0.16, 0.16], { color: '#cf9c66', omit: 'zxX' })
    b.box('paint', [at(100.1), 1.72, 0.07], [4.7, 1.62, 0.02], { color: '#fbf8f4', omit: 'z' })
    skirting(b, at(106.4), n)
  })
  decal(art, A, 'impact', [EAST - 0.085, y + 1.72, 100.1], FACE_W, 4.62, 1.556)

  // The desk: a low white counter with a red slanted front and a floating red shelf.
  const front = 100, back = 99.2, X = DESK - 4.75
  b.box('paint', [X + 4.75, y + 0.39, (front + back) / 2], [5.5, 0.78, front - back], { color: '#f7f5f1', collide: true, omit: 'y' })
  b.box('paint', [X + 4.75, y + 0.04, front + 0.002], [5.4, 0.08, 0.01], { color: '#55585c', omit: 'z' })
  b.box('paint', [X + 4.75, y + 0.8, (front + back) / 2 + 0.03], [5.6, 0.05, front - back + 0.1], { color: '#ffffff' })
  const red = (x0: number, x1: number, x2: number, x3: number, y0: number, y1: number, z: number) => b.quad('gloss', [[X + x0, y + y0, z], [X + x1, y + y0, z], [X + x2, y + y1, z], [X + x3, y + y1, z]], { color: RED })
  red(3.1, 5.5, 6.7, 3.1, 0.24, 1.04, front + 0.09)
  b.quad('gloss', [[X + 3.1, y + 1.04, front + 0.09], [X + 6.7, y + 1.04, front + 0.09], [X + 6.7, y + 1.04, front - 0.3], [X + 3.1, y + 1.04, front - 0.3]], { color: RED })
  b.quad('gloss', [[X + 5.5, y + 0.24, front + 0.09], [X + 5.5, y + 0.24, front], [X + 6.7, y + 1.04, front], [X + 6.7, y + 1.04, front + 0.09]], { color: '#8f1a26' })
  b.quad('gloss', [[X + 3.1, y + 0.24, front], [X + 3.1, y + 0.24, front + 0.09], [X + 3.1, y + 1.04, front + 0.09], [X + 3.1, y + 1.04, front - 0.3]], { color: '#8f1a26' })
  b.quad('gloss', [[X + 6.7, y + 1.04, front - 0.3], [X + 3.1, y + 1.04, front - 0.3], [X + 3.1, y + 0.8, front - 0.3], [X + 6.7, y + 0.8, front - 0.3]], { color: '#8f1a26' })
  b.box('gloss', [X + 3.7, y + 1.3, front - 0.14], [2.1, 0.07, 0.5], { color: RED })
  for (const x of [X + 2.95, X + 4.4]) b.box('paint', [x, y + 1.05, front - 0.2], [0.06, 0.46, 0.2], { color: '#f7f5f1' })
  for (const x of [X + 3.6, X + 5.9]) {
    putProp(b, 'wheeledChair', [x, y, back - 0.65], S, { color: '#2b2d31' })
    b.box('paint', [x, y + 1.12, back + 0.25], [0.52, 0.32, 0.03], { color: '#1c1e21' })
    b.box('paint', [x, y + 0.9, back + 0.26], [0.05, 0.16, 0.04], { color: '#1c1e21', omit: 'y' })
  }

  // Slatted canopy over the desk, fans and round lights.
  for (let x = DESK - 4.25; x <= DESK + 4.25; x += 0.17) b.box('timber', [x, top - 0.2, 99.4], [0.055, 0.2, 3.2], { color: '#dcb283', omit: 'Y' })
  for (const z of [98.4, 100.4]) b.box('timber', [DESK, top - 0.05, z], [8.6, 0.1, 0.07], { color: '#8f6a48', omit: 'Y' })
  for (const x of [-3.3, -1.1, 1.1, 3.3]) b.box('light', [DESK + x, top - 0.31, 99.4], [0.08, 0.03, 1.2])
  for (const [x, z] of [[-1.6, 102.6], [3.4, 105], [8.4, 104.4], [-2.6, 107.2]] as const) putProp(b, 'ceilingFan', [x, top, z])
  for (const x of [-4.2, -0.2, 3, 6.2, 9.8]) for (const z of [102.2, 106.6]) b.tube('light', [x, top - 0.015, z], [x, top, z], 0.13, { seg: 16, caps: true })

  // Tub chairs by the motto and brochures.
  const tub = (p: P3, h: number, color = '#c4ad8b') => { putProp(b, 'tubChair', p, h, { color }); f.seats.push({ p, h }) }
  tub([10.95, y, 98.6], W + 0.3)
  tub([10.95, y, 100.3], W - 0.2)
  magazines(b, [11.3, y, 102.2])
  // Lounge under the painted campus: curved sofas round a low table, on your right on the way to the glass doors.
  curvedSofa(b, f, [0.35, y, 98.05], S)
  curvedSofa(b, f, [2.5, y, 99.75], W)
  curvedSofa(b, f, [0.2, y, 101.5], 0)
  tub([-1.55, y, 99.8], FACE_W, '#cbbfac')
  lowTable(b, [0.4, y, 99.75], 0.46)
  // More of them by the windows.
  curvedSofa(b, f, [-4.72, y, 104.3], FACE_W)
  curvedSofa(b, f, [-3.2, y, 108.9], 0)
  lowTable(b, [-3.1, y, 106.4], 0.42)
  curvedSofa(b, f, [9.1, y, 108.9], 0)
  curvedSofa(b, f, [11.1, y, 107.1], W)
  lowTable(b, [9.3, y, 107.3], 0.42)
  putProp(b, 'planter', [-4.9, y, 109.2])
  putProp(b, 'planter', [11.3, y, 109.2])
  putProp(b, 'planter', [3.15, y, 97.55])
}

/** One leaf of the frosted doors, standing open into the corridor: hinge point, heading, width. It reaches along local +x. */
function frostedLeaf(b: Batch, art: Batch, hinge: P3, heading: number, w: number, h: number, sign: 1 | -1) {
  b.at(hinge, heading, () => {
    b.quad('clearGlass', [[0, 0.02, 0], [w, 0.02, 0], [w, h, 0], [0, h, 0]])
    for (const yy of [0.05, h - 0.04]) b.box('chrome', [w / 2, yy, 0], [w, 0.09, 0.03])
    for (const s of [-1, 1]) {
      b.tube('chrome', [w - 0.1, 0.72, s * 0.07], [w - 0.1, 1.5, s * 0.07], 0.018, { seg: 8, caps: true })
      for (const up of [0.82, 1.4]) b.tube('chrome', [w - 0.1, up, 0], [w - 0.1, up, s * 0.07], 0.012)
    }
    b.collider([w / 2, h / 2, 0], [w, h, 0.05])
  })
  const at = (x: number, yy: number, z: number): P3 => [hinge[0] + Math.cos(heading) * x + Math.sin(heading) * z, hinge[1] + yy, hinge[2] - Math.sin(heading) * x + Math.cos(heading) * z]
  decal(art, A, 'frost', at(w / 2, 0.83, 0.004), heading, w - 0.01, 1.47)
  if (sign > 0) decal(art, A, 'push', at(w - 0.3, 1.62, 0.012), heading, 0.15, 0.43)
}

function corridor(b: Batch, art: Batch) {
  const y = Y0, top = CEILING[0]
  // North side, seen from the corridor: walk east so the face looks south.
  namedDoors(b, art, { from: [7.6, HALL], to: [E.x1, HALL], y, doors: [[11.4 - 7.6, 'academic'], [16.4 - 7.6, 'av']] })
  onWall(b, [E.x0, HALL], [7.6, HALL], y, (n) => {
    const at = ORANGE.p[0] - E.x0, w = ORANGE.width / 2
    skirting(b, 0, at - w - 0.13)
    skirting(b, at + w + 0.13, n)
    for (const s of [-1, 1]) b.box('timber', [at + s * (w + 0.06), ORANGE.height / 2 + 0.06, 0], [0.14, ORANGE.height + 0.12, 0.28], { color: '#9a6a3c', omit: 'y' })
    b.box('timber', [at, ORANGE.height + 0.05, 0], [ORANGE.width, 0.14, 0.28], { color: '#9a6a3c', omit: 'xX' })
  })
  // Two wood leaves with long steel pulls, standing open into the orange room.
  for (const s of [-1, 1]) timberLeaf(b, [ORANGE.p[0] + s * (ORANGE.width / 2 - 0.04), y, HALL - 0.24], W - s * 0.12, ORANGE.width / 2 - 0.02, ORANGE.height - 0.02, true, '#c4935a')
  // Frosted glass between the lounge and the corridor.
  const glass = FROSTED.width / 2 - 0.02
  frostedLeaf(b, art, [FROSTED.p[0] - FROSTED.width / 2 + 0.03, y, NORTH - 0.16], W - 0.14, glass, FROSTED.height - 0.04, 1)
  frostedLeaf(b, art, [FROSTED.p[0] + FROSTED.width / 2 - 0.03, y, NORTH - 0.16], W + 0.14, glass, FROSTED.height - 0.04, -1)
  // South side: walk west.
  namedDoors(b, art, { from: [E.x1, NORTH - 0.2], to: [-2.6, NORTH - 0.2], y, doors: [[E.x1 - 17.4, 'it'], [E.x1 - 13.4, 'admissions']] })
  for (const x of [-3.6, 0.4, 4.4, 8.4, 12.4, 16.4]) putProp(b, 'tubeLight', [x, top, 95])
  // Small framed abstracts, and benches opposite.
  for (const [i, x] of [-1.6, 0, 1.6, 3.2].entries()) {
    b.box('paint', [x, y + 1.62, HALL + 0.015], [0.62, 0.8, 0.03], { color: '#2b2522', omit: 'z' })
    b.box('paint', [x, y + 1.62, HALL + 0.032], [0.54, 0.72, 0.004], { color: '#f1ede4', omit: 'z' })
    decal(art, A, `abstract${i % 3}`, [x, y + 1.62, HALL + 0.036], 0, 0.39, 0.52)
  }
  for (const x of [1, 6.6]) {
    b.box('timber', [x, y + 0.43, NORTH - 0.46], [1.7, 0.06, 0.4], { color: '#dcb283' })
    for (const s of [-0.7, 0.7]) b.box('paint', [x + s, y + 0.2, NORTH - 0.46], [0.05, 0.4, 0.36], { color: '#3a3f45', omit: 'y' })
    b.collider([x, y + 0.23, NORTH - 0.46], [1.7, 0.46, 0.4])
  }
  putProp(b, 'planter', [-4.9, y, 93.8])
  putProp(b, 'planter', [19.2, y, 93.8])
}

function gallery(b: Batch, art: Batch, day: Batch, level: 2 | 3) {
  const y = Y[level], top = CEILING[level], h = top - y, color = C.white, g = GALLERY
  const link = BLOCK_C.doors.find((d) => d.id === `c-link-${level}`)!
  slab(b, { x: [g.x0 - 0.1, EAST + 0.1], z: [g.z1 - 0.1, E.z1], y, thickness: SLAB, material: 'floorTile' })
  slab(b, { x: [g.x0 - 0.1, g.x1 + 0.1], z: [g.z0 - 0.1, g.z1 - 0.1], y, thickness: SLAB, material: 'floorTile' })
  lining(b, { from: [g.x0 - 0.2, E.z1 - 0.025], to: [EAST, E.z1 - 0.025], y, height: h, color, openings: [{ at: link.p[0] - g.x0 + 0.2, width: link.width + 0.1, height: link.height + 0.05 }] })
  wall(b, { from: [g.x1, g.z1 - 0.1], to: [EAST, g.z1 - 0.1], y, height: h, color })
  wall(b, { from: [g.x0 - 0.1, E.z1], to: [g.x0 - 0.1, g.z0 - 0.2], y, height: h, color })
  wall(b, { from: [g.x1 + 0.1, g.z0 - 0.2], to: [g.x1 + 0.1, g.z1], y, height: h, color })
  wall(b, { from: [g.x0 - 0.2, g.z0 - 0.1], to: [g.x1 + 0.2, g.z0 - 0.1], y, height: h, color })
  soffit(b, 'plaster', [g.x0, EAST], [g.z1, E.z1], top, C.white)
  soffit(b, 'plaster', [g.x0, g.x1], [g.z0, g.z1], top, C.white)
  const [first, second, third] = Object.keys(NAMES[level])
  namedDoors(b, art, { from: [g.x1 + 0.2, g.z1], to: [EAST, g.z1], y, doors: [[2.6, first], [7.8, second]] })
  namedDoors(b, art, { from: [g.x0, E.z1], to: [g.x0, g.z0], y, doors: [[8, third]] })
  onWall(b, [g.x1, g.z0], [g.x1, g.z1], y, (n) => skirting(b, 0, n))
  onWall(b, [g.x0, g.z0], [g.x1, g.z0], y, (n) => {
    shutDoor(b, n / 2, 0, { w: 1, h: 2.2, pair: true, glazed: true, color: '#7a5a43' })
    skirting(b, 0, n / 2 - 1.07)
    skirting(b, n / 2 + 1.07, n)
  })
  // Windows over the court, a coloured band, seats and a pinned board.
  onWall(b, [EAST, E.z1 - 0.05], [g.x0, E.z1 - 0.05], y, () => day.at([EAST, y, E.z1 - 0.05], S, () => { for (const x of [3.6, 8.4]) blindWindow(b, day, EAST - x, 0.35, 3.9, 2.6, { transom: 0.95 }) }))
  onWall(b, [g.x1, g.z0], [g.x1, g.z1], y, () => {
    b.box('fabric', [4.4, 1.6, 0.025], [3.4, 1.2, 0.04], { color: level === 2 ? '#e66d3e' : '#2f63a8', omit: 'z' })
  })
  for (let i = 0; i < 4; i++) decal(art, A, `sheet${(i + level) % 3}`, [g.x1 - 0.05, y + 1.6, g.z0 + 3.1 + i * 0.86], FACE_W, 0.66, 0.66)
  for (const x of [3.6, 8.4]) {
    b.box('timber', [x, y + 0.43, E.z1 - 0.42], [1.8, 0.06, 0.42], { color: '#dcb283' })
    for (const s of [-0.75, 0.75]) b.box('paint', [x + s, y + 0.2, E.z1 - 0.42], [0.05, 0.4, 0.38], { color: '#3a3f45', omit: 'y' })
    b.collider([x, y + 0.23, E.z1 - 0.42], [1.8, 0.46, 0.42])
  }
  putProp(b, 'planter', [1.55, y, E.z1 - 0.45])
  putProp(b, 'planter', [g.x0 + 0.45, y, g.z0 + 0.45])
  for (const x of [2.6, 6, 9.4]) putProp(b, 'tubeLight', [x, top, 108])
  for (const z of [99, 102, 105, 108]) putProp(b, 'panelLight', [-0.8, top, z])
}

export function buildBlockC() {
  const batch = new Batch(), art = new Batch(), day = new Batch()
  const f: Furniture = { chairs: [], shelves: [], seats: [] }
  buildCore(batch, art, A, 'c', BLOCK_C, DOORS)
  groundWalls(batch, day)
  reception(batch, art, f)
  corridor(batch, art)
  buildOrangeRoom(batch, art, day, A, f, { x0: E.x0, x1: FRONT, z0: E.z0, z1: HALL - 0.2, door: ORANGE })
  gallery(batch, art, day, 2)
  gallery(batch, art, day, 3)
  return { batch, art, day, seats: f.seats }
}

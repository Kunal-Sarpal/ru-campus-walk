/** Level 0 apart from the mess: reception, the way to the mess, and the foot of the stairs. */
import { putProp, rng } from '../../kit'
import type { P3 } from '../../types'
import { roomById } from '../../world/rooms'
import { core, levelBoard } from './core'
import { SOUTH, buildMess, type Mess } from './mess'
import type { SeatSpot } from './parts'
import { Soft } from './soft'
import { BRAND, fill, line, plate, type Draw } from './sheet'
import { FACE, INK, LOOK, Space, WHITE, Y, ceiling, framed, shutDoor, skirting, strip, wallX, wallZ } from './space'

const L = roomById('a-lobby'), C = roomById('a-mess-corridor')
const F = Y(0), LOBBY_H = 3.42, HALL_H = 2.95
const WOOD = '#4b3224'
/** Opening from the lobby to the stairs. */
const TO_CORE = [126.15, 127.85] as const

// ---------------------------------------------------------------- pictures

const sky = (g: CanvasRenderingContext2D, w: number, h: number, a: string, b: string) => {
  const k = g.createLinearGradient(0, 0, 0, h)
  k.addColorStop(0, a)
  k.addColorStop(1, b)
  g.fillStyle = k
  g.fillRect(-4, -4, w + 8, h + 8)
}
/** Small drawings of campus places, as stand-ins for the framed photographs. */
const SCENES: Draw[] = [
  (g, w, h) => { sky(g, w, h, '#7fb0dc', '#e9e2cf'); g.fillStyle = '#a5523f'; g.fillRect(w * 0.1, h * 0.3, w * 0.8, h * 0.45); g.fillStyle = '#1f6470'; for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) g.fillRect(w * (0.15 + i * 0.125), h * (0.35 + k * 0.13), w * 0.08, h * 0.08); g.fillStyle = '#9aa24c'; g.fillRect(-4, h * 0.75, w + 8, h * 0.3) },
  (g, w, h) => { sky(g, w, h, '#f0b06a', '#f7e3bd'); g.fillStyle = '#4c5a2c'; g.beginPath(); g.arc(w * 0.5, h * 0.42, w * 0.25, 0, 7); g.arc(w * 0.34, h * 0.5, w * 0.17, 0, 7); g.arc(w * 0.67, h * 0.5, w * 0.18, 0, 7); g.fill(); g.fillStyle = '#5b3b24'; g.fillRect(w * 0.47, h * 0.5, w * 0.06, h * 0.32); g.fillStyle = '#b9a24b'; g.fillRect(-4, h * 0.8, w + 8, h * 0.25) },
  (g, w, h) => { sky(g, w, h, '#4e86bd', '#cfe0ea'); g.fillStyle = '#e6e9ea'; g.fillRect(w * 0.3, h * 0.12, w * 0.018, h * 0.75); ;['#f08a2c', '#ffffff', '#2f8a45'].forEach((c, i) => { g.fillStyle = c; g.fillRect(w * 0.32, h * (0.16 + i * 0.09), w * 0.42, h * 0.09) }); g.fillStyle = '#c2beb9'; g.fillRect(-4, h * 0.82, w + 8, h * 0.2) },
  (g, w, h) => { sky(g, w, h, '#23355a', '#c97f6b'); g.fillStyle = '#e8dcc4'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * (0.2 + i * 0.15), h * 0.7); g.quadraticCurveTo(w * (0.2 + i * 0.15), h * 0.2, w * (0.24 + i * 0.15), h * 0.7); g.fill() } g.fillStyle = '#2b2f36'; g.fillRect(-4, h * 0.7, w + 8, h * 0.32) },
  (g, w, h) => { sky(g, w, h, '#dfe8ee', '#f4efe2'); g.fillStyle = '#3f8fb0'; g.fillRect(-4, h * 0.45, w + 8, h * 0.6); g.strokeStyle = '#e9f4f7'; g.lineWidth = h * 0.02; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, h * (0.55 + i * 0.12)); g.lineTo(w, h * (0.55 + i * 0.12)); g.stroke() } g.fillStyle = '#8b5a3c'; for (let i = 0; i < 7; i++) g.fillRect(w * (0.04 + i * 0.14), h * 0.12, w * 0.09, h * 0.26) },
  (g, w, h) => { sky(g, w, h, '#f2efe8', '#e6decd'); g.fillStyle = '#7a2426'; g.beginPath(); g.moveTo(w * 0.15, h * 0.85); g.quadraticCurveTo(w * 0.35, h * 0.35, w * 0.85, h * 0.2); g.lineTo(w * 0.85, h * 0.32); g.quadraticCurveTo(w * 0.42, h * 0.46, w * 0.27, h * 0.85); g.fill(); g.strokeStyle = '#55585c'; g.lineWidth = w * 0.006; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * (0.35 + i * 0.1), 0); g.lineTo(w * (0.35 + i * 0.1), h * (0.5 - i * 0.05)); g.stroke() } },
]

/** Botanical prints: one stem each, in ink and wash. */
const botanical = (seed: number, title: string): Draw => (g, w, h) => {
  fill(g, w, h, '#f6f1e4')
  const greens = ['#5f7d4a', '#48684a', '#7a8f45', '#3f6a5c'], green = greens[seed % 4]
  g.strokeStyle = '#5a4a33'
  g.lineWidth = w * 0.012
  g.beginPath()
  g.moveTo(w * 0.5, h * 0.82)
  g.quadraticCurveTo(w * (0.42 + (seed % 3) * 0.07), h * 0.5, w * 0.5, h * 0.14)
  g.stroke()
  for (let i = 0; i < 9; i++) {
    const t = 0.18 + i * 0.066, side = i % 2 ? 1 : -1, x = w * (0.5 + (seed % 3 - 1) * 0.035 * Math.sin(t * 3)), y = h * t
    g.save()
    g.translate(x, y)
    g.rotate(side * (0.9 + (seed % 2) * 0.25))
    g.fillStyle = green
    g.globalAlpha = 0.82
    g.beginPath()
    g.ellipse(0, -h * 0.075, w * (0.045 + (seed % 4) * 0.012), h * 0.08, 0, 0, 7)
    g.fill()
    g.restore()
  }
  if (seed % 2) {
    g.fillStyle = ['#c9553f', '#e0a63a', '#b85c88'][seed % 3]
    for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(w * 0.5 + Math.cos(i * 1.05) * w * 0.07, h * 0.14 + Math.sin(i * 1.05) * w * 0.07, w * 0.05, w * 0.035, i * 1.05, 0, 7); g.fill() }
  }
  line(g, title, w / 2, h * 0.92, h * 0.035, { weight: 500, color: '#6a5b45', max: w * 0.8 })
}
const PLANTS = ['Neem', 'Tulsi', 'Peepal', 'Gulmohar', 'Ashoka', 'Jamun', 'Frangipani', 'Banyan']

const welcome: Draw = (g, w, h) => {
  sky(g, w, h, '#20344f', '#c56a45')
  g.fillStyle = '#17222f'
  g.fillRect(w * 0.06, h * 0.52, w * 0.36, h * 0.5)
  g.fillRect(w * 0.55, h * 0.6, w * 0.4, h * 0.45)
  g.fillStyle = '#ffd48a'
  for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) if ((i * 7 + k * 5) % 3) g.fillRect(w * (0.08 + i * 0.037), h * (0.57 + k * 0.1), w * 0.02, h * 0.05)
  line(g, 'Welcome to Block A', w / 2, h * 0.24, h * 0.15, { weight: 700, color: '#fff', max: w * 0.9 })
  line(g, 'Mess to your right, stairs and lift to your left', w / 2, h * 0.4, h * 0.062, { weight: 400, color: '#ffe9d2', max: w * 0.9 })
}

const clock: Draw = (g, w, h) => {
  fill(g, w, h, '#f5f6f8')
  g.fillStyle = '#22262a'
  g.beginPath()
  g.arc(w / 2, h / 2, w * 0.49, 0, 7)
  g.fill()
  g.fillStyle = '#fbfaf6'
  g.beginPath()
  g.arc(w / 2, h / 2, w * 0.44, 0, 7)
  g.fill()
  g.strokeStyle = '#22262a'
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    g.lineWidth = w * (i % 3 ? 0.012 : 0.026)
    g.beginPath()
    g.moveTo(w / 2 + Math.cos(a) * w * 0.4, h / 2 + Math.sin(a) * w * 0.4)
    g.lineTo(w / 2 + Math.cos(a) * w * 0.34, h / 2 + Math.sin(a) * w * 0.34)
    g.stroke()
  }
}

// ---------------------------------------------------------------- rooms

export const CLOCKS: { p: P3; ry: number; r: number }[] = [
  { p: [L.x0 + 0.03, F + 2.52, 123.35], ry: FACE.e, r: 0.24 },
  { p: [-41.6, F + 5.2, SOUTH - 0.03], ry: FACE.n, r: 0.42 },
]

function lobby(s: Space): SeatSpot[] {
  const { b } = s, { x0, x1, z0, z1 } = L, top = F + LOBBY_H, seats: SeatSpot[] = []
  b.box('marble', [(x0 + x1) / 2, F - 0.075, (z0 + z1) / 2], [x1 - x0, 0.15, z1 - z0], { omit: 'yxXzZ' })
  b.collider([(x0 + x1) / 2, F - 0.25, (z0 + z1) / 2], [x1 - x0, 0.5, z1 - z0])
  // Thin dark inlay lines, as in the reception photo, and the threshold to the court.
  for (const x of [-48.5, -45.2, -41.9]) b.box('granite', [x, F + 0.001, (z0 + z1) / 2], [0.09, 0.004, z1 - z0], { color: '#4b4038', omit: 'yxXzZ' })
  b.box('granite', [x1 + 0.15, F - 0.08, 119], [0.3, 0.15, 2.4], { color: '#8d8f92', omit: 'yxX' })
  b.collider([x1 + 0.15, F - 0.25, 119], [0.3, 0.5, 2.4])
  b.box('fabric', [x1 - 1.3, F + 0.008, 119], [1.7, 0.012, 2.5], { color: '#3a3d40', omit: 'y' })
  wallX(b, x0 - 0.075, z0, C_TOP, F, LOBBY_H, { color: WHITE })
  wallZ(b, z0 - 0.075, x0, x1, F, LOBBY_H, { gaps: [{ at: (C.x0 + C.x1) / 2, w: C.x1 - C.x0, h: 2.7, fill: 'open' }] })
  wallZ(b, z1 + 0.075, x0, x1, F, LOBBY_H, {})
  ceiling(s, x0, x1, z0, z1, top)
  // Slatted timber raft with linear lights, over the desk and the seats.
  const raft = (cx: number, cz: number, w: number, d: number) => {
    b.box('timber', [cx, top - 0.05, cz], [w, 0.05, d], { color: '#4a3a2e' })
    for (let z = cz - d / 2 + 0.06; z < cz + d / 2; z += 0.14) b.box('timber', [cx, top - 0.14, z], [w, 0.13, 0.05], { color: '#b59a80', omit: 'Y' })
    for (const k of [-1, 0, 1]) strip(b, [cx, top - 0.22, cz + (k * d) / 3.2], w * 0.72)
    s.soft.patch(cx, top - 0.012, cz, w + 0.9, d + 0.9, 0.62, 0.5)
  }
  raft(-49.6, 119.2, 3.6, 7.4)
  raft(-41.9, 114.2, 3.4, 5)
  for (const [x, z] of [[-45.6, 113], [-45.6, 119], [-45.6, 125], [-41.2, 122], [-41.2, 126]] as const) b.box('light', [x, top - 0.01, z], [0.58, 0.02, 0.58], { omit: 'Y' })

  // Ribbed timber wall behind the desk with a patterned panel.
  for (let z = 115.6; z < 122.95; z += 0.1) b.box('timber', [x0 + 0.02, F + 1.5, z], [0.045, 3, 0.062], { color: '#ae9178', omit: 'xyY' })
  b.box('timber', [x0 + 0.004, F + 1.5, 119.25], [0.01, 3, 7.4], { color: '#4a2d1a', omit: 'xyYzZ' })
  s.signs.sign([x0 + 0.075, F + 1.95, 117.7], FACE.e, 3.6, 1.2, lattice, 180)
  b.box('paint', [x0 + 0.055, F + 1.95, 117.7], [0.03, 1.26, 3.66], { color: '#e9e4da', omit: 'x' })
  // Wall screen beside it.
  b.box('paint', [x0 + 0.07, F + 1.9, 121.2], [0.06, 0.98, 1.68], { color: '#101214', omit: 'x' })
  s.lit.sign([x0 + 0.104, F + 1.9, 121.2], FACE.e, 1.6, 0.9, welcome, 320)

  // Desk: white body, red angular top that folds down across the front.
  const dx = -49.4, dz = 118.6, len = 4.4
  b.box('gloss', [dx, F + 0.52, dz], [0.7, 1.04, len], { color: '#f4f2ee', collide: true, omit: 'y' })
  b.box('gloss', [dx - 0.35, F + 0.74, dz], [0.75, 0.04, len - 0.3], { color: '#e2ddd3' })
  b.box('gloss', [dx + 0.02, F + 1.07, dz - 0.5], [0.78, 0.06, len - 1.0], { color: BRAND })
  const fx = dx + 0.358, y0 = F + 0.16, y1 = F + 1.04
  b.quad('gloss', [[fx, y0, dz + 1.5], [fx, y0, dz - 0.2], [fx, y1, dz - 0.9], [fx, y1, dz + 1.7]], { color: BRAND })
  b.box('gloss', [dx + 0.05, F + 1.28, dz + 0.7], [0.5, 0.05, 1.5], { color: BRAND })
  for (const k of [0.05, 1.35]) b.box('gloss', [dx + 0.05, F + 1.18, dz + k], [0.42, 0.18, 0.05], { color: '#f4f2ee' })
  b.box('paint', [dx, F + 0.06, dz], [0.62, 0.12, len - 0.1], { color: '#33373b', omit: 'yY' })
  b.box('paint', [dx - 0.34, F + 1.02, dz - 0.9], [0.03, 0.34, 0.56], { color: '#141619' })
  b.box('paint', [dx - 0.34, F + 0.83, dz - 0.9], [0.04, 0.12, 0.08], { color: '#141619' })
  b.box('paint', [dx - 0.5, F + 0.768, dz - 0.9], [0.14, 0.015, 0.4], { color: '#1a1c1f' })
  // Leaflet stand.
  for (let i = 0; i < 3; i++) {
    b.box('clearGlass', [dx + 0.16, F + 1.2, dz - 1.95 + i * 0.24], [0.012, 0.2, 0.2], { rot: [0, 0, 0.25] })
    b.box('paint', [dx + 0.13, F + 1.21, dz - 1.95 + i * 0.24], [0.02, 0.24, 0.17], { color: [BRAND, '#2c4b79', '#e2a33a'][i], rot: [0, 0, 0.25] })
  }
  putProp(b, 'wheeledChair', [dx - 0.95, F, dz - 0.7], LOOK.e, { color: '#2d3034' })
  putProp(b, 'wheeledChair', [dx - 0.95, F, dz + 0.9], LOOK.e + 0.4, { color: '#2d3034' })
  s.soft.patch(dx - 0.1, F + 0.013, dz, 2, len + 1, 0.45, 0.6)

  // Red wall of framed pictures, west of the corridor mouth; the directory on the other side.
  const px = (x0 + C.x0) / 2, pw = C.x0 - x0 - 0.5
  b.box('plaster', [px, F + 1.5, z0 + 0.012], [pw, 3, 0.024], { color: BRAND, omit: 'zy' })
  for (let i = 0; i < 12; i++) framed(s, [px - pw / 2 + 0.62 + (i % 4) * 1.08, F + 2.32 - Math.floor(i / 4) * 0.62, z0 + 0.024], 's', 0.78, 0.44, SCENES[(i * 5) % 6], { frame: '#f3efe6', ppm: i < 6 ? 170 : 150, edge: 0.045 })
  b.box('paint', [-43.3, F + 1.55, z0 + 0.012], [1.28, 1.92, 0.024], { color: '#d7dadb', omit: 'z' })
  s.signs.sign([-43.3, F + 1.55, z0 + 0.028], FACE.s, 1.26, 1.9, levelBoard(0), 230)
  shutDoor(s, [-40.7, F, z0], 's', { name: 'OFFICES', leaves: 2, color: WOOD })

  // South wall: board room and lounge stay shut.
  shutDoor(s, [-49.6, F, z1], 'n', { name: 'BOARD ROOM', leaves: 2, color: WOOD })
  shutDoor(s, [-44.4, F, z1], 'n', { name: 'VIP LOUNGE', color: WOOD })
  shutDoor(s, [-40.4, F, z1], 'n', { name: 'OFFICES', color: WOOD })
  ;[-47.1, -45.9, -42.9, -41.8].forEach((x, i) => framed(s, [x, F + 1.65, z1], 'n', 0.55, 0.75, botanical(i + 4, PLANTS[i + 4]), { frame: '#6b4a33' }))
  shutDoor(s, [x0, F, 113.4], 'e', { name: 'OFFICES', color: WOOD })
  s.signs.sign([x0 + 0.02, F + 2.86, 124.9], FACE.e, 2, 0.26, plate(['STAIRS AND LIFT  →'], { bg: INK }), 220)
  framed(s, [x0, F + 1.65, 124.6], 'e', 1.5, 0.95, SCENES[1], { frame: '#6b4a33', ppm: 150 })
  s.signs.sign([L.x0 + 0.022, F + 2.52, 123.35], FACE.e, 0.52, 0.52, clock, 300)
  s.signs.sign([-45.8, F + 2.95, z0 + 0.012], FACE.s, 2.1, 0.28, plate(['↑  MESS', ], { bg: INK }), 220)

  // Waiting area by the glass.
  const sofa = (p: P3, r: number) => {
    putProp(b, 'sofa', p, r, { color: '#6d4430' })
    s.soft.patch(p[0], F + 0.013, p[2], 2.4, 2.4, 0.5, 0.8)
    for (const k of [-0.4, 0.4]) seats.push({ p: [p[0] + Math.cos(r) * k, F + 0.45, p[2] - Math.sin(r) * k], r })
  }
  sofa([-42.1, F, 112.1], LOOK.s)
  sofa([-42.1, F, 116.2], LOOK.n)
  putProp(b, 'tubChair', [-44.2, F, 114.2], LOOK.e)
  seats.push({ p: [-44.2, F + 0.42, 114.2], r: LOOK.e })
  b.box('timber', [-42.1, F + 0.38, 114.15], [1.1, 0.05, 0.6], { color: '#8a6040', collide: false })
  for (const a of [-0.48, 0.48]) b.box('timber', [-42.1 + a, F + 0.18, 114.15], [0.05, 0.36, 0.54], { color: '#5e3f29' })
  b.collider([-42.1, F + 0.2, 114.15], [1.1, 0.4, 0.6])
  for (const [k, c] of [[-0.2, '#b3262e'], [0.1, '#2c4b79'], [0.32, '#e2a33a']] as const) b.box('paint', [-42.1 + k, F + 0.415, 114.12 + k * 0.2], [0.21, 0.015, 0.28], { color: c, rot: [0, k, 0] })
  s.soft.patch(-42.1, F + 0.0135, 114.15, 1.7, 1.2, 0.6, 0.4)
  putProp(b, 'sofa', [-39.75, F, 124.6], LOOK.w, { color: '#6d4430' })
  s.soft.patch(-39.75, F + 0.013, 124.6, 2.2, 2.6, 0.5, 0.8)
  for (const k of [-0.4, 0.4]) seats.push({ p: [-39.8, F + 0.45, 124.6 + k], r: LOOK.w })
  for (const [x, z] of [[-39.4, 111], [-39.4, 121.6], [-39.5, 127.3], [-51.4, 114.8], [-51.3, 110.8]] as const) {
    putProp(b, 'planter', [x, F, z], x + z)
    s.soft.patch(x, F + 0.013, z, 1.1, 1.1, 0.5)
  }
  skirting(b, x0, x1, z0, z1, F, [['n', C.x0, C.x1], ['e', z0, z1], ['w', TO_CORE[0], z1]], '#6b5a4c', 0.12)
  s.soft.room(x0, x1, z0, z1, F, top, {})
  s.soft.patch(x1 - 1.9, F + 0.0145, 119, 4.4, 17, [1.42, 1.38, 1.3], 1.9, 'day')
  return seats
}
const C_TOP = 126

/** Rose lattice panel, a plain geometric pattern. */
const lattice: Draw = (g, w, h) => {
  fill(g, w, h, '#f3eee6')
  g.strokeStyle = '#d98b8f'
  g.lineWidth = 2
  const r = h / 7
  for (let y = -1; y < 9; y++) for (let x = -1; x < w / r + 1; x++) {
    const cx = x * r * 1.5, cy = y * r * 0.866 * 2 + (x % 2 ? r * 0.866 : 0)
    for (const k of [0.98, 0.6]) {
      g.beginPath()
      for (let i = 0; i <= 6; i++) g.lineTo(cx + Math.cos((i * Math.PI) / 3 + (k < 0.9 ? 0.5 : 0)) * r * k, cy + Math.sin((i * Math.PI) / 3 + (k < 0.9 ? 0.5 : 0)) * r * k)
      g.stroke()
    }
  }
  line(g, 'Begin here.', w / 2, h * 0.52, h * 0.24, { weight: 500, color: BRAND })
}

/** Basins stand in a tiled bay on the west side, bag racks in one on the east, offices behind glass beside them. */
const BAY = { x: -48.35, z0: 103.6, z1: 107.4 }, RACK = { z0: 100.95, z1: 104.05, deep: 0.44 }, OFFICE = { x: -42.2, z0: 104.9, z1: 109.6 }

function corridor(s: Space) {
  const { b } = s, { x0, x1, z0, z1 } = C, top = F + HALL_H, end = z1 - 0.15, xm = (x0 + x1) / 2, r = rng(61)
  const lay = (a: number, c: number, za: number, zc: number) => b.box('marble', [(a + c) / 2, F - 0.075, (za + zc) / 2], [c - a, 0.15, zc - za], { omit: 'yxXzZ' })
  lay(x0, x1, z0, z1)
  lay(BAY.x, x0, BAY.z0, BAY.z1)
  lay(x1, OFFICE.x, OFFICE.z0, OFFICE.z1)
  b.collider([(BAY.x + OFFICE.x) / 2, F - 0.25, (z0 + z1) / 2], [OFFICE.x - BAY.x, 0.5, z1 - z0])
  for (const [z, x] of [[102.4, -45.2], [105.3, -46.4], [108, -45.4]] as const) b.box('granite', [x, F + 0.001, z], [0.9, 0.004, 0.09], { color: '#4b4038', omit: 'yxXzZ' })
  ceiling(s, x0, x1, z0, end, top)
  for (const z of [101.6, 104.2, 106.8, 109.2]) b.tube('light', [xm, top - 0.004, z], [xm, top - 0.016, z], 0.17, { seg: 16, caps: true })

  // West: red wall by the reception, the basins, then the level board.
  const bay = (BAY.z0 + BAY.z1) / 2, deep = x0 - BAY.x
  wallX(b, x0 - 0.075, z0, end, F, HALL_H, { color: WHITE, gaps: [{ at: bay, w: BAY.z1 - BAY.z0, h: 2.55, fill: 'open' }] })
  b.box('plaster', [x0 + 0.006, F + HALL_H / 2, (BAY.z1 + 0.25 + end) / 2], [0.012, HALL_H, end - BAY.z1 - 0.25], { color: BRAND, omit: 'xyY' })
  wallX(b, BAY.x - 0.075, BAY.z0 - 0.15, BAY.z1 + 0.15, F, 2.6, { color: '#e9e8e2' })
  wallZ(b, BAY.z0 - 0.075, BAY.x, x0 - 0.15, F, 2.6, { color: '#e9e8e2' })
  wallZ(b, BAY.z1 + 0.075, BAY.x, x0 - 0.15, F, 2.6, { color: '#e9e8e2' })
  ceiling(s, BAY.x, x0 - 0.07, BAY.z0, BAY.z1, F + 2.55)
  for (const z of [104.6, 106.4]) b.tube('light', [BAY.x + 0.7, F + 2.546, z], [BAY.x + 0.7, F + 2.534, z], 0.12, { seg: 14, caps: true })
  // Tile joints up to the taps, then the long white trough.
  for (let y = 0.3; y < 1.85; y += 0.3) b.box('paint', [BAY.x + 0.003, F + y, bay], [0.006, 0.008, BAY.z1 - BAY.z0], { color: '#c3c4be', omit: 'xzZ' })
  for (let z = BAY.z0 + 0.6; z < BAY.z1; z += 0.6) b.box('paint', [BAY.x + 0.003, F + 0.9, z], [0.006, 1.8, 0.008], { color: '#c3c4be', omit: 'xyY' })
  const tz0 = BAY.z0 + 0.05, tz1 = BAY.z1 - 0.05, tl = tz1 - tz0, tx = BAY.x + 0.24
  b.box('gloss', [tx, F + 0.72, bay], [0.46, 0.05, tl], { color: '#f6f6f3' })
  b.box('gloss', [BAY.x + 0.46, F + 0.79, bay], [0.05, 0.2, tl], { color: '#fbfbf9' })
  b.box('gloss', [BAY.x + 0.03, F + 0.8, bay], [0.05, 0.22, tl], { color: '#fbfbf9', omit: 'x' })
  b.box('gloss', [BAY.x + 0.26, F + 0.35, bay], [0.34, 0.7, tl], { color: '#dcdbd4', omit: 'xyY' })
  for (let i = 0; i < 5; i++) {
    const z = tz0 + (tl * (i + 0.5)) / 5
    b.tube('chrome', [BAY.x, F + 1.14, z], [BAY.x + 0.17, F + 1.14, z], 0.015, { seg: 6 })
    b.tube('chrome', [BAY.x + 0.17, F + 1.14, z], [BAY.x + 0.19, F + 1.05, z], 0.015, { seg: 6 })
    b.box('chrome', [BAY.x + 0.06, F + 1.19, z], [0.05, 0.015, 0.07])
  }
  b.collider([tx, F + 0.48, bay], [0.5, 0.96, tl])
  s.signs.sign([BAY.x + 0.014, F + 1.95, bay], FACE.e, 1.3, 0.22, plate(['WASH HANDS HERE']), 220)
  s.soft.room(BAY.x, x0, BAY.z0, BAY.z1, F, F + 2.55, { width: 0.6, open: 'e' })
  shutDoor(s, [x0 - deep / 2 + 0.05, F, BAY.z1], 'n', { name: 'WASHROOM', color: WOOD, w: 0.9 })
  s.signs.sign([x0 + 0.014, F + 1.62, 102.1], FACE.e, 1.06, 1.6, levelBoard(0), 230)
  b.box('paint', [x0 + 0.006, F + 1.62, 102.1], [0.012, 1.63, 1.09], { color: '#d7dadb', omit: 'x' })
  putProp(b, 'planter', [x0 + 0.33, F, 109.35], 2, { collide: false })
  b.collider([x0 + 0.24, F + 0.4, 109.35], [0.44, 0.8, 0.44])
  s.soft.patch(x0 + 0.3, F + 0.013, 109.35, 0.9, 0.9, 0.5)

  // East: an office behind glass, frosted at sitting height, then the bag racks.
  const oz = (OFFICE.z0 + OFFICE.z1) / 2, ol = OFFICE.z1 - OFFICE.z0, rz = (RACK.z0 + RACK.z1) / 2, rl = RACK.z1 - RACK.z0
  wallX(b, x1 + 0.075, z0, end, F, HALL_H, { color: WHITE, gaps: [{ at: oz, w: ol, h: 2.5, fill: 'open' }, { at: rz, w: rl, h: 2.2, fill: 'open' }] })
  b.collider([x1 + 0.075, F + 1.25, oz], [0.15, 2.5, ol])
  const gx = x1 + 0.05, panes = 4, pw = ol / panes
  b.quad('clearGlass', [[gx, F + 0.05, OFFICE.z0], [gx, F + 0.05, OFFICE.z1], [gx, F + 2.45, OFFICE.z1], [gx, F + 2.45, OFFICE.z0]])
  b.box('gloss', [gx + 0.012, F + 0.98, oz], [0.006, 1.0, ol - 0.04], { color: '#aebbb8', omit: 'yYzZ' })
  for (let i = 0; i <= panes; i++) b.box('chrome', [gx, F + 1.25, OFFICE.z0 + i * pw + (i ? (i === panes ? -0.02 : 0) : 0.02)], [0.04, 2.5, 0.035], { color: '#a4aaad', omit: 'yY' })
  for (const y of [0.03, 2.47]) b.box('chrome', [gx, F + y, oz], [0.05, 0.06, ol], { color: '#a4aaad', omit: 'zZ' })
  s.signs.sign([x1 - 0.004, F + 1.86, OFFICE.z1 - pw / 2], FACE.w, 0.5, 0.17, plate(['OFFICES']), 240)
  wallX(b, OFFICE.x + 0.05, OFFICE.z0 - 0.1, OFFICE.z1 + 0.1, F, 2.62, { t: 0.1, color: '#eef0f0', collide: false })
  for (const z of [OFFICE.z0 - 0.05, OFFICE.z1 + 0.05]) wallZ(b, z, x1 + 0.15, OFFICE.x, F, 2.62, { t: 0.1, color: '#eef0f0', collide: false })
  ceiling(s, x1 + 0.1, OFFICE.x, OFFICE.z0, OFFICE.z1, F + 2.55)
  for (const z of [106, 108.5]) b.box('light', [-43.3, F + 2.54, z], [0.58, 0.02, 0.58], { omit: 'Y' })
  b.box('gloss', [gx + 0.42, F + 0.74, oz - 0.3], [0.7, 0.04, 3.6], { color: '#f4f3ef' })
  for (const z of [105.6, 107.2, 108.6]) {
    b.box('paint', [gx + 0.42, F + 0.36, z], [0.6, 0.72, 0.04], { color: '#cfd3d5', omit: 'yY' })
    b.box('paint', [gx + 0.3, F + 1.06, z - 0.6 + 0.5], [0.03, 0.34, 0.54], { color: '#17191c' })
    b.box('paint', [gx + 0.32, F + 0.82, z - 0.1], [0.05, 0.14, 0.08], { color: '#17191c' })
  }
  for (const z of [106.3, 107.9]) putProp(b, 'wheeledChair', [gx + 1.15, F, z], LOOK.w, { color: '#2d3034' })
  framed(s, [OFFICE.x, F + 1.65, 106.2], 'w', 0.7, 0.9, botanical(2, PLANTS[2]), { frame: '#6b4a33' })
  framed(s, [OFFICE.x, F + 1.65, 108.2], 'w', 1.2, 0.75, SCENES[0], { frame: '#6b4a33', ppm: 150 })
  s.soft.room(x1 + 0.1, OFFICE.x, OFFICE.z0, OFFICE.z1, F, F + 2.55, { width: 0.6, open: 'w' })
  // Racks: white cubbyholes with red edges, and what people left in them.
  const cols = 5, rows = 5, cw = rl / cols, ch = 2.15 / rows, bx = x1 + RACK.deep
  b.box('paint', [bx - 0.01, F + 1.1, rz], [0.02, 2.2, rl], { color: '#e7e8e8', omit: 'XyYzZ' })
  b.collider([x1 + RACK.deep / 2, F + 1.1, rz], [RACK.deep, 2.2, rl])
  for (let i = 0; i <= cols; i++) b.box('paint', [x1 + RACK.deep / 2, F + 1.1, RACK.z0 + i * cw], [RACK.deep, 2.2, 0.03], { color: '#f2f2f1', omit: 'XxyY' })
  for (let k = 0; k <= rows; k++) b.box('paint', [x1 + RACK.deep / 2, F + 0.025 + k * ch, rz], [RACK.deep, 0.03, rl], { color: '#f2f2f1', omit: 'XxzZ' })
  for (let i = 0; i <= cols; i++) b.box('gloss', [x1 - 0.002, F + 1.1, RACK.z0 + i * cw], [0.012, 2.2, 0.045], { color: BRAND, omit: 'X' })
  for (let k = 0; k <= rows; k++) b.box('gloss', [x1 - 0.003, F + 0.025 + k * ch, rz], [0.012, 0.045, rl], { color: BRAND, omit: 'X' })
  const bags = ['#23272c', '#2f5d8c', '#6d2430', '#4a5a3a', '#23272c', '#8a6a3f', '#33506b']
  for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) {
    if (r() > 0.52) continue
    const w = 0.28 + r() * 0.14, h = 0.24 + r() * 0.1, z = RACK.z0 + (i + 0.5) * cw + (r() - 0.5) * 0.08, y = F + 0.04 + k * ch, c = bags[Math.floor(r() * bags.length)]
    b.box('fabric', [x1 + 0.23, y + h / 2, z], [0.24, h, w], { color: c, omit: 'y' })
    b.box('fabric', [x1 + 0.1, y + h * 0.36, z], [0.05, h * 0.5, w * 0.7], { color: c })
    b.box('fabric', [x1 + 0.2, y + h + 0.015, z], [0.03, 0.05, 0.1], { color: '#15171a' })
  }
  s.signs.sign([x1 - 0.012, F + 2.42, rz], FACE.w, 1.3, 0.2, plate(['LEAVE BAGS HERE']), 220)

  // Glass doors to the mess, standing open into it. PUSH is on the side you come from.
  for (const k of [-1, 1]) b.at([xm + k * 0.93, F, SOUTH - 0.04], k * -0.2, () => {
    const L0 = 0.92
    b.quad('clearGlass', [[k * 0.012, 0.05, -L0], [k * 0.012, 0.05, 0], [k * 0.012, 2.3, 0], [k * 0.012, 2.3, -L0]])
    for (const z of [-L0, 0]) b.box('chrome', [0, 1.17, z], [0.035, 2.3, 0.035], { color: '#a4aaad' })
    for (const y of [0.05, 2.31]) b.box('chrome', [0, y, -L0 / 2], [0.045, 0.1, L0], { color: '#a4aaad' })
    for (const q of [-1, 1]) b.tube('chrome', [q * 0.06, 0.75, -L0 + 0.1], [q * 0.06, 1.35, -L0 + 0.1], 0.014, { seg: 8 })
    b.collider([0, 1.17, -L0 / 2], [0.05, 2.34, L0])
  })
  for (const k of [-1, 1]) {
    const t = k * -0.2, off = 0.42, x = xm + k * 0.93 - Math.sin(t) * off - k * 0.03, z = SOUTH - 0.04 - Math.cos(t) * off
    s.signs.sign([x, F + 1.55, z], (k > 0 ? FACE.w : FACE.e) + t, 0.17, 0.52, push, 320)
  }
  s.signs.sign([xm, F + 2.72, z0 + 0.02], FACE.s, 1.5, 0.24, plate(['DINING HALL']), 220)
  skirting(b, x0, x1, z0, end, F, [['n', x0, x1], ['s', x0, x1], ['w', BAY.z0, BAY.z1], ['e', RACK.z0, RACK.z1], ['e', OFFICE.z0, OFFICE.z1]], '#6b5a4c', 0.12)
  s.soft.room(x0, x1, z0, z1, F, top, { width: 0.6, open: 'w' })
  for (const [a, c] of [[z0, BAY.z0], [BAY.z1, z1]] as const) s.soft.strip([x0, F + 0.012, a], [x0, F + 0.012, c], [x0 + 0.6, F + 0.012, c], [x0 + 0.6, F + 0.012, a], 0.6, 0.72)
}
const push: Draw = (g, w, h) => {
  fill(g, w, h, '#d8242f')
  ;[...'PUSH'].forEach((c, i) => line(g, c, w / 2, h * (0.15 + i * 0.235), h * 0.21, { weight: 800, color: '#fff' }))
}

export interface GroundPlan {
  rooms: Space
  mess: Space
  coreSpace: Space
  furniture: Mess
  seats: SeatSpot[]
}

/** Lifts the lit mess and lobby after dark when they are seen from the court, where the light is the night's own. */
export function eveningGlow(): Soft {
  const s = new Soft(), warm = [2, 1.78, 1.45] as const, on: [number, number, number] = [99, 99, 0.01]
  const pane = (a: P3, b: P3, c: P3, d: P3) => s.quad([a, b, c, d], [[0, 0], [0, 0], [0, 0], [0, 0]], on, warm, 'night')
  pane([-32.84, F, 94.1], [-32.84, F, 78.4], [-32.84, 7.6, 78.4], [-32.84, 7.6, 94.1])
  pane([-34.34, F, 97], [-34.34, F, 94.6], [-34.34, 7.6, 94.6], [-34.34, 7.6, 97])
  pane([-32.9, F, 78.34], [-59.6, F, 78.34], [-59.6, 7.6, 78.34], [-32.9, 7.6, 78.34])
  pane([-38.84, F, 127.9], [-38.84, F, 110.1], [-38.84, 3.5, 110.1], [-38.84, 3.5, 127.9])
  return s
}

export function buildGround(): GroundPlan {
  const rooms = new Space(2048, 1024), mess = new Space(2048, 1024), coreSpace = new Space(512, 256)
  const seats = lobby(rooms)
  // Level 1 is open to the court, so the sun is kept out above this ceiling too.
  rooms.shade.alongX(-59.68, 100, 158.7, 0, Y(1) - 0.2)
  rooms.shade.top(Y(1) - 0.21, -59.7, -38.8, 100, 158.6)
  rooms.shade.alongZ(158.6, -59.7, -38.8, 0, Y(1) - 0.2)
  corridor(rooms)
  const furniture = buildMess(mess), c = CLOCKS[1]
  mess.signs.sign([c.p[0], c.p[1], SOUTH - 0.022], c.ry, 0.9, 0.9, clock, 200)
  core(coreSpace, 0, { east: TO_CORE, floor: 'marble' })
  return { rooms, mess, coreSpace, furniture, seats }
}

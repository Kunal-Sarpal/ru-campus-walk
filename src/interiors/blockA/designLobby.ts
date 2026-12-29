/**
 * Level 2 as you come in over the bridge: sculpture and glass case on the left, red lockers, ribs and the winged blue
 * wall on the right, a sun beside the way through, and the black DESIGNX wall in front of the lift.
 */
import * as THREE from 'three'
import { rng } from '../../kit'
import type { P3 } from '../../types'
import { roomById } from '../../world/rooms'
import { CORE_S } from './core'
import { BALL, CREAM, DOOR, E0, E1, F2 as F, HALL_E, WE, WW, leafy, outfit, tinyChair } from './designBase'
import { bench, pot } from './pieces'
import { fill, line, plate, type Draw } from './sheet'
import { FACE, IN, INK, ceiling, floor, panels, shutDoor, skirting, strip, wallX, wallZ, windowWall, type Space } from './space'
import { HALL, ROOM, dashes, directory, ribs } from './upperKit'

const X1 = E1 - 0.2
/** The lobby's south side stands clear of the lecture theatre above; the glass case goes in under it. */
const SIDE = 133, CASE = { x0: -43.9, x1: -37.4, h: 2.44 } as const

export function lobby(s: Space) {
  const { b } = s, { x1, z0 } = roomById('design-lobby'), z1 = SIDE, top = F + HALL, way = { at: 130, w: 1.8 }
  floor(b, WE, IN.x1, z0 - 0.075, z1 + 0.05, F, 'granite', '#a9adad')
  floor(b, -52, WW, 125.8, 135, F, 'granite', '#a9adad')
  // The last hand's width out to the bridge, just under the shell's own threshold.
  b.box('granite', [IN.x1 + 0.15, F - 0.105, 130], [0.3, 0.2, 2], { omit: 'yxX', color: '#9b9da0' })
  b.collider([IN.x1 + 0.15, F - 0.15, 130], [0.3, 0.3, 2])
  ceiling(s, WE - 0.075, IN.x1, 124.95, z1 + 0.05, top)
  ceiling(s, -52, WE - 0.075, 124.95, 135.05, top)
  windowWall(s, 'e', z0, z1, F, HALL, [{ at: 131.95, w: 1.4, sill: 0.75, h: 2.2, cols: 2 }, { at: 127.1, w: 2.2, sill: 0.75, h: 2.2, cols: 2 }], { color: CREAM, door: { at: 130, w: 2, h: 2.4 } })
  wallZ(b, 124.9, -44.55, E1, F, ROOM + 0.05, { color: CREAM, inner: CREAM })
  wallZ(b, 125.9, -52, -47.05, F, ROOM + 0.05, { t: 0.2, color: CREAM, inner: '#dcdcd8' })
  wallZ(b, 134.9, -52, -47.05, F, ROOM + 0.05, { t: 0.2, color: '#f2efe8', inner: CREAM })
  // Far end: white, with the way through to the corridor.
  wallX(b, WE, z0, 135, F, HALL, { color: '#f7f5ef', inner: CREAM, gaps: [{ ...way, h: 2.4 }] })
  // South side: wall either side of the case, and over it.
  wallZ(b, z1 + 0.05, CASE.x1, X1, F, HALL, { t: 0.1, inner: CREAM })
  wallZ(b, z1 + 0.05, E0, CASE.x0, F, HALL, { t: 0.1, inner: CREAM })
  b.box('plaster', [(CASE.x0 + CASE.x1) / 2, F + (CASE.h + HALL) / 2, z1 + 0.05], [CASE.x1 - CASE.x0, HALL - CASE.h, 0.1], { color: CREAM, collide: true, omit: 'xXY' })
  // Tube lights, and the ceiling dabbed all over with paint.
  for (const x of [-42.6, -39.2, -35.8]) for (const z of [127.2, 131]) strip(b, [x, top - 0.05, z], 1.5, false, 0.12)
  const dabs = s.signs.cell(3.8, 4, daubs, 110), n = 3, w = (X1 - E0) / n
  for (let i = 0; i < n; i++) for (const k of [0, 1]) {
    const [a, c, p, q] = [E0 + i * w, E0 + (i + 1) * w, z0 + k * 4, z0 + (k + 1) * 4], y = top - 0.004
    s.signs.panel(dabs, (i + k) % 2 ? [[c, y, q], [a, y, q], [a, y, p], [c, y, p]] : [[a, y, p], [c, y, p], [c, y, q], [a, y, q]])
  }
  helixes(s, [-34.75, F, z1])
  shutDoor(s, [-36.72, F, z1], 'n', { color: DOOR, w: 0.92 })
  showcase(s)
  lockers(s, -33.35, z0)
  chevrons(s, z0)
  wings(s, z0)
  // The sun by the way through.
  b.at([E0, F + 1.75, 127.75], FACE.e, () => b.tube('paint', [0, 0, 0], [0, 0, 0.035], 0.56, { seg: 36, caps: true, color: '#e8871e' }))
  s.signs.sign([E0 + 0.04, F + 1.75, 127.75], FACE.e, 1.1, 1.1, sun, 230)
  s.soft.room(E0, X1, z0, z1, F, top, { width: 0.6 })
  s.soft.room(HALL_E - 2.5, HALL_E, 125, 135, F, top, { width: 0.55, open: 'nsw' })
  skirting(b, E0, x1 - 0.2, z0, z1, F, [['w', way.at - 0.9, way.at + 0.9], ['e', 129, 131], ['s', CASE.x0, CASE.x1]], '#55595c')
  liftLobby(s)
}

const daubs: Draw = (g, w, h) => {
  const r = rng(17), tint = ['#2f7fa5', '#d23b2f', '#e8b730', '#3b9a57', '#1f3f8a', '#e2762a', '#8f4a8b']
  for (let i = 0; i < 150; i++) {
    g.fillStyle = tint[Math.floor(r() * tint.length)]
    g.save()
    g.translate(w * (0.03 + r() * 0.94), h * (0.03 + r() * 0.94))
    g.rotate(r() * 6.3)
    g.beginPath()
    g.ellipse(0, 0, w * (0.008 + r() * 0.012), w * (0.005 + r() * 0.006), 0, 0, 7)
    g.fill()
    g.restore()
  }
}
const sun: Draw = (g, w, h) => {
  const c = w / 2
  const disc = (r: number, color: string) => { g.fillStyle = color; g.beginPath(); g.arc(c, h / 2, r * w, 0, 7); g.fill() }
  disc(0.5, '#e8871e')
  disc(0.455, '#c8372a')
  disc(0.43, '#f2b431')
  for (const [n, r0, r1, color] of [[16, 0.42, 0.2, '#c8372a'], [16, 0.36, 0.17, '#e8871e'], [8, 0.27, 0.08, '#fff0c2']] as const) for (let i = 0; i < n; i++) {
    g.save()
    g.translate(c, h / 2)
    g.rotate((i * Math.PI * 2) / n + (n === 16 && r0 < 0.4 ? Math.PI / 16 : 0))
    g.fillStyle = color
    g.beginPath()
    g.moveTo(0, -r0 * w)
    g.quadraticCurveTo(w * 0.055, -((r0 + r1) / 2) * w, 0, -r1 * w)
    g.quadraticCurveTo(-w * 0.055, -((r0 + r1) / 2) * w, 0, -r0 * w)
    g.fill()
    g.restore()
  }
  disc(0.085, '#c8372a')
  disc(0.055, '#f2b431')
}

/** Four hanging twists of wooden slats in a dark red frame, with a cable-spool table beside them. */
function helixes(s: Space, p: P3) {
  const { b } = s, z = p[2], red = '#5e211d', wood = ['#9a6b43', '#8a5c38', '#a97a50']
  b.box('paint', [p[0], F + 1.5, z - 0.006], [2.1, 2.5, 0.012], { color: '#f3ebdc', omit: 'Z' })
  for (const k of [-1, 1]) {
    b.box('timber', [p[0] + k * 1.08, F + 1.5, z - 0.04], [0.08, 2.66, 0.08], { color: red, omit: 'Z' })
    b.box('timber', [p[0], F + 1.5 + k * 1.29, z - 0.04], [2.1, 0.08, 0.08], { color: red, omit: 'Z' })
  }
  ;[[-0.72, 2.5, 21], [-0.26, 2.3, 24], [0.2, 2.45, 26], [0.66, 2.35, 20]].forEach(([dx, y, n], c) => {
    b.tube('paint', [p[0] + dx, F + 2.78, z - 0.2], [p[0] + dx, F + y - n * 0.07, z - 0.2], 0.006, { seg: 4, color: '#2a2320' })
    for (let i = 0; i < n; i++) {
      const w = 0.2 + 0.17 * Math.abs(Math.sin(i * 0.33 + c * 0.9))
      b.box('timber', [p[0] + dx, F + y - i * 0.07, z - 0.2], [w, 0.042, 0.05], { rot: [0, i * 0.3 + c, 0], color: wood[(i + c) % 3] })
    }
  })
  b.collider([p[0], F + 1.5, z - 0.17], [2.2, 3, 0.34])
  s.soft.patch(p[0], F + 0.013, z - 0.25, 2.6, 1, 0.55)
  // Spool: two discs on a drum, the upper one polished red stone.
  const [x, zc] = [-33.62, z - 0.95]
  b.tube('timber', [x, F, zc], [x, F + 0.05, zc], 0.38, { seg: 22, caps: true, color: '#8a5c38' })
  b.tube('timber', [x, F + 0.05, zc], [x, F + 0.7, zc], 0.2, { seg: 14, color: '#7b5233' })
  b.tube('gloss', [x, F + 0.7, zc], [x, F + 0.75, zc], 0.46, { seg: 28, caps: true, color: '#6d2a26' })
  b.tube('timber', [x, F + 0.75, zc], [x, F + 1.02, zc], 0.02, { seg: 6, caps: true, color: '#3a2a20' })
  b.collider([x, F + 0.38, zc], [0.8, 0.76, 0.8])
  s.soft.patch(x, F + 0.013, zc, 1.5, 1.5, 0.5)
}

/** Flush glass case under the low part of the ceiling: student work on white steps, black letters on the back wall. */
function showcase(s: Space) {
  const { b } = s, { x0, x1, h } = CASE, z0 = SIDE, z1 = 135.02, xc = (x0 + x1) / 2, len = x1 - x0, white = '#f7f6f2'
  floor(b, x0, x1, z0 + 0.05, z1 + 0.05, F, 'timber', '#cdb698')
  wallX(b, x0 - 0.05, z0 + 0.05, z1, F, h, { t: 0.1, color: white, collide: false })
  wallX(b, x1 + 0.05, z0 + 0.05, z1, F, h, { t: 0.1, inner: white, collide: false })
  ceiling(s, x0, x1, z0 + 0.02, z1, F + h)
  b.collider([xc, F + h / 2, z0 + 0.03], [len, h, 0.06])
  b.quad('clearGlass', [[x1, F + 0.05, z0], [x0, F + 0.05, z0], [x0, F + h, z0], [x1, F + h, z0]])
  b.box('chrome', [xc, F + 0.03, z0 + 0.02], [len, 0.06, 0.05], { omit: 'zxX' })
  for (let i = 1; i < 4; i++) b.box('gloss', [x0 + (i * len) / 4, F + h / 2, z0 + 0.004], [0.014, h - 0.06, 0.008], { color: '#a9c3c2', omit: 'Z' })
  panels(b, [x0 + 1.1, xc, x1 - 1.1], [134], F + h, 0.9, 0.2)
  // CREATIVITY broken into three black lines, big and small letters mixed.
  s.signs.sign([-40.1, F + 1.72, z1 - 0.014], FACE.n, 1.15, 1.2, (g, w, hh) => {
    ;[['C', 0.12, 0.2, 0.4], ['R', 0.39, 0.16, 0.24], ['E', 0.62, 0.2, 0.4], ['A', 0.24, 0.52, 0.42], ['T', 0.55, 0.5, 0.36], ['V', 0.16, 0.83, 0.36], ['I', 0.37, 0.8, 0.3], ['T', 0.53, 0.83, 0.3], ['Y', 0.78, 0.85, 0.42]].forEach(([c, x, y, px]) => line(g, c as string, (x as number) * w, (y as number) * hh, (px as number) * hh, { align: 'left', weight: 700, color: '#141517' }))
  }, 200)
  // Garment rail at the west end.
  b.tube('chrome', [-43.5, F + 1.7, 133.45], [-43.5, F + 1.7, 134.8], 0.016, { seg: 6 })
  for (const z of [133.45, 134.8]) b.tube('chrome', [-43.5, F, z], [-43.5, F + 1.7, z], 0.016, { seg: 6 })
  for (let i = 0; i < 9; i++) b.box('fabric', [-43.5, F + 1.18, 133.58 + i * 0.135], [0.44, 0.94 - (i % 3) * 0.08, 0.045], { color: ['#e9dfcc', '#e3a9a2', '#7c2b3a', '#6a4a8a', '#e8b730', '#efe9dc'][i % 6] })
  // Two dressed forms, then white steps at the back and a long white table in front.
  for (const [x, z, t] of [[-42.55, 134.4, '#efe4cd'], [-41.75, 134.15, '#e6d8bc']] as const) outfit(b, [x, F, z], Math.PI, { kind: 'gown', top: t, skirt: t, trim: '#b9a27a' })
  for (const [i, x] of [-40.6, -39.75, -38.9, -38.05].entries()) b.box('paint', [x, F + (0.62 + i * 0.13) / 2, 134.72], [0.83, 0.62 + i * 0.13, 0.55], { color: white, omit: 'y' })
  const on = (i: number) => F + 0.62 + i * 0.13
  pot(b, 2, [-40.75, on(0), 134.7], 0.8, '#3a3f44')
  pot(b, 0, [-40.35, on(0), 134.75], 0.6, '#49707a')
  b.geometry('gloss', RING, [-39.9, on(1) + 0.24, 134.72], { color: '#17181a' })
  for (const [x, i, c, k] of [[-39.55, 1, '#c79f6e', 0.6], [-39, 2, '#6d4a35', 0.7], [-38.72, 2, '#d8c09a', 0.5]] as const) pot(b, i, [x, on(i), 134.7], k, c)
  // Rolled turbans: a dome on a thick band.
  for (const [x, c, d] of [[-38.25, '#24465e', '#e8b730'], [-37.85, '#7c2b3a', '#c1592f']] as const) {
    b.geometry('fabric', RING, [x, on(3) + 0.05, 134.7], { rot: [Math.PI / 2, 0, 0], scale: [0.62, 0.62, 0.9], color: d })
    b.geometry('fabric', BALL, [x, on(3) + 0.08, 134.7], { scale: [0.1, 0.12, 0.1], color: c })
  }
  bench(b, [-39.35, F, 133.62], 0, { w: 3.5, d: 0.7, h: 0.62, top: white, cupboard: white })
  const dye = ['#8a5c38', '#24465e', '#3b7a57', '#9a6b43', '#c9b391', '#17181a']
  for (let i = 0; i < 11; i++) tinyChair(b, [-40.9 + i * 0.17, F + 0.62, 133.5 + (i % 3) * 0.13], [0, (i * 0.9) % 3, 0], dye[i % 6], 1.15)
  for (let i = 0; i < 7; i++) b.tube('paint', [-38.75 + (i % 4) * 0.27, F + 0.62, 133.47 + (i % 2) * 0.24], [-38.75 + (i % 4) * 0.27, F + 0.7, 133.47 + (i % 2) * 0.24], 0.1, { r2: 0.085, seg: 12, caps: true, color: ['#7c2b3a', '#c1592f', '#8f4a4b'][i % 3] })
  s.soft.room(x0, x1, z0, z1, F, F + h, { width: 0.6, open: 'n' })
}

/** Two rows of red lockers with white frames, red sacks thrown on top. */
function lockers(s: Space, xe: number, z: number) {
  const { b } = s, n = 7, w = 0.6, h = 0.92, len = n * w, x0 = xe - len, d = 0.46, y0 = 0.08
  b.box('paint', [xe - len / 2, F + y0 / 2 + (h * 2 + 0.06) / 2, z + d / 2], [len + 0.04, y0 + h * 2 + 0.06, d], { color: '#f1f0ec', omit: 'yz' })
  b.collider([xe - len / 2, F + 1, z + d / 2], [len + 0.04, 2, d])
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
    const x = x0 + (i + 0.5) * w, y = F + y0 + (k + 0.5) * h
    b.box('gloss', [x, y, z + d + 0.008], [w - 0.05, h - 0.05, 0.016], { color: '#c0202c', omit: 'z' })
    b.box('paint', [x - 0.14, y + 0.3, z + d + 0.018], [0.14, 0.07, 0.004], { color: '#f4f4f1', omit: 'z' })
    b.box('paint', [x + 0.2, y, z + d + 0.024], [0.03, 0.12, 0.016], { color: '#26282b', omit: 'z' })
    for (let q = 0; q < 3; q++) b.box('paint', [x, y - 0.26 - q * 0.04, z + d + 0.017], [0.26, 0.012, 0.003], { color: '#7e141d', omit: 'z' })
  }
  for (let i = 0; i < 5; i++) b.geometry('fabric', BALL, [x0 + 0.5 + i * 0.8, F + 2.06, z + 0.24], { scale: [0.3, 0.15 + (i % 2) * 0.04, 0.19], rot: [0, i, 0.06], color: i % 3 ? '#a81f2b' : '#7c1a22' })
  s.soft.patch(xe - len / 2, F + 0.013, z + d, len + 0.6, 1.3, 0.55, 0.6)
}

/** White ribs with pairs of red arrowheads pointing both ways. */
function chevrons(s: Space, z: number) {
  const x0 = -41.1, x1 = -37.75
  ribs(s.b, z, 's', x0, x1, F + 0.1, F + 3.1, '#eceae5', 0.15)
  const heads = (right: boolean): Draw => (g, w, h) => {
    g.fillStyle = '#c4313a'
    for (const i of [0, 1]) {
      g.beginPath()
      const a = right ? w * (0.04 + i * 0.48) : w * (0.96 - i * 0.48), t = right ? a + w * 0.44 : a - w * 0.44
      g.moveTo(a, h * 0.04)
      g.lineTo(t, h * 0.5)
      g.lineTo(a, h * 0.96)
      g.fill()
    }
  }
  s.signs.sign([-39.4, F + 2.2, z + 0.046], FACE.s, 1.5, 0.95, heads(true), 90)
  s.signs.sign([-39.4, F + 1.1, z + 0.046], FACE.s, 1.5, 0.95, heads(false), 90)
}

/** The blue wall with its white wings, a wooden rack and a bent-pipe frame left in front of it. */
function wings(s: Space, z: number) {
  const { b } = s, x0 = E0 + 0.02, x1 = -41.14, x = (x0 + x1) / 2
  b.box('paint', [x, F + 1.65, z + 0.012], [x1 - x0, 3.3, 0.024], { color: '#3f9ecb', omit: 'zyY' })
  s.signs.sign([-42.35, F + 1.85, z + 0.03], FACE.s, 2.3, 2.1, (g, w, h) => {
    // Long flight feathers fan out and down from each shoulder, shorter ones lie over them.
    for (const k of [-1, 1]) for (const [n, len, wide, tone] of [[13, 0.46, 0.028, '#f4f7f8'], [10, 0.31, 0.027, '#dbe7ec'], [8, 0.17, 0.026, '#ffffff']] as const) for (let i = 0; i < n; i++) {
      const t = i / (n - 1), sx = w * (0.5 + k * (0.08 + t * 0.3)), sy = h * (0.42 - 0.3 * Math.sin(t * 1.9))
      g.save()
      g.translate(sx, sy)
      g.rotate(-k * (0.08 + t * 0.75))
      g.fillStyle = tone
      g.strokeStyle = '#9fc0cd'
      g.lineWidth = w * 0.004
      g.beginPath()
      g.ellipse(0, h * len * 0.5 * (1 - 0.25 * t), w * wide, h * len * 0.55 * (1 - 0.25 * t), 0, 0, 7)
      g.fill()
      g.stroke()
      g.restore()
    }
  }, 190)
  // Rack, ladder-backed, and the pipe frame.
  for (const k of [-1, 1]) for (const dz of [0.16, 0.42]) b.box('timber', [-43.75 + k * 0.36, F + 0.75, z + dz], [0.04, 1.5, 0.04], { color: '#b98a58', omit: 'y' })
  for (let i = 0; i < 5; i++) b.box('timber', [-43.75, F + 0.2 + i * 0.31, z + 0.29], [0.76, 0.025, 0.3], { color: '#c79a68' })
  b.collider([-43.75, F + 0.75, z + 0.29], [0.8, 1.5, 0.34])
  const pipe = (a: P3, c: P3) => b.tube('chrome', a, c, 0.018, { seg: 7, color: '#c9ced1' }), px = -42.35, pz = z + 0.5
  for (const k of [-1, 1]) {
    pipe([px + k * 0.4, F, pz - 0.2], [px + k * 0.28, F + 1.05, pz])
    pipe([px + k * 0.4, F, pz + 0.25], [px + k * 0.28, F + 1.05, pz])
    pipe([px + k * 0.4, F + 0.02, pz - 0.2], [px + k * 0.4, F + 0.02, pz + 0.25])
  }
  pipe([px - 0.28, F + 1.05, pz], [px + 0.28, F + 1.05, pz])
  pipe([px - 0.33, F + 0.55, pz + 0.12], [px + 0.33, F + 0.55, pz + 0.12])
  b.collider([px, F + 0.5, pz], [0.8, 1, 0.5])
  s.soft.patch(-43.1, F + 0.013, z + 0.4, 2.5, 1.2, 0.6)
}

/** Between corridor and lift: the clay relief, and the black wall that names the floor, turned to whoever comes in. */
function liftLobby(s: Space) {
  const { b } = s, x = -49.6, z0 = 131, z1 = 134.72, zc = (z0 + z1) / 2, h = 2.65
  dashes(b, 129.4, -51.6, -47.2, F, { rows: [0, 0.75], alongX: true })
  panels(b, [-50.6, -48.3], [127.6], F + HALL, 1.15, 0.28)
  relief(s, [-49.4, F + 1.72, 126])
  s.signs.sign([-47.9, F + 1.5, 126.012], FACE.s, 0.4, 0.26, plate(['CLAY RELIEF', 'Student work'], { bg: INK }), 260)
  // Black cloth over a frame: a shallow fold every hand's width.
  b.box('fabric', [x, F + h / 2, zc], [0.24, h, z1 - z0], { color: '#141416', collide: true, omit: 'y' })
  for (let i = 0; i < 17; i++) b.box('fabric', [x + 0.13, F + 0.22, z0 + 0.11 + i * 0.2185], [0.05, 0.44, 0.1], { color: i % 2 ? '#1c1c1f' : '#101012', omit: 'xy' })
  s.lit.sign([x + 0.124, F + 1.5, zc], FACE.e, z1 - z0 - 0.06, 0.98, (g, w, hh) => {
    fill(g, w, hh, '#060607')
    line(g, 'DESIGNX', w / 2, hh * 0.54, hh * 0.9, { weight: 800, color: '#fbf3f4', max: w * 0.95 })
    // Pink bleeds into the white from below, patchier towards the X.
    g.globalCompositeOperation = 'source-atop'
    const r = rng(5)
    for (let i = 0; i < 260; i++) {
      const u = r(), v = r()
      if (v > 0.25 + u * 0.7) continue
      g.fillStyle = ['#f2a3b4', '#e8839b', '#f8c6d0'][i % 3]
      g.globalAlpha = 0.55
      g.globalCompositeOperation = 'multiply'
      g.beginPath()
      g.arc(u * w, hh * (1 - v * 0.95), hh * (0.03 + r() * 0.06), 0, 7)
      g.fill()
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
  }, 200)
  s.soft.patch(x + 0.9, F + 0.013, zc, 2, 3.8, [1.3, 1.2, 1.24], 0.9)
  s.signs.sign([x - 0.126, F + 1.65, 132.3], FACE.w, 1.9, 0.98, directory([['Studios, ceramics', '←'], ['Bridge to the library', '↑'], ['Media lab, textiles', '→']]), 210)
  // Spots on a track, plants, and the green rope strung between them.
  b.box('paint', [-47.9, F + HALL - 0.04, zc], [0.05, 0.05, 2.6], { color: '#f0f0ee' })
  for (const dz of [-0.9, 0, 0.9]) b.tube('paint', [-47.9, F + HALL - 0.08, zc + dz], [-48.1, F + HALL - 0.24, zc + dz], 0.055, { seg: 10, caps: true, color: '#f4f4f2' })
  const line3: P3[] = [[-49.35, F + 0.5, 130.7], [-48.45, F + 0.46, 131.35], [-48.4, F + 0.42, 132.5], [-48.45, F + 0.46, 133.6]]
  for (const [i, [px, , pz]] of line3.entries()) if (i) {
    leafy(b, [px, F, pz], 1, i)
    s.soft.patch(px, F + 0.013, pz, 0.8, 0.8, 0.5)
    b.tube('paint', line3[i - 1], line3[i], 0.012, { seg: 5, color: '#3f9a5c' })
  }
  branches(s, [-51.1, F, CORE_S])
  // Blue light from the stair side.
  s.soft.patch(-51.6, F + 0.013, 128, 3, 3, [0.9, 0.97, 1.22], 1.4)
  s.soft.room(-52, WW, 126, 134.8, F, F + HALL, { width: 0.6, open: 'ew' })
}
const RING = new THREE.TorusGeometry(0.17, 0.06, 8, 18)

/** Sixty square tiles with a peacock, a sun and folded hands standing off them. */
function relief(s: Space, c: P3) {
  const { b } = s, clay = ['#cda878', '#c59c6b', '#d4b186'], n = 10, m = 6, t = 0.22
  const at = (x: number, y: number, z: number): P3 => [c[0] + x, c[1] + y, c[2] + z]
  b.box('paint', at(0, 0, 0.015), [n * t + 0.12, m * t + 0.12, 0.03], { color: '#3a3027', omit: 'z' })
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) b.box('stone', at((i - (n - 1) / 2) * t, (k - (m - 1) / 2) * t, 0.045), [t - 0.012, t - 0.012, 0.03], { color: clay[(i * 7 + k * 5) % 3], omit: 'z' })
  const rod = (a: [number, number], e: [number, number], r: number, color = '#b98755') => b.tube('stone', at(a[0], a[1], 0.065), at(e[0], e[1], 0.065), r, { seg: 7, color, r2: r * 0.55 })
  // Sun: a disc and rays, top right.
  b.geometry('stone', BALL, at(0.62, 0.32, 0.055), { scale: [0.15, 0.15, 0.05], color: '#b98755' })
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    rod([0.62 + Math.cos(a) * 0.19, 0.32 + Math.sin(a) * 0.19], [0.62 + Math.cos(a) * 0.31, 0.32 + Math.sin(a) * 0.31], 0.016)
  }
  // Peacock: body, neck, head, and a fan of feathers with eyes.
  b.geometry('stone', BALL, at(-0.5, -0.16, 0.055), { scale: [0.2, 0.12, 0.06], rot: [0, 0, 0.3], color: '#b07d4c' })
  rod([-0.38, -0.1], [-0.3, 0.2], 0.05, '#b07d4c')
  b.geometry('stone', BALL, at(-0.28, 0.24, 0.06), { scale: [0.055, 0.045, 0.04], color: '#b07d4c' })
  rod([-0.24, 0.24], [-0.17, 0.21], 0.014)
  for (let i = 0; i < 9; i++) {
    const a = 1.9 + i * 0.17, r = 0.5
    const e: [number, number] = [-0.58 + Math.cos(a) * r, -0.18 + Math.sin(a) * r]
    rod([-0.58, -0.18], e, 0.013)
    b.geometry('stone', BALL, at(e[0], e[1], 0.055), { scale: [0.04, 0.055, 0.03], rot: [0, 0, a - 1.57], color: '#a8713f' })
  }
  for (const k of [-1, 1]) rod([-0.48 + k * 0.05, -0.26], [-0.48 + k * 0.06, -0.5], 0.012)
  // Folded hands, low on the right.
  for (const k of [-1, 1]) {
    rod([0.35 + k * 0.17, -0.58], [0.35 + k * 0.045, -0.32], 0.06, '#c08d5a')
    b.geometry('stone', BALL, at(0.35 + k * 0.035, -0.18, 0.06), { scale: [0.045, 0.17, 0.045], rot: [0, 0, k * 0.1], color: '#c08d5a' })
  }
  b.box('chrome', at(0, 0.98, 0.16), [1.9, 0.035, 0.05], { color: '#26282b' })
  s.soft.glow(at(0, 0.15, 0.07), [0, 1], 3.2, 2.2, [1.45, 1.36, 1.18], 0.7)
}
/** A dark upturned root on the floor with thin black wires spreading up the wall. */
function branches(s: Space, p: P3) {
  const { b } = s, r = rng(41), z = p[2] - 0.05, wood = '#2a211b'
  const grow = (a: P3, angle: number, len: number, rad: number, depth: number) => {
    const e: P3 = [a[0] + Math.cos(angle) * len, a[1] + Math.sin(angle) * len, Math.min(z, a[2] + (z - a[2]) * 0.6)]
    b.tube(rad > 0.018 ? 'timber' : 'paint', a, e, rad, { r2: rad * 0.66, seg: rad > 0.03 ? 8 : 4, color: rad > 0.018 ? wood : '#17181a' })
    if (depth > 0) for (let i = 0; i < (depth > 3 ? 3 : 2); i++) grow(e, angle + (i - (depth > 3 ? 1 : 0.5)) * (0.55 + r() * 0.35) + (r() - 0.5) * 0.3, len * (0.7 + r() * 0.16), rad * 0.62, depth - 1)
  }
  b.box('paint', [p[0], F + 0.2, p[2] - 0.32], [0.9, 0.4, 0.6], { color: '#f3f1ec', collide: true, omit: 'y' })
  grow([p[0], F + 0.38, p[2] - 0.3], Math.PI / 2, 0.42, 0.1, 5)
  s.soft.patch(p[0], F + 0.013, p[2] - 0.4, 1.7, 1.4, 0.5, 0.5)
}

/** Block A, level 2: the open studios of the design floor, and the plan that puts lobby, corridor and studios together. */
import * as THREE from 'three'
import { rng, type PropItem } from '../../kit'
import { roomById } from '../../world/rooms'
import { core } from './core'
import { BALL, CREAM, DOOR, E0, E1, F2 as F, FORM, SKIRT, WE, WW, clearAt } from './designBase'
import { corridor } from './designHall'
import { lobby } from './designLobby'
import type { SeatSpot } from './parts'
import { abstract, bench, computer, easel, pot, stool } from './pieces'
import { fill, line, type Draw } from './sheet'
import { FACE, IN, LOOK, Space, besideDoor, ceiling, floor, framed, shutDoor, skirting, strip, wallX, wallZ, windowWall } from './space'
import { ROOM } from './upperKit'

export * from './designBase'
export { HALL, ROOM } from './upperKit'

const room = (id: string) => roomById(id)

// ---------------------------------------------------------------- studios on the east side

const dado = (s: Space, x0: number, x1: number, z0: number, z1: number, h: number, color: string, skip: readonly (readonly ['n' | 's' | 'e' | 'w', number, number])[]) => skirting(s.b, x0, x1, z0, z1, F, skip, color, h)

function printStudio(s: Space) {
  const { b } = s, { z0, z1 } = room('print-studio'), x1 = E1 - 0.2, top = F + ROOM
  floor(b, WE, E1, z0 - 0.1, z1 + 0.05, F, 'concrete', '#b4b8ba')
  ceiling(s, WE, E1, z0 - 0.1, z1 + 0.05, top)
  windowWall(s, 'e', z0, z1, F, ROOM, [118, 120.4, 122.8].map((at) => ({ at, w: 1.75, sill: 0.95, h: 1.9, cols: 2, blind: { color: '#a5502c', drop: at === 120.4 ? 1 : 0.62 } })), { color: CREAM })
  dado(s, E0, x1, z0, z1, 1, '#c3a27c', [['w', 120.95, 122.25]])
  b.box('plaster', [(E0 + x1) / 2, top - 0.2, 120.4], [x1 - E0, 0.4, 0.35], { color: CREAM })
  for (const x of [-42.4, -39.6, -36.8, -34.4]) for (const z of [118.2, 122.6]) strip(b, [x, top - 0.12, z], 1.4)
  besideDoor(b, E0, F, 120.95, 'e', 'n', DOOR)
  // White display band with lino prints pegged on it.
  b.box('paint', [-37.6, F + 1.75, z0 + 0.01], [8.6, 1.3, 0.02], { color: '#fbfaf6', omit: 'z' })
  for (let i = 0; i < 6; i++) framed(s, [-41 + i * 1.4, F + 1.75, z0 + 0.02], 's', 0.9, 1.1, lino(i), { frame: '#f3efe6', edge: 0.01, ppm: 170, depth: 0.012 })
  for (let i = 0; i < 11; i++) framed(s, [-43 + i * 0.42, F + 1.7 + (i % 2) * 0.32, z1], 'n', 0.26, 0.26, lino(i + 6), { edge: 0.02, ppm: 160 })
  // Etching press.
  const [px, pz] = [-39.4, 119.2]
  b.at([px, F, pz], 0, () => {
    const iron = '#1c1d20'
    for (const k of [-1, 1]) {
      b.box('gloss', [0, 0.45, k * 0.48], [0.5, 0.9, 0.09], { color: iron })
      b.box('gloss', [0, 1.12, k * 0.48], [0.28, 0.5, 0.09], { color: iron })
      b.tube('chrome', [0, 1.36, k * 0.48], [0, 1.52, k * 0.48], 0.025, { seg: 8 })
      b.box('gloss', [0, 1.53, k * 0.48], [0.22, 0.025, 0.025], { color: iron })
    }
    b.box('chrome', [0, 0.95, 0], [2.1, 0.035, 0.82], { color: '#c6cbce' })
    b.box('fabric', [0.3, 0.975, 0], [1.1, 0.02, 0.76], { color: '#e8e0cf' })
    b.tube('chrome', [0, 1.09, -0.43], [0, 1.09, 0.43], 0.11, { seg: 16, caps: true, color: '#d3d8da' })
    b.tube('chrome', [0, 0.82, -0.43], [0, 0.82, 0.43], 0.09, { seg: 14 })
    b.geometry('gloss', BIGWHEEL, [0, 1.09, 0.62], { color: iron })
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      b.tube('gloss', [0, 1.09, 0.62], [Math.cos(a) * 0.46, 1.09 + Math.sin(a) * 0.46, 0.62], 0.014, { seg: 5, color: iron })
      b.tube('chrome', [Math.cos(a) * 0.46, 1.09 + Math.sin(a) * 0.46, 0.62], [Math.cos(a) * 0.46, 1.09 + Math.sin(a) * 0.46, 0.76], 0.016, { seg: 5 })
    }
    b.collider([0, 0.75, 0.05], [2.1, 1.5, 1.3])
  })
  s.soft.patch(px, F + 0.013, pz, 3, 2.1, 0.45, 0.6)
  // Work tables with cupboards, stools and inks.
  for (const [x, z] of [[-41.6, 122.6], [-37, 122.6]] as const) {
    bench(b, [x, F, z], 0, { w: 2.4, d: 1.1, cupboard: '#d9d5cb' })
    s.soft.patch(x, F + 0.013, z, 3.3, 2, 0.55, 0.6)
    for (let i = 0; i < 5; i++) b.tube('paint', [x - 0.9 + i * 0.2, F + 0.88, z - 0.3], [x - 0.9 + i * 0.2, F + 0.96, z - 0.3], 0.06, { seg: 10, caps: true, color: ['#b3202a', '#1c1d20', '#f0a02c', '#2f7fa5', '#3b7a57'][i] })
    b.box('paint', [x + 0.55, F + 0.89, z + 0.1], [0.6, 0.015, 0.45], { color: '#f8f5ec', rot: [0, 0.2, 0] })
    b.tube('gloss', [x + 0.2, F + 0.93, z - 0.12], [x + 0.2, F + 0.93, z + 0.1], 0.03, { seg: 8, caps: true, color: '#1c1d20' })
    for (const dx of [-0.8, 0, 0.8]) stool(b, [x + dx, F, z - 0.85])
  }
  b.box('gloss', [-34, F + 1, 116.35], [1.2, 2, 0.6], { color: '#1c1d20', collide: true, omit: 'y' })
  for (const x of [-34.02, -33.98]) b.box('chrome', [x + (x < -34 ? -0.05 : 0.05), F + 1, 116.66], [0.02, 0.3, 0.02])
  for (const [x, z] of [[-42.8, 116.5], [-41.8, 116.5]] as const) bench(b, [x, F, z], 0, { w: 0.9, d: 0.6, h: 0.8, top: '#aeb4b8', shelf: true })
  // Partitioned cubicle in the far corner.
  wallX(b, -34.9, 122.4, z1, F, 2.4, { t: 0.08, color: '#e6e2d8' })
  wallZ(b, 122.36, -34.94, x1, F, 2.4, { t: 0.08, color: '#e6e2d8' })
  shutDoor(s, [-34.1, F, 122.32], 'n', { color: '#8b8f93', w: 0.85, h: 2 })
  ceiling(s, -34.94, x1, 122.32, z1, F + 2.4, { color: '#e6e2d8' })
  s.soft.room(E0, x1, z0, z1, F, top, {})
}
const BIGWHEEL = new THREE.TorusGeometry(0.46, 0.022, 6, 28)

const lino = (i: number): Draw => (g, w, h) => {
  const ink = ['#17181a', '#a5202c', '#24465e', '#2f5a3f'][i % 4]
  fill(g, w, h, '#f6f2e6')
  g.fillStyle = ink
  g.fillRect(w * 0.08, h * 0.07, w * 0.84, h * 0.86)
  g.strokeStyle = g.fillStyle = '#f6f2e6'
  g.lineWidth = Math.max(1, w * 0.014)
  const kind = i % 5, cx = w / 2, cy = h / 2
  if (kind === 0) for (let k = 0; k < 13; k++) { g.beginPath(); g.ellipse(cx, h * 0.93, w * (0.03 + k * 0.032), h * (0.1 + k * 0.06), 0, Math.PI, 0); g.stroke() }
  else if (kind === 1) {
    for (let k = 0; k < 20; k++) { const a = (k / 20) * 6.283; g.beginPath(); g.moveTo(cx + Math.cos(a) * w * 0.14, cy + Math.sin(a) * w * 0.14); g.lineTo(cx + Math.cos(a) * w * 0.38, cy + Math.sin(a) * w * 0.38); g.stroke() }
    g.beginPath(); g.arc(cx, cy, w * 0.1, 0, 7); g.fill()
  } else if (kind === 2) for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(w * 0.12, h * (0.16 + k * 0.085)); g.bezierCurveTo(w * 0.35, h * (0.05 + k * 0.09), w * 0.6, h * (0.28 + k * 0.085), w * 0.88, h * (0.13 + k * 0.085)); g.stroke() }
  else if (kind === 3) {
    g.beginPath(); g.ellipse(cx, h * 0.38, w * 0.24, h * 0.2, 0, 0, 7); g.fill()
    g.fillRect(w * 0.46, h * 0.5, w * 0.08, h * 0.38)
    g.fillStyle = ink
    for (let k = 0; k < 16; k++) { g.beginPath(); g.ellipse(cx + Math.cos(k * 2.4) * w * 0.035 * Math.sqrt(k) * 1.4, h * 0.38 + Math.sin(k * 2.4) * h * 0.03 * Math.sqrt(k) * 1.4, w * 0.018, h * 0.02, k, 0, 7); g.fill() }
  } else for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(w * (0.17 + x * 0.165), h * (0.16 + y * 0.137), w * 0.06, (x + y) % 2 ? 0 : 3.14, (x + y) % 2 ? 3.14 : 6.28); g.fill() }
}

function liveArt(s: Space): SeatSpot[] {
  const { b } = s, { z0, z1 } = room('live-art'), x1 = E1 - 0.2, top = F + ROOM, seats: SeatSpot[] = []
  floor(b, WE, E1, z0 - 0.15, z1 + 0.1, F, 'concrete', '#b0b4b7')
  ceiling(s, WE, E1, z0 - 0.15, z1 + 0.1, top)
  wallZ(b, 115.9, -44.55, E1, F, ROOM + 0.05, { t: 0.2, color: CREAM, inner: CREAM })
  wallZ(b, z0 - 0.075, -44.55, E1, F, ROOM + 0.05, { color: CREAM })
  windowWall(s, 'e', z0, z1, F, ROOM, [{ at: 107.9, w: 3.5, sill: 0.75, h: 2.2, cols: 4 }, { at: 111.95, w: 2.3, sill: 0.75, h: 2.2, cols: 3 }], { color: CREAM })
  dado(s, E0, x1, z0, z1, 1.05, '#fbfaf7', [['w', 113.15, 114.45]])
  besideDoor(b, E0, F, 113.15, 'e', 'n', DOOR)
  b.tube('paint', [-42.8, top - 0.42, z0 + 0.1], [-42.8, top - 0.42, z1 - 0.1], 0.24, { seg: 16, color: '#f4f5f6' })
  for (let z = z0 + 1; z < z1; z += 1.2) b.tube('paint', [-42.8, top - 0.42, z - 0.02], [-42.8, top - 0.42, z + 0.02], 0.26, { seg: 16, color: '#d9dcde' })
  for (const x of [-40.6, -37.6, -34.8]) for (const z of [108, 110.9, 113.8]) strip(b, [x, top - 0.12, z], 1.4)
  // Easels in a loose ring round a still life.
  const cx = -38.2, cz = 110.9, sets = [['#d23b2f', '#f0a02c', '#24465e'], ['#3b7a57', '#c1592f', '#f3d79a'], ['#2f7fa5', '#e8b730', '#19191c'], ['#8f4a6b', '#e39a7a', '#33475e']]
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2, ex = cx + Math.cos(a) * 3.3, ez = cz + Math.sin(a) * 2.85
    // The canvas looks outward to its painter, who sits facing the middle.
    const r = Math.atan2(-(ex - cx), -(ez - cz))
    easel(s, [ex, F, ez], r, i % 4 === 3 ? sketch(i) : abstract(i + 40, '#f4eedf', sets[i % 4]))
    const ox = cx + Math.cos(a) * 4.15, oz = cz + Math.sin(a) * 3.75
    if (ox > E0 + 0.5 && ox < x1 - 0.4 && oz > z0 + 0.4 && oz < z1 - 0.4 && i % 3 !== 1) {
      stool(b, [ox, F, oz])
      seats.push({ p: [ox, F + 0.46, oz], r: r + Math.PI })
    }
    s.soft.patch(ex, F + 0.013, ez, 1.4, 1.4, 0.55)
  }
  b.box('paint', [cx, F + 0.35, cz], [1.1, 0.7, 1.1], { color: '#efece5', collide: true, omit: 'y' })
  b.box('fabric', [cx, F + 0.71, cz], [1.16, 0.03, 1.16], { color: '#7c2b3a' })
  pot(b, 0, [cx - 0.2, F + 0.72, cz - 0.1], 1.1, '#b06a3c')
  pot(b, 2, [cx + 0.25, F + 0.72, cz + 0.12], 0.9, '#49707a')
  for (const [dx, dz, c] of [[-0.1, 0.3, '#c93a2c'], [0.05, 0.34, '#e0a12e'], [0.02, -0.32, '#7f9a2c']] as const) b.geometry('paint', BALL, [cx + dx, F + 0.78, cz + dz], { scale: 0.055, color: c })
  s.soft.patch(cx, F + 0.013, cz, 2.2, 2.2, 0.45)
  // Canvas rack and sink on the north wall.
  for (let i = 0; i < 9; i++) b.box('paint', [-43.7 + i * 0.13, F + 0.62, z0 + 0.32], [0.03, 0.9 + (i % 3) * 0.12, 0.55], { color: i % 2 ? '#f0ebdf' : '#c9a273', rot: [0, 0, 0.08] })
  b.collider([-43.2, F + 0.5, z0 + 0.32], [1.3, 1, 0.6])
  for (let i = 0; i < 4; i++) framed(s, [-41 + i * 1.75, F + 1.8, z0], 's', 1.25, 0.95, abstract(60 + i, ['#f3e6c9', '#24465e', '#f4eedf', '#c1592f'][i], sets[(i + 1) % 4]), { ppm: 170, edge: 0.02, frame: '#efe9dc' })
  s.soft.room(E0, x1, z0, z1, F, top, {})
  return seats
}
const sketch = (i: number): Draw => (g, w, h) => {
  fill(g, w, h, '#f7f3e8')
  g.strokeStyle = '#4a4640'
  g.lineWidth = w * 0.009
  // Quick outline of the jar and bottle on the table.
  for (let k = 0; k < 3; k++) {
    const j = (k - 1) * w * 0.007
    g.beginPath()
    g.ellipse(w * 0.4 + j, h * 0.56, w * 0.17, h * 0.15, 0, 0, 7)
    g.moveTo(w * 0.32 + j, h * 0.43)
    g.lineTo(w * 0.34 + j, h * 0.36)
    g.lineTo(w * 0.47 + j, h * 0.36)
    g.lineTo(w * 0.49 + j, h * 0.43)
    g.rect(w * 0.62 + j, h * 0.44, w * 0.13, h * 0.27)
    g.moveTo(w * 0.1, h * 0.72 + j)
    g.lineTo(w * 0.9, h * (0.71 + i * 0.002) + j)
    g.stroke()
  }
}

function mediaLab(s: Space): { chairs: PropItem[]; seats: SeatSpot[] } {
  const { b } = s, { z0, z1 } = room('media-lab'), x1 = E1 - 0.2, chairs: PropItem[] = [], seats: SeatSpot[] = []
  floor(b, WE, E1, z0 - 0.05, z1 + 0.15, F, 'concrete', '#8f9599')
  // The lecture theatre above sinks into this storey: the ceiling follows its rows, lowest at the north end.
  for (let a = z0 - 0.05; a < z1; ) {
    const c = Math.min(z1 + 0.15, a < 138.5 ? 138.6 : a + 1), h = clearAt(a + 0.01), next = clearAt(c + 0.01)
    b.box('plaster', [(WE + E1) / 2, F + h + 0.02, (a + c) / 2], [E1 - WE, 0.04, c - a], { color: '#f8f9fb', collide: true })
    if (c < z1) b.box('plaster', [(E0 + x1) / 2, F + (h + next) / 2, c - 0.01], [x1 - E0, next - h + 0.04, 0.02], { color: '#e6e8ea', omit: 'z' })
    a = c
  }
  wallZ(b, 135.1, -44.55, E1, F, 2.5, { color: CREAM, inner: CREAM })
  wallZ(b, z1 + 0.075, -44.55, E1, F, ROOM + 0.05, { color: '#33495e' , inner: '#33495e' })
  const blind = { color: '#c9ccce', drop: 0.25 }
  windowWall(s, 'e', z0, 138.6, F, 2.5, [{ at: 136.95, w: 2.3, sill: 0.75, h: 1.6, cols: 2, blind }], { color: CREAM })
  windowWall(s, 'e', 138.6, z1, F, 2.65, [{ at: 141.4, w: 4, sill: 0.75, h: 1.75, cols: 4, blind }], { color: CREAM })
  for (const a of [139.6, 140.6, 141.6, 142.6, 143.6, 144.6]) {
    const c = Math.min(z1, a + 1), h = clearAt(a + 0.01) - 2.65
    b.box('plaster', [x1 + 0.03, F + 2.65 + h / 2, (a + c) / 2], [0.06, h, c - a], { color: CREAM, collide: true, omit: 'XyYzZ' })
  }
  besideDoor(b, E0, F, 136.95, 'e', 'n', DOOR)
  for (const z of [137.6, 140.2, 142.8]) for (const x of [-42.4, -39.2, -36]) b.box('light', [x, F + clearAt(z) - 0.012, z], [1.6, 0.02, 0.16], { omit: 'Y' })
  // Two wavy white tables, six computers on each, back to back.
  const screens = [0, 1, 2, 3].map((i) => s.lit.cell(0.51, 0.29, desktop(i), 480))
  for (const [j, zc] of [138.4, 142.2].entries()) {
    const wave = (x: number) => zc + Math.sin((x + 38.4) * 0.9 + j) * 0.32
    const top = F + 0.755, low = top - 0.045, color = '#f6f7f8'
    for (let i = 0; i < 24; i++) {
      const x = -42.1 + i * 0.32 + 0.16, z = wave(x), [a, c] = [x - 0.16, x + 0.16], [za, zc2] = [wave(a), wave(c)]
      b.quad('gloss', [[a, top, za + 0.75], [c, top, zc2 + 0.75], [c, top, zc2 - 0.75], [a, top, za - 0.75]], { color })
      b.quad('gloss', [[a, low, za + 0.75], [c, low, zc2 + 0.75], [c, top, zc2 + 0.75], [a, top, za + 0.75]], { color })
      b.quad('gloss', [[c, low, zc2 - 0.75], [a, low, za - 0.75], [a, top, za - 0.75], [c, top, zc2 - 0.75]], { color })
      if (i === 0) b.quad('gloss', [[a, low, za - 0.75], [a, low, za + 0.75], [a, top, za + 0.75], [a, top, za - 0.75]], { color })
      if (i === 23) b.quad('gloss', [[c, low, zc2 + 0.75], [c, low, zc2 - 0.75], [c, top, zc2 - 0.75], [c, top, zc2 + 0.75]], { color })
      if (i % 6 === 3) b.tube('paint', [x, F, z], [x, F + 0.71, z], 0.07, { seg: 12, color: '#d7dadd' })
    }
    b.collider([-38.3, F + 0.37, zc], [7.7, 0.74, 1.8])
    s.soft.patch(-38.3, F + 0.013, zc, 8.8, 3.6, 0.52, 0.9)
    for (let i = 0; i < 6; i++) {
      const x = -41.5 + i * 1.28, side = i % 2 ? 1 : -1, z = wave(x) + side * 0.18, r = side > 0 ? LOOK.n : LOOK.s
      computer(s, [x, F + 0.755, z], r, screens[(i + j) % 4])
      const cz = zc + side * 1.25
      chairs.push({ p: [x + 0.05, F, cz], r: r + (i - 2.5) * 0.08, color: '#3a3f44' })
      seats.push({ p: [x + 0.05, F + 0.5, cz], r })
    }
  }
  s.lit.sign([-38.4, F + 1.85, z1 - 0.012], FACE.n, 3.2, 1.6, (g, w, h) => {
    fill(g, w, h, '#101a26')
    const cols = ['#ff7a3c', '#ffd24a', '#3cc6b0', '#5a8dff', '#e65aa0']
    for (let i = 0; i < 40; i++) {
      g.fillStyle = cols[i % 5]
      g.globalAlpha = 0.85
      const q = h * (0.1 + 0.32 * Math.abs(Math.sin(i * 1.3)))
      g.fillRect(w * (0.04 + i * 0.0232), h * 0.78 - q, w * 0.016, q)
    }
    g.globalAlpha = 1
    line(g, 'DIGITAL MEDIA LAB', w * 0.04, h * 0.18, h * 0.12, { align: 'left', weight: 700, color: '#fff' })
  }, 150)
  b.box('paint', [-38.4, F + 1.85, z1 - 0.004], [3.3, 1.7, 0.008], { color: '#0d0f12', omit: 'Z' })
  s.soft.room(E0, x1, z0, z1, F, F + 2.5, { ceiling: 1, walls: 1 })
  return { chairs, seats }
}
const desktop = (i: number): Draw => (g, w, h) => {
  fill(g, w, h, ['#22262b', '#1d2733', '#2a2430', '#eef0f2'][i])
  g.fillStyle = '#3a4048'
  g.fillRect(0, 0, w, h * 0.06)
  if (i === 0) {
    // Timeline editor.
    g.fillStyle = '#5b8fb0'; g.fillRect(w * 0.3, h * 0.1, w * 0.4, h * 0.42); g.fillStyle = '#f0b45a'; g.beginPath(); g.arc(w * 0.55, h * 0.27, h * 0.08, 0, 7); g.fill()
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { g.fillStyle = ['#d2693c', '#4aa37a', '#5a78d2', '#c9a53a'][r]; g.fillRect(w * (0.04 + k * 0.155 + r * 0.01), h * (0.6 + r * 0.09), w * 0.13, h * 0.065) }
  } else if (i === 1) {
    // Wireframe model.
    g.strokeStyle = '#7fd0e6'; g.lineWidth = 1.2
    for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(w / 2, h * 0.53, w * 0.2 * Math.abs(Math.cos(k * 0.35)), h * 0.36, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(w / 2, h * (0.2 + k * 0.083), w * 0.2 * Math.sin((k + 0.6) / 9.2 * 3.14), h * 0.03, 0, 0, 7); g.stroke() }
  } else if (i === 2) {
    g.fillStyle = '#f6efe2'; g.fillRect(w * 0.2, h * 0.12, w * 0.5, h * 0.8); g.fillStyle = '#d23b2f'; g.beginPath(); g.arc(w * 0.38, h * 0.42, h * 0.18, 0, 7); g.fill(); g.fillStyle = '#24465e'; g.fillRect(w * 0.42, h * 0.45, w * 0.2, h * 0.36)
    ;['#d23b2f', '#24465e', '#f0a02c', '#3b7a57'].forEach((c, k) => { g.fillStyle = c; g.fillRect(w * 0.78, h * (0.14 + k * 0.12), w * 0.16, h * 0.09) })
  } else {
    for (let k = 0; k < 3; k++) { g.fillStyle = ['#ffb199', '#a5d8c6', '#b8c7f2'][k]; g.fillRect(w * (0.08 + k * 0.3), h * 0.2, w * 0.24, h * 0.34); g.fillStyle = '#aeb4ba'; for (let n = 0; n < 4; n++) g.fillRect(w * (0.08 + k * 0.3), h * (0.62 + n * 0.07), w * (n === 3 ? 0.13 : 0.24), h * 0.03) }
  }
}

// ---------------------------------------------------------------- west side

function ceramics(s: Space) {
  const { b } = s, { x0, x1, z0, z1 } = room('ceramics'), top = F + ROOM, xi = x0 + 0.2, grey = '#a3a6a9'
  floor(b, x0, WW, z0 - 0.15, z1 + 0.1, F, 'concrete', '#8f9395')
  ceiling(s, x0, WW, z0 - 0.15, z1 + 0.1, top, { color: '#4a4d51' })
  windowWall(s, 'w', z0, z1, F, ROOM, [{ at: 119.3, w: 2.6, sill: 1, h: 2, blind: { color: '#53575b', drop: 0.9 } }, { at: 123.9, w: 2.4, sill: 1, h: 2, blind: { color: '#53575b', drop: 0.9 } }], { color: grey })
  wallZ(b, z0 - 0.075, x0, WW, F, ROOM + 0.05, { color: grey, inner: CREAM })
  b.box('plaster', [(x0 + x1) / 2, F + ROOM / 2, z1 - 0.006], [x1 - x0, ROOM, 0.012], { color: grey, omit: 'ZxXyY' })
  // The corridor wall's inside gets the gallery grey too, broken at the door.
  for (const [a, c] of [[z0, 123.25], [124.55, z1]] as const) b.box('plaster', [x1 - 0.006, F + ROOM / 2, (a + c) / 2], [0.012, ROOM, c - a], { color: grey, omit: 'XzZyY' })
  besideDoor(b, x1, F, 123.25, 'w', 'n', DOOR)
  // Spotlights on a track, each with its pool of light.
  const spot = (x: number, z: number, y: number, size: number, tone = 1.75) => {
    b.tube('paint', [x, top - 0.1, z], [x, top - 0.28, z + 0.05], 0.05, { seg: 10, caps: true, color: '#17181a' })
    b.tube('light', [x, top - 0.281, z + 0.05], [x, top - 0.287, z + 0.052], 0.035, { seg: 10, caps: true })
    s.soft.patch(x, y, z, size, size, [tone, tone * 0.95, tone * 0.82], size * 0.42)
  }
  for (const x of [-57, -53.4, -49.8]) b.box('paint', [x, top - 0.06, (z0 + z1) / 2], [0.05, 0.05, z1 - z0 - 0.4], { color: '#17181a' })
  // Everything outside the pools sits in shade.
  s.soft.patch((x0 + x1) / 2, F + 0.011, (z0 + z1) / 2, x1 - x0, z1 - z0, 0.66, 0.4)
  // Folk-pattern table.
  bench(b, [-53.4, F, 120.6], 0, { w: 3, d: 1.2, h: 0.8, top: '#f4efe2', leg: '#f4efe2' })
  const cloth = s.signs.cell(3, 1.2, folk, 150), y = F + 0.803
  s.signs.panel(cloth, [[-54.9, y, 121.2], [-51.9, y, 121.2], [-51.9, y, 120], [-54.9, y, 120]])
  for (const [i, x] of [-54.4, -53.75, -53.1, -52.5].entries()) pot(b, i, [x, F + 0.81, 120.55 + (i % 2) * 0.2], 0.9, ['#c79f6e', '#b98a5a', '#d2b083', '#a8713f'][i])
  spot(-53.4, 120.6, F + 0.815, 2.6)
  // Termite mound on a square of grass.
  b.box('paint', [-50, F + 0.35, 117.7], [1.3, 0.7, 1.3], { color: '#e8e6e0', collide: true, omit: 'y' })
  b.box('carpet', [-50, F + 0.715, 117.7], [1.2, 0.03, 1.2], { color: '#5f8a3a' })
  const r = rng(3)
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.3, d = i ? 0.1 + r() * 0.16 : 0, h = i ? 0.22 + r() * 0.2 : 0.55
    b.tube('stone', [-50 + Math.cos(a) * d, F + 0.72, 117.7 + Math.sin(a) * d], [-50 + Math.cos(a) * d * 0.7, F + 0.72 + h, 117.7 + Math.sin(a) * d * 0.7], 0.15 - i * 0.006, { r2: 0.035, seg: 8, caps: true, color: '#c1592f' })
  }
  spot(-50, 117.7, F + 0.735, 1.9)
  // Pots on plinths along the window side.
  for (const [i, z] of [117, 118.6, 121.4, 123, 124.8].entries()) {
    const h = 0.75 + (i % 3) * 0.18
    b.box('paint', [-58.6, F + h / 2, z], [0.45, h, 0.45], { color: '#e8e6e0', collide: true, omit: 'y' })
    pot(b, [0, 2, 3, 0, 2][i], [-58.6, F + h, z], 1.15, ['#d2b083', '#b98a5a', '#6d4a35', '#c1592f', '#d8c09a'][i])
    if (i % 2 === 0) spot(-57.2, z, F + 0.015, 2.2, 1.5)
  }
  // Four bright canvases, square, on the north wall.
  for (let i = 0; i < 4; i++) {
    framed(s, [-57.2 + i * 1.75, F + 1.7, z0], 's', 1.2, 1.2, abstract(80 + i, ['#f0c23c', '#e2543a', '#2f9a8f', '#3a5fb0'][i], [['#c1392b', '#fff3d6', '#1f1f22'], ['#ffd166', '#3a1f2b', '#fff3d6'], ['#fff3d6', '#0f4c4a', '#f0a02c'], ['#f7b7c8', '#fff3d6', '#16244a']][i]), { ppm: 150, edge: 0.012, frame: '#efe9dc' })
    s.soft.glow([-57.2 + i * 1.75, F + 1.85, z0 + 0.03], [0, 1], 1.9, 2.3, [1.6, 1.52, 1.35], 0.8)
  }
  // Clay shelf and wheel near the door wall.
  for (const yy of [0.4, 0.95, 1.5, 2.05]) b.box('timber', [-53, F + yy, z1 - 0.22], [4.2, 0.035, 0.38], { color: '#a98f78' })
  for (const x of [-55.1, -53, -50.9]) b.box('timber', [x, F + 1.03, z1 - 0.22], [0.04, 2.06, 0.38], { color: '#8a735e', omit: 'y' })
  for (let i = 0; i < 30; i++) pot(b, i * 3 + (i >> 2), [-54.8 + (i % 10) * 0.42, F + [0.42, 0.97, 1.52][Math.floor(i / 10)], z1 - 0.24], 0.62, ['#c79f6e', '#d8c09a', '#a8713f', '#e6d8bf', '#7a5640'][(i * 7) % 5])
  b.collider([-53, F + 1.03, z1 - 0.22], [4.3, 2.06, 0.42])
  s.soft.room(xi, x1, z0, z1, F, top, { floor: 0.5, walls: 0.55 })
}
const folk: Draw = (g, w, h) => {
  fill(g, w, h, '#6b3d22')
  g.strokeStyle = g.fillStyle = '#f6efe0'
  g.lineWidth = h * 0.014
  g.strokeRect(w * 0.02, h * 0.05, w * 0.96, h * 0.9)
  g.strokeRect(w * 0.04, h * 0.1, w * 0.92, h * 0.8)
  // Border of triangles, a ring of dancers in the middle, fields either side.
  for (let i = 0; i < 40; i++) { const x = w * (0.045 + i * 0.0228); g.beginPath(); g.moveTo(x, h * 0.1); g.lineTo(x + w * 0.011, h * 0.17); g.lineTo(x + w * 0.0228, h * 0.1); g.fill(); g.beginPath(); g.moveTo(x, h * 0.9); g.lineTo(x + w * 0.011, h * 0.83); g.lineTo(x + w * 0.0228, h * 0.9); g.fill() }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * 6.283, x = w / 2 + Math.cos(a) * h * 0.24, y = h / 2 + Math.sin(a) * h * 0.24, s = h * 0.035
    g.beginPath(); g.arc(x, y - s * 1.5, s * 0.45, 0, 7); g.fill()
    g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y - s); g.lineTo(x, y); g.lineTo(x + s, y + s); g.lineTo(x - s, y + s); g.lineTo(x, y); g.closePath(); g.fill()
  }
  for (const k of [0.18, 0.82]) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w * k, h * 0.5, h * (0.05 + i * 0.045), 0, 7); g.stroke() }
}

function textiles(s: Space): { chairs: PropItem[]; seats: SeatSpot[] } {
  const { b } = s, { x0, x1, z0, z1 } = room('textiles'), top = F + ROOM, xi = x0 + 0.2, chairs: PropItem[] = [], seats: SeatSpot[] = []
  floor(b, x0, WW, z0 - 0.1, z1 + 0.15, F, 'concrete', '#b9bbba')
  ceiling(s, x0, WW, z0 - 0.1, z1 + 0.15, top)
  windowWall(s, 'w', z0, z1, F, ROOM, [{ at: 137.7, w: 2.6, sill: 1, h: 2 }, { at: 142.3, w: 2.6, sill: 1, h: 2 }], { color: CREAM })
  wallZ(b, z1 + 0.075, x0, WW, F, ROOM + 0.05, { color: CREAM })
  wallZ(b, 134.97, x0, -52, F, ROOM + 0.05, { t: 0.06, color: CREAM, collide: false })
  besideDoor(b, x1, F, 136.95, 'w', 'n', DOOR)
  for (const z of [136.8, 140, 143.2]) for (const x of [-57, -53.4, -49.8]) strip(b, [x, top - 0.12, z], 1.5)
  // Sewing stations in two rows.
  for (const [k, z] of [139, 141.6].entries()) for (let i = 0; i < 4; i++) {
    const x = -57.4 + i * 2
    bench(b, [x, F, z], 0, { w: 1.25, d: 0.6, h: 0.76, top: '#d9c6a5' })
    b.at([x, F + 0.76, z], 0, () => {
      const c = ['#f1f1ee', '#2c4b79'][(i + k) % 2]
      b.box('gloss', [0.05, 0.03, 0], [0.42, 0.06, 0.18], { color: c })
      b.box('gloss', [0.2, 0.17, 0], [0.1, 0.24, 0.13], { color: c })
      b.box('gloss', [0.03, 0.27, 0], [0.42, 0.09, 0.12], { color: c })
      b.box('gloss', [-0.14, 0.19, 0], [0.07, 0.1, 0.1], { color: c })
      b.tube('chrome', [-0.14, 0.14, 0], [-0.14, 0.05, 0], 0.006, { seg: 5 })
      b.tube('paint', [0.12, 0.315, 0], [0.12, 0.38, 0], 0.022, { seg: 8, caps: true, color: ['#d23b2f', '#e8b730', '#3b7a57', '#8f4a6b'][i] })
      b.tube('gloss', [0.255, 0.23, 0], [0.275, 0.23, 0], 0.065, { seg: 14, caps: true, color: '#2a2d31' })
      b.box('fabric', [-0.36, 0.006, 0.05], [0.4, 0.012, 0.5], { color: ['#c1592f', '#e8b730', '#3f7f8c', '#c2557a'][(i * 3 + k) % 4], rot: [0, 0.1, 0] })
    })
    chairs.push({ p: [x, F, z + 0.72], r: LOOK.n + 0.15 * (i - 1.5), color: '#5b6269' })
    if (i % 2 === 0) seats.push({ p: [x, F + 0.46, z + 0.72], r: LOOK.n })
    s.soft.patch(x, F + 0.013, z + 0.2, 2, 1.8, 0.58, 0.6)
  }
  // Dress forms along the south wall.
  for (let i = 0; i < 5; i++) {
    const x = -58.2 + i * 1.15, z = z1 - 0.65, c = ['#e9dfcc', '#24465e', '#c1592f', '#e9dfcc', '#7c2b3a'][i]
    b.geometry('fabric', FORM, [x, F + 0.82, z], { scale: [1, 1, 0.78], color: c })
    if (i % 2) b.geometry('fabric', SKIRT, [x, F + 0.3, z], { color: c })
    b.tube('chrome', [x, F, z], [x, F + 0.84, z], 0.018, { seg: 6 })
    b.tube('timber', [x, F, z], [x, F + 0.03, z], 0.17, { seg: 14, caps: true, color: '#6b4a33' })
    b.collider([x, F + 0.75, z], [0.4, 1.5, 0.4])
    s.soft.patch(x, F + 0.013, z, 0.9, 0.9, 0.5)
  }
  // Shelves of folded cloth and a wall of swatches.
  const cx = -50.1
  for (const yy of [0.12, 0.62, 1.12, 1.62, 2.1]) b.box('timber', [cx, F + yy, z1 - 0.24], [3.6, 0.03, 0.44], { color: '#b59a80' })
  for (const dx of [-1.8, -0.6, 0.6, 1.8]) b.box('timber', [cx + dx, F + 1.06, z1 - 0.24], [0.035, 2.12, 0.44], { color: '#9b8169', omit: 'y' })
  b.collider([cx, F + 1.06, z1 - 0.24], [3.64, 2.12, 0.46])
  const dye = ['#d23b2f', '#f0a02c', '#e8b730', '#3b7a57', '#2f7fa5', '#24465e', '#8f4a6b', '#f1e7d2', '#c1592f']
  for (let i = 0; i < 48; i++) {
    const row = i % 4, col = Math.floor(i / 4), x = cx - 1.62 + (col % 12) * 0.295
    b.box('fabric', [x, F + 0.135 + row * 0.5 + 0.13, z1 - 0.26], [0.25, 0.22 + ((i * 5) % 3) * 0.035, 0.34], { color: dye[(i * 7 + row) % 9], omit: 'y' })
  }
  for (let i = 0; i < 40; i++) b.box('fabric', [-51.7 + (i % 10) * 0.36, F + 1.1 + Math.floor(i / 10) * 0.36, z0 + 0.02], [0.31, 0.31, 0.02], { color: dye[(i * 5 + Math.floor(i / 10) * 2) % 9], omit: 'z' })
  // Cutting table.
  bench(b, [-49.6, F, 140.3], 0, { w: 1.3, d: 2.4, h: 0.9, top: '#e9e4d8', shelf: true })
  s.soft.patch(-49.6, F + 0.013, 140.3, 2.2, 3.3, 0.55, 0.6)
  b.box('fabric', [-49.65, F + 0.905, 140.1], [0.9, 0.012, 1.5], { color: '#e8b730', rot: [0, 0.06, 0] })
  b.box('paint', [-49.3, F + 0.915, 141.2], [0.05, 0.008, 0.6], { color: '#f8f5ec' })
  s.soft.room(xi, x1, z0, z1, F, top, {})
  return { chairs, seats }
}
/** Keeps the sun off inner walls: both long sides, but for the bridge door. */
export function shutOut(s: Space, y: number, door?: number) {
  const [lo, hi] = [y - 0.1, y + 3.85]
  s.shade.alongX(IN.x0 + 0.02, 100.3, IN.z1, lo, hi)
  s.shade.top(hi, IN.x0, IN.x1, 100.3, IN.z1)
  s.shade.alongZ(IN.z1 - 0.05, IN.x0, IN.x1, lo, hi)
  if (door === undefined) return void s.shade.alongX(E1 - 0.02, 100.3, IN.z1, lo, hi)
  s.shade.alongX(E1 - 0.02, 100.3, door - 1, lo, hi)
  s.shade.alongX(E1 - 0.02, door + 1, IN.z1, lo, hi)
  s.shade.alongX(E1 - 0.02, door - 1, door + 1, y + 2.4, hi)
}

export interface DesignPlan { space: Space; coreSpace: Space; chairs: PropItem[]; stools: PropItem[]; seats: SeatSpot[] }

export function buildDesign(): DesignPlan {
  const s = new Space(2048, 1024), coreSpace = new Space(512, 256)
  corridor(s)
  shutOut(s, F, 130)
  lobby(s)
  const seats: SeatSpot[] = []
  printStudio(s)
  seats.push(...liveArt(s))
  const media = mediaLab(s)
  ceramics(s)
  const cloth = textiles(s)
  core(coreSpace, 2, { east: 'open' })
  seats.push(...media.seats, ...cloth.seats)
  return { space: s, coreSpace, chairs: media.chairs, stools: cloth.chairs, seats }
}

/** Block A, levels 3 to 5: A 314 and the psychology lab, the Data Science floor with A 409, and the classroom floor with A 507. */
import { putProp, type PropItem } from '../../kit'
import type { P3 } from '../../types'
import { roomById } from '../../world/rooms'
import { core } from './core'
import type { SeatSpot } from './parts'
import { bench, computer, stool, wallScreen } from './pieces'
import { BRAND, fill, line, paragraph, type Draw } from './sheet'
import { FACE, LOOK, Space, Y, besideDoor, ceiling, floor, framed, shutDoor, strip, wallZ, windowWall } from './space'
import { BALL, CREAM, DOOR, E0, E1, HALL_E, HALL_W, WE, WW } from './studios'
import { classroom } from './upperClass'
import { LAND, S, doorway, glassRoom, glassScreen, hall, letterWall, lookIn, nameplate } from './upperFloor'
import { lectureHall } from './upperHall'
import { PALE, ROOM, brightEnd, directory, glassLeaf, hangPlate } from './upperKit'

export { S }
/** North ends of the corridors: level 3, level 4 at the garden door, level 5. */
export const N3 = 109.85, N4 = 88.95, N5 = 108.05
const X1 = E1 - 0.2

// ================================================================ level 3

function psychology(s: Space): { chairs: PropItem[]; seats: SeatSpot[] } {
  const { b } = s, F = Y(3), { z0, z1 } = roomById('psychology'), top = F + ROOM, chairs: PropItem[] = [], seats: SeatSpot[] = []
  floor(b, WE, E1, z0 - 0.15, z1 + 0.05, F, 'timber', '#d9cbb6')
  ceiling(s, WE, E1, z0 - 0.15, z1 + 0.05, top)
  wallZ(b, z0 - 0.075, WE, E1, F, ROOM + 0.05, { color: '#3f6f78' })
  windowWall(s, 'e', z0, z1, F, ROOM, [{ at: 111.95, w: 2.3, sill: 0.75, h: 2.2, cols: 2, blind: { color: '#d6d9db', drop: 0.2 } }], { color: CREAM })
  besideDoor(b, E0, F, 116.65, 'e', 's', DOOR)
  for (const z of [111.6, 114.6, 117.6, 120.4]) for (const x of [-42.2, -38.6, -35]) b.box('light', [x, top - 0.01, z], [1.4, 0.02, 0.2], { omit: 'Y' })
  // Virtual-reality corner: a marked mat, sensors on stands, headset on its hook.
  const [vx, vz] = [-36, 118.9]
  b.box('carpet', [vx, F + 0.008, vz], [4.4, 0.016, 4.4], { color: '#59626b', omit: 'y' })
  for (const [w, d, dx, dz] of [[4.2, 0.06, 0, 2.05], [4.2, 0.06, 0, -2.05], [0.06, 4.2, 2.05, 0], [0.06, 4.2, -2.05, 0]] as const) b.box('gloss', [vx + dx, F + 0.018, vz + dz], [w, 0.004, d], { color: '#37c0c9', omit: 'y' })
  for (const [dx, dz] of [[-1.9, -1.9], [1.9, 1.9]] as const) {
    b.tube('paint', [vx + dx, F, vz + dz], [vx + dx, F + 2.1, vz + dz], 0.018, { seg: 6, color: '#1b1d20' })
    for (let i = 0; i < 3; i++) b.tube('paint', [vx + dx, F + 0.3, vz + dz], [vx + dx + Math.cos(i * 2.1) * 0.3, F, vz + dz + Math.sin(i * 2.1) * 0.3], 0.012, { seg: 5, color: '#1b1d20' })
    b.box('gloss', [vx + dx, F + 2.13, vz + dz], [0.11, 0.11, 0.11], { color: '#1b1d20', rot: [0, 0.78, 0] })
    b.collider([vx + dx, F + 1, vz + dz], [0.3, 2, 0.3])
  }
  const headset = (p: P3) => {
    b.box('gloss', p, [0.2, 0.11, 0.1], { color: '#f0f1f2' })
    b.box('gloss', [p[0], p[1], p[2] + 0.055], [0.17, 0.08, 0.02], { color: '#1b1d20' })
    b.tube('paint', [p[0] - 0.09, p[1], p[2] - 0.04], [p[0], p[1] + 0.02, p[2] - 0.2], 0.012, { seg: 5, color: '#3d4247' })
    b.tube('paint', [p[0] + 0.09, p[1], p[2] - 0.04], [p[0], p[1] + 0.02, p[2] - 0.2], 0.012, { seg: 5, color: '#3d4247' })
  }
  bench(b, [-39.6, F, 121.45], 0, { w: 1.8, d: 0.65, h: 0.78, top: '#f4f5f6' })
  headset([-39.9, F + 0.85, 121.4])
  headset([-39.4, F + 0.85, 121.45])
  for (const dx of [0.35, 0.55]) b.tube('gloss', [-39.6 + dx, F + 0.8, 121.35], [-39.6 + dx, F + 0.8, 121.5], 0.02, { seg: 8, caps: true, color: '#1b1d20' })
  wallScreen(s, [-36, F + 1.8, z1], FACE.n, 2.2, 1.24, vrView, 170)
  // Recording chair with an electrode cap on a stand, and its amplifier desk.
  putProp(b, 'tubChair', [-39.4, F, 112.2], LOOK.w, { color: '#3f6f78' })
  seats.push({ p: [-39.4, F + 0.42, 112.2], r: LOOK.w, label: 'Sit in the EEG chair' })
  b.tube('chrome', [-38.7, F, 111.4], [-38.7, F + 1.5, 111.4], 0.014, { seg: 6 })
  b.geometry('fabric', BALL, [-38.7, F + 1.55, 111.4], { scale: [0.1, 0.12, 0.11], color: '#e7e3da' })
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, y = 0.02 + (i % 5) * 0.022
    b.geometry('paint', BALL, [-38.7 + Math.cos(a) * 0.1, F + 1.54 + y, 111.4 + Math.sin(a) * 0.11], { scale: 0.014, color: i % 3 ? '#2f7fa5' : BRAND })
  }
  s.soft.patch(-39.4, F + 0.013, 112.2, 1.4, 1.4, 0.5)
  const eeg = s.lit.cell(0.51, 0.29, waves, 480), form = s.lit.cell(0.51, 0.29, survey, 480)
  bench(b, [-42.2, F, 111], 0, { w: 2.6, d: 0.75, h: 0.74, top: '#f4f5f6' })
  computer(s, [-42.7, F + 0.74, 110.95], LOOK.s + Math.PI, eeg)
  computer(s, [-41.8, F + 0.74, 110.95], LOOK.s + Math.PI, form)
  b.box('gloss', [-41.2, F + 0.81, 110.9], [0.3, 0.14, 0.24], { color: '#30363c' })
  chairs.push({ p: [-42.7, F, 111.95], r: LOOK.n, color: '#3a3f44' }, { p: [-41.7, F, 112], r: LOOK.n + 0.3, color: '#3a3f44' })
  seats.push({ p: [-42.7, F + 0.5, 111.95], r: LOOK.n })
  // Survey desks down the middle.
  for (const x of [-42, -40.2]) {
    bench(b, [x, F, 119.6], 0, { w: 1.5, d: 0.7, h: 0.74, top: '#f4f5f6' })
    computer(s, [x, F + 0.74, 119.5], 0, form)
    b.box('fabric', [x - 0.8, F + 0.95, 119.6], [0.03, 0.62, 0.8], { color: '#3f6f78' })
    chairs.push({ p: [x, F, 120.5], r: LOOK.n + 0.15, color: '#3a3f44' })
    s.soft.patch(x, F + 0.013, 119.9, 2, 2, 0.6)
  }
  s.signs.sign([-37.9, F + 1.95, z0 + 0.012], FACE.s, 4.2, 1.6, brain, 190)
  ;[0, 1, 2].forEach((i) => framed(s, [E0, F + 1.7, 111.3 + i * 1.3], 'e', 0.85, 1.15, illusion(i), { ppm: 170 }))
  for (const [x, z] of [[-33.6, 114.6], [-43.5, 121.1]] as const) {
    putProp(b, 'planter', [x, F, z], x)
    s.soft.patch(x, F + 0.013, z, 1.1, 1.1, 0.5)
  }
  s.soft.room(E0, X1, z0, z1, F, top, {})
  return { chairs, seats }
}
const vrView: Draw = (g, w, h) => {
  const k = g.createLinearGradient(0, 0, 0, h)
  k.addColorStop(0, '#0e1a3a')
  k.addColorStop(0.55, '#8b4a8f')
  k.addColorStop(0.56, '#0c1424')
  k.addColorStop(1, '#17335a')
  g.fillStyle = k
  g.fillRect(-4, -4, w + 8, h + 8)
  g.strokeStyle = '#37c0c9'
  g.lineWidth = 1.5
  for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(w / 2 + i * w * 0.02, h * 0.56); g.lineTo(w / 2 + i * w * 0.16, h); g.stroke() }
  for (let i = 0; i < 8; i++) { const y = h * (0.56 + 0.44 * (i / 8) ** 2); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
  g.fillStyle = '#ffd08a'
  g.beginPath()
  g.arc(w / 2, h * 0.5, h * 0.13, Math.PI, 0)
  g.fill()
}
const waves: Draw = (g, w, h) => {
  fill(g, w, h, '#0d1418')
  for (let c = 0; c < 9; c++) {
    g.strokeStyle = ['#6fe0a8', '#ffd24a', '#5ab4ff'][c % 3]
    g.lineWidth = 1.3
    g.beginPath()
    for (let i = 0; i <= 120; i++) g.lineTo((w * i) / 120, h * (0.1 + c * 0.1) + Math.sin(i * (0.35 + c * 0.07)) * h * 0.018 + Math.sin(i * 0.9 + c * 2) * h * 0.016)
    g.stroke()
  }
}
const survey: Draw = (g, w, h) => {
  fill(g, w, h, '#f3f5f7')
  line(g, 'How did you sleep?', w * 0.08, h * 0.2, h * 0.11, { align: 'left', weight: 700, color: '#22262a' })
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i === 3 ? '#2f7fa5' : '#cfd6da'
    g.beginPath()
    g.arc(w * (0.14 + i * 0.18), h * 0.5, h * 0.09, 0, 7)
    g.fill()
  }
  g.fillStyle = '#2f7fa5'
  g.fillRect(w * 0.08, h * 0.74, w * 0.24, h * 0.13)
}
const brain: Draw = (g, w, h) => {
  g.strokeStyle = '#f2e9d8'
  g.lineWidth = h * 0.018
  g.lineCap = 'round'
  const cx = w * 0.24, cy = h * 0.5
  for (const k of [-1, 1]) for (let i = 0; i < 5; i++) {
    g.beginPath()
    g.ellipse(cx + k * h * 0.2, cy, h * (0.17 - i * 0.03), h * (0.38 - i * 0.075), 0, 0.3 * i, 5.6 - i * 0.2)
    g.stroke()
  }
  ;['Psychology', 'and Human', 'Augmentation'].forEach((t, i) => line(g, t, w * 0.43, h * (0.25 + i * 0.25), h * 0.23, { align: 'left', weight: 800, color: '#f2e9d8', max: w * 0.56 }))
}
/** Classic optical illusions. */
const illusion = (i: number): Draw => (g, w, h) => {
  fill(g, w, h, ['#f4efe2', '#22262a', '#f4efe2'][i])
  if (i === 0) for (let r = 11; r > 0; r--) { g.fillStyle = r % 2 ? '#22262a' : '#f4efe2'; g.beginPath(); g.arc(w / 2 + Math.sin(r) * w * 0.02, h * 0.45, r * w * 0.04, 0, 7); g.fill() }
  else if (i === 1) for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = '#e9e4d8'; g.fillRect(w * (0.06 + x * 0.152), h * (0.06 + y * 0.1), w * 0.12, h * 0.076) }
  else {
    g.fillStyle = '#c3202f'
    for (const [x, y, a] of [[0.25, 0.24, 0], [0.75, 0.24, 1], [0.5, 0.64, 2]] as const) { g.beginPath(); g.moveTo(w * x, h * y); const s0 = [0.95, 3.14, 5.24][a]; g.arc(w * x, h * y, w * 0.15, s0 + 0.2, s0 + 5.4); g.fill() }
  }
  line(g, ['Is it moving?', 'Count the dots', 'Where is the triangle?'][i], w / 2, h * 0.92, h * 0.05, { weight: 600, color: i === 1 ? '#e9e4d8' : '#3a3f44', max: w * 0.86 })
}

function level3(s: Space) {
  const F = Y(3), { b } = s, seats: SeatSpot[] = []
  hall(s, F, { north: N3, floor: '#a9adae', wall: CREAM, land: 'open', east: [doorway(116), doorway(146.5, 1.8)], bays: [{ at: 127.75, w: 2.3, sill: 0.75, h: 2.2, cols: 2 }, { at: 131.4, w: 2.6, sill: 0.75, h: 2.2, cols: 3 }] })
  shutDoor(s, [HALL_W, F, 112.4], 'e', { name: 'ANUBHAV STHAL', leaves: 2, color: DOOR })
  shutDoor(s, [HALL_W, F, 118.6], 'e', { name: ['LEARNING', 'RESOURCE CENTRE'], leaves: 2, color: DOOR })
  shutDoor(s, [HALL_W, F, 123.8], 'e', { name: 'LECTURE THEATRE', color: DOOR })
  shutDoor(s, [HALL_W, F, 138.2], 'e', { name: 'SRI RANGAM', leaves: 2, color: DOOR })
  shutDoor(s, [HALL_W, F, 144.2], 'e', { name: 'DHARMAKSHETRAM', leaves: 2, color: DOOR })
  shutDoor(s, [-45.8, F, N3], 's', { name: 'LECTURE THEATRE', leaves: 2, color: DOOR })
  nameplate(s, F, 117.05, 'e', ['PSYCHOLOGY', 'LAB'])
  hangPlate(s, [HALL_E, F + 1.7, 145.1], 'w', 'A 314', 'LECTURE THEATRE', 120)
  framed(s, [HALL_E, F + 1.62, 143.9], 'w', 0.85, 1.25, cognitive, { ppm: 170, edge: 0.012, frame: '#e9efee' })
  ;[111.8, 113.4, 119.4, 120.9].forEach((z, i) => framed(s, [HALL_E, F + 1.65, z], 'w', 0.85, 1.1, i % 2 ? talk(i >> 1) : illusion(i), { ppm: 170 }))
  for (const [i, z] of [137, 140].entries()) framed(s, [HALL_E, F + 1.65, z], 'w', 1.5, 1, landscape(i), { ppm: 150 })
  // Landing: the tree mural and a ring of chairs under it.
  s.signs.sign([-38.8, F + 1.72, LAND[0] + 0.012], FACE.s, 7.4, 2.7, tree, 120)
  for (const [i, x] of [-42.4, -40.6, -37, -35.2].entries()) {
    const r = LOOK.s + (x + 38.8) * 0.12
    putProp(b, 'shellChair', [x, F, 123.7 + Math.abs(x + 38.8) * 0.12], r, { color: ['#4d7a4a', '#e8b730', '#4d7a4a', '#e2762a'][i] })
    seats.push({ p: [x, F + 0.44, 123.7 + Math.abs(x + 38.8) * 0.12], r })
    s.soft.patch(x, F + 0.013, 123.9, 1.1, 1.1, 0.5)
  }
  putProp(b, 'roundTable', [-38.8, F, 124.7], 0, {})
  s.soft.patch(-38.8, F + 0.013, 124.7, 1.7, 1.7, 0.5)
  putProp(b, 'sofa', [-38.8, F, 133.2], LOOK.n, { color: '#5b6f63' })
  s.soft.patch(-38.8, F + 0.013, 133.1, 2.6, 1.9, 0.5)
  for (const k of [-0.4, 0.4]) seats.push({ p: [-38.8 + k, F + 0.45, 133.2], r: LOOK.n })
  for (const x of [-43.7, -33.7]) {
    putProp(b, 'planter', [x, F, 133], x)
    s.soft.patch(x, F + 0.013, 133, 1.1, 1.1, 0.5)
  }
  for (const [i, x] of [-42.2, -35.4].entries()) framed(s, [x, F + 1.7, LAND[1]], 'n', 1.1, 1.4, talk(i), { ppm: 190 })
  // Read from the lift lobby, facing north: the corridor is to the right.
  s.signs.sign([-49.6, F + 1.75, 126.012], FACE.s, 2.6, 0.85, directory([['Psychology Lab', '↑'], ['A 314, mini auditorium', '→']]), 220)
  const lab = psychology(s), hallSeats = lectureHall(s)
  return { chairs: lab.chairs, seats: [...seats, ...hallSeats, ...lab.seats] }
}
/** Teal poster beside the lecture theatre. */
const cognitive: Draw = (g, w, h) => {
  fill(g, w, h, '#1f8a8c')
  g.strokeStyle = '#bfe6df'
  g.lineWidth = w * 0.012
  for (let i = 0; i < 11; i++) {
    g.beginPath()
    g.ellipse(w * 0.5, h * 0.4, w * (0.05 + i * 0.033), h * (0.04 + i * 0.024), i * 0.28, 0, 7)
    g.stroke()
  }
  line(g, 'cognitive', w * 0.1, h * 0.76, h * 0.105, { align: 'left', weight: 800, color: '#fff', max: w * 0.8 })
  line(g, 'how we think, and why', w * 0.1, h * 0.86, h * 0.04, { align: 'left', weight: 500, color: '#dff3ef', max: w * 0.8 })
}
const talk = (i: number): Draw => (g, w, h) => {
  fill(g, w, h, ['#e8b730', '#24465e'][i])
  const ink = i ? '#f4efe2' : '#22262a'
  g.fillStyle = ink
  for (let k = 0; k < 7; k++) g.fillRect(w * (0.1 + k * 0.115), h * (0.62 - 0.05 * ((k * 5) % 7)), w * 0.07, h * (0.12 + 0.05 * ((k * 5) % 7)))
  line(g, ['OPEN MIC', 'FILM NIGHT'][i], w * 0.1, h * 0.16, h * 0.11, { align: 'left', weight: 800, color: ink, max: w * 0.8 })
  g.textAlign = 'left'
  paragraph(g, 'In the mini auditorium. Bring a friend.', w * 0.1, h * 0.84, h * 0.048, w * 0.8, { color: ink, weight: 500 })
}
/** Campus evenings in flat shapes. */
const landscape = (i: number): Draw => (g, w, h) => {
  fill(g, w, h, ['#f3c98b', '#9cc4d8'][i])
  g.fillStyle = ['#e2762a', '#f7efd9'][i]
  g.beginPath()
  g.arc(w * (0.7 - i * 0.4), h * 0.36, h * 0.13, 0, 7)
  g.fill()
  for (let k = 0; k < 9; k++) {
    g.fillStyle = ['#a5523f', '#8a4334', '#b96a50'][k % 3]
    const q = h * (0.2 + ((k * 5 + i * 3) % 4) * 0.07)
    g.fillRect(w * (0.05 + k * 0.1), h * 0.76 - q, w * 0.098, q)
    g.fillStyle = '#f6d58a'
    for (let n = 0; n < 3; n++) g.fillRect(w * (0.066 + k * 0.1 + (n % 2) * 0.036), h * 0.76 - q + h * (0.04 + n * 0.055), w * 0.018, h * 0.026)
  }
  g.fillStyle = ['#5f6f33', '#4d7a4a'][i]
  g.fillRect(-4, h * 0.76, w + 8, h * 0.3)
}
/** Tree mural: one wide canopy of leaves over a dark trunk, painted straight on the wall. */
const tree: Draw = (g, w, h) => {
  g.fillStyle = g.strokeStyle = '#5b4030'
  g.lineCap = 'round'
  const limb = (x: number, y: number, a: number, len: number, t: number, d: number) => {
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len
    g.lineWidth = t
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(ex, ey)
    g.stroke()
    if (d) for (const k of [-0.62, -0.12, 0.5]) limb(ex, ey, a + k * (1.1 + (d % 2) * 0.25), len * 0.72, t * 0.6, d - 1)
    else tips.push([ex, ey])
  }
  const tips: [number, number][] = []
  limb(w / 2, h * 1.02, -Math.PI / 2, h * 0.34, h * 0.085, 4)
  const greens = ['#4d7a4a', '#7a9a3f', '#2f5a3f', '#a9b94a', '#e2a33a']
  tips.forEach(([x, y], i) => {
    g.fillStyle = greens[i % 5]
    for (let k = 0; k < 6; k++) {
      const a = i * 1.7 + k * 1.05, r = h * (0.02 + 0.025 * ((i * 3 + k) % 4))
      g.beginPath()
      g.ellipse(Math.min(w - 8, Math.max(8, w / 2 + (x - w / 2) * 1.75 + Math.cos(a) * r * 2)), Math.min(h * 0.72, Math.max(h * 0.05, y + Math.sin(a) * r)), h * 0.034, h * 0.017, a, 0, 7)
      g.fill()
    }
  })
}

// ================================================================ level 4

const BLUE = '#2c4b79', ROBOTS = '#474c52'

/** Made-up class exercise; labelled as sample data. */
const chart: Draw = (g, w, h) => {
  fill(g, w, h, '#fbfbf9')
  line(g, 'Cups of chai against hours of sleep', w * 0.06, h * 0.11, h * 0.07, { align: 'left', weight: 700, color: '#22262a' })
  line(g, 'sample data for class', w * 0.06, h * 0.19, h * 0.042, { align: 'left', weight: 400, color: '#7a828a' })
  g.strokeStyle = '#c9ced2'
  g.lineWidth = 2
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * 0.09, h * (0.3 + i * 0.14)); g.lineTo(w * 0.94, h * (0.3 + i * 0.14)); g.stroke() }
  let k = 77
  const r = () => (k = (k * 9301 + 49297) % 233280) / 233280
  for (let i = 0; i < 70; i++) {
    const t = r()
    g.fillStyle = i % 4 ? BLUE : BRAND
    g.globalAlpha = 0.75
    g.beginPath()
    g.arc(w * (0.12 + t * 0.78), h * (0.36 + t * 0.4 + (r() - 0.5) * 0.18), h * 0.013, 0, 7)
    g.fill()
  }
  g.globalAlpha = 1
  g.strokeStyle = '#e2762a'
  g.lineWidth = h * 0.012
  g.beginPath()
  g.moveTo(w * 0.1, h * 0.35)
  g.lineTo(w * 0.93, h * 0.78)
  g.stroke()
  line(g, 'chai', w * 0.92, h * 0.93, h * 0.045, { align: 'right', weight: 600, color: '#5a6673' })
}
const pinboard = (i: number): Draw => (g, w, h) => {
  fill(g, w, h, BLUE)
  const tint = ['#fbf8ef', '#ffd98a', '#bfe0d2', '#ffc4b0']
  for (let k = 0; k < 11; k++) {
    const x = w * (0.04 + (k % 6) * 0.157), y = h * (0.09 + Math.floor(k / 6) * 0.46), q = w * 0.13, v = h * (0.34 + ((k * 3 + i) % 3) * 0.03)
    g.save()
    g.translate(x + q / 2, y + v / 2)
    g.rotate((((k * 7 + i * 3) % 5) - 2) * 0.014)
    g.fillStyle = tint[(k + i) % 4]
    g.fillRect(-q / 2, -v / 2, q, v)
    g.fillStyle = g.strokeStyle = '#4a5560'
    if ((k + i) % 3 === 0) for (let n = 0; n < 5; n++) g.fillRect(-q * 0.38 + n * q * 0.16, v * 0.34, q * 0.1, -v * (0.15 + ((n * 7 + k) % 5) * 0.1))
    else if ((k + i) % 3 === 1) for (let n = 0; n < 7; n++) g.fillRect(-q * 0.38, -v * 0.36 + n * v * 0.11, q * (n % 3 === 2 ? 0.4 : 0.74), v * 0.03)
    else { g.lineWidth = 2; g.beginPath(); for (let n = 0; n < 8; n++) g.lineTo(-q * 0.38 + n * q * 0.108, v * (0.25 - 0.06 * n + (n % 2) * 0.1)); g.stroke() }
    g.fillStyle = BRAND
    g.beginPath()
    g.arc(0, -v * 0.45, h * 0.014, 0, 7)
    g.fill()
    g.restore()
  }
}

function drone(s: Space, p: P3, turn: number, color: string) {
  s.b.at(p, turn, () => {
    s.b.box('gloss', [0, 0.06, 0], [0.15, 0.06, 0.2], { color })
    s.b.box('paint', [0, 0.05, -0.12], [0.05, 0.04, 0.04], { color: '#17181a' })
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
      s.b.tube('paint', [0, 0.06, 0], [x * 0.17, 0.075, z * 0.17], 0.011, { seg: 5, color: '#2a2d31' })
      s.b.tube('paint', [x * 0.17, 0, z * 0.17], [x * 0.17, 0.1, z * 0.17], 0.016, { seg: 7, caps: true, color: '#2a2d31' })
      s.b.box('paint', [x * 0.17, 0.104, z * 0.17], [0.2, 0.004, 0.022], { color: '#d9dcde', rot: [0, x * 0.7 + z, 0] })
    }
  })
}
function robotArm(s: Space, p: P3) {
  const { b } = s, c = '#f0762a', at = (x: number, y: number, z = 0): P3 => [p[0] + x, p[1] + y, p[2] + z]
  b.tube('gloss', at(0, 0), at(0, 0.12), 0.17, { seg: 18, caps: true, color: '#2a2d31' })
  b.tube('gloss', at(0, 0.12), at(0, 0.34), 0.12, { r2: 0.1, seg: 16, caps: true, color: c })
  const joint = (q: P3, r: number) => void b.tube('gloss', [q[0], q[1], q[2] - r * 1.1], [q[0], q[1], q[2] + r * 1.1], r, { seg: 14, caps: true, color: '#2a2d31' })
  joint(at(0, 0.4), 0.09)
  b.tube('gloss', at(0, 0.4), at(-0.24, 0.92), 0.062, { r2: 0.05, seg: 10, color: c })
  joint(at(-0.24, 0.92), 0.072)
  b.tube('gloss', at(-0.24, 0.92), at(0.32, 1.06), 0.048, { r2: 0.036, seg: 10, color: c })
  joint(at(0.32, 1.06), 0.05)
  b.tube('gloss', at(0.32, 1.06), at(0.4, 0.8), 0.034, { seg: 8, color: '#2a2d31' })
  for (const k of [-1, 1]) b.box('chrome', at(0.41 + k * 0.03, 0.74), [0.014, 0.12, 0.03])
}

function robotics(s: Space): { chairs: PropItem[]; seats: SeatSpot[] } {
  const { b } = s, F = Y(4), { z0, z1 } = roomById('robotics'), top = F + ROOM, seats: SeatSpot[] = []
  floor(b, WE, E1, z0 - 0.05, z1 + 0.15, F, 'concrete', '#a9adb0')
  ceiling(s, WE, E1, z0 - 0.05, z1 + 0.15, top, { color: '#3a3e43' })
  wallZ(b, z1 + 0.075, WE, E1, F, ROOM + 0.05, { inner: '#eef0f1' })
  windowWall(s, 'e', z0, z1, F, ROOM, [{ at: 137.75, w: 5.9, sill: 0.7, h: 2.4, cols: 5 }, { at: 144.45, w: 2.9, sill: 0.7, h: 2.4, cols: 3 }], { color: '#eef0f1' })
  besideDoor(b, E0, F, 140.65, 'e', 's', DOOR)
  for (const x of [-42.4, -39.4, -36.4]) strip(b, [x, top - 0.1, (z0 + z1) / 2], 10, true, 0.1)
  // The orange line of neon, on its own dark board so it reads as light.
  b.box('gloss', [-39.6, F + 2.25, z0 + 0.02], [7.1, 0.86, 0.04], { color: '#1a1c1f', omit: 'z' })
  s.lit.sign([-39.6, F + 2.25, z0 + 0.044], FACE.s, 6.9, 0.74, (g, w, h) => {
    fill(g, w, h, '#1a1c1f')
    g.shadowColor = '#ff6a1a'
    for (const [blur, color] of [[h * 0.3, '#ff7a2a'], [h * 0.12, '#ffd3a8']] as const) {
      g.shadowBlur = blur
      line(g, 'Start building tomorrow\u2019s solutions today', w / 2, h * 0.52, h * 0.5, { weight: 500, color, max: w * 0.92 })
    }
    g.shadowBlur = 0
  }, 140)
  s.soft.glow([-39.6, F + 2.1, z0 + 0.01], [0, 1], 9, 2.8, [1.7, 1.15, 0.85], 1.3)
  s.signs.sign([-34.7, F + 2.2, z0 + 0.014], FACE.s, 1.5, 1, tricolour, 200)
  wallScreen(s, [-38.4, F + 1.9, z1], FACE.n, 2.6, 1.46, lidar, 170)
  // Red work tables with kits on them.
  for (const [i, [x, z]] of ([[-41.6, 137.2], [-37.4, 137.2], [-41.6, 142.6], [-37.4, 142.6]] as const).entries()) {
    bench(b, [x, F, z], 0, { w: 2.6, d: 1.2, h: 0.86, top: '#c8262f', leg: '#2a2d31', shelf: true })
    s.soft.patch(x, F + 0.013, z, 3.5, 2.1, 0.52, 0.6)
    b.box('fabric', [x + 0.35, F + 0.864, z + 0.05], [0.9, 0.008, 0.6], { color: '#2f6a4a' })
    for (let k = 0; k < 4; k++) b.box('paint', [x + 0.1 + k * 0.16, F + 0.885, z - 0.05 + (k % 2) * 0.16], [0.1, 0.03, 0.07], { color: ['#1f5fa8', '#17181a', '#d9a514', '#2f8a5a'][(k + i) % 4], rot: [0, k, 0] })
    if (i === 0) robotArm(s, [x - 0.75, F + 0.86, z])
    if (i === 1) drone(s, [x - 0.75, F + 0.86, z + 0.1], 0.5, '#f4f5f6')
    if (i === 2) {
      drone(s, [x - 0.85, F + 0.86, z - 0.2], 0.2, BRAND)
      drone(s, [x - 0.45, F + 0.86, z + 0.3], 1.1, '#f0762a')
    }
    if (i === 3) rover(s, [x - 0.7, F + 0.86, z])
    for (const [dx, dz] of [[-0.7, 0.95], [0.6, 0.95], [0.6, -0.95]] as const) {
      stool(b, [x + dx, F, z + dz], '#8b9197', 0.6)
      if (dx > 0) seats.push({ p: [x + dx, F + 0.6, z + dz], r: dz > 0 ? LOOK.n : LOOK.s })
    }
  }
  // Drones on a wall rack, printers on the bench below.
  for (let i = 0; i < 3; i++) {
    b.box('chrome', [E0 + 0.18, F + 1.35 + i * 0.5, 136.6], [0.34, 0.02, 2.4], { color: '#8b9197' })
    for (const k of [-0.7, 0.1, 0.8]) drone(s, [E0 + 0.2, F + 1.36 + i * 0.5, 136.6 + k], k + i, ['#f4f5f6', BRAND, '#f0762a', '#2c4b79'][(i + Math.round(k + 1)) % 4])
  }
  bench(b, [E0 + 0.4, F, 136.6], Math.PI / 2, { w: 2.6, d: 0.7, h: 0.85, cupboard: '#5b6269' })
  for (const k of [-0.7, 0.35]) {
    const p: P3 = [E0 + 0.4, F + 0.85, 136.6 + k]
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) b.box('paint', [p[0] + dx * 0.2, p[1] + 0.2, p[2] + dz * 0.2], [0.025, 0.4, 0.025], { color: '#22262a', omit: 'yY' })
    for (const y of [0.02, 0.4]) b.box('paint', [p[0], p[1] + y, p[2]], [0.44, 0.035, 0.44], { color: '#22262a' })
    b.box('chrome', [p[0], p[1] + 0.06, p[2]], [0.3, 0.012, 0.3])
    b.tube('gloss', [p[0], p[1] + 0.066, p[2]], [p[0], p[1] + 0.16, p[2]], 0.05, { r2: 0.03, seg: 10, caps: true, color: k > 0 ? '#f0762a' : '#37c0c9' })
    b.box('paint', [p[0], p[1] + 0.24, p[2]], [0.07, 0.08, 0.07], { color: BRAND })
  }
  s.soft.room(E0, X1, z0, z1, F, top, { ceiling: 0.9 })
  return { chairs: [], seats }
}
function rover(s: Space, p: P3) {
  s.b.box('gloss', [p[0], p[1] + 0.13, p[2]], [0.42, 0.07, 0.26], { color: '#2c4b79' })
  for (const x of [-0.15, 0, 0.15]) for (const k of [-1, 1]) s.b.tube('paint', [p[0] + x, p[1] + 0.065, p[2] + k * 0.14], [p[0] + x, p[1] + 0.065, p[2] + k * 0.2], 0.063, { seg: 12, caps: true, color: '#17181a' })
  s.b.tube('chrome', [p[0] + 0.1, p[1] + 0.16, p[2]], [p[0] + 0.1, p[1] + 0.36, p[2]], 0.01, { seg: 6 })
  s.b.box('gloss', [p[0] + 0.1, p[1] + 0.38, p[2]], [0.07, 0.05, 0.13], { color: '#f4f5f6' })
}
const tricolour: Draw = (g, w, h) => {
  fill(g, w, h, '#ffffff')
  g.fillStyle = '#ff9933'
  g.fillRect(-4, -4, w + 8, h / 3 + 4)
  g.fillStyle = '#138808'
  g.fillRect(-4, (h * 2) / 3, w + 8, h / 3 + 4)
  g.strokeStyle = '#000080'
  g.lineWidth = h * 0.012
  const r = h * 0.135
  g.beginPath()
  g.arc(w / 2, h / 2, r, 0, 7)
  g.stroke()
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12
    g.lineWidth = h * 0.006
    g.beginPath()
    g.moveTo(w / 2, h / 2)
    g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r)
    g.stroke()
  }
}
const lidar: Draw = (g, w, h) => {
  fill(g, w, h, '#0b1015')
  for (let r = 1; r < 9; r++) for (let i = 0; i < 90; i++) {
    const a = (i / 90) * 6.283, q = r * h * 0.055 * (1 + 0.16 * Math.sin(a * 3 + r) + (Math.abs(Math.sin(a * 2.5)) > 0.96 ? 0.4 : 0))
    g.fillStyle = `hsl(${200 - r * 22} 90% 60%)`
    g.fillRect(w * 0.42 + Math.cos(a) * q * 1.5, h * 0.55 + Math.sin(a) * q * 0.8, 2, 2)
  }
  line(g, 'ROVER 2', w * 0.05, h * 0.12, h * 0.075, { align: 'left', weight: 700, color: '#f0762a' })
  ;['battery 82%', 'mapping', '4 obstacles'].forEach((t, i) => line(g, t, w * 0.96, h * (0.12 + i * 0.1), h * 0.058, { align: 'right', weight: 400, color: '#cfe3ea' }))
}

function lounge(s: Space): { chairs: PropItem[]; seats: SeatSpot[] } {
  const { b } = s, F = Y(4), { x0, x1, z0, z1 } = roomById('student-lounge'), top = F + ROOM, xi = x0 + 0.2, seats: SeatSpot[] = []
  floor(b, x0, WW, z0 - 0.1, z1 + 0.15, F, 'fabric', '#8f959b')
  ceiling(s, x0, WW, z0 - 0.1, z1 + 0.15, top)
  windowWall(s, 'w', z0, z1, F, ROOM, [{ at: 137.7, w: 2.6, sill: 0.6, h: 2.4 }, { at: 142.3, w: 2.6, sill: 0.6, h: 2.4 }], { color: '#fafbfc' })
  wallZ(b, z1 + 0.075, x0, WW, F, ROOM + 0.05, { inner: '#fafbfc' })
  wallZ(b, 134.97, x0, -52, F, ROOM + 0.05, { t: 0.06, color: '#fafbfc', collide: false })
  besideDoor(b, x1, F, 140.65, 'w', 's', DOOR)
  // Curved sofas facing each other round a low table.
  const cx = -52.6, cz = 141.2
  const arc = (from: number, to: number, color: string, R = 2.35) => {
    const n = 7
    for (let i = 0; i < n; i++) {
      const a = from + ((i + 0.5) * (to - from)) / n, w = ((to - from) / n) * (R + 0.45) + 0.02
      const p: P3 = [cx + Math.sin(a) * R, F, cz + Math.cos(a) * R]
      b.at(p, a, () => {
        b.box('fabric', [0, 0.25, 0], [w, 0.34, 0.8], { color })
        b.box('fabric', [0, 0.62, 0.34], [w, 0.5, 0.2], { color })
        b.box('paint', [0, 0.05, 0], [w - 0.06, 0.08, 0.66], { color: '#2a2d31' })
        b.collider([0, 0.4, 0.05], [w, 0.8, 0.85])
      })
      if (i % 2) seats.push({ p: [p[0], F + 0.43, p[2]], r: a })
      s.soft.patch(p[0], F + 0.013, p[2], 1.5, 1.5, 0.62, 0.6)
    }
  }
  arc(-0.95, 0.95, '#4f7f5a')
  arc(Math.PI - 0.95, Math.PI + 0.95, '#7d858d')
  b.tube('timber', [cx, F + 0.34, cz], [cx, F + 0.39, cz], 0.62, { seg: 28, caps: true, color: '#d9c6a5' })
  b.tube('paint', [cx, F, cz], [cx, F + 0.34, cz], 0.07, { r2: 0.05, seg: 10, color: '#2a2d31' })
  b.collider([cx, F + 0.2, cz], [1, 0.4, 1])
  s.soft.patch(cx, F + 0.013, cz, 1.9, 1.9, 0.5)
  for (const [dx, dz, c] of [[-0.2, 0.1, '#c3202f'], [0.18, -0.14, '#2c4b79']] as const) b.box('paint', [cx + dx, F + 0.4, cz + dz], [0.2, 0.02, 0.27], { color: c, rot: [0, dx * 4, 0] })
  // Booths along the wall by the core.
  for (const [i, x] of [-57.6, -54.9, -52.2].entries()) {
    const c = ['#e2a33a', '#4f7f5a', '#2c4b79'][i]
    for (const k of [-1, 1]) {
      b.box('fabric', [x + k * 0.98, F + 0.23, z0 + 0.72], [0.5, 0.46, 1.3], { color: c })
      b.box('fabric', [x + k * 1.2, F + 0.72, z0 + 0.72], [0.14, 1.44, 1.4], { color: c })
      b.collider([x + k * 1.08, F + 0.6, z0 + 0.72], [0.4, 1.2, 1.4])
      seats.push({ p: [x + k * 0.94, F + 0.47, z0 + 0.8], r: k > 0 ? LOOK.w : LOOK.e })
    }
    b.box('gloss', [x, F + 0.73, z0 + 0.65], [1.1, 0.04, 1.1], { color: '#f6f7f8' })
    b.box('paint', [x, F + 0.36, z0 + 0.5], [0.08, 0.7, 0.08], { color: '#2a2d31' })
    b.collider([x, F + 0.37, z0 + 0.65], [1.1, 0.75, 1.1])
    b.tube('paint', [x, top, z0 + 0.7], [x, F + 1.95, z0 + 0.7], 0.008, { seg: 4, color: '#2a2d31' })
    b.tube('paint', [x, F + 1.95, z0 + 0.7], [x, F + 1.75, z0 + 0.7], 0.05, { r2: 0.2, seg: 16, color: c })
    b.tube('light', [x, F + 1.77, z0 + 0.7], [x, F + 1.755, z0 + 0.7], 0.15, { seg: 14, caps: true })
    s.soft.patch(x, F + 0.752, z0 + 0.65, 1.1, 1.1, [1.35, 1.25, 1.05])
    s.soft.patch(x, F + 0.013, z0 + 0.7, 3, 2, 0.52, 0.5)
  }
  // Letters straight on the wall.
  s.signs.sign([-54.4, F + 2.25, z1 - 0.012], FACE.n, 6, 0.8, (g, w, h) => {
    line(g, 'SOURCE CODE', w * 0.01, h * 0.53, h * 0.95, { align: 'left', weight: 800, color: '#2f9a4e', max: w * 0.97 })
  }, 140)
  framed(s, [-49.4, F + 1.8, z1], 'n', 2.2, 1.3, pinboard(1), { frame: '#d9dcdf', ppm: 130 })
  for (const z of [142.6, 143.65]) putProp(b, 'libraryShelf', [x1 - 0.25, F, z], LOOK.w)
  framed(s, [x1, F + 1.75, 137], 'w', 2, 1.3, landscape(0), { ppm: 130 })
  for (const [x, z] of [[-59, 145.4], [-59, 140], [-48, 145.2]] as const) {
    putProp(b, 'planter', [x, F, z], x + z)
    s.soft.patch(x, F + 0.013, z, 1.1, 1.1, 0.5)
  }
  for (const z of [137.4, 140.6, 143.8]) for (const x of [-57, -53.4, -49.8]) b.box('light', [x, top - 0.01, z], [0.58, 0.02, 0.58], { omit: 'Y' })
  s.soft.room(xi, x1, z0, z1, F, top, {})
  return { chairs: [], seats }
}

function level4(s: Space) {
  const F = Y(4), { b } = s, seats: SeatSpot[] = [], shut = '#4b5054', a409 = roomById('data-classroom')
  hall(s, F, {
    north: N4, floor: '#a4a9a8', wall: PALE, grey: true, land: 'nook', ends: [PALE, ROBOTS], exit: { at: -45.8, w: 1.8, h: 2.4 },
    east: [doorway(120.4), lookIn(118.45, 1.3), lookIn(113.6, 1.3), lookIn(110.4, 1.1), doorway(140)],
    west: [doorway(140), { at: 115, w: 8, h: 2.6, fill: 'open' }],
    bays: [{ at: 125.4, w: 5.4, sill: 0.7, h: 2.4, cols: 5 }, { at: 132, w: 3.2, sill: 0.7, h: 2.4, cols: 3 }],
  })
  letterWall(s, F)
  glassScreen(s, F, 125.95)
  for (const [x, k] of [[-46.64, 1], [-44.96, -1]] as const) glassLeaf(b, [x + k * 0.02, F, 125.88], 'n', 0.84, 2.24)
  // North of the glass doors: A 409 on the right, glazed rooms on the left, then shut labs and the garden door.
  glassRoom(s, F, 111, 119, planBoard)
  hangPlate(s, [HALL_E, F + 1.75, 121.55], 'w', 'A 409', 'CLASSROOM', 120)
  dataDesk(s, F, 119.76)
  s.signs.sign([WE - 0.012, F + 1.72, 118.3], FACE.w, 0.72, 1.02, hoodie, 200)
  shutDoor(s, [HALL_W, F, 107.4], 'e', { name: 'IOT LAB', leaves: 2, color: shut, bg: BRAND })
  shutDoor(s, [HALL_E, F, 104.2], 'w', { name: 'AI STUDIO', leaves: 2, color: shut, bg: BRAND })
  shutDoor(s, [HALL_W, F, 99.4], 'e', { name: 'RAPID PROTOTYPING', leaves: 2, color: shut, bg: BRAND })
  shutDoor(s, [HALL_E, F, 95.6], 'w', { name: 'LECTURE THEATRE', leaves: 2, color: shut, bg: BRAND })
  for (const [i, z] of [106.9, 101.4, 98.6, 92.4].entries()) framed(s, [HALL_E, F + 1.75, z], 'w', 1.15, 0.8, i % 2 ? lidar : chart, { ppm: 150, frame: '#d9dcdf' })
  for (const [i, z] of [103.4, 94.8].entries()) framed(s, [HALL_W, F + 1.8, z], 'e', 2, 1.1, pinboard(i + 1), { ppm: 120, frame: '#d9dcdf' })
  // The way out to the terrace garden, over the shell's threshold.
  s.signs.sign([-45.8, F + 2.72, N4 + 0.014], FACE.s, 1.9, 0.34, directory([['Terrace garden', '↑']], '#365e4d'), 220)
  for (const k of [-1, 1]) b.box('paint', [-45.8 + k * 0.93, F + 1.2, N4 - 0.06], [0.08, 2.42, 0.2], { color: '#2f3439', omit: 'yY' })
  b.box('paint', [-45.8, F + 2.42, N4 - 0.06], [1.94, 0.08, 0.2], { color: '#2f3439', omit: 'xX' })
  s.soft.patch(-45.8, F + 0.013, N4 + 1.6, 2.5, 3.4, [1.5, 1.46, 1.36], 1.2, 'day')
  for (const x of [-59.58, -32.98]) s.shade.alongX(x, N4 - 0.1, 100.3, F - 0.1, F + 3.85)
  s.shade.top(F + 3.85, -59.6, -32.9, N4 - 0.1, 100.3)
  s.shade.alongZ(N4 - 0.08, -59.6, -46.7, F - 0.1, F + 3.85)
  s.shade.alongZ(N4 - 0.08, -44.9, -32.9, F - 0.1, F + 3.85)
  // South of the lift.
  nameplate(s, F, 138.95, 'e', ['ROBOTICS', 'LAB'])
  nameplate(s, F, 141.05, 'w', ['STUDENT', 'LOUNGE'])
  for (const [i, z] of [136.6, 143.4].entries()) framed(s, [HALL_E, F + 1.8, z], 'w', 2, 1.1, pinboard(i + 1), { ppm: 120, frame: '#d9dcdf' })
  brightEnd(s, S, 'n', -46.9, -44.7, F)
  // The yellow diamond that names the floor.
  s.signs.sign([-49.6, F + 1.95, 126.016], FACE.s, 1.6, 1.6, (g, w, h) => {
    g.save()
    g.translate(w / 2, h / 2)
    g.rotate(Math.PI / 4)
    for (const [q, c] of [[0.69, '#22262a'], [0.65, '#f4c21f'], [0.6, '#22262a'], [0.585, '#f4c21f']] as const) {
      g.fillStyle = c
      g.fillRect((-w * q) / 2, (-w * q) / 2, w * q, w * q)
    }
    g.restore()
    ;['DATA', 'SCIENCE', 'ZONE'].forEach((t, i) => line(g, t, w / 2, h * (0.36 + i * 0.145), h * 0.13, { weight: 800, color: '#22262a' }))
  }, 200)
  // Breakout room behind the letter wall: a graph on the wall, sofas and a high table.
  s.signs.sign([-38.8, F + 1.7, LAND[0] + 0.012], FACE.s, 8, 2.4, graph, 110)
  putProp(b, 'sofa', [-41.4, F, 123.2], LOOK.s, { color: BLUE })
  putProp(b, 'sofa', [-36.2, F, 123.2], LOOK.s, { color: '#4f7f5a' })
  for (const x of [-41.4, -36.2]) {
    s.soft.patch(x, F + 0.013, 123.3, 2.6, 1.9, 0.5)
    for (const k of [-0.4, 0.4]) seats.push({ p: [x + k, F + 0.45, 123.2], r: LOOK.s })
  }
  bench(b, [-38.8, F, 132.6], 0, { w: 3.4, d: 0.8, h: 1.02, top: '#d9c6a5', leg: '#2a2d31' })
  s.soft.patch(-38.8, F + 0.013, 132.6, 4.2, 1.7, 0.55)
  for (const dx of [-1.2, 0, 1.2]) {
    stool(b, [-38.8 + dx, F, 131.8], '#8b9197', 0.68)
    seats.push({ p: [-38.8 + dx, F + 0.68, 131.8], r: LOOK.s })
  }
  for (const [x, z] of [[-43.7, 133], [-33.7, 133], [-38.8, 122.95]] as const) {
    putProp(b, 'planter', [x, F, z], x)
    s.soft.patch(x, F + 0.013, z, 1.1, 1.1, 0.5)
  }
  const roller = { color: '#9a9ea1', drop: 0.55 }
  const a = classroom(s, F, {
    z0: a409.z0, z1: a409.z1, front: 's', clear: 2.9, pitch: 1.3, panels: ['#2c5fa8', '#b7b6c8', '#54575c', '#2c5fa8'], pad: '#2c5fa8', board: chart,
    bays: [{ at: 113.3, w: 6.4, sill: 0.75, h: 2.25, cols: 5, blind: roller }, { at: 119.6, w: 3, sill: 0.75, h: 2.25, cols: 3, blind: roller }],
  })
  const r = robotics(s), l = lounge(s)
  return [...seats, ...a, ...r.seats, ...l.seats]
}
/** The glass door of A 409, standing open: its hand-lettered board and a few notes stuck to the pane. */
function dataDesk(s: Space, F: number, z: number) {
  const { b } = s, x = E0 + 0.03, w = 1.18
  glassLeaf(b, [x, F, z], 'e', w, 2.28)
  b.box('paint', [x + w / 2, F + 1.86, z + 0.03], [w - 0.06, 0.24, 0.012], { color: '#17181a' })
  s.signs.sign([x + w / 2, F + 1.86, z + 0.038], FACE.s, w - 0.08, 0.22, (g, cw, h) => {
    fill(g, cw, h, '#17181a')
    // Drawn letter by letter, so the board looks lettered by hand.
    const word = 'DATA DESK', n = word.length
    for (let i = 0; i < n; i++) {
      g.save()
      g.translate(cw * (0.1 + (i * 0.8) / (n - 1)), h * (0.52 + 0.035 * Math.sin(i * 2.3)))
      g.rotate(0.05 * Math.sin(i * 1.7))
      line(g, word[i], 0, 0, h * 0.66, { weight: 700, color: '#f4f4f1' })
      g.restore()
    }
  }, 260)
  for (const [i, c] of ['#e8cf7a', '#efb3ad', '#a8dba0', '#d2303a', '#b9d3dc'].entries()) {
    const q = 0.17, u = i < 2 ? 0.36 + i * 0.38 : 0.18 + (i - 2) * 0.36
    s.signs.sign([x + w * u + 0.06, F + (i < 2 ? 1.52 : 1.28), z + 0.012], FACE.s, q, q, (g, cw, h) => {
      fill(g, cw, h, c)
      g.fillStyle = i === 3 ? '#f4dcdc' : '#4a4640'
      for (let k = 0; k < 4; k++) g.fillRect(cw * 0.14, h * (0.24 + k * 0.17), cw * (k === 3 ? 0.36 : 0.7), h * 0.04)
    }, 200)
  }
}
/** Sticker on the window of A 409: a grey hood with 404 where the face would be. */
const hoodie: Draw = (g, w, h) => {
  const shape = (k: number, color: string) => {
    g.fillStyle = color
    g.beginPath()
    g.moveTo(w * 0.5, h * (0.02 + k))
    g.bezierCurveTo(w * (0.2 + k), h * 0.04, w * (0.2 + k), h * 0.3, w * (0.24 + k), h * 0.4)
    g.bezierCurveTo(w * (0.04 + k), h * 0.46, w * (0.05 + k), h * 0.7, w * (0.02 + k), h * (0.98 - k))
    g.lineTo(w * (0.98 - k), h * (0.98 - k))
    g.bezierCurveTo(w * (0.95 - k), h * 0.7, w * (0.96 - k), h * 0.46, w * (0.76 - k), h * 0.4)
    g.bezierCurveTo(w * (0.8 - k), h * 0.3, w * (0.8 - k), h * 0.04, w * 0.5, h * (0.02 + k))
    g.fill()
  }
  shape(0, '#d9dcde')
  shape(0.025, '#44494e')
  g.fillStyle = '#17191b'
  g.beginPath()
  g.ellipse(w * 0.5, h * 0.25, w * 0.17, h * 0.14, 0, 0, 7)
  g.fill()
  line(g, '404', w * 0.5, h * 0.25, h * 0.11, { weight: 800, color: '#d2303a' })
  g.strokeStyle = '#2a2e32'
  g.lineWidth = w * 0.02
  g.strokeRect(w * 0.3, h * 0.68, w * 0.4, h * 0.18)
}
/** Whiteboard of a group room: boxes, arrows and a list. */
const planBoard: Draw = (g, w, h) => {
  fill(g, w, h, '#f8f9f9')
  g.lineWidth = h * 0.014
  for (const [i, x] of [0.08, 0.3, 0.52].entries()) {
    g.strokeStyle = ['#2c5fa8', '#c3202f', '#2f8a5a'][i]
    g.strokeRect(w * x, h * (0.2 + (i % 2) * 0.12), w * 0.14, h * 0.2)
    if (i < 2) { g.beginPath(); g.moveTo(w * (x + 0.15), h * 0.34); g.lineTo(w * (x + 0.21), h * 0.36); g.stroke() }
  }
  ;['ask', 'collect', 'clean', 'show'].forEach((t, i) => line(g, `${i + 1}  ${t}`, w * 0.74, h * (0.22 + i * 0.17), h * 0.12, { align: 'left', weight: 500, color: '#3a3f44' }))
  g.strokeStyle = '#2c5fa8'
  g.beginPath()
  for (let i = 0; i <= 40; i++) g.lineTo(w * (0.08 + i * 0.014), h * (0.78 - 0.12 * Math.sin(i * 0.3) * (i / 40)))
  g.stroke()
}
/** A network drawn on the wall: dots and links, no meaning claimed. */
const graph: Draw = (g, w, h) => {
  let k = 31
  const r = () => (k = (k * 9301 + 49297) % 233280) / 233280
  const pts = Array.from({ length: 54 }, () => [w * (0.03 + r() * 0.94), h * (0.08 + r() * 0.84), r()] as const)
  g.strokeStyle = '#8fa9c9'
  g.lineWidth = 3
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < h * 0.3) { g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[j][0], pts[j][1]); g.stroke() }
  for (const [x, y, q] of pts) { g.fillStyle = q > 0.8 ? '#f4c21f' : q > 0.6 ? BRAND : BLUE; g.beginPath(); g.arc(x, y, h * (0.018 + q * 0.03), 0, 7); g.fill() }
}

// ================================================================ level 5

function level5(s: Space) {
  const F = Y(5), { b } = s, shut = '#4b5054', a507 = roomById('a-507')
  hall(s, F, {
    north: N5, floor: '#a4a9a8', wall: PALE, grey: true, land: 'shut', ends: [PALE, PALE],
    east: [doorway(136), lookIn(138.1), lookIn(141.6), lookIn(144.4, 1)],
    west: [{ at: 141.2, w: 8, h: 2.6, fill: 'open' }],
  })
  glassRoom(s, F, 137.2, 145.2, planBoard, '#d9c6a5')
  hangPlate(s, [HALL_E, F + 1.75, 134.9], 'w', 'A 507', 'CLASSROOM', 120)
  glassLeaf(b, [E0 + 0.03, F, 136.67], 'e', 1.15, 2.28)
  // The other classrooms stay shut.
  for (const [z, side] of [[112.2, 'w'], [119, 'w'], [110.6, 'e'], [117, 'e'], [123.4, 'e']] as const) shutDoor(s, [side === 'w' ? HALL_W : HALL_E, F, z], side === 'w' ? 'e' : 'w', { name: 'CLASSROOM', leaves: 2, color: shut, glazed: true })
  for (const [i, z] of [113.8, 120.2].entries()) framed(s, [HALL_E, F + 1.8, z], 'w', 1.6, 1.1, landscape(i), { ppm: 130, frame: '#d9dcdf' })
  for (const [i, z] of [115.6, 122.6].entries()) framed(s, [HALL_W, F + 1.8, z], 'e', 1.9, 1.05, pinboard(i), { ppm: 110, frame: '#d9dcdf' })
  // Facing the lift: which way to turn, between two pictures.
  s.signs.sign([HALL_E - 0.014, F + 1.85, 131.4], FACE.w, 1.9, 0.86, directory([['Classrooms', '←'], ['A 507', '→']]), 220)
  framed(s, [HALL_E, F + 1.85, 128.6], 'w', 1.9, 1.2, graph, { ppm: 130, frame: '#d9dcdf' })
  brightEnd(s, N5, 's', -46.9, -44.7, F)
  brightEnd(s, S, 'n', -46.9, -44.7, F)
  const blind = { color: '#9a9ea1', drop: 0.5 }
  wallZ(b, a507.z1 + 0.075, WE, E1, F, ROOM + 0.05, { inner: PALE })
  return classroom(s, F, {
    z0: a507.z0, z1: a507.z1, front: 'n', clear: 2.9, pitch: 1.09, panels: ['#b03336', '#cfae86', '#b7b6c8', '#54575c'], pad: '#b03336', board: lesson,
    bays: [{ at: 141.6, w: 6, sill: 0.75, h: 2.25, cols: 5, blind }, { at: 136, w: 3, sill: 0.75, h: 2.25, cols: 3, blind }],
  })
}
const lesson: Draw = (g, w, h) => {
  fill(g, w, h, '#fbfaf6')
  g.fillStyle = '#b03336'
  g.fillRect(-4, -4, w * 0.035 + 4, h + 8)
  line(g, 'Today', w * 0.1, h * 0.2, h * 0.13, { align: 'left', weight: 800, color: '#22262a' })
  ;['One question each', 'Work in pairs', 'Share what surprised you'].forEach((t, i) => line(g, t, w * 0.1, h * (0.42 + i * 0.16), h * 0.08, { align: 'left', weight: 500, color: '#4a5056', max: w * 0.8 }))
}

export interface UpperPlan {
  l3: Space
  l4: Space
  l5: Space
  core3: Space
  core4: Space
  core5: Space
  chairs3: PropItem[]
  seats: SeatSpot[]
}

export function buildUpper(): UpperPlan {
  const [l3, l4, l5] = [2048, 2048, 2048].map((n) => new Space(n, 1024)), [core3, core4, core5] = [3, 4, 5].map(() => new Space(512, 256))
  const a = level3(l3), four = level4(l4), five = level5(l5)
  core(core3, 3, { east: 'open' })
  core(core4, 4, { east: 'open' })
  core(core5, 5, { east: 'open', top: true })
  return { l3, l4, l5, core3, core4, core5, chairs3: a.chairs, seats: [...a.seats, ...four, ...five] }
}

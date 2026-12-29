import * as THREE from 'three'
import { beam, slab } from '../../../kit'
import type { P3 } from '../../../types'
import * as F from '../common/furniture'
import type { Scenery } from '../common/scenery'
import { ceiling, wallZ, washX, washZ } from '../common/walls'
import { E, S, W } from './common'
import { GYM, GYM_DOOR, ROOM_CEILING, WALL_GYM, WALL_LOUNGE, Y1 } from './plan'
import { panesOf } from './windows'

const BLACK = '#1d2023', YELLOW = '#f2c21f', PAD = '#24272b', IRON = '#34383d', MAROON = '#7a1424'

/** Machines face local -z and stand on y = 0. */
type Make = (s: Scenery) => void
const pad = (s: Scenery, p: P3, size: P3, rot?: P3, color = PAD) => s.box('fabric', p, size, { rot, color })
const bar = (s: Scenery, a: P3, c: P3, t = 0.06, color = MAROON) => beam(s, 'paint', a, c, t, t, { color })
const plates = (s: Scenery, x: number, y: number, z: number, n = 2, rad = 0.21) => {
  for (let i = 0; i < n; i++) s.tube('paint', [x + Math.sign(x) * i * 0.05, y, z], [x + Math.sign(x) * (i * 0.05 + 0.04), y, z], rad - i * 0.03, { seg: 14, caps: true, color: i % 2 ? YELLOW : IRON })
}

const treadmill: Make = (s) => {
  s.box('paint', [0, 0.11, 0.1], [0.78, 0.18, 1.75], { color: BLACK, omit: 'y' })
  s.box('fabric', [0, 0.203, 0.14], [0.5, 0.012, 1.6], { color: '#2c2f33' })
  for (const x of [-1, 1]) {
    s.box('paint', [x * 0.32, 0.215, 0.14], [0.09, 0.02, 1.6], { color: YELLOW })
    bar(s, [x * 0.36, 0.15, -0.62], [x * 0.34, 1.2, -0.72], 0.07)
    bar(s, [x * 0.34, 0.98, -0.68], [x * 0.34, 0.92, -0.12], 0.05)
  }
  s.box('paint', [0, 1.24, -0.74], [0.8, 0.46, 0.07], { rot: [-0.25, 0, 0], color: BLACK })
  s.at([0, 1.25, -0.7], [-0.25, 0, 0], () => s.art('tread', [0, 0, 0.004], 0.66, 0.34, { glow: 0.9 }))
  s.collider([0, 0.5, 0], [0.8, 1, 1.9])
  s.shade([0, 0.006, 0.1], 0.78, 1.75, { soft: 0.3, k: 0.5 })
}
const bike: Make = (s) => {
  s.box('paint', [0, 0.05, -0.45], [0.5, 0.06, 0.08], { color: BLACK })
  s.box('paint', [0, 0.05, 0.42], [0.5, 0.06, 0.08], { color: BLACK })
  bar(s, [0, 0.07, -0.45], [0, 0.5, 0.05], 0.09)
  bar(s, [0, 0.07, 0.42], [0, 0.5, 0.05], 0.09)
  bar(s, [0, 0.4, 0.12], [0, 0.92, 0.26], 0.06)
  bar(s, [0, 0.35, -0.3], [0, 1.08, -0.42], 0.06)
  s.tube('paint', [-0.04, 0.36, -0.28], [0.04, 0.36, -0.28], 0.25, { seg: 18, caps: true, color: YELLOW })
  s.tube('paint', [-0.045, 0.36, -0.28], [0.045, 0.36, -0.28], 0.19, { seg: 18, caps: true, color: IRON })
  pad(s, [0, 0.96, 0.27], [0.24, 0.08, 0.28], undefined, BLACK)
  s.box('paint', [0, 1.1, -0.44], [0.5, 0.035, 0.04], { color: BLACK })
  for (const x of [-0.24, 0.24]) s.box('paint', [x, 1.13, -0.54], [0.035, 0.035, 0.22], { color: BLACK })
  s.collider([0, 0.5, 0], [0.5, 1, 1.05])
  s.shade([0, 0.006, 0], 0.4, 1, { soft: 0.25, k: 0.4 })
}
const flatBench: Make = (s) => {
  pad(s, [0, 0.45, 0], [0.3, 0.08, 1.25])
  bar(s, [0, 0.38, -0.5], [0, 0.38, 0.5], 0.07)
  for (const z of [-0.45, 0.45]) { bar(s, [0, 0.05, z], [0, 0.4, z], 0.06); s.box('paint', [0, 0.03, z], [0.42, 0.05, 0.06], { color: BLACK, omit: 'y' }) }
  s.collider([0, 0.25, 0], [0.4, 0.5, 1.25])
  s.shade([0, 0.006, 0], 0.36, 1.2, { soft: 0.25, k: 0.4 })
}
const benchPress: Make = (s) => {
  flatBench(s)
  for (const x of [-0.58, 0.58]) { bar(s, [x, 0, -0.5], [x, 1.12, -0.5], 0.07); s.box('paint', [x, 0.03, -0.4], [0.07, 0.06, 0.7], { color: BLACK, omit: 'y' }) }
  s.tube('chrome', [-1.05, 1.08, -0.42], [1.05, 1.08, -0.42], 0.014, { seg: 8 })
  for (const x of [-0.78, 0.78]) plates(s, x, 1.08, -0.42, 3)
  s.collider([0, 0.6, -0.45], [2.1, 1.2, 0.4])
}
const rack: Make = (s) => {
  for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) bar(s, [x, 0, z], [x, 2.25, z], 0.075)
  for (const z of [-0.6, 0.6]) bar(s, [-0.6, 2.22, z], [0.6, 2.22, z], 0.075)
  for (const x of [-0.6, 0.6]) { bar(s, [x, 2.22, -0.6], [x, 2.22, 0.6], 0.075); bar(s, [x, 0.04, -0.6], [x, 0.04, 0.6], 0.075); bar(s, [x, 0.8, -0.6], [x, 0.8, 0.6], 0.04, YELLOW) }
  s.tube('chrome', [-1.1, 1.42, -0.66], [1.1, 1.42, -0.66], 0.014, { seg: 8 })
  for (const x of [-0.8, 0.8]) plates(s, x, 1.42, -0.66, 3, 0.24)
  s.tube('chrome', [-0.6, 2.12, -0.6], [0.6, 2.12, -0.6], 0.016, { seg: 8 })
  s.box('timber', [0, 0.02, 0], [1.1, 0.03, 1.3], { color: '#c08a56', omit: 'y' })
  for (const x of [-0.6, 0.6]) s.collider([x, 1.1, 0], [0.12, 2.2, 1.3])
  s.collider([0, 1.42, -0.66], [2.2, 0.5, 0.2])
  s.shade([0, 0.006, 0], 1.3, 1.3, { soft: 0.3, k: 0.4 })
}
/** Weight stack with a seat: pull-down and row in one. */
const pulldown: Make = (s) => {
  for (const x of [-0.24, 0.24]) bar(s, [x, 0, 0.62], [x, 2.15, 0.62], 0.07)
  for (let i = 0; i < 12; i++) s.box('paint', [0, 0.2 + i * 0.075, 0.62], [0.34, 0.066, 0.16], { color: i === 7 ? YELLOW : IRON })
  for (const x of [-0.08, 0.08]) s.tube('chrome', [x, 0.1, 0.62], [x, 2.1, 0.62], 0.01)
  bar(s, [0, 2.12, 0.62], [0, 2.12, -0.5], 0.08)
  s.tube('paint', [-0.03, 2.03, -0.45], [0.03, 2.03, -0.45], 0.07, { seg: 12, caps: true, color: YELLOW })
  s.tube('paint', [0, 1.98, -0.5], [0, 1.62, -0.5], 0.006, { color: IRON })
  s.tube('chrome', [-0.5, 1.56, -0.5], [0.5, 1.56, -0.5], 0.015, { seg: 8 })
  pad(s, [0, 0.5, -0.4], [0.36, 0.08, 0.38])
  bar(s, [0, 0.04, -0.75], [0, 0.04, 0.62], 0.08)
  bar(s, [0, 0.04, -0.4], [0, 0.46, -0.4], 0.07)
  pad(s, [0, 0.68, -0.14], [0.5, 0.12, 0.12])
  s.collider([0, 1.05, 0.2], [0.6, 2.1, 1])
  s.shade([0, 0.006, 0], 0.55, 1.4, { soft: 0.3, k: 0.45 })
}
const legPress: Make = (s) => {
  bar(s, [-0.42, 0.06, 0.85], [-0.42, 1.35, -0.75], 0.08)
  bar(s, [0.42, 0.06, 0.85], [0.42, 1.35, -0.75], 0.08)
  bar(s, [-0.42, 0.05, -0.75], [-0.42, 1.35, -0.75], 0.07)
  bar(s, [0.42, 0.05, -0.75], [0.42, 1.35, -0.75], 0.07)
  for (const z of [-0.75, 0.85]) s.box('paint', [0, 0.04, z], [1, 0.07, 0.08], { color: BLACK, omit: 'y' })
  s.box('paint', [0, 1.08, -0.42], [0.72, 0.5, 0.05], { rot: [0.72, 0, 0], color: YELLOW })
  pad(s, [0, 0.3, 0.42], [0.46, 0.1, 0.42])
  pad(s, [0, 0.62, 0.82], [0.46, 0.74, 0.1], [0.55, 0, 0])
  for (const x of [-0.5, 0.5]) plates(s, x, 1.02, -0.36, 3, 0.23)
  s.collider([0, 0.6, 0.05], [1.1, 1.2, 1.9])
  s.shade([0, 0.006, 0], 0.95, 1.8, { soft: 0.3, k: 0.45 })
}
/** Three shelves of dumbbells; back at +z. */
const dumbbells: Make = (s) => {
  for (const x of [-1.45, 0, 1.45]) beam(s, 'paint', [x, 0, -0.18], [x, 1.12, 0.2], 0.06, 0.06, { color: BLACK })
  for (let j = 0; j < 3; j++) {
    const y = 0.3 + j * 0.36, z = -0.08 + j * 0.12
    s.box('paint', [0, y, z], [3, 0.03, 0.3], { rot: [-0.2, 0, 0], color: BLACK })
    for (let i = 0; i < 9; i++) {
      const x = -1.32 + i * 0.33, k = 0.045 + (2 - j) * 0.015 + i * 0.0015
      s.tube('chrome', [x, y + 0.08, z - 0.09], [x, y + 0.08, z + 0.09], 0.015, { seg: 6 })
      for (const q of [-0.1, 0.1]) s.tube('paint', [x, y + 0.08, z + q - 0.035], [x, y + 0.08, z + q + 0.035], k, { seg: 8, caps: true, color: j === 1 ? '#3a3f45' : BLACK })
    }
  }
  s.collider([0, 0.6, 0], [3, 1.2, 0.5])
  s.shade([0, 0.006, 0], 3, 0.45, { soft: 0.3, k: 0.5 })
}
function punchBag(s: Scenery, p: P3) {
  const top = ROOM_CEILING - p[1]
  s.at(p, 0, () => {
    s.tube('chrome', [0, 1.75, 0], [0, top, 0], 0.012)
    s.tube('fabric', [0, 0.6, 0], [0, 1.62, 0], 0.18, { seg: 16, caps: true, color: MAROON })
    s.tube('fabric', [0, 1.62, 0], [0, 1.75, 0], 0.18, { r2: 0.05, seg: 16, color: BLACK })
    for (const y of [0.85, 1.35]) s.tube('paint', [0, y, 0], [0, y + 0.05, 0], 0.183, { seg: 16, color: YELLOW })
    s.collider([0, 1.1, 0], [0.32, 1.1, 0.32])
    s.shade([0, 0.006, 0], 0.2, 0.2, { soft: 0.25, k: 0.35 })
  })
}
function tyre(s: Scenery, p: P3) {
  s.at(p, 0, () => {
    const n = 16
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n, c = ((i + 1) * 2 * Math.PI) / n
      s.tube('fabric', [Math.cos(a) * 0.42, 0.17, Math.sin(a) * 0.42], [Math.cos(c) * 0.42, 0.17, Math.sin(c) * 0.42], 0.165, { seg: 8, color: '#26282b' })
    }
    s.collider([0, 0.17, 0], [1, 0.34, 1])
    s.shade([0, 0.006, 0], 0.9, 0.9, { soft: 0.3, k: 0.5 })
  })
}

export function buildGym(s: Scenery) {
  const { x0, x1, z0, z1 } = GYM, h = ROOM_CEILING - Y1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, solid = GYM_DOOR.glass
  slab(s, { x: [x0, 77.6], z: [z0, WALL_GYM], y: Y1, material: 'acrylic', color: '#6d7a7c' })
  s.corners([mx, Y1 + 0.004, mz], x1 - x0, z1 - z0, { soft: 1, k: 0.34 })
  ceiling(s, { ...GYM, x1: 77.6, z1: WALL_GYM }, ROOM_CEILING, { color: '#e6e4de' })
  // Wall shared with the lounge; the glass front belongs to the lobby.
  wallZ(s, WALL_GYM, x0, solid, { y: Y1, h, t: 0.2, color: '#f2ede1' })
  s.box('plaster', [(WALL_LOUNGE + solid) / 2, Y1 + h / 2, WALL_GYM], [solid - WALL_LOUNGE + 0.2, h, 0.24], { color: '#f3f2ee', omit: 'yY' })

  // Band of red, tan and maroon high round the room, broken by the windows.
  const band = (side: 'n' | 'w' | 'e' | 'z', from: number, to: number) => {
    const holes = side === 'n' || side === 'w' ? panesOf(side).filter((o) => o.y0 > 4.9 && o.y0 < 9 && o.b > from && o.a < to) : []
    let i = 0
    for (let u = from; u < to - 0.05; i++) {
      const hole = holes.find((o) => u >= o.a - 0.06 && u < o.b)
      if (hole) { u = hole.b + 0.06; continue }
      const next = Math.min(to, u + [0.7, 0.35, 0.95, 0.5][i % 4], ...holes.filter((o) => o.a - 0.05 > u).map((o) => o.a - 0.05))
      const m = (u + next) / 2, w = next - u, c = ['#b21d30', '#d8b684', '#5f1420', '#b21d30', '#e2b98c'][i % 5], y = Y1 + 3.05
      if (side === 'n') s.box('paint', [m, y, z0 + 0.02], [w, 0.9, 0.04], { color: c, omit: 'zxX' })
      else if (side === 'w') s.box('paint', [x0 + 0.02, y, m], [0.04, 0.9, w], { color: c, omit: 'xzZ' })
      else if (side === 'e') s.box('paint', [x1 - 0.02, y, m], [0.04, 0.9, w], { color: c, omit: 'XzZ' })
      else s.box('paint', [m, y, z1 - 0.02], [w, 0.9, 0.04], { color: c, omit: 'ZxX' })
      u = next
    }
  }
  band('n', x0, x1)
  band('w', z0, z1)
  band('e', z0, z1 - 1)
  band('z', x0, solid)
  for (const o of panesOf('n')) if (o.y0 > 4.9 && o.y0 < 9 && o.b < x1) {
    F.windowTrim(s, [(o.a + o.b) / 2, (o.y0 + o.y1) / 2, z0], S, o.b - o.a, o.y1 - o.y0)
    s.glow([(o.a + o.b) / 2, Y1 + 0.009, z0 + 1.9], 1.1, 1.8, { soft: 0.7, k: 0.5, when: 'day', color: '#fff4e0' })
  }
  for (const o of panesOf('w')) if (o.y0 > 4.9 && o.y0 < 9 && o.b < z1) F.windowTrim(s, [x0, (o.y0 + o.y1) / 2, (o.a + o.b) / 2], E, o.b - o.a, o.y1 - o.y0)
  washX(s, x0, z0, z1, Y1, h, 1, 0.3)
  washX(s, x1, z0, z1 - 1, Y1, h, -1, 0.3)
  washZ(s, z0, x0, x1, Y1, h, 1, 0.3)

  // Mirrors behind the free weights.
  const m0 = x0 + 0.3, m1 = solid - 0.3, n = 5, mw = (m1 - m0) / n
  s.box('paint', [(m0 + m1) / 2, Y1 + 1.42, z1 - 0.012], [m1 - m0 + 0.08, 2.24, 0.022], { color: '#8f959a', omit: 'Z' })
  for (let i = 0; i < n; i++) s.mirror([m0 + (i + 0.5) * mw, Y1 + 1.42, z1 - 0.026], mw - 0.02, 2.16, [0, S, 0])

  // Square foil ducts and line lights under the ceiling.
  for (const z of [-51.6, -45.6]) {
    s.box('chrome', [mx, ROOM_CEILING - 0.36, z], [x1 - x0, 0.4, 0.62], { omit: 'xXY' })
    for (let x = x0 + 0.8; x < x1; x += 1.4) s.box('chrome', [x, ROOM_CEILING - 0.36, z], [0.05, 0.44, 0.66], { color: '#a9afb3', omit: 'Y' })
    for (let x = x0 + 1.6; x < x1; x += 3.2) s.box('paint', [x, ROOM_CEILING - 0.57, z], [0.5, 0.03, 0.4], { color: '#d5d8da', omit: 'Y' })
  }
  for (const z of [-53.4, -48.6, -43.2]) for (let x = x0 + 1.8; x < x1; x += 3.2) {
    s.box('light', [x, ROOM_CEILING - 0.03, z], [1.5, 0.03, 0.12], { omit: 'Y' })
    s.glow([x, Y1 + 0.008, z], 1.5, 0.8, { soft: 1.2, k: 0.28 })
  }

  // ---- floor plan: cardio at the windows, machines in the middle, free weights at the mirrors, the way in kept clear
  const put = (make: Make, x: number, z: number, r = 0) => s.at([x, Y1, z], r, () => make(s))
  for (let i = 0; i < 6; i++) put(treadmill, 67.1 + i * 1.45, z0 + 1.55)
  for (let i = 0; i < 4; i++) put(bike, 65.5, -51.6 + i * 1.15, W)
  put(rack, 76.2, -50.6, W)
  put(rack, 76.2, -47.6, W)
  put(legPress, 68.7, -49.2, E)
  put(pulldown, 72, -49.4, W)
  put(legPress, 72.3, -46.8, W)
  put(pulldown, 69.1, -46.9, E)
  put(benchPress, 66.3, -44.6)
  put(benchPress, 69.1, -44.4)
  put(flatBench, 71.6, -44.3, 0.15)
  put(dumbbells, 66.4, z1 - 0.34)
  put(dumbbells, 69.7, z1 - 0.34)
  s.at([72.75, Y1, -42.3], W, () => {
    for (let i = 0; i < 5; i++) {
      const x = -0.9 + i * 0.45, k = 0.09 + i * 0.012
      s.tube('paint', [x, 0.01, 0], [x, k * 1.7, 0], k, { seg: 10, caps: true, color: i % 2 ? YELLOW : BLACK })
      for (const q of [-0.05, 0.05]) s.box('paint', [x + q, k * 2, 0], [0.018, 0.1, 0.018], { color: BLACK })
      s.box('paint', [x, k * 2 + 0.05, 0], [0.12, 0.02, 0.02], { color: BLACK })
    }
    s.collider([0, 0.15, 0], [2.1, 0.3, 0.25])
  })
  punchBag(s, [74.3, Y1, -48.9])
  tyre(s, [76.8, Y1, -45.2])
  F.waterCooler(s, [77.26, Y1, -43.6], W)
  s.geometry('plastic', new THREE.SphereGeometry(0.32, 18, 12), [77.05, Y1 + 0.32, -42.7], { color: '#5db3cf' })
  s.collider([77.05, Y1 + 0.32, -42.7], [0.54, 0.64, 0.54])
  s.shade([77.05, Y1 + 0.006, -42.7], 0.32, 0.32, { soft: 0.2, k: 0.4 })
}

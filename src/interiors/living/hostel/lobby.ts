import { putProp, type MatKey } from '../../../kit'
import { floorY, inner, type Box2 } from '../../../world/buildings'
import type { P3 } from '../../../types'
import * as F from '../common/furniture'
import type { Scenery } from '../common/scenery'
import { ceiling, floor, skirtX, skirtZ, wallX, wallZ, washRoom, washZ } from '../common/walls'
import { TOP } from './core'
import { R1_CORE, coreLayout, panes, type HostelPlan } from './plan'

const E = -Math.PI / 2, S = Math.PI
const T = 0.08
const ACCENT = { old: '#e9c98a', new: '#d99a2b' } as const

/** Laundry drop-off: counter in front, bags on black racks and two machines behind. Back wall at local z = 0, facing -z. */
export function laundryCorner(s: Scenery, p: P3, r: number, w: number) {
  s.at(p, r, () => {
    const front = -2.05, half = w / 2
    // Counter with a tiled front; one end meets the wall, the other leaves the way in for staff behind a flap.
    s.box('timber', [0, 1.02, front], [w, 0.05, 0.6], { color: '#c99c66' })
    s.box('paint', [0, 0.5, front + 0.04], [w - 0.1, 0.99, 0.46], { color: '#e9e4d8', omit: 'yY' })
    s.artQuad('tiles', [[w / 2 - 0.05, 0.04, front - 0.192], [-w / 2 + 0.05, 0.04, front - 0.192], [-w / 2 + 0.05, 0.98, front - 0.192], [w / 2 - 0.05, 0.98, front - 0.192]])
    s.collider([0, 0.53, front], [w, 1.06, 0.6])
    s.shade([0, 0.006, front], w, 0.55, { soft: 0.35, k: 0.5 })
    // Racks of bags.
    const rackW = w - 1.75, x0 = -half + 0.12
    for (const x of [x0, x0 + rackW / 2, x0 + rackW]) for (const z of [-0.5, -0.08]) s.box('paint', [x, 0.98, z], [0.035, 1.96, 0.035], { color: '#1f2124', omit: 'yY' })
    const bags = ['#3f7f86', '#d9a13a', '#8c3b2f', '#5b7a93', '#7a5a86', '#4f7a4a', '#c46a3a', '#e6dfd0']
    let k = 0
    for (const y of [0.16, 0.8, 1.44]) {
      s.box('paint', [x0 + rackW / 2, y, -0.29], [rackW, 0.03, 0.46], { color: '#2a2d31' })
      const n = Math.floor(rackW / 0.47)
      for (let i = 0; i < n; i++) if ((i * 7 + k) % 6 !== 4) F.laundryBag(s, [x0 + 0.27 + i * 0.47, y + 0.015, -0.29], ((i * 5 + k) % 7) * 0.2 - 0.6, bags[(i * 3 + k) % 8], 0.92 + ((i + k) % 3) * 0.08)
      k += 3
    }
    s.collider([x0 + rackW / 2, 1, -0.29], [rackW, 2, 0.5])
    s.shade([x0 + rackW / 2, 0.006, -0.29], rackW, 0.46, { soft: 0.3, k: 0.55 })
    for (let i = 0; i < 2; i++) F.washer(s, [half - 0.4 - i * 0.68, 0, -0.34], 0)
    s.box('timber', [half - 0.74, 0.9, -0.34], [1.4, 0.04, 0.64], { color: '#c99c66' })
    s.artBox('checks', [half - 0.4, 0.99, -0.34], [0.38, 0.14, 0.3])
    s.artBox('stripes', [half - 0.98, 0.96, -0.36], [0.4, 0.09, 0.3], { part: [0, 0, 0.5, 1] })
    s.artBox('razai', [half - 0.98, 1.05, -0.36], [0.36, 0.09, 0.28])
    // On the counter: scale, tags, folded clothes and one bag waiting its turn.
    s.box('chrome', [-0.35, 1.065, front], [0.42, 0.04, 0.36])
    s.box('paint', [-0.35, 1.13, front + 0.24], [0.2, 0.12, 0.05], { color: F.DARK })
    s.art('dials', [-0.35, 1.13, front + 0.213], 0.17, 0.09, { rot: [0, Math.PI, 0], glow: 0.7, part: [0, 0.4, 1, 1] })
    F.laundryBag(s, [-0.35, 1.085, front], 0.3, '#d9a13a')
    s.artBox('stripes', [0.62, 1.1, front + 0.02], [0.38, 0.1, 0.3], { part: [0, 0, 0.6, 1] })
    s.artBox('checks', [0.63, 1.19, front + 0.03], [0.35, 0.08, 0.28])
    s.box('paint', [1.12, 1.055, front - 0.08], [0.24, 0.02, 0.17], { rot: [0, 0.2, 0], color: '#fbf6ea' })
    // Overhead sign on the back wall and how it works beside it.
    F.plaque(s, 'laundry', [0, 2.42, -0.002], 0, 2.6, 0.47, 0.3)
    F.framed(s, 'laundryHow', [half - 0.72, 1.62, -0.002], 0, 0.5, 0.67, '#e8e4da')
    putProp(s, 'tubeLight', [-0.8, TOP, -1.2])
    putProp(s, 'tubeLight', [0.9, TOP, -1.2])
    s.glow([0, 1.052, front], w - 0.6, 0.3, { soft: 0.25, k: 0.35 })
    s.glow([0, 1.9, -0.06], w - 1, 0.8, { rot: [0, Math.PI, 0], soft: 0.9, k: 0.28 })
  })
}

/** Where someone handing over laundry stands, in world metres, and the way they face. */
export function laundrySpot(p: HostelPlan): { p: P3; heading: number } {
  const { p: [x, z], r } = p.laundry, d = 2.05 + 0.3 + 0.55
  return { p: [x - Math.sin(r) * d, floorY(p.b, 0), z - Math.cos(r) * d], heading: r + Math.PI }
}

function sofaSet(s: Scenery, p: P3, r: number, color: string) {
  s.at(p, r, () => {
    s.artFlat('dhurrie', [0, 0.009, -0.95], 2.5, 1.7)
    F.softSofa(s, [0, 0, 0], 0, color)
    F.lowTable(s, [0, 0, -1], 0, 0.95, 0.5)
    F.books(s, [-0.2, 0.4, -1], 0.5, 3, 4)
    F.pot(s, [0.26, 0.4, -0.98], 0.9)
    F.framed(s, 'hills', [-0.45, 1.68, 0.425], 0, 0.5, 0.71)
    F.framed(s, 'mandala', [0.45, 1.68, 0.425], 0, 0.5, 0.71)
  })
}
/** Centre of the sofa seat for the lobby set placed at `p`. */
export const lobbySofa = (p: HostelPlan): { p: P3; r: number } => {
  const { lobby } = p, y = floorY(p.b, 0)
  if (p.style === 'r1') return { p: [-54.85, y, lobby.z1 - T - 0.43], r: 0 }
  return { p: [(lobby.x0 + lobby.x1) / 2 + (p.style === 'old' ? 0.6 : 0.9), y, lobby.z0 + T + 0.43], r: S }
}

export function buildLobby(s: Scenery, plan: HostelPlan) {
  if (plan.style === 'r1') return buildR1Lobby(s, plan)
  const { b, style, lobby } = plan, y = floorY(b, 0), i = inner(b), c = coreLayout(b), door = b.doors[0]
  const h = TOP, accent = ACCENT[style], wood: MatKey = 'timber'
  // The lobby reaches the core's face where the contract leaves a sliver between them.
  const box = { ...lobby, x0: c.face }, floorBox = { ...box, x1: i.x1 }
  floor(s, floorBox, y, 'granite', { color: style === 'old' ? '#e9e6df' : '#d9d3c8' })
  floor(s, { x0: c.shaft.x0, x1: c.face, z0: c.landing.z0 - 0.1, z1: c.shaft.z1 }, y, 'granite', { ao: false })
  ceiling(s, floorBox, y + h)
  const wall = { y, h, t: T, color: F.CREAM }, doorZ = door.p[2]

  // ---- inner walls; the outer ones, with their windows, belong to the shell
  for (const o of panes(b, 'e', 0, box.z0, box.z1)) {
    F.windowTrim(s, [i.x1, (o.y0 + o.y1) / 2, o.at], Math.PI / 2, o.w, o.y1 - o.y0, o.y0 > 1)
    s.glow([i.x1 - 1.3, y + 0.012, o.at], o.w * 0.8, o.w * 0.8, { soft: 0.7, k: 0.5, when: 'day', color: '#fff6e6' })
  }
  wallZ(s, box.z0 + T / 2, box.x0 - 0.1, i.x1, wall)
  wallZ(s, box.z1 - T / 2, box.x0 - 0.1, i.x1, wall)
  wallX(s, c.face - T / 2, box.z0, b.core.z0, wall)
  wallX(s, c.face - T / 2, b.core.z1, box.z1, wall)
  washRoom(s, { x0: c.face, x1: i.x1, z0: box.z0 + T, z1: box.z1 - T }, y, h, 0.4)

  // ---- the name facing the entrance
  s.at([c.face, y, c.door + 2.75], E, () => {
    s.box(style === 'old' ? 'stone' : wood, [0, 1.5, -0.015], [3.2, 2.9, 0.04], { color: accent, omit: 'Z' })
    F.plaque(s, plan.sign, [0, 2.2, -0.036], 0, 2.3, 0.39, 0.35)
    s.glow([0, 2.2, -0.05], 2.4, 0.5, { rot: [0, Math.PI, 0], soft: 0.7, k: 0.4 })
    F.framed(s, 'notice', [0, 1.42, -0.036], 0, 1.7, 0.94)
  })
  F.waterCooler(s, [c.face + 0.23, y, box.z0 + 0.6], E)
  F.planter(s, [box.x1 - 0.5, y, doorZ - door.width / 2 - 0.4])
  F.planter(s, [box.x1 - 0.5, y, doorZ + door.width / 2 + 0.4])

  // ---- arrival mat, sofas, laundry
  mat(s, [i.x1 - 0.95, y, doorZ])
  const sofa = lobbySofa(plan)
  sofaSet(s, sofa.p, sofa.r, style === 'old' ? '#8a5a3c' : '#8f8a5a')
  laundryCorner(s, [plan.laundry.p[0], y, plan.laundry.p[1]], plan.laundry.r, plan.laundry.w)
  ceilingLights(s, box, y + h, y)
}
function mat(s: Scenery, [x, y, z]: P3) {
  s.box('fabric', [x, y + 0.008, z], [1.1, 0.016, 2.1], { color: '#4b4f52', omit: 'y' })
  s.glow([x, y + 0.02, z], 1.8, 1.8, { soft: 1.1, k: 0.55, when: 'day', color: '#fff6e6' })
}
/** Panel lights on a grid. */
function ceilingLights(s: Scenery, box: Box2, top: number, y: number) {
  const [nx, nz] = [Math.max(2, Math.round((box.x1 - box.x0) / 3)), Math.max(2, Math.round((box.z1 - box.z0) / 3))]
  for (let a = 0; a < nx; a++) for (let d = 0; d < nz; d++) {
    const p: P3 = [box.x0 + ((a + 0.5) * (box.x1 - box.x0)) / nx, top, box.z0 + ((d + 0.5) * (box.z1 - box.z0)) / nz]
    putProp(s, 'panelLight', p)
    s.glow([p[0], y + 0.008, p[2]], 0.8, 0.8, { soft: 1.2, k: 0.24 })
  }
}

/**
 * R1: in from the west road, a lit white counter straight ahead, the way to the lift and stairs on the left, laundry and
 * a sofa on the right. The counter is in video; the rest of the lobby is a best guess.
 */
function buildR1Lobby(s: Scenery, plan: HostelPlan) {
  const { b, lobby: box } = plan, y = floorY(b, 0), h = TOP, door = b.doors[0], dz = door.p[2], way = R1_CORE.lobby
  const stone = '#d9d3c8', wall = { y, h, t: T, color: F.CREAM }, east = box.x1 - T, south = box.z1 - T
  floor(s, box, y, 'granite', { color: stone })
  ceiling(s, box, y + h)
  wallX(s, box.x1 - T / 2, box.z0, box.z1, wall)
  wallZ(s, box.z1 - T / 2, box.x0, box.x1, wall)
  washRoom(s, { x0: box.x0, x1: east, z0: box.z0, z1: south }, y, h, 0.36)
  for (const o of panes(b, 'w', 0, box.z0, box.z1)) {
    F.windowTrim(s, [box.x0, (o.y0 + o.y1) / 2, o.at], E, o.w, o.y1 - o.y0, false)
    s.glow([box.x0 + 1.2, y + 0.012, o.at], 1.2, o.w * 0.8, { soft: 0.7, k: 0.5, when: 'day', color: '#fff6e6' })
  }
  skirtZ(s, box.z0, box.x0, way.x - way.w / 2, y, 1)
  skirtZ(s, box.z0, way.x + way.w / 2, east, y, 1)

  // ---- white counter in front of a dark wooden wall
  s.at([east, y, dz - 0.1], Math.PI / 2, () => {
    const w = 3
    s.box('timber', [0, h / 2, -0.02], [w + 0.5, h, 0.05], { color: '#5b4030', omit: 'yYZ' })
    for (let k = 0; k < 13; k++) s.box('timber', [-w / 2 - 0.1 + k * 0.267, h / 2, -0.055], [0.05, h, 0.03], { color: '#7a5740', omit: 'yYZ' })
    F.plaque(s, plan.sign, [0, 2.24, -0.075], 0, 2.5, 0.42, 0.4)
    s.box('timber', [0, 1.18, -0.2], [w - 0.4, 0.035, 0.26], { color: F.WOOD })
    F.books(s, [-0.9, 1.2, -0.2], 0.3, 5, 6)
    F.pot(s, [0.85, 1.2, -0.2], 1)
    F.pot(s, [0.25, 1.2, -0.2], 0.8, '#e8e2d2')
    const front = -1.35
    s.box('gloss', [0, 0.53, front + 0.06], [w, 1.02, 0.5], { color: '#f4f4f1', omit: 'yY', collide: true })
    s.box('gloss', [0, 1.06, front], [w + 0.12, 0.05, 0.68], { color: '#fbfbf9' })
    s.box('paint', [0, 0.05, front - 0.2], [w - 0.06, 0.1, 0.02], { color: '#3a3f43' })
    // Light under the lip of the top and along the floor.
    s.box('light', [0, 1.02, front - 0.215], [w - 0.1, 0.022, 0.03], { omit: 'Y' })
    s.glow([0, 0.8, front - 0.197], w - 0.5, 0.35, { rot: [0, Math.PI, 0], soft: 0.4, k: 0.4 })
    s.glow([0, 0.012, front - 0.7], w - 0.4, 0.5, { soft: 0.7, k: 0.4 })
    s.shade([0, 0.006, front + 0.06], w, 0.5, { soft: 0.3, k: 0.5 })
    F.laptop(s, [-0.75, 1.085, front + 0.12], 0, 'editor')
    F.openBook(s, [0.15, 1.085, front - 0.06], 0.1)
    F.mug(s, [0.62, 1.085, front + 0.1], '#c8262e')
    F.pot(s, [1.25, 1.085, front], 1.2)
    for (const x of [-1, 0, 1]) {
      s.tube('paint', [x, h, front], [x, 2.02, front], 0.006, { seg: 5, color: F.DARK })
      s.tube('paint', [x, 2.02, front], [x, 1.84, front], 0.03, { r2: 0.13, seg: 14, color: '#2b2f33' })
      s.tube('light', [x, 1.852, front], [x, 1.85, front], 0.11, { seg: 12, caps: true })
      s.glow([x, 1.09, front], 0.3, 0.2, { soft: 0.4, k: 0.5 })
    }
  })

  F.framed(s, 'notice', [-55, y + 1.62, box.z0], S, 1.6, 0.88)
  F.planter(s, [box.x0 + 0.42, y, box.z0 + 0.42])
  F.waterCooler(s, [-50.72, y, box.z0 + 0.23], S)
  s.at([way.x, y, box.z0], S, () => F.plaque(s, 'stairs', [0, 2.62, 0], 0, 0.9, 0.276))
  mat(s, [box.x0 + 0.95, y, dz])
  const sofa = lobbySofa(plan)
  sofaSet(s, sofa.p, sofa.r, '#4d6f7c')
  laundryCorner(s, [plan.laundry.p[0], y, plan.laundry.p[1]], plan.laundry.r, plan.laundry.w)
  washZ(s, box.z0, box.x0, way.x - way.w / 2, y, h, 1, 0.3)
  skirtX(s, box.x0, dz + 2.4, south, y, 1)
  ceilingLights(s, box, y + h, y)
}

import { doorLeaf, putProp, railing, slab, stairs, stairwell } from '../../../kit'
import { floorY } from '../../../world/buildings'
import { CREAM, mopBucket, plaque, windowTrim } from '../common/furniture'
import type { Scenery } from '../common/scenery'
import { ceiling, skirtX, wallX, wallZ, type Gap } from '../common/walls'
import { R1_CORE, TYPICAL, coreLayout, panes, type HostelPlan } from './plan'

const EAST = -Math.PI / 2
export const TOP = 2.95

/** Steel lift doors in a yellow stone surround, by the middle of the sill; the lift looks along local -z. */
export function liftFront(s: Scenery, p: [number, number, number], r: number) {
  s.at(p, r, () => {
    const stone = { color: '#e9c98a' }
    for (const x of [-1, 1]) s.box('stone', [x * 0.95, 1.3, -0.03], [0.7, 2.6, 0.1], stone)
    s.box('stone', [0, 2.4, -0.03], [1.2, 0.4, 0.1], stone)
    s.box('paint', [0, 1.1, 0.0], [1.2, 2.2, 0.02], { color: '#2b2f33', omit: 'Z' })
    for (const x of [-1, 1]) {
      s.box('chrome', [x * 0.285, 1.08, -0.02], [0.56, 2.12, 0.03], { color: '#c8cccf' })
      s.box('chrome', [x * 0.585, 1.1, -0.05], [0.04, 2.2, 0.07], { color: '#8f959a' })
    }
    s.box('chrome', [0, 2.18, -0.05], [1.2, 0.05, 0.07], { color: '#8f959a' })
    s.box('chrome', [0, 0.006, -0.1], [1.2, 0.012, 0.16], { color: '#8f959a' })
    s.box('paint', [0, 1.1, -0.037], [0.008, 2.1, 0.004], { color: '#4c5257' })
    s.art('lift', [-0.95, 1.2, -0.084], 0.15, 0.3, { rot: [0, Math.PI, 0], glow: 0.25 })
    s.art('dials', [0, 2.4, -0.084], 0.27, 0.18, { rot: [0, Math.PI, 0], glow: 0.9 })
    s.glow([0, 0.008, -0.8], 1.1, 0.7, { soft: 0.9, k: 0.28 })
  })
}

/** Lift shaft and staircase from the lobby to the typical floor, with shut doors on the floors nobody models. */
export function buildCore(s: Scenery, plan: HostelPlan) {
  if (plan.style === 'r1') return buildR1Core(s, plan)
  const { b } = plan, c = coreLayout(b), y0 = floorY(b, 0), x = c.face - c.wall / 2
  const gap: Gap = { at: c.door, width: 1.3, height: 2.2, frame: true }
  const open = [0, TYPICAL]
  for (let level = 0; level <= TYPICAL; level++) {
    const y = floorY(b, level), here = open.includes(level)
    wallX(s, x, b.core.z0, b.core.z1, { y, h: b.storey, t: c.wall, color: CREAM, gaps: here ? [gap] : [] })
    const m = (c.shaft.x0 + c.shaft.x1) / 2, lz = (c.landing.z0 + c.landing.z1) / 2
    if (level) slab(s, { x: [c.shaft.x0, c.shaft.x1], z: [c.landing.z0, c.landing.z1], y, thickness: 0.2, material: 'granite' })
    s.corners([m, y + 0.005, lz], c.span, c.landing.z1 - c.landing.z0, { soft: 0.4, k: 0.3 })
    if (!here) {
      s.at([c.shaft.x1 - 0.03, y, c.door], Math.PI / 2, () => {
        for (const q of [-1, 1]) doorLeaf(s, [q * 0.33, 0, 0], 0.65, 2.15, { color: '#59626a', glazed: true })
        plaque(s, 'shut', [0, 2.38, -0.03], 0, 0.8, 0.19, 0.05)
      })
    }
    // Landing lights: on the half landing wall and over the door landing.
    if (level < TYPICAL) {
      putProp(s, 'tubeLight', [m, y + b.storey - 0.22, c.landing.z0 + 0.35])
      s.glow([m, y + 0.009, lz], 1.6, 0.5, { soft: 0.9, k: 0.22 })
      s.at([m, y + b.storey / 2 + 2.3, c.shaft.z1 - 0.03], [Math.PI / 2, 0, 0], () => putProp(s, 'tubeLight', [0, 0, 0]))
      s.glow([m, y + b.storey / 2 + 1.9, c.shaft.z1 - 0.004], 1.2, 0.5, { rot: [0, Math.PI, 0], soft: 1, k: 0.35 })
    }
  }
  const yTop = floorY(b, TYPICAL), h = yTop + TOP - y0
  wallX(s, c.shaft.x0 - 0.05, c.shaft.z0 - 0.12, c.shaft.z1 + 0.1, { y: y0, h, t: 0.1, color: CREAM })
  wallZ(s, c.shaft.z0 - 0.06, c.shaft.x0 - 0.1, c.shaft.x1, { y: y0, h, t: 0.12, color: CREAM })
  wallZ(s, c.shaft.z1 + 0.05, c.shaft.x0 - 0.1, c.shaft.x1, { y: y0, h, t: 0.1, color: CREAM })
  stairwell(s, {
    p: [(c.shaft.x0 + c.shaft.x1) / 2, y0, c.foot], ry: Math.PI, width: c.width, floorHeight: b.storey, floors: TYPICAL, landing: c.half,
    rail: { color: '#5b6167', handrail: '#7a4a2a' },
  })
  ceiling(s, { x0: c.shaft.x0, x1: c.shaft.x1, z0: c.shaft.z0, z1: c.shaft.z1 }, yTop + TOP)
  putProp(s, 'tubeLight', [(c.shaft.x0 + c.shaft.x1) / 2, yTop + TOP, c.door])
  mopBucket(s, [c.shaft.x1 - 0.35, y0, c.shaft.z1 - 0.4], 0.4)
  for (const level of open) {
    const y = floorY(b, level)
    liftFront(s, [c.face, y, c.lift.z], EAST)
    plaque(s, 'stairs', [c.face, y + 2.42, c.door], EAST, 0.78, 0.24)
    skirtX(s, c.face, c.lift.z1 - 0.13, c.door - 0.65, y, 1)
    skirtX(s, c.face, c.door + 0.65, b.core.z1, y, 1)
  }
}

/** R1: stairs behind the west glass, lift beside them, and a landing strip that opens to the lobby below and the corridor above. */
function buildR1Core(s: Scenery, { b }: HostelPlan) {
  const { strip, shaft, half, lift, lobby, out } = R1_CORE, WHITE = '#f3f1ea', DARK = '#2d3236'
  const y0 = floorY(b, 0), y3 = floorY(b, TYPICAL), top = y3 + TOP, h = top - y0, rise = b.storey / 2
  const lane = (shaft.x1 - shaft.x0 - 0.12) / 2, west = shaft.x0 + lane / 2, east = shaft.x1 - lane / 2, mid = (shaft.x0 + shaft.x1) / 2
  const mx = (strip.x0 + strip.x1) / 2, mz = (strip.z0 + strip.z1) / 2, face = strip.x1 - 0.12
  const wall = { y: y0, h, color: WHITE }
  // The slab under the stairs starts just below the strip's, so the two never fight.
  slab(s, { x: [shaft.x0, shaft.x1], z: [shaft.z0, shaft.z1], y: y0, thickness: 0.25, material: 'granite', color: '#d9d3c8' })
  wallZ(s, shaft.z0 - 0.06, shaft.x0, shaft.x1 + 0.2, { ...wall, t: 0.12 })
  wallX(s, shaft.x1 + 0.1, shaft.z0, strip.z0, { ...wall, t: 0.2 })
  wallZ(s, strip.z0 - 0.06, shaft.x1 + 0.2, strip.x1, { ...wall, t: 0.12 })
  const rail = { style: 'cable' as const, color: '#4c5257', handrail: '#3c4145' }
  for (let level = 0; level <= TYPICAL; level++) {
    const y = floorY(b, level), last = level === TYPICAL, storey = last ? TOP : b.storey - 0.02
    slab(s, { x: [strip.x0, strip.x1], z: [strip.z0, level ? strip.z1 : 46.8], y, thickness: 0.2, material: 'granite', color: '#d9d3c8' })
    s.corners([mx, y + 0.005, mz], strip.x1 - strip.x0, strip.z1 - strip.z0, { soft: 0.4, k: 0.26 })
    wallX(s, strip.x1 - 0.06, strip.z0 - 0.12, strip.z1 + 0.06, { y, h: storey, t: 0.12, color: WHITE, gaps: last ? [{ at: out.z, width: out.w, height: out.h, frame: true }] : [], frameColor: DARK })
    if (level) wallZ(s, strip.z1 + 0.06, strip.x0, strip.x1, { y, h: storey, t: 0.12, color: WHITE })
    else wallZ(s, strip.z1 + 0.15, strip.x0, strip.x1 + 0.1, { y, h: storey, t: 0.3, color: WHITE, gaps: [{ at: lobby.x, width: lobby.w, height: lobby.h, frame: true }], frameColor: DARK })
    if (level && !last) s.at([face - 0.03, y, out.z], Math.PI / 2, () => {
      for (const q of [-1, 1]) doorLeaf(s, [q * 0.4, 0, 0], 0.78, 2.2, { color: DARK, glazed: true })
      plaque(s, 'shut', [0, 2.42, -0.03], 0, 0.8, 0.19, 0.05)
    })
    if (level === 0 || last) liftFront(s, [lift.x, y, strip.z0], Math.PI)
    else {
      s.box('chrome', [lift.x, y + 1.06, strip.z0 + 0.012], [1.2, 2.12, 0.02], { color: '#c8cccf', omit: 'z' })
      s.box('paint', [lift.x, y + 1.06, strip.z0 + 0.024], [0.01, 2.1, 0.004], { color: '#4c5257' })
    }
    // The shell's own windows light the stairs.
    for (const o of panes(b, 'w', level, shaft.z0, strip.z1)) {
      windowTrim(s, [strip.x0, (o.y0 + o.y1) / 2, o.at], -Math.PI / 2, o.w, o.y1 - o.y0, o.y0 - y > 0.5)
      s.glow([strip.x0 + 1, y + 0.012, o.at], 1.2, o.w * 0.7, { soft: 0.7, k: 0.6, when: 'day', color: '#fff6e6' })
    }
    const lamp = y + (last ? TOP : b.storey - 0.2)
    s.at([mx - 0.4, lamp, mz + 0.4], 0, () => putProp(s, 'tubeLight', [0, 0, 0]))
    s.glow([mx, y + 0.009, mz], 3.4, 0.8, { soft: 1, k: 0.24 })
    if (last) continue
    // One storey: up along the glass to the half landing, back beside the lift.
    stairs(s, { p: [west, y, strip.z0], width: lane, rise, solid: false, rails: 'right', rail, color: '#d2cdc2' })
    s.box('granite', [mid, y + rise - 0.1, (shaft.z0 + half) / 2], [shaft.x1 - shaft.x0, 0.2, half - shaft.z0], { color: '#d2cdc2', collide: true })
    stairs(s, { p: [east, y + rise, half], ry: Math.PI, width: lane, rise, solid: false, rails: 'right', rail, color: '#d2cdc2' })
    s.at([mid, y + rise + 2.25, shaft.z0 + 0.03], [-Math.PI / 2, 0, 0], () => putProp(s, 'tubeLight', [0, 0, 0]))
    s.glow([mid, y + rise + 1.9, shaft.z0 + 0.004], 1.4, 0.5, { soft: 1, k: 0.3 })
  }
  // The corridor's wall along the lift and stairs.
  wallX(s, strip.x1 - 0.06, b.core.z0, strip.z0 - 0.12, { y: y3, h: TOP, t: 0.12, color: '#f5f3ee' })
  // Guard over the open end of the well on the top floor.
  railing(s, [[shaft.x0 + 0.04, y3, strip.z0 - 0.04], [mid - 0.06, y3, strip.z0 - 0.04]], rail)
  ceiling(s, { x0: strip.x0, x1: strip.x1, z0: shaft.z0, z1: strip.z1 }, top)
  // Corridor side: glazed leaves folded back against the wall.
  for (const q of [-1, 1]) s.at([strip.x1 + 0.035, y3, out.z + q * (out.w / 2 + 0.39)], Math.PI / 2, () => {
    s.box('paint', [0, 1.12, 0], [0.76, 2.2, 0.045], { color: DARK, omit: 'y' })
    for (const z of [-0.025, 0.025]) s.box('paint', [0, 1.2, z], [0.56, 1.8, 0.004], { color: '#8fb0b2' })
    s.box('chrome', [q * -0.3, 1.05, 0.055], [0.03, 0.4, 0.04])
  })
  plaque(s, 'floors', [strip.x1 - 0.6, y3 + 1.62, strip.z1], 0, 0.44, 0.27)
  plaque(s, 'floors', [strip.x1 - 0.55, y0 + 1.62, strip.z1], 0, 0.44, 0.27)
  mopBucket(s, [east + 0.3, y0, half - 0.5], 0.4)
}

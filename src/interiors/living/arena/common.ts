import { doorFrame, slab, stairs, windowUnit } from '../../../kit'
import { ARENA } from '../../../world/buildings'
import type { P3 } from '../../../types'
import type { Scenery } from '../common/scenery'
import { LIFT, Y0, Y1, type Dogleg } from './plan'

export const E = -Math.PI / 2, W = Math.PI / 2, S = Math.PI
export const WHITE = '#f3f2ee', DARK = '#2c3136', FLOOR = '#43474b', KERB = '#26292c', FROST = '#c6d3d0', RED = '#c22a30'
const YELLOW = '#e5a717', BLACK = '#1f2226'

/** Rail of the arena's stairs: yellow uprights with thin rods between, black on top. */
export function yellowRail(s: Scenery, a: P3, c: P3) {
  const n = Math.max(2, Math.round(Math.hypot(c[0] - a[0], c[2] - a[2]) / 0.42)), along = Math.abs(c[0] - a[0]) > 0.1
  const at = (t: number, up: number): P3 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t + up, a[2] + (c[2] - a[2]) * t]
  for (let i = 0; i <= n; i++) s.box('paint', at(i / n, 0.5), along ? [0.055, 1, 0.022] : [0.022, 1, 0.055], { color: YELLOW, omit: 'yY' })
  for (const y of [0.3, 0.5, 0.7]) s.tube('paint', at(0, y), at(1, y), 0.008, { seg: 4, color: YELLOW })
  s.tube('paint', at(0, 1.02), at(1, 1.02), 0.034, { seg: 8, caps: true, color: BLACK })
  const slope = Math.atan2(c[1] - a[1], Math.hypot(c[0] - a[0], c[2] - a[2])), m = at(0.5, 0.52)
  s.at(m, Math.atan2(-(c[2] - a[2]), c[0] - a[0]), () => s.collider([0, 0, 0], [Math.hypot(c[0] - a[0], c[2] - a[2]) / Math.cos(slope), 1.05 * Math.cos(slope), 0.06], [0, 0, slope]))
}

/** Two flights with a half landing and yellow rails, from the ground floor to the first. */
export function dogleg(s: Scenery, d: Dogleg) {
  const half = ARENA.storey / 2, far = d.foot + d.dir * d.run, mid = ([a, b]: [number, number]) => (a + b) / 2, grey = '#5a5e62'
  const flight = (x: [number, number], y: number, z: number, dir: number) => stairs(s, { p: [mid(x), y, z], ry: dir > 0 ? S : 0, width: x[1] - x[0], rise: half, maxRiser: 0.18, material: 'granite', color: grey, rails: 'none', solid: false })
  flight(d.up, Y0, d.foot, d.dir)
  flight(d.back, Y0 + half, far, -d.dir)
  slab(s, { x: [d.up[0], d.back[1]], z: d.dir > 0 ? [far, d.end] : [d.end, far], y: Y0 + half, thickness: 0.2, material: 'granite', color: grey, under: 'plaster', edge: 'granite' })
  const riser = half / 14, a = d.foot + d.dir * 0.12, b = far - d.dir * 0.12, u = d.up[1] - 0.05, v = d.back[0] + 0.05
  yellowRail(s, [u, Y0 + riser, a], [u, Y0 + half, b])
  yellowRail(s, [v, Y0 + half + riser, b], [v, Y1, a])
  // The gap between the flights at the turn, and the drop beside the arrival.
  yellowRail(s, [d.up[0] + 0.03, Y1, d.foot - d.dir * 0.05], [v, Y1, d.foot - d.dir * 0.05])
  if (v - u > 0.25) yellowRail(s, [u, Y0 + half, far + d.dir * 0.02], [v, Y0 + half, far + d.dir * 0.02])
}

/** Steel lift doors in a wide grey surround, by the middle of the sill; the lift looks along local -z. */
export function liftDoors(s: Scenery, p: P3) {
  s.at(p, S, () => {
    const c = '#75797d'
    for (const x of [-1, 1]) s.box('gloss', [x * 0.72, 1.22, -0.03], [0.24, 2.44, 0.1], { color: c, omit: 'yZ' })
    s.box('gloss', [0, 2.32, -0.03], [1.2, 0.24, 0.1], { color: c, omit: 'xXZ' })
    s.box('paint', [0, 1.1, 0], [1.2, 2.2, 0.02], { color: '#24272a', omit: 'Zy' })
    for (const x of [-1, 1]) s.box('chrome', [x * 0.3, 1.1, -0.015], [0.592, 2.19, 0.02], { color: '#b9b6ae', omit: 'yZ' })
    s.box('chrome', [0, 0.006, -0.1], [1.2, 0.012, 0.18], { color: '#8f959a', omit: 'y' })
    s.box('paint', [1.05, 1.18, -0.012], [0.11, 0.32, 0.024], { color: '#24272a', omit: 'Z' })
    s.art('dials', [1.05, 1.27, -0.026], 0.09, 0.07, { rot: [0, S, 0], glow: 0.9 })
    for (const y of [1.08, 1.15]) s.tube('light', [1.05, y, -0.02], [1.05, y, -0.028], 0.013, { seg: 8, caps: true })
    s.collider([0, 1.3, 0.05], [2.3, 2.6, 0.12])
    s.glow([0, 0.008, -0.8], 1.1, 0.6, { soft: 0.8, k: 0.25 })
  })
}
/** Shaft walls beside the lift, for one storey. */
export const LIFT_JAMBS: [number, number][] = [[LIFT.x0, LIFT.x - 0.6], [LIFT.x + 0.6, LIFT.x1]]

/**
 * Dark frame with clear glass on top and a frosted band below, by the middle of its foot, across local x.
 * `frost` gives the band's heights; `cols` panes; solid for the player.
 */
export function frosted(s: Scenery, p: P3, r: number, w: number, h: number, o: { cols?: number; transom?: number; frost?: [number, number]; frame?: number; color?: string; kerb?: number } = {}) {
  const { cols = Math.max(1, Math.round(w / 1.3)), transom, frost = [0.1, 2.05], frame = 0.07, color = DARK, kerb = 0 } = o
  s.at(p, r, () => {
    const top = transom ?? h
    windowUnit(s, [0, (top + kerb) / 2, 0], w, top - kerb, { cols, clear: true, color, frame })
    if (transom !== undefined && h - transom > 0.1) windowUnit(s, [0, (h + transom) / 2, 0], w, h - transom, { cols, clear: true, color, frame })
    if (kerb) s.box('granite', [0, kerb / 2, 0], [w, kerb, 0.14], { color: KERB, omit: 'y' })
    const one = w / cols
    for (let i = 0; i < cols; i++) s.box('gloss', [-w / 2 + (i + 0.5) * one, (frost[0] + frost[1]) / 2, 0], [one - frame, frost[1] - frost[0], 0.014], { color: FROST, omit: 'xXyY' })
    s.collider([0, h / 2, 0], [w, h, 0.12])
  })
}

/** One glazed leaf standing open, hinged at `p`, reaching along local +x. */
export function leaf(s: Scenery, p: P3, r: number, w: number, h: number, o: { frame?: number; color?: string; frost?: [number, number] | null; solid?: boolean } = {}) {
  const { frame = 0.08, color = DARK, frost = [0.95, 1.65], solid = false } = o
  s.at(p, r, () => {
    windowUnit(s, [w / 2, h / 2, 0], w, h, { cols: 1, clear: true, color, frame })
    if (frost) s.box('gloss', [w / 2, (frost[0] + frost[1]) / 2, 0], [w - frame * 2, frost[1] - frost[0], 0.014], { color: FROST, omit: 'xXyY' })
    for (const z of [-0.055, 0.055]) s.box('chrome', [w - 0.13, 1.05, z], [0.025, 0.4, 0.03])
    if (solid) s.collider([w / 2, h / 2, 0], [w, h, 0.05])
  })
}
export const frameAt = (s: Scenery, p: P3, r: number, w: number, h: number, depth = 0.2) => s.at(p, r, () => doorFrame(s, [0, 0, 0], w, h, depth, DARK))

/** Dark polished stone with paler slabs let in here and there, as on both lobbies. */
export function patches(s: Scenery, box: { x0: number; x1: number; z0: number; z1: number }, y: number, seed: number) {
  const w = 1.2, d = 0.6, nx = Math.floor((box.x1 - box.x0) / w), nz = Math.floor((box.z1 - box.z0) / d)
  let q = seed
  const next = () => (q = (q * 16807) % 2147483647) / 2147483647
  const tone = ['#6d7175', '#7f8386', '#5b5f63', '#94979a', '#2e3134', '#35383c']
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const k = next()
    if (k > 0.3) continue
    const x = box.x0 + i * w + (j % 2) * 0.6, z = box.z0 + j * d, x1 = Math.min(x + w, box.x1)
    s.quad('granite', [[x, y, z + d], [x1, y, z + d], [x1, y, z], [x, y, z]], { color: tone[Math.floor(next() * 6)] })
  }
}

/** Red hose reel with its pipe on a wall, by the middle of the reel's foot; faces local -z. */
export function hoseReel(s: Scenery, p: P3, r: number, top: number) {
  s.at(p, r, () => {
    s.tube('gloss', [0, 1.55, -0.02], [0, 1.55, -0.2], 0.3, { seg: 24, caps: true, color: '#c5141d' })
    s.tube('gloss', [0, 1.55, -0.2], [0, 1.55, -0.215], 0.12, { seg: 16, caps: true, color: '#8f0f16' })
    s.tube('paint', [0.05, 1.28, -0.14], [0.02, 0.75, -0.1], 0.016, { seg: 6, color: '#1f2226' })
    s.tube('gloss', [0.42, 0, -0.09], [0.42, top, -0.09], 0.055, { seg: 10, color: '#b8121b' })
    s.tube('gloss', [0.42, 0.85, -0.09], [0.1, 0.85, -0.12], 0.045, { seg: 8, caps: true, color: '#b8121b' })
    s.tube('chrome', [0.1, 0.85, -0.12], [0.02, 0.85, -0.12], 0.05, { seg: 8, caps: true })
  })
}
/** Swing-top bin. */
export function bin(s: Scenery, p: P3, color: string) {
  s.at(p, 0, () => {
    s.box('plastic', [0, 0.32, 0], [0.4, 0.64, 0.34], { color, omit: 'y' })
    s.box('plastic', [0, 0.7, 0], [0.43, 0.12, 0.37], { color })
    s.box('plastic', [0, 0.79, 0], [0.34, 0.08, 0.26], { color: '#26292c' })
    s.collider([0, 0.4, 0], [0.42, 0.82, 0.36])
    s.shade([0, 0.006, 0], 0.4, 0.34, { soft: 0.18, k: 0.5 })
  })
}

import { beam, putProp, slab, stairPlan, stairs } from '../../../kit'
import type { P3 } from '../../../types'
import type { Cell } from '../common/atlas'
import * as F from '../common/furniture'
import { DAYLIT, type Scenery } from '../common/scenery'
import { skirtX, wallX, washX, washZ } from '../common/walls'
import { DARK, E, S, W } from './common'
import { BASIN, BLOCKS, BOTTOM, DECK, FOLDS, FOLD_LOW, LANE, LANES, PICTURES, PICTURE_Y, PLATFORM, POOL, POOL_CEILING, POOL_GLASS, SCREEN_ROWS, SCREEN_WIDTH, SHUT, STEPS, Y0 } from './plan'
import { panesOf } from './windows'

const STONE = '#3b3f43', TILE = '#6a6f73', EDGE = '#9a9ea1'
/** The ground outside the pit stands this far into the room; a dark ledge hides it. */
const PIT = { x0: 84.33, x1: 106.86, z0: -54.36, z1: -22.64 }, LEDGE = 0.06

/** Shut door with its name above it, in a wall whose room side is local -z. */
function namedDoor(s: Scenery, p: P3, r: number, sign: Cell | null, signW = 1.5) {
  s.at(p, r, () => {
    s.box('paint', [0, 1.11, -0.02], [1.2, 2.24, 0.05], { color: '#9aa0a5', omit: 'yZ' })
    s.box('paint', [0, 1.07, -0.05], [1.06, 2.14, 0.03], { color: DARK, omit: 'yZ' })
    s.box('chrome', [0.42, 1, -0.08], [0.03, 0.18, 0.04])
    if (sign) F.plaque(s, sign, [0, 2.45, 0], 0, signW, 0.27, 0.3)
  })
}

export function buildPool(s: Scenery) {
  const { x0, x1, z0, z1 } = POOL, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, h = POOL_CEILING - DECK
  slab(s, { x: [x0, x1], z: [z0, z1], y: DECK, thickness: 0.3, material: 'granite', color: TILE, under: 'concrete', edge: 'concrete', holes: [{ x: (BASIN.x0 + BASIN.x1) / 2, z: (BASIN.z0 + BASIN.z1) / 2, w: BASIN.x1 - BASIN.x0, d: BASIN.z1 - BASIN.z0 }] })
  s.corners([mx, DECK + 0.004, mz], x1 - x0, z1 - z0, { soft: 1.2, k: 0.25 })

  wayDown(s)
  basin(s)

  // Dark ledge all round, up to the level of the ground outside.
  const ledge = (x: [number, number], z: [number, number], omit: string) => s.box('granite', [(x[0] + x[1]) / 2, (DECK + LEDGE) / 2, (z[0] + z[1]) / 2], [x[1] - x[0], LEDGE - DECK, z[1] - z[0]], { color: STONE, omit, collide: true })
  ledge([PIT.x1, x1], [z0, z1], 'yXzZ')
  ledge([x0, PIT.x1], [z0, PIT.z0], 'yzxX')
  ledge([x0, PIT.x1], [PIT.z1, z1], 'yZxX')

  // Inner wall: thick where it comes down to the deck, thin behind the platform.
  const wall = { h, t: PIT.x0 - x0, color: '#f7f6f2', y: DECK }, thin = { y: Y0, h: POOL_CEILING - Y0, t: 0.12, color: '#f7f6f2' }
  wallX(s, (x0 + PIT.x0) / 2, z0, PLATFORM.z0, wall)
  wallX(s, (x0 + PIT.x0) / 2, PLATFORM.z1, z1, wall)
  wallX(s, x0 - 0.06, PLATFORM.z0 - 0.02, POOL_GLASS.z0, thin)
  wallX(s, x0 - 0.06, POOL_GLASS.z1, PLATFORM.z1 + 0.02, thin)
  s.box('plaster', [x0 - 0.06, (Y0 + 4.2 + POOL_CEILING) / 2, (POOL_GLASS.z0 + POOL_GLASS.z1) / 2], [0.12, POOL_CEILING - Y0 - 4.2, POOL_GLASS.z1 - POOL_GLASS.z0], { color: '#f7f6f2', omit: 'zZY' })
  for (const [a, c] of [[z0, PLATFORM.z0], [PLATFORM.z1, z1]]) {
    washX(s, PIT.x0, a, c, DECK, h, 1, 0.3)
    skirtX(s, PIT.x0, a, c, DECK, 1, '#202427')
  }
  washX(s, x1, z0, z1, LEDGE, POOL_CEILING - LEDGE, -1, 0.25)
  washZ(s, z0, x0, x1, LEDGE, POOL_CEILING - LEDGE, 1, 0.25)
  washZ(s, z1, x0, x1, LEDGE, POOL_CEILING - LEDGE, -1, 0.25)
  for (const side of ['n', 's', 'e'] as const) for (const at of screenBays(side)) {
    s.at(side === 'e' ? [x1, 0, at] : [at, 0, side === 'n' ? z0 : z1], side === 'e' ? E : side === 'n' ? 0 : S, () => screens(s))
    jaliLight(s, side, at)
  }

  // Pale blue ceiling in deep folds: each falls towards the south, then steps back up.
  const fold = (z1 - z0) / FOLDS, hi = POOL_CEILING, lo = FOLD_LOW, lip = 0.16, blue = '#cfe2ea', BLUES = ['#c4e2ee', '#bfdfec', '#b9dcea', '#b3d8e8', '#add5e6', '#a7d1e4']
  s.box('plaster', [mx, hi + 0.06, mz], [x1 - x0, 0.1, z1 - z0], { color: blue, omit: 'xXzZY', collide: true })
  for (let i = 0; i < FOLDS; i++) {
    const a = z0 + i * fold, c = a + fold - 0.02
    // Paint deepens a little towards the low edge, band by band.
    for (let k = 0; k < 6; k++) {
      const u = k / 6, v = (k + 1) / 6, y = (t: number) => hi + (lo - hi) * t, z = (t: number) => a + (c - a) * t
      s.quad('plaster', [[x0, y(u), z(u)], [x1, y(u), z(u)], [x1, y(v), z(v)], [x0, y(v), z(v)]], { color: BLUES[k] })
    }
    if (i === FOLDS - 1) continue
    s.quad('plaster', [[x0, lo, c], [x1, lo, c], [x1, lo + lip, c], [x0, lo + lip, c]], { color: '#f4f4f0' })
    s.quad('plaster', [[x0, lo + lip, c], [x1, lo + lip, c], [x1, lo + lip, c - 0.12], [x0, lo + lip, c - 0.12]], { color: '#f4f4f0' })
    s.quad('plaster', [[x0, lo + lip, c - 0.12], [x1, lo + lip, c - 0.12], [x1, hi, c - 0.12], [x0, hi, c - 0.12]], { color: '#f4f4f0' })
  }
  for (let i = 0; i < FOLDS; i++) for (const x of [88.6, 97, 105.2]) {
    const z = z0 + (i + 0.62) * fold, y = hi - (hi - lo) * 0.62
    s.tube('light', [x, y - 0.03, z], [x, y + 0.02, z], 0.09, { seg: 12, caps: true })
    s.glow([x, DECK + 0.009, z], 1, 1, { soft: 2, k: 0.45, color: '#f2f8ff' })
  }

  // Pictures, rules and shut doors on the inner wall.
  PICTURES.forEach((z, i) => F.framed(s, i === 1 ? 'swimB' : 'swimA', [z < PLATFORM.z0 ? PIT.x0 : x0, (z < PLATFORM.z0 ? DECK : Y0 - 0.55) + PICTURE_Y, z], E, 2, 1.18, '#ffffff'))
  namedDoor(s, [PIT.x0, DECK, SHUT[0]], E, 'changing')
  namedDoor(s, [PIT.x0, DECK, SHUT[1]], E, null)
  namedDoor(s, [PIT.x0, DECK, SHUT[2]], E, 'store', 0.9)
  lifebuoy(s, [PIT.x0 + 0.02, DECK + 1.55, -27], E)
  lifebuoy(s, [PIT.x0 + 0.02, DECK + 1.55, -47.9], E)

  // Long blue mats, a guard's high chair, and the lane ropes rolled up on their trolley.
  for (const [x, a, c] of [[89.35, -48.5, -27.5], [105.15, -48.5, -40.6]]) s.box('fabric', [x, DECK + 0.014, (a + c) / 2], [0.85, 0.028, c - a], { color: '#1f4f9a', omit: 'y' })
  ropes(s, [105.7, DECK, -36.4], W)
  highChair(s, [105.6, DECK, -31.4], W)
  putProp(s, 'dustbin', [85, DECK, -23.1], 0)
}

/** Platform at the lobby's level, seven dark granite steps, and big polished blocks to sit on at both sides. */
function wayDown(s: Scenery) {
  const p = PLATFORM, mid = (p.z0 + p.z1) / 2, drop = Y0 - DECK
  s.box('granite', [(p.x0 + p.x1) / 2, (Y0 + DECK) / 2, mid], [p.x1 - p.x0, drop, p.z1 - p.z0], { color: '#4b4f53', omit: 'xy', collide: true })
  stairs(s, { p: [STEPS.x1, DECK, (STEPS.z0 + STEPS.z1) / 2], ry: W, width: STEPS.z1 - STEPS.z0, rise: drop, tread: STEPS.tread, maxRiser: drop / STEPS.n + 0.001, material: 'granite', color: '#4b4f53', rails: 'none' })
  for (let i = 0; i <= STEPS.n; i++) {
    const x = STEPS.x0 + i * STEPS.tread
    if (i < STEPS.n) s.box('granite', [x - 0.012, Y0 - i * (drop / STEPS.n) + 0.001, (STEPS.z0 + STEPS.z1) / 2], [0.026, 0.004, STEPS.z1 - STEPS.z0], { color: EDGE, omit: 'y' })
  }
  for (const [a, c] of [[p.z0, STEPS.z0], [STEPS.z1, p.z1]]) {
    for (let i = 0; i < BLOCKS.n; i++) {
      const top = Y0 - BLOCKS.drop * (i + 1), x = p.x1 + (i + 0.5) * BLOCKS.depth
      s.box('granite', [x, (top + DECK) / 2, (a + c) / 2], [BLOCKS.depth, top - DECK, c - a], { color: i ? '#3b3f43' : '#434749', omit: 'xy', collide: true })
      s.box('granite', [p.x1 + (i + 1) * BLOCKS.depth - 0.012, top + 0.001, (a + c) / 2], [0.026, 0.004, c - a], { color: EDGE, omit: 'y' })
      s.shade([p.x1 + i * BLOCKS.depth + 0.1, top + 0.003, (a + c) / 2], 0.1, c - a, { soft: 0.3, k: 0.4 })
    }
    s.box('granite', [p.x1 - 0.012, Y0 + 0.001, (a + c) / 2], [0.026, 0.004, c - a], { color: EDGE, omit: 'y' })
    s.shade([p.x1 + BLOCKS.n * BLOCKS.depth, DECK + 0.005, (a + c) / 2], 0.1, c - a, { soft: 0.4, k: 0.4 })
  }
  // White piers either side of the glass; the northern one carries the house rules.
  for (const z of [POOL_GLASS.z0 - 0.28, POOL_GLASS.z1 + 0.28]) {
    s.box('plaster', [p.x0 + 0.24, (Y0 + POOL_CEILING) / 2, z], [0.48, POOL_CEILING - Y0, 0.56], { color: '#f7f6f2', omit: 'xyY', collide: true })
    s.box('gloss', [p.x0 + 0.245, Y0 + 0.07, z], [0.5, 0.14, 0.58], { color: '#202427', omit: 'xyY' })
  }
  F.framed(s, 'swimRules', [p.x0 + 0.48, Y0 + 1.75, POOL_GLASS.z1 + 0.28], E, 0.46, 0.63, '#ffffff')
  s.box('gloss', [p.x0 + 0.006, Y0 + 0.07, (p.z0 + POOL_GLASS.z0) / 2], [0.012, 0.14, POOL_GLASS.z0 - p.z0], { color: '#202427', omit: 'xyzZ' })
  washX(s, p.x0, p.z0, POOL_GLASS.z0 - 0.56, Y0, POOL_CEILING - Y0, 1, 0.3)
}

function ropes(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    const c = ['#c8262c', '#1f5fb0', '#e9b52b']
    for (const x of [-1.25, 1.25]) {
      for (const z of [-0.34, 0.34]) s.tube('chrome', [x, 0.05, z], [x, 1.02, z * 0.25], 0.02, { seg: 6 })
      s.box('chrome', [x, 0.05, 0], [0.05, 0.05, 0.8])
    }
    for (const [y, z] of [[0.62, -0.2], [0.62, 0.22], [0.96, 0]]) for (let i = 0; i < 12; i++) s.tube('plastic', [-1.2 + i * 0.2, y, z], [-1.015 + i * 0.2, y, z], 0.19, { seg: 10, caps: true, color: c[(i >> 1) % 3] })
    s.collider([0, 0.55, 0], [2.6, 1.1, 0.85])
    s.shade([0, 0.006, 0], 2.5, 0.7, { soft: 0.3, k: 0.5 })
  })
}
function highChair(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    for (const x of [-0.28, 0.28]) {
      s.tube('chrome', [x, 0, -0.55], [x, 1.5, -0.2], 0.022, { seg: 6 })
      s.tube('chrome', [x, 0, 0.55], [x, 2.05, 0.2], 0.022, { seg: 6 })
      s.tube('chrome', [x, 1.75, -0.22], [x, 1.75, 0.24], 0.018, { seg: 6 })
    }
    for (let i = 1; i < 5; i++) s.box('chrome', [0, i * 0.29, -0.55 + i * 0.067], [0.56, 0.025, 0.05])
    s.box('plastic', [0, 1.5, 0], [0.54, 0.04, 0.44], { color: '#f4f4f0' })
    s.box('plastic', [0, 1.86, 0.23], [0.54, 0.4, 0.03], { color: '#f4f4f0' })
    s.collider([0, 0.8, 0], [0.6, 1.6, 1.1])
    s.shade([0, 0.006, 0], 0.55, 1.05, { soft: 0.3, k: 0.4 })
  })
}

/** Middle of each pierced bay in one outer wall of the pool, as a world coordinate along it. */
export const screenBays = (side: 'n' | 's' | 'e') => panesOf(side).filter((o) => o.y0 < 4 && (side === 'e' || o.a > POOL.x0)).map((o) => (o.a + o.b) / 2)

/** One bay from inside: two rows of five pierced panels in a pale frame, with daylight behind them. Local +z is the room. */
function screens(s: Scenery) {
  const n = 5, w = SCREEN_WIDTH, one = w / n
  for (const [y0, y1] of SCREEN_ROWS) {
    const y = (y0 + y1) / 2, h = y1 - y0
    for (let i = 0; i < n; i++) {
      s.art('poolScreen', [(i + 0.5) * one - w / 2, y, 0.05], one, h, { tint: '#8a8f90', glow: DAYLIT + 5 })
      if (i) s.box('paint', [i * one - w / 2, y, 0.06], [0.05, h, 0.12], { color: '#a89a7e', omit: 'zyY' })
    }
    for (const k of [-1, 1]) {
      s.box('paint', [k * (w / 2 + 0.03), y, 0.06], [0.06, h + 0.12, 0.12], { color: '#f1efe9', omit: 'zyY' })
      s.box('paint', [0, y + k * (h / 2 + 0.03), 0.06], [w, 0.06, 0.12], { color: '#f1efe9', omit: 'zxX' })
    }
  }
}

/** Sun through a pierced screen, broken into a lattice on the deck. */
function jaliLight(s: Scenery, side: 'n' | 's' | 'e', at: number) {
  const n = 7
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
    const u = at - 1.35 + (i * 2.7) / (n - 1) + (j % 2 ? 0.2 : 0), d = 0.55 + j * 0.52
    const p: P3 = side === 'e' ? [POOL.x1 - d, DECK + 0.009, u - d * 0.35] : [u - d * 0.35, DECK + 0.009, side === 'n' ? POOL.z0 + d : POOL.z1 - d]
    s.glow(p, 0.14, 0.2, { soft: 0.1, k: side === 'e' ? 0.95 : 0.5, when: 'day', color: '#fff0d0' })
  }
}
function lifebuoy(s: Scenery, p: P3, r: number) {
  s.at(p, r, () => {
    const seg = 20
    for (let i = 0; i < seg; i++) {
      const a = (i * Math.PI * 2) / seg, c = ((i + 1) * Math.PI * 2) / seg
      s.tube('plastic', [Math.cos(a) * 0.29, Math.sin(a) * 0.29, -0.06], [Math.cos(c) * 0.29, Math.sin(c) * 0.29, -0.06], 0.065, { seg: 8, color: i % 5 === 0 ? '#ffffff' : '#d8262c' })
    }
    s.box('chrome', [0, 0.33, -0.03], [0.04, 0.06, 0.08])
  })
}
function basin(s: Scenery) {
  const { x0, x1, z0, z1 } = BASIN, run = stairPlan(DECK - BOTTOM).run, blue = '#8ecbd6', mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, h = DECK - BOTTOM
  s.box('floorTile', [mx, BOTTOM - 0.1, mz], [x1 - x0, 0.2, z1 - z0], { color: blue, omit: 'xXyzZ', collide: true })
  const side = (p: P3, size: P3, omit: string) => s.box('floorTile', p, size, { color: blue, omit, collide: true })
  side([x0 - 0.15, BOTTOM + h / 2, mz], [0.3, h, z1 - z0], 'xyzZY')
  side([x1 + 0.15, BOTTOM + h / 2, mz], [0.3, h, z1 - z0], 'XyzZY')
  side([mx, BOTTOM + h / 2, z0 - 0.15], [x1 - x0, h, 0.3], 'xXyzY')
  side([mx, BOTTOM + h / 2, z1 + 0.15], [x1 - x0, h, 0.3], 'xXyZY')
  // Pale coping with an overflow grating.
  const cope = (p: P3, size: P3) => s.box('gloss', p, size, { color: '#dfe6e8', omit: 'y' })
  cope([x0 - 0.16, DECK + 0.008, mz], [0.34, 0.016, z1 - z0 + 0.66])
  cope([x1 + 0.16, DECK + 0.008, mz], [0.34, 0.016, z1 - z0 + 0.66])
  cope([mx, DECK + 0.008, z0 - 0.16], [x1 - x0, 0.016, 0.34])
  cope([mx, DECK + 0.008, z1 + 0.16], [x1 - x0, 0.016, 0.34])

  // Steps out of the water in both south corners.
  for (const x of [x0 + 0.62, x1 - 0.62]) {
    stairs(s, { p: [x, BOTTOM, z1 - run], ry: S, width: 1.2, rise: h, material: 'floorTile', color: '#a9dbe3', rails: 'none', solid: true })
    const rail = x + (x < mx ? 0.66 : -0.66)
    s.tube('chrome', [rail, DECK + 0.85, z1 + 0.25], [rail, DECK + 0.1, z1 - run + 0.3], 0.022, { seg: 8 })
    s.tube('chrome', [rail, DECK, z1 + 0.25], [rail, DECK + 0.85, z1 + 0.25], 0.022, { seg: 8 })
    s.tube('chrome', [rail, BOTTOM, z1 - run + 0.3], [rail, DECK + 0.1, z1 - run + 0.3], 0.022, { seg: 8 })
  }
  // Ladders halfway along.
  for (const [x, k] of [[x0, 1], [x1, -1]] as const) for (const z of [-38]) {
    for (const q of [-0.26, 0.26]) {
      s.tube('chrome', [x + k * 0.1, BOTTOM + 0.2, z + q], [x + k * 0.1, DECK + 0.75, z + q], 0.02, { seg: 8 })
      s.tube('chrome', [x + k * 0.1, DECK + 0.75, z + q], [x - k * 0.45, DECK + 0.75, z + q], 0.02, { seg: 8 })
      s.tube('chrome', [x - k * 0.45, DECK + 0.75, z + q], [x - k * 0.45, DECK, z + q], 0.02, { seg: 8 })
    }
    for (let i = 0; i < 4; i++) s.box('chrome', [x + k * 0.12, BOTTOM + 0.25 + i * 0.22, z], [0.08, 0.02, 0.5])
  }
  // Starting blocks at the north end.
  for (let i = 0; i < LANES; i++) s.at([x0 + (i + 0.5) * LANE, DECK, z0 - 0.52], S, () => {
    s.box('chrome', [0, 0.02, 0.1], [0.34, 0.04, 0.34], { omit: 'y' })
    beam(s, 'chrome', [0, 0.02, 0.14], [0, 0.5, -0.04], 0.22, 0.12)
    s.box('gloss', [0, 0.54, -0.04], [0.58, 0.07, 0.68], { rot: [-0.14, 0, 0], color: '#2a74b8' })
    s.collider([0, 0.25, 0], [0.56, 0.5, 0.6])
    s.shade([0, 0.02, 0], 0.5, 0.5, { soft: 0.2, k: 0.4 })
  })
}

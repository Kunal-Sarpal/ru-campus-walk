/**
 * The raked auditorium, Block B levels 0 and 1: stage in the east, seats rising west. The look is from photos, the
 * compass from two filmed ways in: from the lobby the stage is on your left, from the passage it is straight ahead.
 * Everything but the shade is built in the plan's own frame, see `auditoriumPlan.ts`.
 */
import * as THREE from 'three'
import { Batch, beam, ground, railing, rng, stairs } from '../../kit'
import type { P2, P3 } from '../../types'
import { ShadeSheets } from '../Shade'
import { Atlas, decal, text } from './atlas'
import {
  AISLES, BACK, CROSS, CZ, FRONT_ROWS, GANGWAY, HALF, NORTH_DOOR, ROOM, ROWS, SEAT, SLOT, SPLAY, STAGE, STAGE_EDGE, TURN, V, WEST_DOOR, blocks, edge, row,
} from './auditoriumPlan'
import { buildLobby, lobbyCells } from './buildLobby'
import { C, Y, lining, onWall, ribbed, shutDoor, soffit, zigzag } from './shared'

const Y0 = Y[0]
/** Black void above the ceiling panels, and the panels themselves, above the front floor. */
const VOID = 7.2, PANEL = 6.85
/** Tints over the patterned hall carpet. */
const CARPET = '#c9a184', NOSING = '#2a1712'
const DOOR = { v: NORTH_DOOR.p[0], half: NORTH_DOOR.width / 2, top: NORTH_DOOR.height }

export const auditoriumAtlas = new Atlas(1024, 1024, {
  ...lobbyCells,
  lectern: [200, 100, text(['Welcome'], { color: C.red, background: '#f7f4ee' })],
  exit: [150, 60, text(['EXIT'], { color: '#ffffff', background: '#a81f2d' })],
})

/** Two mirrored copies. The callback gets +1 for the north half and works in x = side * u. */
const both = (f: (side: 1 | -1, x: (u: number) => number) => void) => { for (const s of [1, -1] as const) f(s, (u) => s * u) }

/** `b` takes the carpet only; everything else goes to `solid`. */
function rake(b: Batch, solid: Batch) {
  /** Carpeted tier between two u positions. `deep` is how far its body goes down. */
  const tier = (u0: number, u1: number, v0: number, v1: number, y: number, deep: number, omit = 'yxXz') =>
    b.box('fabric', [(u0 + u1) / 2, Y0 + y - deep / 2, (v0 + v1) / 2], [u1 - u0, deep, v1 - v0], { color: CARPET, collide: true, omit })
  /** Dark strip along a step's edge. */
  const nosing = (u0: number, u1: number, v: number, y: number) =>
    b.box('fabric', [(u0 + u1) / 2, Y0 + y - 0.018, v - 0.02], [u1 - u0, 0.042, 0.05], { color: NOSING, omit: 'zxXy' })

  // Front floor, the way in along the north wall, and the front rows, each a little shorter than the one behind.
  tier(-HALF, HALF, V.cross1, V.end - 0.1, 0, 0.3, 'yxXzZ')
  for (let r = 1; r < FRONT_ROWS; r++) {
    const { y, v0, v1 } = row(r), e = edge(r)
    tier(-HALF, e, v0, v1, y, y, 'yxz')
    nosing(-HALF, e, v1, y)
    if (r > 1) railing(solid, [[e - 0.05, Y0 + y, v0], [e - 0.05, Y0 + y, v1 - 0.05], [edge(r - 1) - 0.05, Y0 + y, v1 - 0.05]], { color: '#c3c8cc', style: 'cable', height: 0.95 })
  }
  tier(-HALF, HALF, V.cross0, V.cross1, CROSS, CROSS)
  nosing(-HALF, edge(FRONT_ROWS - 1), V.cross1, CROSS)
  // Steps from the north door straight up to the cross aisle.
  const near = edge(FRONT_ROWS - 1), up = (u: number, v: number, ry: number, width: number, tread: number, maxRiser: number) => {
    const s = stairs(b, { p: [u, Y0, v], ry, width, rise: CROSS, tread, maxRiser, material: 'fabric', color: CARPET, rails: 'none' }), dir = ry ? 1 : -1
    for (let i = 0; i < s.steps; i++) b.box('fabric', [u, Y0 + (i + 1) * s.riser - 0.018, v + dir * (i * tread + 0.02)], [width, 0.042, 0.05], { color: NOSING, omit: 'yxX' })
    return s
  }
  up((near + HALF) / 2, V.cross1 + 1.8, 0, HALF - near, 0.3, 0.17)

  // Back rows, cut through by the slot, then the gangway behind them, which bridges it.
  const [s0, s1] = [SLOT.u0 - SLOT.wall, SLOT.u1 + SLOT.wall]
  for (let r = FRONT_ROWS; r <= ROWS; r++) {
    const last = r === ROWS, { y, v0, v1 } = last ? { y: GANGWAY, v0: V.wall, v1: V.rake } : row(r)
    for (const [a, c] of last ? [[-HALF, HALF]] : [[-HALF, s0], [s1, HALF]]) {
      tier(a, c, v0, v1, y, last ? BACK.rise : BACK.rise * 2)
      nosing(a, c, v1, y)
    }
    // Half steps in the aisles, on the lower side of each row: they sit in front of the riser.
    for (const [a, c] of AISLES) {
      const mid = (a + c) / 2, w = c - a, h = BACK.rise / 2
      b.box('fabric', [mid, Y0 + y - h - 0.2, v1 + BACK.deep / 4], [w, 0.4, BACK.deep / 2], { color: CARPET, collide: true, omit: 'yz' })
      b.box('fabric', [mid, Y0 + y - h - 0.018, v1 + BACK.deep / 2 - 0.02], [w, 0.042, 0.05], { color: NOSING, omit: 'zxXy' })
      solid.box('light', [a + 0.03, Y0 + y - h - 0.07, v1 + BACK.deep / 2 + 0.012], [0.05, 0.03, 0.01])
    }
  }

  // The way in from the passage: dark walls, carpeted steps, a brass rail on the south side.
  const mid = (SLOT.u0 + SLOT.u1) / 2, w = SLOT.u1 - SLOT.u0, dark = '#46474a', under = GANGWAY - BACK.rise
  tier(SLOT.u0, SLOT.u1, V.wall - 0.02, SLOT.v0, 0, 0.3, 'yxXzZ')
  up(mid, SLOT.v0, Math.PI, w, SLOT.tread, 0.15)
  tier(SLOT.u0, SLOT.u1, SLOT.v1, V.cross0, CROSS, CROSS)
  soffit(solid, 'plaster', [SLOT.u0, SLOT.u1], [V.wall, V.rake], Y0 + under, dark)
  solid.box('light', [mid, Y0 + under - 0.012, V.wall + 1.1], [1.1, 0.02, 0.1], { omit: 'Y' })
  // Edge of the bridge over it.
  solid.box('paint', [mid, Y0 + (under + GANGWAY + 0.95) / 2, V.rake + 0.05], [w + SLOT.wall * 2, GANGWAY + 0.95 - under, 0.1], { color: dark, collide: true })
  solid.box('timber', [mid, Y0 + GANGWAY + 0.97, V.rake + 0.05], [w + SLOT.wall * 2, 0.05, 0.16], { color: '#d0a062' })
  const high = GANGWAY + 0.95, low = CROSS + 0.95
  for (const [inside, outside] of [[SLOT.u0, SLOT.u0 - SLOT.wall], [SLOT.u1, SLOT.u1 + SLOT.wall]]) {
    const out = Math.sign(outside - inside), c = (inside + outside) / 2
    /** A face of the wall that looks along `dir`, from the end wall to the cross aisle under a falling top. */
    const face = (u: number, dir: number, v0: number, h0: number, base: number, color: string) => {
      const p: [P3, P3, P3, P3] = [[u, Y0 + base, V.cross0], [u, Y0 + base, v0], [u, Y0 + h0, v0], [u, Y0 + low, V.cross0]]
      solid.quad('paint', dir > 0 ? p : [p[1], p[0], p[3], p[2]], { color })
    }
    solid.box('paint', [inside + out * 0.004, Y0 + under / 2, (V.wall + V.rake) / 2], [0.008, under, V.rake - V.wall], { color: dark, omit: 'yYzZ' })
    face(inside, -out, V.rake, high, 0, dark)
    face(outside, out, V.rake, high, CROSS, C.cream)
    solid.quad('paint', [[c - 0.06, Y0 + CROSS, V.cross0], [c + 0.06, Y0 + CROSS, V.cross0], [c + 0.06, Y0 + low, V.cross0], [c - 0.06, Y0 + low, V.cross0]], { color: dark })
    beam(solid, 'timber', [c, Y0 + high + 0.02, V.rake], [c, Y0 + low + 0.02, V.cross0 + 0.03], 0.18, 0.05, { color: '#d0a062' })
    b.collider([c, Y0 + under / 2, (V.wall + V.rake) / 2], [SLOT.wall, under, V.rake - V.wall])
    for (let r = FRONT_ROWS; r < ROWS; r++) {
      const k = row(r), h = k.y + 1
      b.collider([c, Y0 + h / 2, (k.v0 + k.v1) / 2], [SLOT.wall, h, BACK.deep])
    }
  }
  const rail = (v: number): P3 => [SLOT.u0 + 0.09, Y0 + 0.95 + CROSS * Math.min(1, Math.max(0, (v - SLOT.v0) / (SLOT.v1 - SLOT.v0))), v]
  const stops = [V.wall + 0.35, SLOT.v0, SLOT.v1, -4.4].map(rail)
  for (let i = 0; i < 3; i++) solid.tube('chrome', stops[i], stops[i + 1], 0.025, { seg: 8, caps: true, color: C.brass })
  for (const v of [-9.1, -8.2, -7.2, -6.1, -4.8]) {
    const p = rail(v)
    solid.tube('chrome', [p[0], p[1] - 0.02, v], [SLOT.u0, p[1] - 0.09, v], 0.012, { seg: 6, color: C.brass })
  }

  // Seat backs are solid in one piece per block; the seats themselves are instanced.
  for (let r = 0; r < ROWS; r++) {
    const { y, v0 } = row(r)
    for (const { u0, seats } of blocks(r)) b.collider([u0 + (seats * SEAT) / 2, Y0 + y + 0.5, v0 + 0.25], [seats * SEAT, 1, 0.2])
  }
}

function stage(b: Batch, art: Batch, carpet: Batch) {
  const top = Y0 + STAGE, back = 19.6
  const right = STAGE_EDGE.map(([u, v]): P2 => [u, v]), left = STAGE_EDGE.map(([u, v]): P2 => [-u, v])
  ground(b, 'timber', [...right, ...left.reverse()], { y: top, color: '#efc088' })
  // Ribbed fronts with a dark nosing and small vents. Seen from the seats: walk so the audience is on the right.
  const front: P2[] = [[-8, 14.8], [-8, 13.2], [-5.2, V.stage], [5.2, V.stage], [8, 13.2], [8, 14.8]]
  const faces: [P2, P2, number[]][] = [[[9.6, 16.2], [9.6, 14.8], []], [[-9.6, 14.8], [-9.6, 16.2], []]]
  for (let i = 0; i + 1 < front.length; i++) faces.push([front[i + 1], front[i], i === 2 ? [0.22, 0.4, 0.6, 0.78] : i === 1 || i === 3 ? [0.5] : []])
  for (const [from, to, vents] of faces) onWall(b, from, to, Y0, (n) => {
    ribbed(b, 0, n, 0, STAGE - 0.05, { pitch: 0.14 })
    b.box('timber', [n / 2, STAGE - 0.03, 0.02], [n, 0.06, 0.06], { color: '#cf9c66', omit: 'z' })
    for (const v of vents) b.box('paint', [n * v, 0.42, 0.03], [0.34, 0.4, 0.02], { color: '#2b2521', omit: 'z' })
  })
  const block = (u0: number, u1: number, v0: number, v1: number) => b.collider([(u0 + u1) / 2, Y0 + STAGE / 2, (v0 + v1) / 2], [Math.abs(u1 - u0), STAGE, v1 - v0])
  block(-5.2, 5.2, V.stage, V.end)
  const slant = Math.hypot(2.8, 2.2), deep = (2.8 * 2.2) / slant
  both((s, x) => {
    block(x(5.2), x(8), 13.2, V.end)
    block(x(8), x(9.6), 14.8, 17)
    // The slanted corner: a box laid along the edge that ends exactly at the inner corner.
    b.collider([x(6.6 - (2.2 / slant) * (deep / 2)), Y0 + STAGE / 2, 12.1 + (2.8 / slant) * (deep / 2)], [slant, STAGE, deep], [0, -s * Math.atan2(2.2, 2.8), 0])
    // Carpeted steps on each side, a rail on their outer edge.
    const run = stairs(carpet, { p: [x(8.8), Y0, 13], ry: Math.PI, width: 1.6, rise: STAGE, material: 'fabric', color: CARPET, rails: 'none' })
    for (let i = 0; i < run.steps; i++) carpet.box('fabric', [x(8.8), Y0 + (i + 1) * run.riser - 0.018, 13 + i * run.tread + 0.02], [1.6, 0.042, 0.05], { color: NOSING, omit: 'yxX' })
    railing(b, [[x(9.55), Y0 + run.riser, 13.15], [x(9.55), top, 14.75], [x(9.55), top, 16.05]], { color: '#c3c8cc', style: 'cable', height: 0.95 })
  })

  // Backdrop, its dark reveals and the drawn-up screen.
  b.box('fabric', [0, top + 2.9, back + 0.1], [12, 5.8, 0.2], { color: '#55555b', collide: true, omit: 'Zy' })
  b.box('paint', [0, top + 5.35, back - 0.35], [10.6, 0.5, 0.5], { color: '#2a2b2f' })
  b.box('paint', [0, top + 4.92, back - 0.3], [8.4, 0.42, 0.05], { color: '#eceae6' })
  b.box('paint', [0, top + 4.68, back - 0.3], [8.5, 0.06, 0.09], { color: '#9a9da1' })
  for (const u of [-3, 0, 3]) b.box('paint', [u, top + 0.2, back - 0.01], [0.24, 0.1, 0.03], { color: '#e9e7e2' })
  both((_, x) => b.box('paint', [x(6.2), top + 2.9, back - 0.1], [0.5, 5.8, 0.5], { color: '#1e1f22', collide: true, omit: 'y' }))

  // Lectern on the north side, turned a little to the middle; a bench; brass posts with red rope.
  const desk: P2 = [4.4, 13], turn = Math.PI + 0.35
  b.at([desk[0], top, desk[1]], turn, () => {
    b.box('paint', [0, 0.03, 0], [0.62, 0.06, 0.5], { color: '#8f1a26' })
    b.box('paint', [0, 0.52, 0], [0.5, 0.95, 0.36], { color: '#c2202f', collide: true })
    b.box('paint', [0, 1.06, 0.02], [0.66, 0.05, 0.5], { rot: [-0.2, 0, 0], color: '#c2202f' })
    b.tube('paint', [0.15, 1.1, -0.12], [0.1, 1.36, 0.12], 0.008, { color: '#222428' })
    b.tube('paint', [0.1, 1.36, 0.12], [0.09, 1.38, 0.17], 0.02, { color: '#222428' })
  })
  decal(art, auditoriumAtlas, 'lectern', [desk[0] + Math.sin(turn) * 0.19, top + 0.72, desk[1] + Math.cos(turn) * 0.19], turn, 0.4, 0.2)
  b.box('paint', [-5.4, top + 0.46, 16.8], [1.5, 0.07, 0.42], { color: '#c93a2f', collide: true })
  for (const du of [-0.7, 0.7]) for (const dv of [-0.16, 0.16]) b.box('paint', [-5.4 + du, top + 0.21, 16.8 + dv], [0.04, 0.42, 0.04], { color: '#f1efea', omit: 'y' })
  both((_, x) => {
    const posts: P2[] = [[x(5.3), 11.7], [x(7.3), 13.25]]
    for (const [px, pz] of posts) {
      b.tube('chrome', [px, top, pz], [px, top + 0.03, pz], 0.16, { seg: 14, caps: true, color: '#e0a83c' })
      b.tube('chrome', [px, top, pz], [px, top + 0.92, pz], 0.025, { seg: 8, color: '#e0a83c' })
      b.geometry('chrome', new THREE.SphereGeometry(0.045, 10, 8), [px, top + 0.95, pz], { color: '#e0a83c' })
      b.collider([px, top + 0.5, pz], [0.12, 1, 0.12])
    }
    const N = 8, at = (t: number): P3 => [posts[0][0] + (posts[1][0] - posts[0][0]) * t, top + 0.85 - 0.28 * 4 * t * (1 - t), posts[0][1] + (posts[1][1] - posts[0][1]) * t]
    for (let i = 0; i < N; i++) b.tube('fabric', at(i / N), at((i + 1) / N), 0.02, { seg: 6, color: '#b3202c' })
  })
}

function walls(b: Batch, art: Batch) {
  const low = 3.9, high = 6.7, end = SPLAY.to[1]
  // Side walls: pale ribs below, slanted panels above. The north one has the door to the lobby.
  lining(b, { from: [-HALF + 0.025, V.wall], to: [-HALF + 0.025, V.end], y: Y0, height: VOID + 0.2, color: C.cream })
  lining(b, { from: [HALF - 0.025, V.end], to: [HALF - 0.025, V.wall], y: Y0, height: VOID + 0.2, color: C.cream, openings: [{ at: V.end - DOOR.v, width: DOOR.half * 2 + 0.02, height: DOOR.top }] })
  // Behind the stage backdrop, in the dark.
  lining(b, { from: [-HALF, V.end - 0.025], to: [HALF, V.end - 0.025], y: Y0, height: VOID + 0.2, color: '#1e1f22' })
  for (const [from, to, north] of [[[-HALF + 0.05, end], [-HALF + 0.05, V.wall], false], [[HALF - 0.05, V.wall], [HALF - 0.05, end], true]] as [P2, P2, boolean][]) {
    onWall(b, from, to, Y0, (n) => {
      if (north) {
        const at = DOOR.v - V.wall, [a, c] = [at - DOOR.half - 0.12, at + DOOR.half + 0.12]
        ribbed(b, 0, a, 0, low)
        ribbed(b, a, c, DOOR.top + 0.12, low)
        ribbed(b, c, n, 0, low)
        for (const x of [a + 0.06, c - 0.06]) b.box('timber', [x, DOOR.top / 2 + 0.06, 0.03], [0.12, DOOR.top + 0.12, 0.08], { color: '#94694a', omit: 'zy' })
        b.box('timber', [at, DOOR.top + 0.06, 0.03], [DOOR.half * 2, 0.12, 0.08], { color: '#94694a', omit: 'zxX' })
      } else ribbed(b, 0, n, 0, low)
      zigzag(b, 0, n, low, high, { seed: north ? 4 : 1, flip: north })
      b.box('paint', [n / 2, low - 0.03, 0.05], [n, 0.06, 0.1], { color: '#c6a878', omit: 'z' })
      // A shut way out at the south end of the cross aisle.
      if (!north) b.at([0, 0, 0.02], 0, () => shutDoor(b, end - (V.cross0 + V.cross1) / 2, CROSS, { w: 0.75, h: 2.2, pair: true, color: '#b9a988', frame: '#8f8066', glazed: true }))
      for (const t of [0.3, 0.72]) b.box('paint', [n * t, 4.6, 0.24], [0.36, 0.62, 0.34], { color: '#141518' })
    })
  }
  decal(art, auditoriumAtlas, 'exit', [-HALF + 0.09, Y0 + CROSS + 2.45, (V.cross0 + V.cross1) / 2], Math.PI / 2, 0.45, 0.18)
  decal(art, auditoriumAtlas, 'exit', [HALF - 0.1, Y0 + DOOR.top + 0.3, DOOR.v], -Math.PI / 2, 0.45, 0.18)
  // Slanted walls beside the stage, running into it, with a door on stage and one on the floor.
  both((s, x) => {
    const a: P2 = [x(SPLAY.from[0]), SPLAY.from[1]], c: P2 = [x(SPLAY.to[0]), SPLAY.to[1]]
    // The room is on the right when walking from the side wall to the stage in the south, the other way in the north.
    const [from, to] = s > 0 ? [c, a] : [a, c]
    onWall(b, from, to, Y0, (n) => {
      const u = (d: number) => (s > 0 ? n - d : d)
      b.quad('plaster', [[0, 0, 0], [n, 0, 0], [n, VOID, 0], [0, VOID, 0]], { color: C.cream })
      ribbed(b, 0, n, 0, low)
      zigzag(b, 0, n, low, high, { seed: s > 0 ? 2 : 5, flip: s > 0 })
      b.box('paint', [n / 2, low - 0.03, 0.05], [n, 0.06, 0.1], { color: '#c6a878', omit: 'z' })
      b.at([0, 0, 0.02], 0, () => {
        shutDoor(b, u(1.9), STAGE, { w: 1, h: 2.15, color: '#b9a988', frame: '#8f8066', glazed: true })
        shutDoor(b, u(8.4), 0, { w: 0.8, h: 2.15, pair: true, color: '#b9a988', frame: '#8f8066', glazed: true })
        b.box('paint', [u(6), 1.9, 0.02], [0.36, 0.4, 0.03], { color: '#1d1e21', omit: 'z' })
      })
      b.collider([n / 2, VOID / 2, -0.15], [n, VOID, 0.3])
    })
  })
  // End wall in the west: the door from the passage under the gangway, the control room's window above it.
  const slot = (SLOT.u0 + SLOT.u1) / 2 + HALF
  lining(b, { from: [HALF, V.wall + 0.004], to: [-HALF, V.wall + 0.004], y: Y0, height: GANGWAY, color: '#46474a', openings: [{ at: HALF * 2 - slot, width: WEST_DOOR.width, height: WEST_DOOR.height }] })
  onWall(b, [-HALF, V.wall], [HALF, V.wall], Y0, (n) => {
    b.quad('plaster', [[0, GANGWAY - 0.3, 0.004], [n, GANGWAY - 0.3, 0.004], [n, VOID + 0.2, 0.004], [0, VOID + 0.2, 0.004]], { color: C.cream })
    ribbed(b, 0, n, GANGWAY, 4.7)
    for (const [a, c, seed] of [[0.3, n / 2 - 3.6, 3], [n / 2 + 3.6, n - 0.3, 5]] as const) zigzag(b, a, c, 4.7, high, { seed })
    ribbed(b, n / 2 - 3.6, n / 2 + 3.6, 6.2, high)
    b.box('paint', [n / 2, 5.4, 0.03], [6.6, 1.3, 0.04], { color: '#20343a', omit: 'z' })
    for (let i = 0; i < 5; i++) b.box('light', [n / 2 - 2.4 + i * 1.2, 5.75, 0.055], [0.7, 0.03, 0.01])
    b.at([0, 0, 0.09], 0, () => {
      b.quad('clearGlass', [[n / 2 - 3.3, 4.75, 0], [n / 2 + 3.3, 4.75, 0], [n / 2 + 3.3, 6.05, 0], [n / 2 - 3.3, 6.05, 0]])
      for (let i = 0; i <= 4; i++) b.box('paint', [n / 2 - 3.3 + i * 1.65, 5.4, 0], [0.06, 1.3, 0.08], { color: C.dark })
      for (const y of [4.72, 6.08]) b.box('paint', [n / 2, y, 0], [6.7, 0.08, 0.1], { color: C.dark })
    })
    b.collider([n / 2, (GANGWAY + VOID) / 2, -0.15], [n, VOID - GANGWAY, 0.3])
  })
}

// ---- Ceiling: brown triangles hung below a black void, so the gaps read as a star of black beams.
const RIM = HALF + 0.3
const HUBS: readonly (readonly [number, number])[] = [
  [-RIM, -10], [-2.7, -10], [6.3, -10], [RIM, -10], [RIM, 1], [RIM, 11.5], [7.2, 20.5], [-5.4, 20.5], [-RIM, 11.5], [-RIM, 2.2], [-5.4, -1.7], [5.4, 0], [0, 9.7],
]
const FACETS: readonly (readonly [number, number, number])[] = [
  [0, 1, 10], [1, 2, 11], [1, 11, 10], [2, 3, 11], [3, 4, 11], [4, 5, 11], [5, 12, 11], [5, 6, 12], [6, 7, 12], [7, 8, 12], [8, 10, 12], [8, 9, 10], [9, 0, 10], [10, 11, 12],
]
export function ceiling(b: Batch): void {
  const r = rng(41)
  soffit(b, 'paint', [-HALF, HALF], [V.wall, V.end], Y0 + VOID, '#141416')
  for (const [i, f] of FACETS.entries()) {
    const p = f.map((k) => new THREE.Vector2(HUBS[k][0], HUBS[k][1]))
    const [a, bb, c] = [p[1].distanceTo(p[2]), p[2].distanceTo(p[0]), p[0].distanceTo(p[1])], sum = a + bb + c
    const heart = p[0].clone().multiplyScalar(a / sum).addScaledVector(p[1], bb / sum).addScaledVector(p[2], c / sum)
    const area = Math.abs((p[1].x - p[0].x) * (p[2].y - p[0].y) - (p[2].x - p[0].x) * (p[1].y - p[0].y)) / 2
    const inset = 1 - 0.3 / ((2 * area) / sum)
    const tilt = (i % 3) * 0.05
    const v = p.map((q, k) => ({ q: q.clone().sub(heart).multiplyScalar(inset).add(heart), y: Y0 + PANEL - tilt - (k === i % 3 ? 0.14 : 0) }))
    // Facing down means clockwise from above.
    const turn = (v[1].q.x - v[0].q.x) * (v[2].q.y - v[0].q.y) - (v[2].q.x - v[0].q.x) * (v[1].q.y - v[0].q.y)
    const o = turn > 0 ? v : [v[0], v[2], v[1]]
    const at = (k: number, up = 0): P3 => [o[k].q.x, o[k].y + up, o[k].q.y]
    const color = ['#b98f74', '#ad8268', '#c39a80'][i % 3]
    b.quad('paint', [at(0), at(1), at(2), at(2)], { color })
    for (let k = 0; k < 3; k++) b.quad('paint', [at((k + 1) % 3), at(k), at(k, 0.09), at((k + 1) % 3, 0.09)], { color: '#6e5241' })
    // Scattered light bars, clear of the panel's edges.
    const [n1, n2, n3] = v.map((k) => k)
    const inside = (x: number, z: number) => {
      const d = (s: THREE.Vector2, e: THREE.Vector2) => ((e.x - s.x) * (z - s.y) - (e.y - s.y) * (x - s.x)) / s.distanceTo(e) * Math.sign(turn)
      return Math.min(d(n1.q, n2.q), d(n2.q, n3.q), d(n3.q, n1.q)) > 0.18
    }
    const plane = new THREE.Plane().setFromCoplanarPoints(...(v.map((k) => new THREE.Vector3(k.q.x, k.y, k.q.y)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]))
    const height = (x: number, z: number) => -(plane.normal.x * x + plane.normal.z * z + plane.constant) / plane.normal.y
    for (let made = 0, tries = 0; made < (area > 35 ? 4 : area > 18 ? 3 : 2) && tries < 60; tries++) {
      const mix = [r(), r(), r()], s = mix[0] + mix[1] + mix[2], turnBar = r() * Math.PI, len = 1.4 + r() * 1.3
      const x = (n1.q.x * mix[0] + n2.q.x * mix[1] + n3.q.x * mix[2]) / s, z = (n1.q.y * mix[0] + n2.q.y * mix[1] + n3.q.y * mix[2]) / s
      const dx = (Math.cos(turnBar) * len) / 2, dz = (Math.sin(turnBar) * len) / 2
      if (!inside(x + dx, z + dz) || !inside(x - dx, z - dz)) continue
      beam(b, 'light', [x - dx, height(x - dx, z - dz) - 0.03, z - dz], [x + dx, height(x + dx, z + dz) - 0.03, z + dz], 0.07, 0.04)
      made++
    }
  }
  // Lighting bars with theatre lamps.
  for (const [z, y, n, w] of [[9.2, 6.05, 14, 16], [13.6, 6.2, 9, 10]] as const) {
    b.tube('paint', [-w / 2, Y0 + y, z], [w / 2, Y0 + y, z], 0.035, { seg: 8, caps: true, color: C.black })
    for (const u of [-w / 2 + 0.6, 0, w / 2 - 0.6]) b.tube('paint', [u, Y0 + y, z], [u, Y0 + VOID, z], 0.018, { color: C.black })
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 0.5 + (i * (w - 1)) / (n - 1)
      b.box('paint', [x, Y0 + y - 0.12, z], [0.2, 0.2, 0.05], { color: C.black, omit: 'zZ' })
      b.tube('paint', [x, Y0 + y - 0.16, z - 0.12], [x, Y0 + y - 0.32, z + 0.16], 0.09, { r2: 0.12, seg: 10, caps: true, color: '#1c1d20' })
      b.tube('light', [x, Y0 + y - 0.322, z + 0.162], [x, Y0 + y - 0.33, z + 0.176], 0.08, { seg: 10, caps: true })
    }
  }
}

export function buildAuditorium() {
  const batch = new Batch(), carpet = new Batch(), art = new Batch()
  buildLobby(batch, art, auditoriumAtlas)
  const turned = (list: Batch[], build: () => void): void => {
    const [first, ...rest] = list
    if (first) first.at([0, 0, CZ], TURN, () => turned(rest, build))
    else build()
  }
  turned([batch, carpet, art], () => {
    rake(carpet, batch)
    stage(batch, art, carpet)
    walls(batch, art)
    ceiling(batch)
  })
  return { batch, carpet, art, shade: dark() }
}

/** The hall has no windows of its own, so no sun may fall through the shell's screens or down from the library. */
function dark() {
  const s = new ShadeSheets(), { x0, x1, z0, z1 } = ROOM, lo = Y0 - 0.1, hi = Y0 + VOID + 0.12, north = z0 - 0.15, west = x0 - 0.15
  s.top(hi, west, x1 + 0.1, north, z1 + 0.1)
  s.alongX(x1 + 0.1, north, z1 + 0.1, lo, hi)
  s.alongZ(z1 + 0.1, west, x1 + 0.1, lo, hi)
  // The walls to the lobby and to the passage are open only at their doors.
  const n0 = DOOR.v - DOOR.half, n1 = DOOR.v + DOOR.half, w0 = WEST_DOOR.p[2] - WEST_DOOR.width / 2, w1 = WEST_DOOR.p[2] + WEST_DOOR.width / 2
  s.alongZ(north, west, n0, lo, hi)
  s.alongZ(north, n1, x1 + 0.1, lo, hi)
  s.alongZ(north, n0, n1, Y0 + DOOR.top, hi)
  s.alongX(west, north, w0, lo, hi)
  s.alongX(west, w1, z1 + 0.1, lo, hi)
  s.alongX(west, w0, w1, Y0 + WEST_DOOR.height, hi)
  return s
}

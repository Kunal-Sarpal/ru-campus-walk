import * as THREE from 'three'
import { beam, rng, type Batch } from '../../kit'
import type { P2, P3 } from '../../types'
import { NEW_TOWER } from '../buildings'
import { HOARDING } from './data'
import type { Nets } from './nets'

/**
 * The hostel still being built east of the front drive, with its hoarding and crane. That it stands there is certain;
 * sizes, bays and the crane's place are a best guess from walking videos. Nobody goes in. All of it is written into the
 * campus batch, in materials that batch already uses, so the tower adds no draw call.
 */
const { rect: R, storey: S, floors: N, height: H, bay: BAY } = NEW_TOWER
/** New brick is far more orange than the finished blocks. Above 1, so the shared brick is lifted, not only tinted. */
const ORANGE = new THREE.Color(1.66, 1.72, 1.3)
const RAW = '#b9b2a6', GREY = '#9d968a', PALE = '#d8d2c6', DARK = '#2b2a2b', DEEP = '#4a4643', TUBE = '#8b7f72'
/** Underside of the first floor: the ground storey below it is open between columns. */
const FIRST = S
/** The top storey is only a frame. */
const DECK = (N - 1) * S
const PIER = 0.95, PROUD = 0.42, RECESS = 0.42

export const CRANE = { x: 52.24, z: 113.4, deck: 41.5, jib: 33, counter: 12.5 } as const

/** One long side, in its own frame: x along it from the left, z outwards, 0 at the wall line. */
function longSide(b: Batch, west: boolean): void {
  const len = R.z1 - R.z0, bays = Math.round(len / BAY), r = rng(west ? 5 : 6)
  const p: P3 = west ? [R.x0, 0, R.z0] : [R.x1, 0, R.z1]
  // Bays with their own look, counted from the north end: smooth concrete with small square holes, then unwalled rooms.
  const plain = (i: number) => (west ? i : bays - 1 - i)
  b.at(p, west ? -Math.PI / 2 : Math.PI / 2, () => {
    const walled0 = west ? 2 : 0, walled1 = west ? bays : bays - 2
    const x0 = walled0 * BAY, x1 = walled1 * BAY, w = x1 - x0, mid = (x0 + x1) / 2, z = -PROUD
    // What is seen through every hole: the unlit rooms behind.
    b.quad('paint', [[0, FIRST, z - RECESS - 0.05], [len, FIRST, z - RECESS - 0.05], [len, DECK, z - RECESS - 0.05], [0, DECK, z - RECESS - 0.05]], { color: DARK })
    // Grey panels: a band per floor from window head to the next sill, then uprights between the paired windows.
    for (let f = 0; f <= N - 2; f++) {
      const lo = f ? f * S + 2.5 : FIRST, hi = f < N - 2 ? (f + 1) * S + 0.95 : DECK
      b.box('concrete', [mid, (lo + hi) / 2, z - RECESS / 2], [w, hi - lo, RECESS], { color: f % 3 ? GREY : '#a59d90', omit: 'zxX' })
    }
    for (let i = walled0; i < walled1; i++) {
      const c = (i + 0.5) * BAY
      for (const [dx, dw] of [[-1.35, 0.35], [0, 0.42], [1.35, 0.35]]) b.box('concrete', [c + dx, (FIRST + DECK) / 2, z - RECESS / 2 + 0.01], [dw, DECK - FIRST, RECESS], { color: GREY, omit: 'yYz' })
      for (let f = 1; f <= N - 2; f++) for (const s of [-1, 1]) {
        const x = c + s * 0.695, y = f * S + 1.725, k = r()
        // Glazed, or still a hole. The lower floors are further along.
        if (k < 0.75 - f * 0.05) {
          const color = k < 0.2 ? '#8fb0bb' : k < 0.45 ? '#6d8d99' : '#54707c'
          b.quad('paint', [[x - 0.48, y - 0.77, z - 0.3], [x + 0.48, y - 0.77, z - 0.3], [x + 0.48, y + 0.77, z - 0.3], [x - 0.48, y + 0.77, z - 0.3]], { color })
          b.quad('paint', [[x - 0.48, y + 0.18, z - 0.28], [x + 0.48, y + 0.18, z - 0.28], [x + 0.48, y + 0.25, z - 0.28], [x - 0.48, y + 0.25, z - 0.28]], { color: '#22272b' })
          b.quad('paint', [[x - 0.03, y - 0.77, z - 0.28], [x + 0.03, y - 0.77, z - 0.28], [x + 0.03, y + 0.77, z - 0.28], [x - 0.03, y + 0.77, z - 0.28]], { color: '#22272b' })
        }
      }
    }
    for (let i = 0; i < bays; i++) {
      const n = plain(i), c = (i + 0.5) * BAY
      if (n === 0) {
        // Smooth strip: four uprights and bands leave one small square hole per floor.
        for (const s of [-1, 1]) b.box('concrete', [c + s * 1.17, (FIRST + DECK) / 2, z - 0.1], [1.66, DECK - FIRST, 0.62], { color: PALE, omit: 'yYz' })
        for (let f = 1; f < N; f++) {
          const lo = f === 1 ? FIRST : (f - 1) * S + 2.15, hi = f * S + 1.35
          b.box('concrete', [c, (lo + Math.min(hi, DECK)) / 2, z - 0.1], [0.7, Math.min(hi, DECK) - lo, 0.62], { color: PALE, omit: 'xXz' })
        }
        b.box('concrete', [c, DECK - 0.3, z - 0.1], [0.7, 0.6, 0.62], { color: PALE, omit: 'xXz' })
      } else if (n === 1) {
        // Unwalled rooms: slab edges, a low upstand and a grey back wall.
        b.quad('concrete', [[c - 1.6, FIRST, z - RECESS], [c + 1.6, FIRST, z - RECESS], [c + 1.6, DECK, z - RECESS], [c - 1.6, DECK, z - RECESS]], { color: '#77716a' })
        for (let f = 1; f < N; f++) b.box('concrete', [c, f * S + (f === N - 1 ? -0.2 : 0.1), z - 0.12], [BAY - PIER, f === N - 1 ? 0.5 : 0.8, 0.5], { color: RAW, omit: 'xXz' })
      }
    }
    // Brick piers, full height, one on every bay line.
    for (let i = 0; i <= bays; i++) {
      const x = Math.min(len - PIER / 2, Math.max(PIER / 2, i * BAY))
      b.box('brick', [x, (FIRST + H) / 2, -0.35], [PIER, H - FIRST, 0.7], { color: ORANGE, omit: 'yz' })
    }
    // The open frame on top.
    b.box('concrete', [len / 2, H - 0.25, -0.3], [len, 0.5, 0.5], { color: RAW, omit: 'xX' })
    // First-floor ledge over the open storey, and the working ledge higher up.
    // The crane's mast passes both, so they stop short of it.
    const ledge = (from: number, to: number, y: number, h: number, out: number, color: string) => {
      const m0 = CRANE.z - R.z0 - 0.8, m1 = m0 + 1.6
      for (const [a, c] of west && from < m0 && to > m1 ? [[from, m0], [m1, to]] : [[from, to]]) b.box('concrete', [(a + c) / 2, y, (out - 0.7) / 2], [c - a, h, out + 0.7], { color })
    }
    ledge(0, len, FIRST - 0.2, 0.42, 0.8, RAW)
    if (west) ledge(2, 34, 7 * S + 0.1, 0.26, 1.05, PALE)
  })
}

/** A short end: two brick walls and a slot from the first floor to the top between them, showing every slab. */
function shortEnd(b: Batch, north: boolean): void {
  const w = R.x1 - R.x0, slot = 3.4, side = (w - slot) / 2
  b.at(north ? [R.x1, 0, R.z0] : [R.x0, 0, R.z1], north ? Math.PI : 0, () => {
    for (const x of [side / 2, w - side / 2]) {
      b.box('brick', [x, (FIRST + H) / 2, -0.3], [side, H - FIRST, 0.6], { color: ORANGE, omit: 'y' })
      // Day joints between pours of brickwork.
      b.quiet(() => { for (let f = 2; f < N; f++) b.box('concrete', [x, f * S, 0.005], [side, 0.05, 0.03], { color: '#c89a78', omit: 'zxX' }) })
    }
    b.quad('paint', [[side, FIRST, -3.4], [w - side, FIRST, -3.4], [w - side, DECK, -3.4], [side, DECK, -3.4]], { color: DEEP })
    for (const s of [side, w - side]) b.quad('concrete', s === side ? [[s, FIRST, 0], [s, FIRST, -3.4], [s, DECK, -3.4], [s, DECK, 0]] : [[s, FIRST, -3.4], [s, FIRST, 0], [s, DECK, 0], [s, DECK, -3.4]], { color: '#8a837a' })
    for (let f = 1; f < N; f++) b.box('concrete', [w / 2, f * S - 0.12, -1.7], [slot, 0.26, 3.3], { color: RAW, omit: 'xXz' })
    b.quiet(() => { for (let f = 1; f < N; f++) for (const y of [0.5, 1]) b.box('paint', [w / 2, f * S + y, -0.3], [slot, 0.04, 0.04], { color: '#c96f2c', omit: 'xX' }) })
    b.box('concrete', [w / 2, FIRST - 0.2, 0], [w, 0.42, 0.9], { color: RAW })
    b.box('concrete', [w / 2, H - 0.25, -0.3], [w, 0.5, 0.5], { color: RAW, omit: 'xX' })
  })
}

/** Columns of the open ground storey, the slabs, and what a building site keeps lying about. */
function core(b: Batch): void {
  const w = R.x1 - R.x0, d = R.z1 - R.z0, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2
  const bays = Math.round(d / BAY)
  for (let i = 0; i <= bays; i++) {
    const z = Math.min(R.z1 - 0.4, Math.max(R.z0 + 0.4, R.z0 + i * BAY))
    for (const x of [R.x0 + 0.45, cx - 1.7, cx + 1.7, R.x1 - 0.45]) b.box('concrete', [x, FIRST / 2 - 0.1, z], [0.55, FIRST, 0.55], { color: RAW, omit: 'yY' })
  }
  b.box('concrete', [cx, FIRST - 0.15, cz], [w - 0.2, 0.3, d - 0.2], { color: '#8d877d', omit: 'xXzZY' })
  b.box('concrete', [cx, DECK - 0.1, cz], [w - 0.3, 0.3, d - 0.3], { color: RAW, omit: 'xXzZy' })
  // Lift head and tank room, seen through the frame on top.
  b.box('concrete', [cx, DECK + 1.5, cz - 6], [6, 3, 9], { color: GREY, omit: 'y' })
  b.box('brick', [cx, DECK + 1.5, cz + 19], [5, 3, 6], { color: ORANGE, omit: 'y' })
  // Reinforcement left standing for a part that is still to come.
  b.quiet(() => {
    const r = rng(17)
    for (let i = 0; i <= bays; i++) for (const x of [R.x0 + 0.3, R.x1 - 0.3]) for (let k = 0; k < 3; k++) {
      const z = R.z0 + Math.min(d - 0.4, Math.max(0.4, i * BAY)) + (k - 1) * 0.22
      b.tube('paint', [x, H, z], [x + (r() - 0.5) * 0.2, H + 0.7 + r() * 0.5, z], 0.025, { seg: 3, color: '#6b4a38' })
    }
  })
  // Brick stacks and sand under the slab.
  for (const [x, z, h] of [[57, 97, 1.5], [59.5, 97.4, 1.1], [57.4, 121, 1.7], [58, 139, 1.4], [64, 109, 1.6]] as const) b.box('brick', [x, h / 2, z], [1.8, h, 1.2], { color: ORANGE, omit: 'y' })
  b.collider([cx, H / 2, cz], [w, H, d])
}

/** Tube scaffolding on the west side, still up over the southern half and the top floors. */
function scaffold(b: Batch): void {
  const inner = R.x0 - 0.2, outer = R.x0 - 1.05, top = H + 1.2
  const line = (a: P3, c: P3) => b.tube('paint', a, c, 0.032, { seg: 3, color: TUBE })
  b.quiet(() => {
    // Three stretches: from the ground in the south, from the high ledge in the north, and the east side's upper floors.
    for (const [x0, x1, za, zb, y0] of [[inner, outer, 120, R.z1, 0.1], [inner, outer, R.z0 + 1, 119, 7 * S + 0.3], [R.x1 + 0.2, R.x1 + 1.05, 96, R.z1, 6 * S]] as const) {
      const n = Math.round((zb - za) / 2.4)
      for (let i = 0; i <= n; i++) {
        const z = za + ((zb - za) * i) / n
        // The crane's mast takes this place.
        if (Math.abs(z - CRANE.z) < 1.2 && x0 === inner) continue
        line([x1, y0, z], [x1, top + (i % 3) * 0.3, z])
      }
      for (let y = y0 + 1.9, k = 0; y < top; y += 1.95, k++) {
        line([x1, y, za], [x1, y, zb])
        // Working boards on every other lift.
        if (k % 2) b.box('timber', [(x0 + x1) / 2, y - 0.05, (za + zb) / 2], [0.7, 0.05, zb - za], { color: '#9a8468', omit: 'zZ' })
      }
      for (let i = 0; i + 4 <= n; i += 4) for (let y = y0; y + 7.8 < top; y += 7.8) line([x1, y, za + ((zb - za) * i) / n], [x1, y + 7.8, za + ((zb - za) * (i + 4)) / n])
    }
  })
}

/** Green safety netting on the north end's eastern half, a little slack, and round the east side's scaffold foot. */
function netting(nets: Nets): void {
  const xs = [R.x1 + 0.3, R.x1 - 2, R.x1 - 4.2, R.x1 - 6.1], ys = [4, 9.5, 15, 20.5, 26.5]
  const at = (i: number, k: number, dz: number): P3 => [xs[i], ys[k] - (i % 2 ? 0.35 : 0) * (k === ys.length - 1 ? 1 : 0), R.z0 - 0.35 - dz - ((i * 3 + k * 5) % 4) * 0.09]
  // Several layers of fine mesh close up to the dull green sheet seen from the drive.
  for (const [dz, color] of [[0, '#24493a'], [0.05, '#305c48'], [0.1, '#24493a'], [0.15, '#35664f']] as const) {
    for (let i = 0; i + 1 < xs.length; i++) for (let k = 0; k + 1 < ys.length; k++) nets.panel([at(i, k, dz), at(i + 1, k, dz), at(i + 1, k + 1, dz), at(i, k + 1, dz)], color, 0.008)
    nets.panel([[R.x1 + 1.2, 6 * S, 98 + dz], [R.x1 + 1.2, 6 * S, 116], [R.x1 + 1.2, 6 * S + 6, 116], [R.x1 + 1.2, 6 * S + 6, 98 + dz]], color, 0.008)
  }
}

/** Material hoist in the north slot: a slim mast with its blue cabin part-way up. */
function hoist(b: Batch): void {
  const x = (R.x0 + R.x1) / 2 + 0.9, z = R.z0 - 0.75
  b.quiet(() => {
    for (const [dx, dz] of [[-0.28, -0.28], [0.28, -0.28], [0.28, 0.28], [-0.28, 0.28]]) b.tube('paint', [x + dx, 0, z + dz], [x + dx, H + 1, z + dz], 0.04, { seg: 4, color: '#b4552a' })
    for (let y = 0.8, k = 0; y < H; y += 1.1, k++) beam(b, 'paint', [x - 0.28, y, z - 0.28], [x + 0.28, y + (k % 2 ? 1.1 : 0), z - 0.28], 0.04, 0.04, { color: '#b4552a' })
  })
  b.box('paint', [x - 1.15, 17.4, z - 0.05], [1.45, 2.2, 1.2], { color: '#2f62a8' })
  b.box('paint', [x - 1.15, 17.7, z - 0.67], [1.1, 1, 0.04], { color: '#1d2c44', omit: 'z' })
  b.box('paint', [x - 1.15, 18.56, z - 0.05], [1.6, 0.1, 1.35], { color: '#d9dcdd' })
}

/** Tower crane between the building and the drive. The long jib reaches over the roof, the short one over the drive. */
function crane(b: Batch): void {
  const { x, z, deck, jib, counter } = CRANE, C = '#e2662b', h = 0.6
  const bar = (p: P3, q: P3, r = 0.045) => b.tube('paint', p, q, r, { seg: 3, color: C })
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.tube('paint', [x + sx * h, 0, z + sz * h], [x + sx * h, deck, z + sz * h], 0.085, { seg: 4, color: C })
  b.quiet(() => {
    const step = 1.5, n = Math.floor(deck / step)
    for (let i = 0; i < n; i++) {
      const y = i * step, s = i % 2 ? 1 : -1
      for (const k of [-1, 1]) {
        bar([x - s * h, y, z + k * h], [x + s * h, y + step, z + k * h])
        bar([x + k * h, y, z - s * h], [x + k * h, y + step, z + s * h])
        bar([x - h, y, z + k * h], [x + h, y, z + k * h], 0.03)
        bar([x + k * h, y, z - h], [x + k * h, y, z + h], 0.03)
      }
    }
  })
  // Climbing frame, slewing ring, cab and head.
  b.box('paint', [x, deck - 5.4, z], [2, 0.1, 2], { color: C })
  b.box('paint', [x, deck - 2.4, z], [2, 0.1, 2], { color: C })
  b.quiet(() => { for (const y of [-4.4, -1.4]) for (const s of [-1, 1]) { b.box('paint', [x, deck + y, z + s], [2, 0.05, 0.04], { color: C }); b.box('paint', [x + s, deck + y, z], [0.04, 0.05, 2], { color: C }) } })
  b.box('paint', [x, deck + 0.2, z], [1.7, 0.4, 1.7], { color: '#5a4a42' })
  b.box('paint', [x + 0.6, deck + 1.5, z + 1.5], [1.7, 1.9, 1.3], { color: '#eceae4' })
  b.box('paint', [x + 1.46, deck + 1.75, z + 1.5], [0.04, 1.1, 1.1], { color: '#31434d', omit: 'x' })
  const head: P3 = [x, deck + 7, z], foot = deck + 0.5
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bar([x + sx * 0.6, foot, z + sz * 0.6], head, 0.07)
  /** Triangular truss from the mast: two chords below, one above. */
  const arm = (dir: 1 | -1, len: number, tall: number) => {
    const n = Math.round(len / 1.8), at = (t: number, y: number, dz: number): P3 => [x + dir * (0.6 + t * len), foot + y, z + dz]
    for (const [y, dz] of [[0, -0.55], [0, 0.55], [tall, 0]]) bar(at(0, y, dz), at(1, y, dz), 0.075)
    b.quiet(() => {
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
        bar(at(i / n, 0, s * 0.55), at((i + 0.5) / n, tall, 0), 0.035)
        bar(at((i + 0.5) / n, tall, 0), at((i + 1) / n, 0, s * 0.55), 0.035)
      }
    })
  }
  arm(1, jib, 1.15)
  arm(-1, counter, 0.9)
  const tie = (dx: number, y: number) => b.tube('paint', head, [x + dx, foot + y, z], 0.035, { seg: 3, color: '#4c4038' })
  for (const [dx, y] of [[jib * 0.45, 1.15], [jib * 0.8, 1.15], [-counter * 0.92, 0.9]]) tie(dx, y)
  for (let i = 0; i < 3; i++) b.box('concrete', [x - counter + 0.4 + i * 0.75, foot - 0.75, z], [0.6, 1.9, 1.3], { color: '#c9c3b6' })
  // Trolley, rope and hook, parked high above the roof.
  const tx = x + jib * 0.55
  b.box('paint', [tx, foot - 0.15, z], [1.3, 0.2, 1.2], { color: '#5a4a42' })
  b.quiet(() => { for (const d of [-0.2, 0.2]) b.tube('paint', [tx + d, foot - 0.2, z], [tx + d, 37.2, z], 0.02, { seg: 3, color: '#2f2f30' }) })
  b.box('paint', [tx, 36.9, z], [0.5, 0.7, 0.3], { color: '#e0b020' })
  // Warning lamps on the highest points.
  for (const p of [head, [x + jib + 0.4, foot + 1.2, z] as P3]) b.box('lampGlow', [p[0], p[1] + 0.15, p[2]], [0.22, 0.22, 0.22], { color: '#ff3a22' })
}

/** White ribbed sheets on posts, all the way round the site. */
function hoarding(b: Batch): void {
  const h = NEW_TOWER.hoarding.height
  const run = (p: P2, q: P2) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1])
    b.at([p[0], 0, p[1]], Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
      // Corrugation as real folds: shallow ribs, each a top and a bottom face.
      const ribs = 8, dy = (h - 0.1) / ribs
      for (let i = 0; i < ribs; i++) {
        const y0 = 0.1 + i * dy, y1 = y0 + dy * 0.62, y2 = y0 + dy, d = 0.045
        for (const s of [1, -1]) {
          const quad = (ya: number, za: number, yb: number, zb: number, color: string) => b.quad('paint', s > 0 ? [[0, ya, za], [len, ya, za], [len, yb, zb], [0, yb, zb]] : [[len, ya, -za], [0, ya, -za], [0, yb, -zb], [len, yb, -zb]], { color })
          if (i === 0 && s > 0) quad(0, d, y0, d, '#c3bfb4')
          quad(y0, d, y1, d, i % 3 === 1 ? '#e3e2dc' : '#eceae4')
          quad(y1, d, y2, d - 0.04, '#b9b8b2')
        }
      }
      b.box('paint', [len / 2, h, 0], [len, 0.05, 0.12], { color: '#cfcec8', omit: 'xX' })
      const n = Math.max(1, Math.round(len / 3))
      b.quiet(() => { for (let k = 0; k <= n; k++) b.box('paint', [(len * k) / n, h / 2, 0], [0.05, h, 0.11], { color: '#a9a8a2', omit: 'yY' }) })
      // Rises above the sheets: nobody climbs into a building site.
      b.collider([len / 2, 5, 0], [len + 0.2, 12, 0.24])
    })
  }
  HOARDING.forEach((p, i) => run(p, HOARDING[(i + 1) % HOARDING.length]))
}

export function buildTower(b: Batch, nets: Nets): void {
  longSide(b, true)
  longSide(b, false)
  shortEnd(b, true)
  shortEnd(b, false)
  core(b)
  scaffold(b)
  netting(nets)
  hoist(b)
  crane(b)
  hoarding(b)
}

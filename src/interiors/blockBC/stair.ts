/**
 * The library's hung stair: two curved flights with a landing between them, open treads, plate sides, glass guards
 * and thin rods up to the ceiling. All heights and places come from one path, so steps, guards and floor agree.
 */
import * as THREE from 'three'
import { beam, type Batch } from '../../kit'
import type { P3 } from '../../types'
import { BLOCK_B } from '../../world/buildings'
import { C, STOREY, Y } from './shared'

export const OVAL = { x: 1.4, z: 134.4, rx: 6.2, rz: 4.8 }
const RISERS = 24, TREAD = 0.3, LANDING = 1.5, WIDTH = 1.5, R = 5.2, END = (150 * Math.PI) / 180
const RISER = BLOCK_B.storey / RISERS, FLIGHT = (RISERS / 2 - 1) * TREAD
export const LENGTH = FLIGHT * 2 + LANDING
const START = END - LENGTH / R

/** The last step meets the edge of the oval where the edge is square to the walk. */
const top = (() => {
  const [dx, dz] = [-Math.sin(END), Math.cos(END)], [cx, cz] = [dx * OVAL.rx, dz * OVAL.rz], n = Math.hypot(cx, cz)
  return { x: OVAL.x + (cx / n) * OVAL.rx, z: OVAL.z + (cz / n) * OVAL.rz }
})()
const CENTRE = { x: top.x - R * Math.cos(END), z: top.z - R * Math.sin(END) }

export const STAIR = { riser: RISER, tread: TREAD, width: WIDTH, radius: R, risers: RISERS }
/** Point on the stair: `s` metres along the middle from the first riser, `side` metres out from the middle. */
export const onStair = (s: number, side = 0) => {
  const a = START + s / R
  return { x: CENTRE.x + (R + side) * Math.cos(a), z: CENTRE.z + (R + side) * Math.sin(a), a }
}
/** Way you face going up at `s`. */
export const headingAt = (s: number) => {
  const a = START + s / R
  return Math.atan2(Math.sin(a), -Math.cos(a))
}
/** Height of the smooth walking line, through the middle of every tread. */
export const walkLine = (s: number) => {
  const flight = (t: number) => RISER * (t / TREAD + 0.5)
  if (s <= -TREAD / 2) return 0
  if (s < FLIGHT + TREAD / 2) return flight(s)
  if (s < FLIGHT + LANDING - TREAD / 2) return STOREY / 2
  return Math.min(STOREY, STOREY / 2 + flight(s - FLIGHT - LANDING))
}

export function buildStair(b: Batch, ceiling: number): void {
  const y0 = Y[2], color = C.stair, deck = '#5a2b20'
  const at = (s: number, side: number, h: number): P3 => { const p = onStair(s, side); return [p.x, y0 + h, p.z] }
  /** Four-sided strip between two radii and two stations, with its own heights at each end. */
  const slab = (s0: number, s1: number, i: number, o: number, t0: number, t1: number, deep: number, col: string) => {
    const [a, d, e, f] = [at(s0, o, t0), at(s1, o, t1), at(s1, i, t1), at(s0, i, t0)]
    const down = (p: P3): P3 => [p[0], p[1] - deep, p[2]]
    b.quad('paint', [f, e, d, a], { color: col })
    b.quad('paint', [down(a), down(d), down(e), down(f)], { color: col })
    b.quad('paint', [down(d), down(a), a, d], { color: col })
    b.quad('paint', [down(f), down(e), e, f], { color: col })
    b.quad('paint', [down(a), down(f), f, a], { color: col })
    b.quad('paint', [down(e), down(d), d, e], { color: col })
  }
  const inner = -WIDTH / 2, outer = WIDTH / 2
  // Treads, open between, and the landing.
  for (let k = 0; k < RISERS - 1; k++) {
    if (k === RISERS / 2 - 1) {
      for (let i = 0; i < 6; i++) slab(FLIGHT + (LANDING * i) / 6, FLIGHT + (LANDING * (i + 1)) / 6, inner, outer, STOREY / 2, STOREY / 2, 0.07, deck)
      continue
    }
    const s = k < RISERS / 2 ? k * TREAD : FLIGHT + LANDING + (k - RISERS / 2) * TREAD
    slab(s, s + TREAD + 0.02, inner, outer, (k + 1) * RISER, (k + 1) * RISER, 0.06, deck)
    // Pale nosing, so steps read against the dark steel.
    slab(s + 0.004, s + 0.03, inner + 0.04, outer - 0.04, (k + 1) * RISER + 0.003, (k + 1) * RISER + 0.003, 0.004, '#c9a27a')
  }
  // Threshold plate over the rim of the floor above.
  slab(LENGTH, LENGTH + 0.32, inner, outer, STOREY + 0.004, STOREY + 0.004, 0.05, deck)

  // Side plates and guards follow the walking line.
  const stations: number[] = []
  for (const [a, c, n] of [[0, FLIGHT, 11], [FLIGHT, FLIGHT + LANDING, 4], [FLIGHT + LANDING, LENGTH, 11]] as const) for (let i = 0; i < n; i++) stations.push(a + ((c - a) * i) / n)
  stations.push(LENGTH)
  for (const side of [inner, outer]) {
    const [i, o] = side < 0 ? [side - 0.05, side] : [side, side + 0.05]
    for (let k = 0; k + 1 < stations.length; k++) {
      const [s0, s1] = [stations[k], stations[k + 1]], [h0, h1] = [walkLine(s0), walkLine(s1)]
      slab(s0, s1, i, o, h0 + 0.1, h1 + 0.1, 0.36, color)
      const m = (i + o) / 2, up = (h: number, e: number) => Math.min(h, STOREY) + e
      b.quad('clearGlass', [at(s0, m, up(h0, 0.1)), at(s1, m, up(h1, 0.1)), at(s1, m, up(h1, 1.0)), at(s0, m, up(h0, 1.0))])
      beam(b, 'paint', at(s0, m, up(h0, 1.04)), at(s1, m, up(h1, 1.04)), 0.05, 0.05, { color: '#3a2620' })
      if (k % 3 === 0) b.box('paint', at(s0, m, up(h0, 0.56)), [0.035, 0.94, 0.035], { color: '#3a2620' })
      // Guard: a thin upright wall for each stretch.
      const p = at(s0, m, 0), q = at(s1, m, 0), len = Math.hypot(q[0] - p[0], q[2] - p[2]), low = Math.min(h0, h1) - 0.2, high = Math.max(h0, h1) + 1.1
      b.collider([(p[0] + q[0]) / 2, y0 + (low + high) / 2, (p[2] + q[2]) / 2], [len + 0.03, high - low, 0.05], [0, Math.atan2(p[2] - q[2], q[0] - p[0]), 0])
    }
    b.box('paint', at(LENGTH, side + Math.sign(side) * 0.025, STOREY + 0.52), [0.045, 1.04, 0.045], { color: '#3a2620' })
    // Rods, with a turnbuckle low down on each.
    for (const s of [FLIGHT + 0.12, FLIGHT + LANDING - 0.12, FLIGHT + LANDING + 1.35, LENGTH - 0.55]) {
      const p = at(s, side + Math.sign(side) * 0.025, walkLine(s)), h = p[1]
      b.tube('paint', p, [p[0], ceiling, p[2]], 0.013, { seg: 6, color: '#2b2422' })
      b.tube('paint', [p[0], h + 1.25, p[2]], [p[0], h + 1.5, p[2]], 0.026, { seg: 8, caps: true, color: '#2b2422' })
      b.tube('paint', [p[0], ceiling - 0.04, p[2]], [p[0], ceiling, p[2]], 0.07, { seg: 10, caps: true, color: '#2b2422' })
    }
  }

  // Walking surface: short overlapping ramps along the curve, level pieces on the landing and across the rim.
  const T = 0.16, N = 30, from = -TREAD / 2, to = LENGTH + TREAD / 2
  for (let k = 0; k < N; k++) {
    const s0 = from + ((to - from) * k) / N, s1 = from + ((to - from) * (k + 1)) / N, mid = (s0 + s1) / 2
    const h0 = walkLine(s0), h1 = walkLine(s1), slope = Math.atan2(h1 - h0, s1 - s0), chord = ((s1 - s0) * (R + outer)) / R + 0.04
    const p = onStair(mid)
    b.at([p.x, y0 + (h0 + h1) / 2, p.z], headingAt(mid), () => {
      b.at([0, 0, 0], [slope, 0, 0], () => b.collider([0, -T / 2, 0], [WIDTH, T, chord / Math.cos(slope)]))
    })
  }
  const rim = onStair(LENGTH + 0.8)
  b.at([rim.x, y0 + STOREY, rim.z], headingAt(LENGTH), () => b.collider([0, -0.15, 0], [WIDTH + 0.5, 0.3, 1.3]))

  // Dark inlay in the floor under the sweep.
  const N2 = 26
  for (let k = 0; k < N2; k++) {
    const [a, c] = [-0.5 + ((LENGTH + 0.4) * k) / N2, -0.5 + ((LENGTH + 0.4) * (k + 1)) / N2]
    b.quad('granite', [at(a, -1.05, 0.004), at(c, -1.05, 0.004), at(c, 1.05, 0.004), at(a, 1.05, 0.004)], { color: '#3d3a3a' })
  }
}

/** Points on the rim of the oval, `out` metres outside it. Angle 0 is east, growing towards south. */
const rimAt = (t: number, out: number): P3 => {
  const [c, s] = [Math.cos(t), Math.sin(t)], n = new THREE.Vector2(c / OVAL.rx, s / OVAL.rz).normalize()
  return [OVAL.x + c * OVAL.rx + n.x * out, Y[3], OVAL.z + s * OVAL.rz + n.y * out]
}
/** Guard rail round the oval on the upper floor, open only where the stair arrives. */
export function rimRail(): P3[] {
  const gap = [-1, 1].map((k) => {
    const p = onStair(LENGTH, k * (WIDTH / 2 + 0.025))
    return { p: [p.x, Y[3], p.z] as P3, t: Math.atan2((p.z - OVAL.z) / OVAL.rz, (p.x - OVAL.x) / OVAL.rx) }
  }).sort((a, b) => a.t - b.t)
  const [from, to] = [gap[1].t + 0.03, gap[0].t + Math.PI * 2 - 0.03], N = 34
  return [gap[1].p, ...Array.from({ length: N + 1 }, (_, i) => rimAt(from + ((to - from) * i) / N, 0.1)), gap[0].p]
}
/** Floor colliders that follow the rim exactly: one board per facet, reaching `deep` outwards. */
export function rimFloor(b: Batch, deep = 1.4, thickness = 0.3): void {
  const N = 40
  for (let i = 0; i < N; i++) {
    const p = rimAt((i / N) * Math.PI * 2, 0), q = rimAt(((i + 1) / N) * Math.PI * 2, 0), len = Math.hypot(q[0] - p[0], q[2] - p[2])
    b.at([(p[0] + q[0]) / 2, Y[3] - thickness / 2, (p[2] + q[2]) / 2], Math.atan2(p[2] - q[2], q[0] - p[0]), () => {
      // Going round with growing angle, +z of this frame points into the opening.
      b.collider([0, 0, -deep / 2], [len + deep * 0.4, thickness, deep])
    })
  }
}

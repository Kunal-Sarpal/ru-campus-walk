import type { Cell } from '../common/atlas'
import { NEW_HOSTEL, OLD_HOSTEL, R1, floorY, type Box2, type Building, type Side } from '../../../world/buildings'
import { openings, worldAt } from '../../../world/residential/layout'
import { roomById } from '../../../world/rooms'
import type { P3 } from '../../../types'

/**
 * Where everything stands in the three hostels. World metres. Envelopes, cores and rooms come from the contract; the rest
 * (corridor width, common room in R1 and New, laundry corner) is inferred.
 */
export type Style = 'old' | 'r1' | 'new'
export interface HostelPlan {
  b: Building
  style: Style
  sign: Cell
  lobby: Box2
  room: Box2
  /** R1 has a second kind of room, open next to the first. */
  roomB?: Box2
  common: Box2
  /** Walls of the level 3 corridor. The lift and stairs open off its west side. */
  corridor: { west: number; east: number }
  /** Width of a closed room along the corridor. */
  bay: number
  /** Middle of the laundry counter's back wall, and the way it faces. */
  laundry: { p: [x: number, z: number]; r: number; w: number }
}
const N = 0

const box = (id: string): Box2 => {
  const { x0, x1, z0, z1 } = roomById(id)
  return { x0, x1, z0, z1 }
}
export const TYPICAL = 3

export const PLANS: Record<Style, HostelPlan> = {
  old: {
    b: OLD_HOSTEL, style: 'old', sign: 'oldName', lobby: box('old-lobby'), room: box('old-room'), common: box('old-common'),
    corridor: { west: OLD_HOSTEL.core.x1, east: roomById('old-room').x0 }, bay: 3.6, laundry: { p: [-51.9, -125.58], r: N, w: 4.6 },
  },
  r1: {
    b: R1, style: 'r1', sign: 'r1Name', lobby: box('r1-lobby'), room: box('r1-room'), roomB: box('r1-room-b'),
    common: { x0: -48, x1: -42.3, z0: 20, z1: 28 }, corridor: { west: R1.core.x1, east: -48 }, bay: 4, laundry: { p: [-50.38, 53.45], r: Math.PI / 2, w: 2.9 },
  },
  new: {
    b: NEW_HOSTEL, style: 'new', sign: 'newName', lobby: box('new-lobby'), room: box('new-room'),
    common: { x0: -49.6, x1: -43.8, z0: -82, z1: -74 }, corridor: { west: NEW_HOSTEL.core.x1, east: roomById('new-room').x0 }, bay: 4, laundry: { p: [-48.4, -55.08], r: N, w: 5.4 },
  },
}

const RUN = 3, HALF = 1.4, LIFT = 2.9, W = 0.15
/** Lift at the north end of the core, then the stair door and landing, then two flights climbing south and back. */
export function coreLayout(b: Building) {
  const { x0, x1, z0, z1 } = b.core
  const width = Math.min(1.5, (x1 - x0 - W - 0.22) / 2), span = width * 2 + 0.12
  const landing0 = z0 + LIFT + W, foot = z1 - 0.12 - HALF - RUN
  return {
    face: x1, wall: W, width, span, run: RUN, half: HALF, foot,
    lift: { z: z0 + LIFT / 2, z0, z1: z0 + LIFT },
    landing: { z0: landing0, z1: foot }, door: (landing0 + foot) / 2,
    /** Inside faces of the stair shaft. */
    shaft: { x0: x1 - W - span, x1: x1 - W, z0: landing0, z1: z1 - 0.12 },
  }
}

/**
 * R1's core, which is not like the other two: a landing strip across it on every floor, the lift north of the strip with
 * its doors facing south, and the stairs behind the glass of the west wall. Matches FLIGHTS and INNER_DOORS in rooms.ts.
 */
export const R1_CORE = {
  strip: { x0: -56.2, x1: -50.3, z0: 44.3, z1: 46.5 },
  shaft: { x0: -56.2, x1: -53.1, z0: 39.9, z1: 44.3 },
  /** Far edge of the half landing. */
  half: 41.3,
  lift: { x: -51.65, z: 44.3 },
  /** Opening to the lobby, and the one to the corridor. */
  lobby: { x: -52.6, w: 2.4, h: 2.4 }, out: { z: 45.35, w: 1.6, h: 2.3 },
}

export interface Span { z0: number; z1: number }
/** Closed rooms along one side of the corridor: equal bays filling whatever the open rooms and the core leave. */
export function bays(from: number, to: number, taken: readonly Span[], bay: number): Span[] {
  const out: Span[] = []
  let z = from
  for (const t of [...[...taken].sort((a, b) => a.z0 - b.z0), { z0: to, z1: to }]) {
    const n = Math.floor((t.z0 - z) / bay + 0.05), w = n > 0 ? (t.z0 - z) / n : 0
    for (let i = 0; i < n; i++) out.push({ z0: z + i * w, z1: z + (i + 1) * w })
    z = t.z1
  }
  return out
}

/** Standing spots outside the lift, also used as lift stops. */
export function liftSpot(b: Building, level: number): P3 {
  if (b === R1) return [R1_CORE.lift.x, floorY(b, level), 45.35]
  const c = coreLayout(b)
  return [c.face + 0.95, floorY(b, level), c.lift.z]
}
export interface Pane { side: Side; at: number; w: number; y0: number; y1: number }
/** The shell's real windows in one wall, by middle along the wall, between two world coordinates. */
export const panes = (b: Building, side: Side, level: number, from: number, to: number): Pane[] =>
  openings(b, side)
    .filter((o) => o.level === level)
    .map((o) => ({ side, at: worldAt(b, side, (o.s0 + o.s1) / 2), w: o.s1 - o.s0, y0: o.y0, y1: o.y1 }))
    .filter((o) => o.at > from && o.at < to)
    .sort((p, q) => p.at - q.at)

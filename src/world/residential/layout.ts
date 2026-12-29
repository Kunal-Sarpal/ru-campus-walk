import { ARENA, NEW_HOSTEL, OLD_HOSTEL, R1, WALL, floorY, inner, type Building, type Side } from '../buildings'
import { ROOMS } from '../rooms'

/**
 * Where every window of the residential shells is, as plain numbers. The shells draw from it, and an interior
 * can ask `windowsOf('r1-room')` to line up curtains, desks and linings.
 *
 * A wall's own axis `s` runs left to right as seen from outside, starting at the wall's left corner.
 */
export interface Opening {
  /** Extent along the wall. */
  s0: number
  s1: number
  /** World heights. */
  y0: number
  y1: number
  level: number
  /** 'glass' tinted pane, 'jali' pierced screen in front of glass. */
  fill: 'glass' | 'jali'
  /** Panes across and up. */
  cols: number
  rows: number
  /** Unbuilt space behind: the shell hangs a blind there, seen from outside only. */
  blind: boolean
}

export const wallLength = (b: Building, side: Side) => (side === 'n' || side === 's' ? b.rect.x1 - b.rect.x0 : b.rect.z1 - b.rect.z0)
/** World x (north and south walls) or z (east and west walls) at `s`, and back. */
export const worldAt = (b: Building, side: Side, s: number) => ({ s: b.rect.x0 + s, n: b.rect.x1 - s, e: b.rect.z1 - s, w: b.rect.z0 + s })[side]
export const alongAt = (b: Building, side: Side, v: number) => ({ s: v - b.rect.x0, n: b.rect.x1 - v, e: b.rect.z1 - v, w: v - b.rect.z0 })[side]

/** Rooms that keep a solid wall although they touch the outside. */
const LINED = new Set(['squash'])

/** The room behind a stretch of wall, if one is built there. */
export function roomBehind(b: Building, side: Side, level: number, s: number) {
  const i = inner(b), v = worldAt(b, side, s)
  return ROOMS.find((r) => {
    if (r.building !== b.id || level < r.level || level >= r.level + r.tall || LINED.has(r.id)) return false
    const gap = { n: r.z0 - i.z0, s: i.z1 - r.z1, w: r.x0 - i.x0, e: i.x1 - r.x1 }[side]
    const [lo, hi] = side === 'n' || side === 's' ? [r.x0, r.x1] : [r.z0, r.z1]
    return gap < 0.4 && v > lo && v < hi
  })
}

type Shape = Partial<Pick<Opening, 'fill' | 'cols' | 'rows'>>
const opening = (b: Building, side: Side, level: number, centre: number, w: number, y0: number, y1: number, o: Shape = {}): Opening => ({
  s0: centre - w / 2, s1: centre + w / 2, y0, y1, level, fill: 'glass', cols: Math.max(1, Math.round(w / 0.9)), rows: 1,
  blind: !roomBehind(b, side, level, centre), ...o,
})
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// ---------------------------------------------------------------- the slabs: R1 and New Hostel

/** A bay of balconies, one over the other, from level `from` up to the roof. */
export interface Stack { bay: number; from: number }
export interface Slab {
  /** Bay edges along the wall, one more than there are bays. */
  edges: number[]
  /** Edges that carry a thick brick pier; the others carry a thin fin that stops below the top floor. */
  thick: number[]
  /** The bay glazed wide on every floor, over which R1's roof frame is open. -1 where there is none. */
  recess: number
  stacks: Stack[]
}
interface SlabPlan { z: number[]; thin: number[]; recess?: number; stacks?: [north: number, from: number][] }
const steps = (from: number, step: number, n: number) => Array.from({ length: n + 1 }, (_, i) => from - i * step)
const WEST = steps(39.6, 36.6 / 9, 9)
/**
 * Edges in world z, south to north. The east faces keep to 4 m, one room each, and match the room lines in rooms.ts.
 * R1's east face follows photos. On its west face the two balcony stacks stand over the front door and the podium's way
 * out, with a narrow bay beside each. New Hostel's long balconies are in the northern third of its east face; the stack
 * on its road side is seen from far off only.
 */
const PLAN: Record<'r1e' | 'r1w' | 'newe' | 'neww', SlabPlan> = {
  r1e: { z: steps(64, 4, 21), thin: [60, 52, 40, 32, 12, 4, -8, -16], recess: 20 },
  r1w: { z: [64.4, 60.2, 56, 53, 47, 44, ...WEST, 0, -6, -9, -12.6, -16.2, -19.8], thin: [60.2, WEST[1], WEST[3], WEST[6], WEST[8], -12.6], stacks: [[47, 1], [-6, 1]] },
  newe: { z: [...steps(-30, 4, 7), -63, -66.7, -70.3, -74, -86, -90.5], thin: [-34, -42, -50, -66.7], stacks: [[-86, 2]] },
  neww: { z: [-30, -34, -40, ...steps(-44.25, 4.25, 11)], thin: [-44.25, -52.75, -61.25, -69.75, -78.25, -86.75], stacks: [[-40, 1]] },
}
const lay = (b: Building, side: 'e' | 'w', p: SlabPlan): Slab => {
  const z = side === 'e' ? p.z : [...p.z].reverse(), same = (u: number, v: number) => Math.abs(u - v) < 0.01
  const bay = (north: number) => z.findIndex((v) => same(v, north)) - (side === 'e' ? 1 : 0)
  return {
    edges: z.map((v) => alongAt(b, side, v)), thick: z.flatMap((v, i) => (p.thin.some((t) => same(t, v)) ? [] : [i])),
    recess: p.recess === undefined ? -1 : bay(p.recess), stacks: (p.stacks ?? []).map(([north, from]) => ({ bay: bay(north), from })),
  }
}
const SLABS = new Map<string, Slab>()
/** Bay lines of a slab's long faces. */
export const slabBays = (b: Building, side: 'e' | 'w'): Slab => {
  const key = (b === R1 ? `r1${side}` : `new${side}`) as keyof typeof PLAN
  if (!SLABS.has(key)) SLABS.set(key, lay(b, side, PLAN[key]))
  return SLABS.get(key)!
}

const SILL = 1.1, HEAD = 2.5
/** First level of R1's east face above the podium. Pierced screens fill its bays north of the terrace. */
const OVER_PODIUM = 2, SCREENS_TO = 24
/** R1's stair climbs behind these panes on the ground: a wide bay, and the narrow one beside the door. */
const STAIR_GLASS: [z: number, w: number][] = [[41.8, 2.8], [45.5, 1.5]]

function slabSide(b: Building, side: 'e' | 'w'): Opening[] {
  const { edges, recess, stacks } = slabBays(b, side), out: Opening[] = [], r1 = b === R1, last = b.floors - 1
  const doors = b.doors.filter((d) => d.side === side).map((d) => alongAt(b, side, d.p[2]))
  for (let level = r1 && side === 'e' ? OVER_PODIUM : 0; level < b.floors; level++) for (let i = 0; i + 1 < edges.length; i++) {
    const [e0, e1] = [edges[i], edges[i + 1]], c = (e0 + e1) / 2, w = e1 - e0, y = floorY(b, level), z = worldAt(b, side, c)
    const add = (at: number, width: number, y0: number, y1: number, o?: Shape) => out.push(opening(b, side, level, at, width, y + y0, y + y1, o))
    const stack = stacks.find((k) => k.bay === i)
    if (!level && doors.some((d) => d > e0 && d < e1)) continue
    if (stack && level >= stack.from) {
      // One wide glazed door per balcony; the long balconies serve three rooms.
      if (w > 8) for (const k of [-1, 0, 1]) add(c + (k * w) / 3.2, 2.4, 0.1, HEAD, { cols: 2 })
      else add(c, 3.6, 0.1, HEAD, { cols: 3 })
    } else if (stack && w > 8) for (const k of [-1, 0, 1]) add(c + (k * w) / 3.2, 1.5, SILL, HEAD, { cols: 2 })
    else if (i === recess) add(c, 3, 0.1, HEAD, { cols: 3 })
    else if (r1 && side === 'e' && level === OVER_PODIUM && z < SCREENS_TO) add(c, 1.9, 0.75, 2.75, { fill: 'jali', cols: 2 })
    else if (r1 && side === 'w' && !level) {
      const stair = STAIR_GLASS.find(([k]) => Math.abs(k - z) < 1)
      if (stair) out.push({ ...opening(b, side, 0, alongAt(b, side, stair[0]), stair[1], y + 0.15, y + 2.85, { cols: Math.round(stair[1]), rows: 2 }), blind: false })
      // Pierced screens along the hall's back rooms, tall windows towards Block A. Blank in the narrow bays.
      else if (w > 3.1 && z < 39) add(c, 1.7, 0.35, 2.75, { fill: 'jali', cols: 2 })
      else if (w > 3.1) add(c, 1.3, 0.35, 2.75, { cols: 1, rows: 2 })
    } else if (w < 3.1) add(c, 0.95, SILL, HEAD, { cols: 1, rows: 7 })
    else add(c, level === last ? 2.3 : 1.5, SILL, HEAD, { cols: level === last ? 3 : 2 })
  }
  // Fixed panes either side of the front doors.
  const main = b.doors[0]
  if (main.side === side) for (const k of [-1, 1]) {
    out.push(opening(b, side, 0, alongAt(b, side, main.p[2]) + k * (r1 ? 1.85 : 1.6), r1 ? 1.1 : 0.6, floorY(b, 0) + (r1 ? 0.02 : 0.15), floorY(b, 0) + 2.6, { cols: 1, rows: r1 ? 1 : 2 }))
  }
  return out
}
/** Middle of the one line of small windows up New Hostel's blank ends: the corridor's end on every floor. */
const NEW_END = -51.4
function slabEnd(b: Building, side: 'n' | 's'): Opening[] {
  const mid = wallLength(b, side) / 2, out: Opening[] = []
  for (const level of range(b.floors)) {
    const y = floorY(b, level)
    if (b === NEW_HOSTEL) {
      out.push(opening(b, side, level, alongAt(b, side, NEW_END), 0.8, y + SILL, y + HEAD, { cols: 1 }))
      continue
    }
    out.push(opening(b, side, level, mid, 1.7, y + (level ? 0.5 : SILL), y + HEAD, { cols: 2 }))
    for (const s of [-1, 1]) out.push(opening(b, side, level, mid + s * (mid - 1.9), 0.8, y + SILL, y + HEAD, { cols: 1 }))
  }
  return out
}

// ---------------------------------------------------------------- Old Hostel

/** Window columns, left (south) to right on the east front. `alternate` ones change every two storeys. */
export const OLD_COLUMNS: { c: number; alternate: boolean }[] = [
  { c: 7.9, alternate: false }, { c: 11.4, alternate: true }, { c: 17.2, alternate: true }, { c: 20.7, alternate: true }, { c: 25.7, alternate: true },
  { c: 34.6, alternate: true }, { c: 39, alternate: true }, { c: 42.4, alternate: true }, { c: 47.6, alternate: true }, { c: 51, alternate: true }, { c: 56.2, alternate: true },
]
export const OLD_JALI = [14.3, 23.6, 36.8, 45, 53.6]
export const OLD_STRIP = 29.75
/** Cream stone on the two lowest storeys, either side of the entrance. */
export const OLD_STONE: [number, number][] = [[15.5, 26.9], [36, 45.8]]
/** Balconies on level 1; the window there is a door. */
export const OLD_BALCONIES = [11.4, 20.7, 42.4, 51]

function oldSide(side: 'e' | 'w'): Opening[] {
  const b = OLD_HOSTEL, len = wallLength(b, side), out: Opening[] = []
  for (const { c, alternate } of OLD_COLUMNS) for (const level of range(b.floors)) {
    const s = side === 'e' ? c : len - c, y = floorY(b, level)
    if (side === 'e' && level === 1 && OLD_BALCONIES.includes(c)) out.push(opening(b, side, 1, s, 1.5, y + 0.05, y + 2.4, { cols: 2 }))
    else if (level >= 2 && alternate && (level >> 1) % 2) for (const k of [-1, 1]) out.push(opening(b, side, level, s + k * 0.5, 0.66, y + 0.95, y + 2.5, { cols: 1 }))
    else out.push(opening(b, side, level, s, 1.3, y + 0.95, y + 2.5, { cols: 2 }))
  }
  if (side === 'e') {
    // Pairs of panes: every other half storey is a pale panel, drawn by the shell.
    for (let level = 1; level < b.floors; level++) out.push(opening(b, side, level, OLD_STRIP, 1.7, floorY(b, level) + 0.9, floorY(b, level) + 2.65, { cols: 2 }))
    for (const k of [-1, 1]) out.push(opening(b, side, 0, OLD_STRIP + k * 2.2, 1.4, floorY(b, 0) + 0.15, floorY(b, 0) + 2.6, { cols: 1, rows: 2 }))
  }
  return out
}
function oldEnd(side: 'n' | 's'): Opening[] {
  const b = OLD_HOSTEL, out: Opening[] = []
  for (const level of range(b.floors)) {
    const y = floorY(b, level), corner = side === 'n' && level >= 8
    out.push(opening(b, side, level, 5.5, 1.5, y + 0.95, y + 2.5))
    // The corner balconies open through a wide glazed door.
    out.push(corner ? opening(b, side, level, 1.7, 1.8, y + 0.05, y + 2.4, { cols: 2 }) : opening(b, side, level, side === 'n' ? 2 : 9, 0.7, y + 0.95, y + 2.5))
    out.push(opening(b, side, level, side === 'n' ? 9 : 2, 0.7, y + 0.95, y + 2.5))
  }
  return out
}

// ---------------------------------------------------------------- Learners Arena

/** Top of the cream stone storey. */
export const ARENA_BASE = 4.75
const TIERS: [y0: number, y1: number, level: number][] = [[5.95, 8.9, 1], [9.7, 12.7, 2]]
function arenaSide(side: Side): Opening[] {
  const b = ARENA, out: Opening[] = []
  const tall = (c: number, tiers = TIERS, w = 1.2) => tiers.forEach(([y0, y1, level]) => out.push(opening(b, side, level, c, w, y0, y1, { cols: 1, rows: 2 })))
  const screens = (from: number, n: number) => range(n).forEach((i) => out.push(opening(b, side, 0, from + i * 4, 3.1, 1.3, 3.7, { fill: 'jali', cols: 3 })))
  if (side === 's') {
    for (const c of [2.2, 4.35, 6.5, 26.1, 30.5, 34.9, 39.3]) tall(c)
    // The wide pair in its shallow recess lights the stairs.
    for (const c of [13.7, 15.7]) tall(c, TIERS, 1.7)
    screens(22.6, 5)
    out.push(opening(b, side, 0, 4, 5, 0.9, 3.4, { cols: 5, rows: 2 }), opening(b, side, 0, 16.6, 1.8, 0.9, 3.4, { cols: 2, rows: 2 }))
  } else if (side === 'n') {
    for (const c of [3.5, 8, 12.5, 17, 21.5, 27.2, 30.9, 33.2, 36.2, 39.2]) tall(c)
    screens(2.9, 5)
  } else if (side === 'e') {
    for (const c of [4.5, 10.5, 16.5, 22.5, 28.5]) tall(c)
    screens(4.5, 7)
  } else {
    for (const c of [2.4, 4.8]) tall(c)
    for (const c of [16.4, 19.4, 22.4]) tall(c, [TIERS[0]])
    out.push(opening(b, side, 0, 28.7, 2.4, 1.1, 3.4, { cols: 3, rows: 2 }))
  }
  return out
}

/** Every window in one wall. Doorways and the big `glazing` fronts of buildings.ts are not in this list. */
export function openings(b: Building, side: Side): Opening[] {
  if (b === ARENA) return arenaSide(side)
  if (b === OLD_HOSTEL) return side === 'e' || side === 'w' ? oldSide(side) : oldEnd(side)
  if (b === R1 || b === NEW_HOSTEL) return side === 'e' || side === 'w' ? slabSide(b, side) : slabEnd(b, side)
  return []
}

/** A room's outside windows in world metres. `along` is z on an east or west wall, x on a north or south wall. */
export function windowsOf(roomId: string): { side: Side; at: number; along: [number, number]; y0: number; y1: number }[] {
  const r = ROOMS.find((x) => x.id === roomId), b = [ARENA, OLD_HOSTEL, NEW_HOSTEL, R1].find((x) => x.id === r?.building)
  if (!r || !b) return []
  const face = { n: b.rect.z0 + WALL, s: b.rect.z1 - WALL, e: b.rect.x1 - WALL, w: b.rect.x0 + WALL }
  return (['n', 's', 'e', 'w'] as const).flatMap((side) => openings(b, side)
    .filter((o) => roomBehind(b, side, o.level, (o.s0 + o.s1) / 2) === r)
    .map((o) => {
      const [p, q] = [worldAt(b, side, o.s0), worldAt(b, side, o.s1)]
      return { side, at: face[side], along: [Math.min(p, q), Math.max(p, q)] as [number, number], y0: o.y0, y1: o.y1 }
    }))
}

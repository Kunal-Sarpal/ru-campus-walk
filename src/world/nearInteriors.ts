import type { ComponentType } from 'react'
import { create } from 'zustand'
import type { P3 } from '../types'
import {
  ARENA, BLOCK_A, BLOCK_B, BLOCK_C, NEW_HOSTEL, OLD_HOSTEL, PUSHPA_DEVI, R1, WALL, floorY, inner, type Box2, type Building, type Glazing, type Side,
} from './buildings'
import { SUNK, roomById } from './rooms'

/**
 * Which interior is loaded when, which one is drawn, and where the player may already walk. Numbers only, no three.js,
 * so tests can check it against the contract. `Interiors.tsx` does the loading.
 */
export interface Space3 extends Box2 { y0: number; y1: number }
/** Whether a box is in the camera's view. */
export type InView = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => boolean
export interface Interior {
  id: string
  building: Building
  load: () => Promise<{ default: ComponentType }>
  /** The part of the building that has no floor until this interior is there. */
  owns: Space3[]
  /** Mounted when the player comes this close to the building, metres. */
  near: number
  /**
   * Whether an eye at a point could see any of it. Solid walls hide the rest, so nothing else is drawn. Given the
   * camera's view as well, a room seen from outside also needs one of its openings in the picture.
   */
  seen: (x: number, y: number, z: number, view?: InView) => boolean
}
/** Beyond `near` by this much, an interior is dropped again. */
export const SLACK = 22

const box = (r: Box2, y0: number, y1: number): Space3 => ({ x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, y0, y1 })
const holds = (b: Space3, x: number, y: number, z: number) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y > b.y0 && y < b.y1
/** Distance from a point to a footprint, 0 inside. */
export const away = (r: Box2, x: number, z: number) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1))

const inside = (b: Building, x: number, z: number, m = 0.4) => away(b.rect, x, z) <= m
/** Glass seen from flatter than this shows only reflections. Sine of the angle to the pane. */
const GRAZE = 0.2
/** In front of a door or window: on its open side, no further off than `reach` and not looking along the wall. */
export const facing = (side: Side, at: number, from: number, to: number, reach: number) => (x: number, z: number) => {
  const [out, along] = side === 'e' ? [x - at, z] : side === 'w' ? [at - x, z] : side === 's' ? [z - at, x] : [at - z, x]
  const d = Math.hypot(out, Math.max(from - along, 0, along - to))
  return out > -0.5 && d < reach && (d < 9 || out > d * GRAZE)
}
const door = (b: Building, id: string, reach: number) => {
  const d = b.doors.find((o) => o.id === id)!, along = d.side === 'e' || d.side === 'w' ? d.p[2] : d.p[0]
  const front = facing(d.side, d.side === 'e' || d.side === 'w' ? d.p[0] : d.p[2], along - d.width / 2, along + d.width / 2, reach)
  const px = d.side === 'n' || d.side === 's' ? d.width / 2 : 0, pz = d.width / 2 - px
  return (x: number, y: number, z: number, view?: InView) => Math.abs(y - d.p[1] - 1.6) < 5 && front(x, z)
    && (!view || view(d.p[0] - px, d.p[1], d.p[2] - pz, d.p[0] + px, d.p[1] + d.height, d.p[2] + pz))
}
/** `high` is the reach for an eye well above the glass, who sees only a strip of floor behind it. */
const window = (b: Building, i: number, reach: number, high = reach) => through(b.glazing[i], reach, high)
const through = (g: Glazing, reach: number, high = reach) => {
  const front = facing(g.side, g.at, g.from, g.to, reach), above = facing(g.side, g.at, g.from, g.to, high)
  const ew = g.side === 'e' || g.side === 'w', x0 = ew ? g.at : g.from, x1 = ew ? g.at : g.to, z0 = ew ? g.from : g.at, z1 = ew ? g.to : g.at
  return (x: number, y: number, z: number, view?: InView) => (y > g.y1 + 1 ? above : front)(x, z) && (!view || view(x0, g.y0, z0, x1, g.y1, z1))
}
type See = Interior['seen']
const any = (...f: See[]): See => (x, y, z, view) => {
  for (let i = 0; i < f.length; i++) if (f[i](x, y, z, view)) return true
  return false
}
const within = (b: Building, y0 = -9, y1 = 99): See => (x, y, z) => y > y0 && y < y1 && inside(b, x, z)

const A = inner(BLOCK_A), B = inner(BLOCK_B), C = inner(BLOCK_C), H = inner(R1), P = inner(PUSHPA_DEVI)
const upTo = (b: Building, level: number) => floorY(b, level) - 0.4
const libraryFront = facing('w', -10, 139, 158, 30)
const LIBRARY_GLASS: See = (x, y, z, view) => y > 6 && libraryFront(x, z) && (!view || view(-10, upTo(BLOCK_B, 2), 139, -10, upTo(BLOCK_B, 3), 158))
const voidOf = (b: Building, id: string) => b.voids.find((v) => v.id === id)!
const VOID = voidOf(BLOCK_A, 'undercroft'), RECESS = voidOf(BLOCK_A, 'mess-recess'), GARDEN = voidOf(BLOCK_A, 'terrace-garden')
/** The mini auditorium's floor sinks into the storey below, so that slice belongs to the floor above. */
const mini = roomById(SUNK.room), HALL_FLOOR = floorY(BLOCK_A, 3) - SUNK.depth - SUNK.slab - 0.1
const SUNKEN: Box2 = { x0: mini.x0, x1: mini.x1, z0: mini.z0, z1: SUNK.top }
/** West part of Block B: covered passage below, the library landing over its north end, the terrace over the rest. */
const PASSAGE = voidOf(BLOCK_B, 'passage'), TERRACE = voidOf(BLOCK_B, 'terrace'), INDOORS = PASSAGE.x1 + WALL
const onLanding: See = (x, y, z) => z < TERRACE.z0 + 0.4 && y > upTo(BLOCK_B, 2) && inside(BLOCK_B, x, z)
/** The podium's rooms reach under R1: the dining hall, the bare hall north of it, and its way out to the west road. */
const DINING: Box2 = { x0: -50.2, x1: P.x1, z0: 19.8, z1: 65.9 }, UNDER = 6.3
const hall = roomById('podium-hall'), NORTH_HALL: Box2 = { x0: hall.x0 - 0.2, x1: hall.x1 + 0.2, z0: hall.z0 - 0.2, z1: hall.z1 + 0.2 }
const WAY_WEST: Box2 = { x0: H.x0, x1: NORTH_HALL.x0, z0: -4.3, z1: -1.7 }
/** On the ground R1 itself has only its lobby and its core. */
const R1_GROUND: Box2 = { x0: H.x0, x1: DINING.x0, z0: R1.core.z0 - 0.2, z1: roomById('r1-lobby').z1 + 0.2 }
const near = (r: Box2, x: number, z: number) => away(r, x, z) < 0.4

export const INTERIORS: readonly Interior[] = [
  {
    id: 'a-ground', building: BLOCK_A, near: 58, load: () => import('../interiors/blockA/Ground'),
    owns: [
      box({ ...A, z1: RECESS.z0 }, -3, upTo(BLOCK_A, 2)), box({ ...A, x1: RECESS.x0 - WALL, z0: RECESS.z0, z1: RECESS.z1 }, -3, upTo(BLOCK_A, 2)),
      box({ ...A, z0: RECESS.z1, z1: 100 }, -3, upTo(BLOCK_A, 2)), box({ ...A, x1: VOID.x0 - WALL, z0: 100 }, -3, upTo(BLOCK_A, 1)),
    ],
    seen: any(within(BLOCK_A), window(BLOCK_A, 0, 62, 46), window(BLOCK_A, 1, 50), window(BLOCK_A, 2, 45), window(BLOCK_A, 3, 45)),
  },
  {
    id: 'a-first', building: BLOCK_A, near: 58, load: () => import('../interiors/blockA/First'),
    owns: [box({ ...A, x1: VOID.x0 - WALL, z0: 100 }, upTo(BLOCK_A, 1), upTo(BLOCK_A, 2))],
    seen: any(within(BLOCK_A), through(BLOCK_A.airs![0], 45)),
  },
  {
    id: 'a-design', building: BLOCK_A, near: 58, load: () => import('../interiors/blockA/Design'),
    owns: [
      box(A, upTo(BLOCK_A, 2), HALL_FLOOR), box({ ...A, z1: SUNKEN.z0 }, HALL_FLOOR, upTo(BLOCK_A, 3)), box({ ...A, z0: SUNKEN.z1 }, HALL_FLOOR, upTo(BLOCK_A, 3)),
      box({ ...A, x1: SUNKEN.x0, z0: SUNKEN.z0, z1: SUNKEN.z1 }, HALL_FLOOR, upTo(BLOCK_A, 3)),
    ],
    seen: any(within(BLOCK_A), door(BLOCK_A, 'a-bridge', 26)),
  },
  {
    id: 'a-upper', building: BLOCK_A, near: 58, load: () => import('../interiors/blockA/Upper'),
    owns: [box(SUNKEN, HALL_FLOOR, upTo(BLOCK_A, 3)), box(A, upTo(BLOCK_A, 3), upTo(BLOCK_A, 4)), box({ ...A, z0: GARDEN.z1 + WALL }, upTo(BLOCK_A, 4), 40)],
    seen: any(within(BLOCK_A), door(BLOCK_A, 'a-terrace', 14)),
  },
  {
    id: 'auditorium', building: BLOCK_B, near: 34, load: () => import('../interiors/blockBC/Auditorium'),
    owns: [box({ ...B, x0: INDOORS }, -3, upTo(BLOCK_B, 2))],
    seen: any(
      (x, y, z) => x > INDOORS - 0.7 && y < upTo(BLOCK_B, 2) + 0.4 && inside(BLOCK_B, x, z),
      // Down the red-barred stair from the landing beside it.
      (x, y, z) => y > upTo(BLOCK_B, 2) && y < upTo(BLOCK_B, 3) && z < 130 && x < 1 && inside(BLOCK_B, x, z),
      door(BLOCK_B, 'b-auditorium', 26), door(BLOCK_B, 'b-passage', 9), door(BLOCK_B, 'b-auditorium-passage', 9), window(BLOCK_B, 3, 26),
    ),
  },
  {
    id: 'library', building: BLOCK_B, near: 34, load: () => import('../interiors/blockBC/Library'),
    owns: [box({ ...B, x0: INDOORS }, upTo(BLOCK_B, 2), 40), box({ ...B, x1: INDOORS, z1: TERRACE.z0 - WALL }, upTo(BLOCK_B, 2), 40)],
    seen: any(
      (x, y, z) => x > INDOORS - 0.7 && y > upTo(BLOCK_B, 2) - 4.2 && inside(BLOCK_B, x, z), onLanding,
      LIBRARY_GLASS, door(BLOCK_B, 'b-link-2', 18), door(BLOCK_B, 'b-link-3', 18), door(BLOCK_B, 'b-bridge', 26), door(BLOCK_B, 'b-terrace-way', 26),
      window(BLOCK_B, 1, 30), window(BLOCK_B, 2, 26),
    ),
  },
  {
    id: 'block-c', building: BLOCK_C, near: 34, load: () => import('../interiors/blockBC/BlockC'), owns: [box(C, -3, 40)],
    seen: any(within(BLOCK_C), door(BLOCK_C, 'c-main', 26), door(BLOCK_C, 'c-link-2', 18), door(BLOCK_C, 'c-link-3', 18)),
  },
  {
    id: 'r1', building: R1, near: 24, load: () => import('../interiors/living/R1'),
    owns: [box(R1_GROUND, -3, UNDER), box(H, UNDER, 40)],
    seen: any((x, y, z) => inside(R1, x, z) && (y > UNDER || near(R1_GROUND, x, z)), door(R1, 'r1-main', 24)),
  },
  {
    id: 'pushpa-devi', building: PUSHPA_DEVI, near: 44, load: () => import('../interiors/living/PushpaDevi'),
    owns: [box(DINING, -3, UNDER), box(NORTH_HALL, -3, UNDER), box(WAY_WEST, -3, UNDER)],
    seen: any(
      (x, y, z) => y < UNDER && (near(DINING, x, z) || near(NORTH_HALL, x, z) || near(WAY_WEST, x, z)),
      window(PUSHPA_DEVI, 0, 52), door(PUSHPA_DEVI, 'pd-south', 26), door(PUSHPA_DEVI, 'pd-north', 24), door(R1, 'podium-west', 14),
    ),
  },
  {
    id: 'old-hostel', building: OLD_HOSTEL, near: 24, load: () => import('../interiors/living/OldHostel'), owns: [box(inner(OLD_HOSTEL), -3, 40)],
    seen: any(within(OLD_HOSTEL), door(OLD_HOSTEL, 'old-main', 24)),
  },
  {
    id: 'new-hostel', building: NEW_HOSTEL, near: 24, load: () => import('../interiors/living/NewHostel'), owns: [box(inner(NEW_HOSTEL), -3, 40)],
    seen: any(within(NEW_HOSTEL), door(NEW_HOSTEL, 'new-main', 24)),
  },
  {
    id: 'arena', building: ARENA, near: 40, load: () => import('../interiors/living/Arena'),
    owns: [box({ ...inner(ARENA), z0: -45 + WALL }, -3, 5), box({ ...inner(ARENA), x0: 74 + WALL }, -3, 5), box(inner(ARENA), 5, 40)],
    seen: any(
      (x, y, z) => inside(ARENA, x, z) && !(x < 74 && z < -45 && y < 4.7),
      window(ARENA, 0, 45), window(ARENA, 1, 45), window(ARENA, 2, 30), door(ARENA, 'arena-tuck', 14),
    ),
  },
]

/** The mess and the reception of Block A, apart: from most of the court only one of them can be seen. */
const mess = any(window(BLOCK_A, 0, 62, 46), window(BLOCK_A, 1, 50), window(BLOCK_A, 3, 45)), reception = window(BLOCK_A, 2, 45)
export const messSeen: See = (x, y, z, view) => mess(x, y, z, view)
export const receptionSeen: See = (x, y, z, view) => reception(x, y, z, view)

/** Every way to look out of Blocks B and C, and out of Block A above the mess. Other windows there are blinds or pictures. */
const OUT = [BLOCK_A, BLOCK_B, BLOCK_C].map((b) => ({
  b,
  gaps: [...b.doors.map((d) => ({ side: d.side, at: d.side === 'e' || d.side === 'w' ? d.p[0] : d.p[2], from: (d.side === 'e' || d.side === 'w' ? d.p[2] : d.p[0]) - d.width / 2, to: (d.side === 'e' || d.side === 'w' ? d.p[2] : d.p[0]) + d.width / 2, y0: d.p[1], y1: d.p[1] + d.height })), ...b.glazing, ...(b.airs ?? [])],
}))
const turnTo = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
/** Whether two ranges of directions, each under half a turn, share any. */
function overlap(x: number, z: number, a: readonly [number, number][], b: readonly [number, number][]): boolean {
  const base = Math.atan2(a[0][1] - z, a[0][0] - x)
  let lo = 0, hi = 0
  for (const [px, pz] of a) { const t = turnTo(base, Math.atan2(pz - z, px - x)); lo = Math.min(lo, t); hi = Math.max(hi, t) }
  const mid = base + (lo + hi) / 2, half = (hi - lo) / 2, first = turnTo(mid, Math.atan2(b[0][1] - z, b[0][0] - x))
  let from = first, to = first
  for (const [px, pz] of b) { const t = first + turnTo(mid + first, Math.atan2(pz - z, px - x)); from = Math.min(from, t); to = Math.max(to, t) }
  return from < half + 0.03 && to > -half - 0.03
}
/**
 * Whether anything standing on `r` could be seen from a point: always true in the open, and inside a closed block only
 * if it lies in the direction of a door or window on that floor.
 */
export function outlook(r: Box2, x: number, y: number, z: number): boolean {
  for (const { b, gaps } of OUT) {
    if (away(b.rect, x, z) > 0 || y > b.height) continue
    if (b === BLOCK_A && y < upTo(b, 2)) return true
    if (b.voids.some((v) => x > v.x0 && x < v.x1 && z > v.z0 && z < v.z1 && v.levels.some((l) => y > floorY(b, l) - 0.4 && y < floorY(b, l + 1)))) return true
    const rect: [number, number][] = [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]]
    for (const g of gaps) {
      if (y < g.y0 - 1 || y > g.y1 + 4) continue
      const ends: [number, number][] = g.side === 'e' || g.side === 'w' ? [[g.at, g.from], [g.at, g.to]] : [[g.from, g.at], [g.to, g.at]]
      if (Math.abs((g.side === 'e' || g.side === 'w' ? x : z) - g.at) < 1.2 || overlap(x, z, ends, rect)) return true
    }
    return false
  }
  return true
}

export type Phase = 'loading' | 'ready' | 'failed'
/** Rare changes only: what is loaded. Live yes-or-no answers come from `floorReady`. */
export const useInteriors = create<{ phase: Partial<Record<string, Phase>> }>()(() => ({ phase: {} }))
export const setPhase = (id: string, phase: Phase | null) =>
  useInteriors.setState((s) => {
    const { [id]: _, ...rest } = s.phase
    return { phase: phase ? { ...rest, [id]: phase } : rest }
  })

/** The first interior a point belongs to that is not standing yet, or null when the floor there is real. */
export function missingAt(x: number, y: number, z: number): Interior | null {
  const { phase } = useInteriors.getState()
  for (let i = 0; i < INTERIORS.length; i++) {
    const it = INTERIORS[i]
    if (phase[it.id] === 'ready') continue
    for (let k = 0; k < it.owns.length; k++) if (holds(it.owns[k], x, y, z)) return it
  }
  return null
}
export const floorReady = (x: number, y: number, z: number) => missingAt(x, y, z) === null
export const missingFor = (p: P3) => missingAt(p[0], p[1] + 0.1, p[2])

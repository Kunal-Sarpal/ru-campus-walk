import { PODIUM, PUSHPA_DEVI, floorY, type Box2 } from '../../../world/buildings'
import { roomById } from '../../../world/rooms'
import type { P3 } from '../../../types'

/**
 * Pushpa Devi Dining Hall and the bare hall north of it, in world metres. The look follows student videos from spring
 * 2026: hung ceiling panels, round tiled columns, triangle wall, booths. Where each thing stands is measured by eye
 * from them, so it is a best guess, and so is the order along the counter.
 */
const box = (id: string): Box2 => { const r = roomById(id); return { x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1 } }
export const HALL = box('pushpa-devi'), NORTH = box('podium-hall')
export const Y = floorY(PUSHPA_DEVI, 0)
/** Black soffit, and the underside of the coloured panels hung below it. World heights. */
export const SOFFIT = PODIUM.ceiling, PANELS = 3.72
/** Way from the north hall to the west road, under R1. */
export const WAY: Box2 = { x0: -56.2, x1: -47.1, z0: -4.1, z1: -1.9 }
export const NORTH_CEILING = Y + 3.4

/** Tower's outer wall line above: the duct runs along it, on round columns. A second row stands just behind the glass. */
export const LINE = -42, GLASS_ROW = -36.18, RADIUS = 0.46
export const COLUMNS: number[] = [24, 30, 36, 42, 48, 53.7, 60]

/** The serving line, off the west wall. Customers stand on its east side and move north. */
export const COUNTER = { front: -48.35, depth: 0.78, z0: 48.4, z1: 59.6 }
/** Wash basins in the north-west corner. */
export const BASINS = { depth: 0.62, z0: 20.4, z1: 24.7 }

export const TABLE = { l: 1.5, w: 0.72, h: 0.75 }
const PITCH = 1.9, FIRST = 23.4
/** Rows of tables, end to end across the hall. Every sixth row is left out to walk through, and so is the way in from the door. */
export const ROW_Z: number[] = [...Array.from({ length: 17 }, (_, i) => i).filter((i) => i % 6 !== 5).map((i) => FIRST + i * PITCH), 58.6, 60.5]
/** Two tables a row, either side of the main aisle. */
export const ROW_X: [x0: number, x1: number][] = [[-46.6, -43.6], [-39.85, -36.85]]
export const TABLES: P3[] = ROW_Z.flatMap((z) => ROW_X.flatMap(([a]) => [0, 1].map((k): P3 => [a + (k + 0.5) * TABLE.l, Y, z])))

/** Square piers with booths between them. The middle bay has a bench only. */
export const PIERS = [26, 31, 36, 40, 45], PIER = { depth: 0.9, w: 0.5 }
export const BAYS = PIERS.slice(1).map((z, i) => ({ z0: PIERS[i] + PIER.w / 2, z1: z - PIER.w / 2, tables: i !== 2 }))
export const BENCH = { depth: 0.62, seat: 0.46, back: 1.12 }
export const BOOTH_TABLE = { x: -48.98, w: 0.66, l: 1.2 }
export const BOOTHS: P3[] = BAYS.flatMap((b) => (b.tables ? [-1, 1].map((k): P3 => [BOOTH_TABLE.x, Y, (b.z0 + b.z1) / 2 + k * 1.05]) : []))

/** South glass lobby, between the hall and the door to the court. */
export const LOBBY: Box2 & { top: number } = { x0: -42.3, x1: -38.9, z0: HALL.z1 - PODIUM.lobbyDepth, z1: HALL.z1, top: Y + 2.75 }

export interface Seat { p: P3; r: number }
const E = -Math.PI / 2, W = Math.PI / 2
/** Loose chairs: two a side at every table, two at every booth table. `r` is the way the chair's front looks. */
export const CHAIRS: Seat[] = [
  ...TABLES.flatMap(([x, y, z]) => [-1, 1].flatMap((side) => [-0.37, 0.37].map((k): Seat => ({ p: [x + k, y, z + side * 0.56], r: side > 0 ? 0 : Math.PI })))),
  ...BOOTHS.flatMap(([, y, z]) => [-0.31, 0.31].map((k): Seat => ({ p: [BOOTH_TABLE.x + 0.62, y, z + k], r: W }))),
]
/** Places on the booth benches. */
export const BENCHES: Seat[] = BAYS.flatMap(({ z0, z1 }) => [-1.35, -0.7, 0.7, 1.35].map((k): Seat => ({ p: [HALL.x0 + 0.36, Y, (z0 + z1) / 2 + k], r: E })))
/** Spare chairs, stacked by the south wall. */
export const STACKS: P3[] = [[-49.3, Y, 65.1], [-48.6, Y, 65.1], [-47.9, Y, 65.1]]

/** Where to stand to be served. */
export const SERVED = { p: [COUNTER.front + 0.6, Y, 54] as P3, heading: Math.PI / 2 }

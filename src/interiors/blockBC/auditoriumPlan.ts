/**
 * Numbers of the raked auditorium. The plan is drawn in its own frame: `u` is metres north of the room's centre line,
 * `v` is world x, growing towards the stage in the east. Heights are above the front floor.
 */
import { BLOCK_B } from '../../world/buildings'
import { FLIGHTS, INNER_DOORS, ROOMS } from '../../world/rooms'
import type { P3 } from '../../types'

const room = ROOMS.find((r) => r.id === 'auditorium')!
export const ROOM = { x0: room.x0, x1: room.x1, z0: room.z0, z1: room.z1 }
export const CZ = (ROOM.z0 + ROOM.z1) / 2
export const HALF = (ROOM.z1 - ROOM.z0) / 2
/** Turns the plan's frame into the world's: put geometry in it with `batch.at([0, 0, CZ], TURN, ...)`. */
export const TURN = Math.PI / 2
export const toWorld = (u: number, y: number, v: number): P3 => [v, y, CZ - u]

export const SEAT = 0.6, FRONT_ROWS = 5, ROWS = 13
const FRONT = { deep: 1.08, rise: 0.18 }
/** Back rows climb two half steps each. */
export const BACK = { deep: 1.05, rise: 0.3 }
/** West to east: end wall, front edge of the gangway behind the last row, cross aisle, front floor, stage, east wall. */
export const V = { wall: ROOM.x0, rake: 1 - (ROWS - FRONT_ROWS) * BACK.deep, cross0: 1, cross1: 2.6, floor: 8, stage: 11, end: ROOM.x1 }
export const CROSS = 0.9, GANGWAY = CROSS + (ROWS - FRONT_ROWS + 1) * BACK.rise

/** Row 0 is at the front. `v0` is the row's back edge. */
export const row = (r: number) => (r < FRONT_ROWS
  ? { y: r * FRONT.rise, v0: V.floor - (r + 1) * FRONT.deep, v1: V.floor - r * FRONT.deep }
  : { y: CROSS + (r - FRONT_ROWS + 1) * BACK.rise, v0: V.cross0 - (r - FRONT_ROWS + 1) * BACK.deep, v1: V.cross0 - (r - FRONT_ROWS) * BACK.deep })

/** The way in from the passage: an open slot through the back rows, six steps up to the height of the cross aisle. */
const steps = FLIGHTS.find((f) => f.id === 'auditorium-steps')!
export const SLOT = { u0: CZ - steps.z1, u1: CZ - steps.z0, wall: 0.12, v0: steps.x0, v1: steps.x1, tread: steps.tread, steps: steps.steps }
/** The two doors: from the lobby in the north, from the passage in the west. */
export const NORTH_DOOR = INNER_DOORS.find((d) => d.id === 'auditorium-north')!
export const WEST_DOOR = BLOCK_B.doors.find((d) => d.id === 'b-auditorium-passage')!

/** Middle block, then the two aisles beside it, then the side blocks. North of the slot there is room for a pair. */
const MID = 2.7, SIDE = 4.4
const NORTH = [5, 8, 9, 10, 11], SOUTH = [7, 9, 10, 10, 10]
export interface Block { u0: number; seats: number }
export const blocks = (r: number): Block[] => {
  const front = r < FRONT_ROWS, south = front ? SOUTH[r] : 11, north = front ? NORTH[r] : 5
  return [{ u0: -SIDE - south * SEAT, seats: south }, { u0: -MID, seats: 9 }, { u0: SIDE, seats: north }, ...(front ? [] : [{ u0: HALF - 1.25, seats: 2 }])]
}
/** Where a front row ends in the north, stepping back from the door so that the way to the stage opens out. */
export const edge = (r: number) => SIDE + NORTH[r] * SEAT + 0.15
/** Stepped aisles through the back rows, south to north. */
export const AISLES: readonly (readonly [number, number])[] = [
  [-HALF, -SIDE - 11 * SEAT - 0.05], [-SIDE + 0.05, -MID - 0.05], [MID + 0.05, SIDE - 0.05], [SIDE + 5 * SEAT + 0.05, SLOT.u0 - SLOT.wall], [SLOT.u1 + SLOT.wall, HALF - 1.3],
]
/** Every seat: floor point and row. */
export const seatSpots = (y0: number) => Array.from({ length: ROWS }, (_, r) => {
  const { y, v0 } = row(r)
  return blocks(r).flatMap(({ u0, seats }) => Array.from({ length: seats }, (_, i) => ({ p: toWorld(u0 + (i + 0.5) * SEAT, y0 + y, v0 + 0.42), row: r })))
}).flat()

export const STAGE = 1
/** Stage outline on the north half, front to back; the south half mirrors it. */
export const STAGE_EDGE: readonly (readonly [number, number])[] = [[5.2, V.stage], [8, 13.2], [8, 14.8], [9.6, 14.8], [9.6, 16.2], [6.4, 19.2], [6.4, 19.9]]
/** The slanted walls beside the stage run from here to here on the north. */
export const SPLAY = { from: [6.4, 19.2], to: [HALF, 12.6] } as const

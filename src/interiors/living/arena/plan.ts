import { stairPlan } from '../../../kit'
import type { P3 } from '../../../types'
import { ARENA, POOL as LEVELS, floorY, inner, type Box2 } from '../../../world/buildings'
import type { LiftStop } from '../../../world/lift'
import { roomById } from '../../../world/rooms'

/** Learners Arena in world metres. Envelope, rooms, cores and pool levels follow the contract; everything inside them is laid out here. */
export const Y0 = floorY(ARENA, 0), Y1 = floorY(ARENA, 1)
export const IN = inner(ARENA)
const rect = (id: string): Box2 => { const { x0, x1, z0, z1 } = roomById(id); return { x0, x1, z0, z1 } }

// ---------------------------------------------------------------- stairs and lift
const plan = stairPlan(ARENA.storey / 2, 0.3, 0.18)
export interface Dogleg { /** Edge where the first flight starts. */ foot: number; /** 1 climbs south first, -1 north. */ dir: 1 | -1; up: [number, number]; back: [number, number]; run: number; end: number }
/** Main stair by the hall doors, and the one beside the lift. */
export const SOUTH: Dogleg = { foot: -27.95, dir: 1, up: [78.25, 80.5], back: [80.75, 83], run: plan.run, end: ARENA.core.z1 }
export const NORTH: Dogleg = { foot: -41.2, dir: -1, up: [80.2, 81.54], back: [81.66, 83], run: plan.run, end: ARENA.core2!.z0 }
/** Lift doors look south; the shaft stands back from the lobby wall. */
export const LIFT = { x: 79, z: -41.9, x0: 77.8, x1: 80.1 }

// ---------------------------------------------------------------- ground floor
export const LOBBY: Box2 = { x0: IN.x0, x1: 83.7, z0: -40.5, z1: -30.1 }
/** Seats between the lobby and Chai Adda, behind the glass double door. */
export const CAFE: Box2 = { x0: IN.x0, x1: 73.4, z0: -44.7, z1: -40.7 }
export const CAFE_DOOR = { x: 68.3, w: 1.8, h: 2.4 }
export const SALON = rect('salon')
export const SALON_DOOR = { x: 75.6, w: 1.2, h: 2.3 }
export const WELLNESS: Box2 = { ...rect('wellness'), z0: -29.9 }
/** Middle of the wall between lobby and wellness centre, and its two doors. */
export const WALL_S = -30, WELL_DOORS = [68, 76] as const
/** Wall between the corridor and the frosted rooms; the ward is open. */
export const WARD_Z = -27.45, WARD: Box2 = { x0: WELLNESS.x0, x1: 70.6, z0: -27.4, z1: WELLNESS.z1 }, WARD_DOOR = 69.4
export const LOBBY_CEILING = 4.2, LOW_CEILING = 2.9

/** Pool: seven steps under the lobby. */
export const POOL: Box2 = rect('pool')
export const DECK = LEVELS.deck, BOTTOM = LEVELS.floor, WATER = LEVELS.water
export const STEPS = { ...LEVELS.steps, n: LEVELS.risers, z0: -40, z1: -34 }
/** Dark granite platform at the lobby's level, and the big blocks one sits on at either side of the steps. */
export const PLATFORM: Box2 = { x0: POOL.x0, x1: STEPS.x0, z0: -47, z1: -29.8 }
export const BLOCKS = { depth: 0.98, drop: 0.35, n: 2 }
export const BASIN: Box2 = { x0: 90.4, x1: 103.6, z0: -50.5, z1: -25.5 }
/** Dark-framed frosted glass between lobby and pool. */
export const POOL_GLASS = { x: 83.85, z0: -40.4, z1: -32.9, door: -37, width: 3, height: 2.5 }
/** Five starting blocks show in the photos. */
export const LANES = 5
export const LANE = (BASIN.x1 - BASIN.x0) / LANES
export const POOL_CEILING = 4.7
/** The pool ceiling falls gently southward and jumps back up, five times. */
export const FOLDS = 5, FOLD_LOW = POOL_CEILING - 0.7
/** The two rows of pierced screens that fill each bay of the pool's outer walls, as world heights. */
export const SCREEN_ROWS: readonly (readonly [number, number])[] = [[1.24, 2.36], [2.64, 3.76]]
export const SCREEN_WIDTH = 3.44
/** Middles along z of the pictures and shut doors on the pool's inner wall. */
export const PICTURES = [-52.7, -49.5, -44] as const, PICTURE_Y = 2.35, SHUT = [-28.2, -25.8, -23.5] as const

// ---------------------------------------------------------------- first floor
export const UPPER: Box2 = { x0: 71.8, x1: 83, z0: -40.8, z1: -32 }
export const HALL: Box2 = rect('sports-hall'), GYM: Box2 = rect('gym'), LOUNGE: Box2 = rect('lounge'), SQUASH: Box2 = rect('squash')
export const WALL_X = 83.1, WALL_GYM = -40.9, WALL_LOUNGE = 71.7, WALL_SQUASH = -31.9
export const ROOM_CEILING = Y1 + 4.05
export const HALL_CEILING = 14.5
export const COURTS: P3[] = [91.2, 100.2].flatMap((x) => [-46.5, -30.6].map((z): P3 => [x, Y1, z]))
export const GYM_DOOR = { x: 75.6, w: 1.8, h: 2.4, glass: 71.9 }
export const LOUNGE_WAY = { z: -36.4, w: 3, h: 2.6 }
export const SQUASH_WAY = { x: 75, w: 1.1, h: 2.2 }
/** Dark-framed front of the hall, broken by the white pier that carries its sign. */
export const HALL_GLASS = { z0: -40.3, z1: -32.3, h: 3.1, door: -33.2, width: 1.8, doorHeight: 2.4, pier: [-37.1, -35.9] as const }

const stop = (level: number): P3 => [LIFT.x, floorY(ARENA, level), -40.5]
export const LIFT_STOPS: LiftStop[] = [
  { level: 0, label: 'Ground floor: lobby, wellness, salon, pool', spawn: stop(0), heading: Math.PI },
  { level: 1, label: 'First floor: hall, gym, squash, lounge', spawn: stop(1), heading: Math.PI },
]

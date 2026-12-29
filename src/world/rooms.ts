import type { Confidence, P3, Place } from '../types'
import { ARENA, BASE, BLOCK_A, BLOCK_B, BLOCK_C, NEW_HOSTEL, OLD_HOSTEL, POOL, PUSHPA_DEVI, R1, floorY, type Box2, type Building, type Side } from './buildings'

/** The single place that says which room is where. `placement`: is it really here? `look`: does it really look like this? */
export interface Room extends Box2 {
  id: string
  name: string
  building: string
  level: number
  /** Storeys the room rises through. */
  tall: number
  placement: Confidence
  look: Confidence
  /** On clear floor. Travellers look from here towards the middle of the room. */
  spawn: P3
  /** Open to the air, on a shell owner's floor. It lies in one of its building's voids. */
  outdoor?: true
}
const room = (b: Building, id: string, name: string, level: number, r: [number, number, number, number], placement: Confidence, look: Confidence, spawn: [number, number], tall = 1): Room => ({
  id, name, building: b.id, level, tall, placement, look, x0: r[0], x1: r[1], z0: r[2], z1: r[3], spawn: [spawn[0], floorY(b, level), spawn[1]],
})
const [yes, guess, unknown] = ['confirmed', 'inferred', 'unknown'] as const

export const ROOMS: Room[] = [
  room(BLOCK_A, 'a-lobby', 'Block A reception', 0, [-52, -38.8, 110, 128], yes, yes, [-41, 119]),
  room(BLOCK_A, 'a-mess-corridor', 'Way to the mess', 0, [-47, -44.6, 100, 110], guess, yes, [-45.8, 108.5]),
  room(BLOCK_A, 'a1-gallery', 'First floor gallery', 1, [-52, -38.8, 108.2, 128], yes, yes, [-46.5, 125.5]),
  room(BLOCK_A, 'a-corridor', 'Wall of Failures corridor', 1, [-47, -44.6, 100, 108], guess, yes, [-45.8, 107]),
  room(BLOCK_A, 'red-classroom', 'A 103 Lecture Theatre', 1, [-59.7, -47.2, 135, 146], guess, yes, [-49.2, 136.8]),
  room(BLOCK_A, 'mess', 'Mess', 0, [-59.7, -32.8, 78.3, 100], yes, yes, [-36.4, 95.8], 2),
  room(BLOCK_A, 'design-lobby', 'Design floor', 2, [-44.6, -32.8, 125, 135], yes, yes, [-35, 130]),
  room(BLOCK_A, 'print-studio', 'Print studio', 2, [-44.4, -32.8, 116, 124.8], guess, yes, [-43.5, 120]),
  room(BLOCK_A, 'live-art', 'Live art studio', 2, [-44.4, -32.8, 106, 115.8], guess, yes, [-43.5, 111]),
  room(BLOCK_A, 'ceramics', 'Ceramics gallery', 2, [-59.7, -47.2, 116, 125.8], guess, yes, [-48, 121]),
  room(BLOCK_A, 'textiles', 'Textile studio', 2, [-59.7, -47.2, 135, 145], guess, yes, [-48, 140]),
  room(BLOCK_A, 'media-lab', 'Digital Media Lab', 2, [-44.4, -32.8, 135.2, 145], guess, yes, [-43.5, 140]),
  room(BLOCK_A, 'mini-auditorium', 'Mini auditorium, A 314', 3, [-44.4, -32.8, 134, 148], yes, yes, [-43.5, 146.5]),
  room(BLOCK_A, 'psychology', 'Psychology and Human Augmentation Lab', 3, [-44.4, -32.8, 110, 122], guess, yes, [-43.5, 116]),
  room(BLOCK_A, 'data-classroom', 'Data Science Zone classroom, A 409', 4, [-44.4, -32.8, 108, 122], guess, yes, [-43.5, 120.4]),
  room(BLOCK_A, 'robotics', 'Robotics lab', 4, [-44.4, -32.8, 134, 146], guess, yes, [-43.5, 140]),
  room(BLOCK_A, 'student-lounge', 'Student lounge', 4, [-59.7, -47.2, 135, 146], guess, yes, [-48, 140]),
  { ...room(BLOCK_A, 'terrace-garden', 'Terrace garden', 4, [-59.7, -32.8, 78.3, 88.3], guess, guess, [-45.8, 86.6]), outdoor: true },
  room(BLOCK_A, 'a-507', 'Classroom A 507', 5, [-44.4, -32.8, 134, 146], guess, yes, [-43.5, 136]),
  room(BLOCK_B, 'b-lobby', 'Block B lobby', 0, [-9.7, 11.8, 123.8, 132.1], guess, yes, [-8.6, 124.9]),
  room(BLOCK_B, 'auditorium', 'Auditorium', 0, [-9.7, 20.2, 132.3, 159.2], yes, yes, [9.4, 134.8], 2),
  room(BLOCK_B, 'library-landing', 'Library landing', 2, [-16.5, -10.1, 123.8, 134.3], yes, yes, [-15, 130]),
  room(BLOCK_B, 'library', 'Ashok Goel Library', 2, [-9.7, 20.2, 129.6, 159.2], yes, yes, [-7.6, 131.2], 2),
  { ...room(BLOCK_B, 'library-terrace', 'Library terrace', 2, [-16.5, -10.1, 134.8, 159.2], yes, yes, [-13, 136]), outdoor: true },
  room(BLOCK_C, 'c-reception', 'Block C reception', 0, [-5.4, 11.8, 97, 109.7], yes, yes, [5, 108]),
  room(BLOCK_C, 'orange-room', 'Orange pinboard room', 0, [-5.4, 8, 81.3, 93], guess, yes, [6.5, 91.5]),
  room(R1, 'r1-lobby', 'R1 lobby', 0, [-56.2, -50.3, 46.8, 55], guess, yes, [-55, 50]),
  room(R1, 'r1-room', 'R1 twin room', 3, [-48, -42.3, 40, 44], guess, yes, [-47, 42]),
  room(R1, 'r1-room-b', 'R1 twin room, beds in line', 3, [-48, -42.3, 36, 40], guess, yes, [-47, 38]),
  room(PUSHPA_DEVI, 'pushpa-devi', 'Pushpa Devi Dining Hall', 0, [-50, -35.3, 20, 65.7], yes, guess, [-37, 56]),
  room(PUSHPA_DEVI, 'podium-hall', 'Hall to the west road', 0, [-47, -37.1, -19.5, -1.8], guess, yes, [-38.3, -14.5]),
  room(OLD_HOSTEL, 'old-lobby', 'Old Hostel lobby', 0, [-55.2, -49.3, -137, -125.5], yes, yes, [-50.5, -131.25]),
  room(OLD_HOSTEL, 'old-room', 'Old Hostel twin room', 3, [-53.6, -49.3, -124, -120.4], guess, yes, [-53, -122.2]),
  room(OLD_HOSTEL, 'old-common', 'Old Hostel common area', 3, [-53.6, -49.3, -135, -128], guess, yes, [-53, -131.5]),
  room(NEW_HOSTEL, 'new-lobby', 'New Hostel lobby', 0, [-53, -43.8, -66, -55], guess, unknown, [-45, -60.5]),
  room(NEW_HOSTEL, 'new-room', 'New Hostel twin room', 3, [-49.6, -43.8, -54, -50], guess, unknown, [-49, -52]),
  room(ARENA, 'arena-lobby', 'Learners Arena lobby', 0, [64.6, 83.7, -40.5, -30.2], yes, yes, [66, -37]),
  room(ARENA, 'salon', 'Salon', 0, [73.6, 77.6, -44.7, -40.7], yes, yes, [75.6, -41.4]),
  room(ARENA, 'wellness', 'Wellness centre', 0, [64.6, 78, -29.8, -22.3], yes, yes, [68, -29]),
  room(ARENA, 'pool', 'Swimming pool', 0, [84, 107.2, -54.7, -22.3], yes, yes, [84.8, -37]),
  room(ARENA, 'arena-upper-lobby', 'First floor lobby', 1, [71.8, 83, -40.8, -32], yes, yes, [80.6, -36.4]),
  room(ARENA, 'sports-hall', 'Multi Purpose Hall, LA 101', 1, [83.2, 107.2, -54.7, -22.3], yes, yes, [84.6, -33.2], 2),
  room(ARENA, 'gym', 'Gymnasium', 1, [64.6, 77.5, -54.7, -41], yes, yes, [75.6, -42.2]),
  room(ARENA, 'lounge', 'Learners Lounge', 1, [64.6, 71.6, -40.8, -22.3], yes, yes, [70.6, -36.4]),
  room(ARENA, 'squash', 'Squash court', 1, [71.8, 78.1, -31.8, -22.3], yes, yes, [75, -30.8]),
]
export const roomById = (id: string): Room => {
  const r = ROOMS.find((x) => x.id === id)
  if (!r) throw new Error(`No room "${id}"`)
  return r
}

/** Halls and corridors that are nobody's destination, kept clear of rooms and stairs. Interior owners build them. */
export interface Passage extends Box2 { id: string; building: string; level: number }
const passage = (b: Building, id: string, level: number, x0: number, x1: number, z0: number, z1: number): Passage => ({ id, building: b.id, level, x0, x1, z0, z1 })
export const PASSAGES: Passage[] = [
  passage(BLOCK_A, 'a1-lift-lobby', 1, -52, -44.6, 128.2, 134.8),
  passage(BLOCK_A, 'a1-corridor', 1, -47, -44.6, 134.8, 147),
  passage(BLOCK_A, 'a3-corridor', 3, -47, -44.6, 108, 148.2),
  passage(BLOCK_A, 'a4-corridor', 4, -47, -44.6, 88.8, 148),
  passage(BLOCK_A, 'a5-corridor', 5, -47, -44.6, 108, 148),
  passage(BLOCK_B, 'b-gallery', 2, -9.7, 11.8, 123.8, 126.1),
  passage(BLOCK_B, 'b-upper-walk', 3, -9.7, 11.8, 123.8, 129.4),
  passage(BLOCK_C, 'c-corridor', 0, -5.4, 11.8, 93.2, 96.8),
  passage(R1, 'r1-corridor', 3, -50.3, -48, -21.7, 66.7),
  passage(PUSHPA_DEVI, 'podium-passage', 0, -56.2, -47.1, -4.1, -1.9),
  passage(ARENA, 'arena-stair-head', 1, 78.3, 83, -32, -28),
]

/** Doors and openings between two spaces indoors. `p` and `side` as in a building's own doors. */
export interface InnerDoor {
  id: string; building: string; level: number; p: P3; side: Side; width: number; height: number
  /** Rooms or passages on either side; `core:<building>` and `core2:<building>` name a lift and stair. */
  joins: [string, string]
  /** `open` has no leaves, `door` can be walked through, `shut` stays closed. */
  kind: 'open' | 'door' | 'shut'
}
const way = (b: Building, id: string, level: number, x: number, z: number, side: Side, width: number, height: number, joins: [string, string], kind: InnerDoor['kind'] = 'door'): InnerDoor =>
  ({ id, building: b.id, level, p: [x, floorY(b, level), z], side, width, height, joins, kind })
export const INNER_DOORS: InnerDoor[] = [
  way(BLOCK_A, 'mess-way', 0, -45.8, 110, 'n', 2, 2.4, ['a-lobby', 'a-mess-corridor'], 'open'),
  way(BLOCK_A, 'mess-push', 0, -45.8, 100, 'n', 1.8, 2.3, ['a-mess-corridor', 'mess']),
  way(BLOCK_A, 'a1-in', 1, -48.3, 128.1, 'n', 6, 2.8, ['a1-lift-lobby', 'a1-gallery'], 'open'),
  way(BLOCK_A, 'a1-failures', 1, -45.8, 108.1, 'n', 2.2, 2.6, ['a1-gallery', 'a-corridor'], 'open'),
  way(BLOCK_A, 'a1-mezzanine', 1, -45.8, 100, 'n', 1.8, 2.3, ['a-corridor', 'mess'], 'shut'),
  way(BLOCK_A, 'a103', 1, -47.1, 136.8, 'w', 1.3, 2.3, ['a1-corridor', 'red-classroom']),
  way(BLOCK_A, 'a314', 3, -44.5, 146.5, 'e', 1.8, 2.3, ['a3-corridor', 'mini-auditorium']),
  way(BLOCK_A, 'a409', 4, -44.5, 120.4, 'e', 1.3, 2.3, ['a4-corridor', 'data-classroom']),
  way(BLOCK_A, 'a507', 5, -44.5, 136, 'e', 1.3, 2.3, ['a5-corridor', 'a-507']),
  way(BLOCK_B, 'auditorium-north', 0, 5.5, 132.2, 's', 1.8, 2.4, ['b-lobby', 'auditorium']),
  way(BLOCK_B, 'landing-gallery', 2, -9.9, 126.6, 'e', 5.4, 2.9, ['library-landing', 'b-gallery'], 'open'),
  way(BLOCK_B, 'library-doors', 2, -9.9, 131.1, 'e', 2, 2.6, ['library-landing', 'library']),
  way(BLOCK_B, 'library-doors-shut', 2, -9.9, 133.3, 'e', 1.8, 2.6, ['library-landing', 'library'], 'shut'),
  way(BLOCK_C, 'frosted-doors', 0, -3.6, 96.9, 'n', 1.8, 2.4, ['c-reception', 'c-corridor']),
  way(BLOCK_C, 'orange-door', 0, 6.5, 93.1, 'n', 1.8, 2.3, ['c-corridor', 'orange-room']),
  way(R1, 'r1-stair-ground', 0, -52.6, 46.65, 'n', 2.4, 2.4, ['r1-lobby', 'core:tower-w2'], 'open'),
  way(R1, 'r1-stair-3', 3, -50.3, 45.35, 'e', 1.6, 2.3, ['core:tower-w2', 'r1-corridor']),
  way(R1, 'r1-room-door', 3, -48, 42, 'e', 1.1, 2.1, ['r1-corridor', 'r1-room']),
  way(R1, 'r1-room-b-door', 3, -48, 38, 'e', 1.1, 2.1, ['r1-corridor', 'r1-room-b']),
  way(PUSHPA_DEVI, 'podium-through', 0, -47.05, -3, 'w', 1.8, 2.4, ['podium-hall', 'podium-passage'], 'open'),
  way(ARENA, 'salon-door', 0, 75.6, -40.6, 'n', 1.2, 2.3, ['arena-lobby', 'salon']),
  way(ARENA, 'wellness-in', 0, 68, -30, 's', 1.2, 2.3, ['arena-lobby', 'wellness']),
  way(ARENA, 'wellness-out', 0, 76, -30, 's', 1.2, 2.3, ['arena-lobby', 'wellness']),
  way(ARENA, 'pool-doors', 0, 83.85, -37, 'e', 3, 2.5, ['arena-lobby', 'pool']),
  way(ARENA, 'arena-lift-0', 0, 80.4, -40.8, 'n', 5, 2.6, ['arena-lobby', 'core2:sports-block'], 'open'),
  way(ARENA, 'arena-lift-1', 1, 80.4, -40.9, 'n', 5, 2.6, ['arena-upper-lobby', 'core2:sports-block'], 'open'),
  way(ARENA, 'arena-stair-1', 1, 80.6, -32, 's', 4.5, 2.6, ['arena-upper-lobby', 'arena-stair-head'], 'open'),
  way(ARENA, 'lounge-way', 1, 71.7, -36.4, 'w', 3, 2.6, ['arena-upper-lobby', 'lounge']),
  way(ARENA, 'gym-door', 1, 75.6, -40.9, 'n', 1.8, 2.4, ['arena-upper-lobby', 'gym']),
  way(ARENA, 'squash-door', 1, 75, -31.9, 's', 1.1, 2.2, ['arena-upper-lobby', 'squash']),
  way(ARENA, 'hall-doors', 1, 83.1, -33.2, 'e', 1.8, 2.4, ['arena-upper-lobby', 'sports-hall']),
]

/**
 * Every flight that is new or moved. The box is its footprint, `climbs` the way you walk going up, and `steps` counts
 * risers: like `stairs()` in the kit, a flight is `steps * tread` long and its last tread is level with the arrival.
 */
export interface Flight extends Box2 { id: string; building: string; climbs: Side; y0: number; y1: number; steps: number; tread: number }
const flight = (b: Building, id: string, climbs: Side, r: [number, number, number, number], y0: number, y1: number, steps: number, tread: number): Flight =>
  ({ id, building: b.id, climbs, x0: r[0], x1: r[1], z0: r[2], z1: r[3], y0, y1, steps, tread })
const [B0, B1, B2] = [0, 1, 2].map((l) => floorY(BLOCK_B, l)), [L0, LM, L1] = [0, 0.5, 1].map((l) => floorY(ARENA, l))
export const FLIGHTS: Flight[] = [
  // Block B's red-barred stair: east up to a closed first floor, turn, west up to the library landing.
  flight(BLOCK_B, 'b-red-1', 'e', [-8.1, -1.2, 126.1, 127.7], B0, B1, 23, 0.3),
  flight(BLOCK_B, 'b-red-2', 'w', [-8.1, -1.2, 127.8, 129.4], B1, B2, 23, 0.3),
  // From the passage up to the auditorium's cross aisle, 0.9 above the front floor.
  flight(BLOCK_B, 'auditorium-steps', 'e', [-8.7, -6.78, 135.1, 136.9], B0, B0 + 0.9, 6, 0.32),
  ...[0, 1, 2].flatMap((l) => {
    const y = floorY(R1, l), half = R1.storey / 2
    return [
      flight(R1, `r1-${l}a`, 'n', [-56.2, -54.71, 41.3, 44.3], y, y + half, 10, 0.3),
      flight(R1, `r1-${l}b`, 's', [-54.59, -53.1, 41.3, 44.3], y + half, y + half * 2, 10, 0.3),
    ]
  }),
  flight(ARENA, 'arena-south-a', 's', [78.25, 80.5, -27.95, -23.75], L0, LM, 14, 0.3),
  flight(ARENA, 'arena-south-b', 'n', [80.75, 83, -27.95, -23.75], LM, L1, 14, 0.3),
  flight(ARENA, 'arena-north-a', 'n', [80.2, 81.54, -45.4, -41.2], L0, LM, 14, 0.3),
  flight(ARENA, 'arena-north-b', 's', [81.66, 83, -45.4, -41.2], LM, L1, 14, 0.3),
  flight(ARENA, 'pool-steps', 'w', [POOL.steps.x0, POOL.steps.x1, -40, -34], POOL.deck, L0, POOL.risers, POOL.steps.tread),
]
/**
 * The mini auditorium is entered at its top row and walked down, so its floor sinks below level 3: level behind
 * `top`, then `rows` steps down going north, and level again from `front` to the screen wall. The rooms below lose
 * that height: their ceiling there follows the steps, `slab` below them.
 */
export const SUNK = { room: 'mini-auditorium', rows: 8, step: 0.15, top: 145.6, front: 137.6, depth: 1.2, slab: 0.2 } as const

const N = 0, E = -Math.PI / 2, W = Math.PI / 2
/** Outdoor stops for the map, fast travel and the tour. Heading 0 looks north and grows anticlockwise, so west is +PI/2. */
export const PLACES: Place[] = [
  { id: 'main-gate', name: 'Gate 2', kind: 'gate', spawn: [46.5, BASE, 174], heading: N, confidence: 'confirmed', blurb: 'The gate for everyday visits. The fountain is just inside, on the left.' },
  { id: 'forecourt', name: 'Forecourt and Miyawaki Forest', kind: 'open', spawn: [47, BASE, 117.5], heading: W, confidence: 'confirmed', blurb: 'A pocket forest planted by the community, facing the academic blocks.' },
  { id: 'court', name: 'Inner court', kind: 'open', spawn: [-12, BASE, 117], heading: W, confidence: 'confirmed', blurb: 'The paved heart of campus, between Blocks A, B and C.' },
  { id: 'lawn', name: 'Neem tree lawn', kind: 'open', spawn: [30, BASE, 40], heading: W, confidence: 'inferred', blurb: 'The big lawn in front of R1, where fests happen.' },
  { id: 'r1', name: 'R1', kind: 'hostel', spawn: [-60, BASE, 50], heading: E, confidence: 'inferred', blurb: 'The hostel over Pushpa Devi Dining Hall. Its door is on the west road, under the sign RESIDENCY-1.' },
  { id: 'pushpa-devi', name: 'Pushpa Devi Dining Hall', kind: 'food', spawn: [-31, BASE, 56], heading: W, confidence: 'confirmed', blurb: 'One of two places to eat.' },
  { id: 'new-hostel', name: 'New Hostel', kind: 'hostel', spawn: [-39, BASE, -60.5], heading: W, confidence: 'inferred', blurb: 'The newest hostel. Its rooms here are a best guess.' },
  { id: 'old-hostel', name: 'Old Hostel', kind: 'hostel', spawn: [-44, BASE, -131.25], heading: W, confidence: 'inferred', blurb: 'The ten-storey tower at the far north end.' },
  { id: 'courts', name: 'Tennis and basketball courts', kind: 'sport', spawn: [56, BASE, 14], heading: E, confidence: 'confirmed', blurb: 'Floodlit courts beside the main drive.' },
  { id: 'arena', name: 'Learners Arena', kind: 'sport', spawn: [59, BASE, -37], heading: E, confidence: 'confirmed', blurb: 'Pool, badminton, gym and lounge under one roof.' },
  { id: 'chai-adda', name: 'Chai Adda', kind: 'food', spawn: [66, BASE, -50], heading: E, confidence: 'inferred', blurb: 'Tea, parathas and momos beside the Tuck Shop.' },
  { id: 'football', name: 'Football ground', kind: 'sport', spawn: [0, BASE, -106], heading: N, confidence: 'inferred', blurb: 'In front of the Old Hostel.' },
]

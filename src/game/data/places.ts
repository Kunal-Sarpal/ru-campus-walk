import type { P3, Place } from '../../types'
import { ARENA, BASE, BLOCK_A, BLOCK_B, BLOCK_C, BUILDINGS, NEW_HOSTEL, OLD_HOSTEL, PUSHPA_DEVI, R1, floorY, type Building } from '../../world/buildings'
import { useLift } from '../../world/lift'
import { PASSAGES, PLACES, ROOMS, roomById, type Room } from '../../world/rooms'
import { COURT_RECTS, COURT_TREADS, COURT_Y, COVERED_RECTS, NEEM, RAMP, type Rect } from '../../world/site/data'

/** A target in the world. `room` lets the guide lead through the right door and lift. */
export interface Spot { p: P3; name: string; room?: string; radius?: number }

export type HostelId = 'r1' | 'new' | 'old'
export interface HostelInfo { id: HostelId; name: string; building: Building; lobby: string; room: string; laundry: [number, number]; counter: number; note: string }
/** `laundry` is where you stand at the counter, `counter` how far the whole corner is turned from facing north. */
export const HOSTELS: Record<HostelId, HostelInfo> = {
  r1: { id: 'r1', name: 'R1', building: R1, lobby: 'r1-lobby', room: 'r1-room', laundry: [-53.28, 53.45], counter: Math.PI / 2, note: 'Closest to class. You live right above lunch. The door is on the west road, under the sign RESIDENCY-1.' },
  new: { id: 'new', name: 'New Hostel', building: NEW_HOSTEL, lobby: 'new-lobby', room: 'new-room', laundry: [-48.4, -58], counter: 0, note: 'In the middle. Arena on one side, mess on the other.' },
  old: { id: 'old', name: 'Old Hostel', building: OLD_HOSTEL, lobby: 'old-lobby', room: 'old-room', laundry: [-51.9, -128.5], counter: 0, note: 'Far north, beside the football ground. Best sunsets.' },
}

const within = (r: Rect, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1
const PAVED = Object.values(COURT_RECTS)
/** Height of open ground: lawn and roads at 0, the paved court a little higher, and the ways between them. */
export function groundY(x: number, z: number): number {
  for (const r of COVERED_RECTS) if (within(r, x, z)) return BASE
  for (const r of PAVED) if (within(r, x, z)) return COURT_Y
  if (within(RAMP, x, z)) return (COURT_Y * (z - RAMP.z0)) / (RAMP.z1 - RAMP.z0)
  for (const t of COURT_TREADS) if (within(t, x, z)) return t.y
  return 0
}
const outdoors = (name: string, x: number, z: number, radius?: number): Spot => ({ name, p: [x, groundY(x, z), z], radius })
const inRoom = (id: string, name: string, x: number, z: number, radius?: number): Spot => {
  const r = roomById(id)
  return { name, room: id, radius, p: [x, r.spawn[1], z] }
}

const CUSTOM: Record<string, Spot> = {
  fountain: outdoors('Fountain', 46.6, 150.5, 8),
  canopy: outdoors('Steel canopy', 27.5, 117.4),
  neem: outdoors('Neem tree', NEEM[0] + 0.2, NEEM[1] - 6.4),
  clans: outdoors('Clan corner', 12, 39.4),
  forest: outdoors('Miyawaki Forest', 45.4, 115, 8),
  bed: outdoors('Miyawaki Forest', 43.1, 114.4),
  tap: outdoors('Water tap', 43.4, 129.6),
  sutras: { ...inRoom('library', 'The fourteen sounds', 2.4, 140.9), radius: 3.4 },
  stairTop: { name: 'Top of the hung stair', room: 'library', radius: 6, p: [-7.2, floorY(BLOCK_B, 3), 137.6] },
}

export const PLACE_IDS = new Set(PLACES.map((p) => p.id))

/** Everything a quest can point at. `hostel` picks the player's own building. */
export function spotOf(ref: string, hostel: HostelId): Spot {
  const [kind, id] = ref.split(':') as [string, string]
  if (kind === 'place') {
    const p = PLACES.find((q) => q.id === id)
    if (p) return { p: p.spawn, name: p.name }
  } else if (kind === 'room') {
    const r = roomById(id)
    return { p: r.spawn, name: r.name, room: r.id }
  } else if (kind === 'hostel') {
    const h = HOSTELS[hostel]
    if (id === 'room') { const r = roomById(h.room); return { p: r.spawn, name: `Your room, ${h.name}`, room: r.id } }
    if (id === 'laundry') return inRoom(h.lobby, `Laundry counter, ${h.name}`, ...h.laundry)
    const r = roomById(h.lobby)
    return { p: r.spawn, name: r.name, room: r.id }
  } else if (CUSTOM[id]) return CUSTOM[id]
  throw new Error(`No spot "${ref}"`)
}
export const CUSTOM_IDS = Object.keys(CUSTOM)

const buildingOf = (room: Room): Building => BUILDINGS.find((b) => b.id === room.building)!
const LOOSE = 0.6
export function buildingAt(x: number, y: number, z: number): Building | null {
  for (const b of BUILDINGS) {
    if (x < b.rect.x0 - LOOSE || x > b.rect.x1 + LOOSE || z < b.rect.z0 - LOOSE || z > b.rect.z1 + LOOSE || y > b.height) continue
    if (b.voids.some((v) => within(v, x, z) && v.levels.some((l) => Math.abs(floorY(b, l) - y) < 2))) return null
    return b
  }
  return null
}
/** The building someone is in, counting its open-air rooms: the terraces belong to it though they have no roof. */
const homeOf = (x: number, y: number, z: number): Building | null => {
  const b = buildingAt(x, y, z)
  if (b) return b
  const r = ROOMS.find((o) => o.outdoor && within(o, x, z) && Math.abs(o.spawn[1] - y) < 2)
  return r ? buildingOf(r) : null
}
export const levelAt = (b: Building, y: number) => Math.max(0, Math.round((y - BASE) / b.storey))

/** Rooms best entered by a door that is not their building's first. */
const DOOR_FOR: Record<string, string> = {
  mess: 'a-mess', 'podium-hall': 'pd-north', library: 'b-passage', 'library-landing': 'b-passage', 'library-terrace': 'b-passage', 'b-lobby': 'b-passage',
}

const UNDER_R1: readonly Rect[] = [roomById('pushpa-devi'), roomById('podium-hall'), PASSAGES.find((p) => p.id === 'podium-passage')!]

export interface Lead { p: P3; note: string }
const lead: Lead = { p: [0, 0, 0], note: '' }
const to = (p: Readonly<P3>, note: string): Lead => {
  lead.p[0] = p[0]; lead.p[1] = p[1]; lead.p[2] = p[2]
  lead.note = note
  return lead
}
const core: P3 = [0, 0, 0]

/**
 * Where to walk next to reach a spot: its building's door, then the lift or stairs, then the spot itself. Works from
 * contract numbers alone, so it holds before the building has loaded. Returns one shared object; copy it to keep it.
 */
export function leadTo(spot: Spot, x: number, y: number, z: number): Lead {
  if (!spot.room) {
    // Coming out of an upper floor, the way starts at the lift.
    const here = homeOf(x, y, z)
    if (here && levelAt(here, y) > 0) return toCore(here, y, 'Take the lift down')
    return to(spot.p, '')
  }
  const room = roomById(spot.room), b = buildingOf(room), level = levelAt(b, spot.p[1])
  const here = homeOf(x, y, z)
  // The mess opens onto the court and onto reception; either way in is fine. The podium's halls reach under R1.
  // At ground level most of what R1 covers is the podium, which has no way up into the hostel.
  const under = b === R1 && y < 3 && UNDER_R1.some((r) => within(r, x, z))
  const inside = (here?.id === b.id && !under) || (b === PUSHPA_DEVI && x > room.x0 && x < room.x1 && z > room.z0 && z < room.z1 && y < 3)
  if (!inside) {
    if (here && levelAt(here, y) > 0) return toCore(here, y, 'Take the lift down')
    const door = b.doors.find((d) => d.id === (DOOR_FOR[spot.room!] ?? b.doors[0].id))!
    const out = 1.2, dx = door.side === 'e' ? out : door.side === 'w' ? -out : 0, dz = door.side === 's' ? out : door.side === 'n' ? -out : 0
    core[0] = door.p[0] + dx; core[1] = door.p[1]; core[2] = door.p[2] + dz
    return to(core, `Go in: ${b.name}`)
  }
  const mine = levelAt(b, y)
  if (mine === level || (room.tall > 1 && Math.abs(spot.p[1] - y) < 2)) return to(spot.p, '')
  return toCore(b, y, level ? `Take the lift to level ${level}` : 'Take the lift down')
}
/** Where lift doors are until a building has loaded and registered its own stops. */
export const LIFTS: Record<string, [number, number]> = {
  [BLOCK_A.id]: [-53.1, 131.4], [BLOCK_B.id]: [14, 126.3], [BLOCK_C.id]: [13.5, 103.8], [ARENA.id]: [79, -40.3],
  [R1.id]: [-51.65, 45.35], [OLD_HOSTEL.id]: [-54.5, -134.6], [NEW_HOSTEL.id]: [-52.3, -63.6],
}
function toCore(b: Building, y: number, note: string): Lead {
  const level = levelAt(b, y), live = useLift.getState().stops[b.id]?.find((s) => s.level === level)?.spawn
  core[0] = live ? live[0] : LIFTS[b.id][0]
  core[1] = floorY(b, level)
  core[2] = live ? live[2] : LIFTS[b.id][1]
  return to(core, note)
}

/**
 * Where fast travel sets people down inside a room, and which way they look: far enough in for the camera to stand in
 * the room behind them, facing what the room is about. The contract's spawns are doorways, which would leave the
 * camera out in the corridor. [x, z, heading in sixteenths of a turn, anticlockwise from north]
 */
const ARRIVE: Record<string, [number, number, number]> = {
  'a-lobby': [-44.6, 119, 4], 'a-mess-corridor': [-45.9, 105.6, 0], mess: [-37.2, 95.4, 3], 'a1-gallery': [-43, 121.5, 1], 'a-corridor': [-45.8, 105.1, 0], 'red-classroom': [-50.1, 136.6, 6],
  'design-lobby': [-37.4, 130, 4], 'print-studio': [-39.9, 122.5, 13], 'live-art': [-36.7, 109.3, 6], ceramics: [-51.2, 123.7, 3], textiles: [-50.4, 137.1, 5], 'media-lab': [-41.5, 136.9, 11],
  'mini-auditorium': [-33.8, 145.1, 1], psychology: [-42.3, 118.1, 15], 'data-classroom': [-41.3, 119.6, 13], robotics: [-41.8, 138.6, 10], 'student-lounge': [-56.8, 143.1, 14],
  'terrace-garden': [-49.5, 84.4, 14], 'a-507': [-41.3, 135.6, 11], 'b-lobby': [-6.6, 124.4, 12], auditorium: [9.4, 137.5, 5], 'library-landing': [-14.9, 126.9, 9], library: [-6.4, 131.4, 10],
  'library-terrace': [-13, 138.4, 8], 'c-reception': [5.2, 105, 1], 'orange-room': [4.9, 89.6, 2], 'r1-lobby': [-54.2, 51.9, 14], 'r1-room': [-44.6, 41.8, 12], 'r1-room-b': [-44.9, 38.6, 12],
  'pushpa-devi': [-38.2, 57, 1], 'podium-hall': [-40.5, -13.5, 6], 'old-lobby': [-50.7, -132.5, 10], 'old-room': [-50.3, -122.3, 13], 'old-common': [-52.3, -131.7, 6], 'new-lobby': [-47.6, -60.5, 4],
  'new-room': [-45.5, -52.3, 12], 'arena-lobby': [69, -37, 12], salon: [75.7, -42.6, 2], wellness: [67.7, -29.2, 12], pool: [84.8, -37, 12], 'arena-upper-lobby': [78.4, -38.7, 6],
  'sports-hall': [87.3, -37.8, 12], gym: [74.6, -43.5, 2], lounge: [69.4, -37.4, 7], squash: [74.9, -28.7, 7], 'chai-adda': [67.9, -48.2, 11],
}
/** Position and heading to arrive at: the table's, or what the contract gives. */
const arrive = (id: string, spawn: P3, heading: number) => {
  const at = ARRIVE[id]
  return at ? { p: [at[0], spawn[1], at[1]] as P3, heading: (at[2] * Math.PI) / 8 } : { p: spawn, heading }
}

/** Whether a place or room is only a best guess, and must say so wherever it is named. */
export const unsure = (s: Room | Place) => ('confidence' in s ? s.confidence !== 'confirmed' : s.placement !== 'confirmed' || s.look !== 'confirmed')

/** Places and rooms for the map and fast travel, one list. */
export interface Travel { id: string; name: string; p: P3; heading: number; level: number; building: string | null; guess: boolean; blurb: string; kind: string }
/** Rooms known a little, though not well enough to be sure. */
const SEEN: Record<string, string> = {
  'pushpa-devi': 'Based on student videos. Which hall they show, and where some things stand, is a best guess.',
  'terrace-garden': 'Known from a floor sign. How it looks here is a guess.',
}
export const TRAVEL: readonly Travel[] = [
  ...PLACES.map((p): Travel => ({ id: p.id, name: p.name, ...arrive(p.id, p.spawn, p.heading), level: 0, building: null, guess: unsure(p), blurb: p.blurb, kind: p.kind })),
  ...ROOMS_LIST(),
]
function ROOMS_LIST(): Travel[] {
  return ROOMS.map((r) => {
    const b = buildingOf(r), dx = (r.x0 + r.x1) / 2 - r.spawn[0], dz = (r.z0 + r.z1) / 2 - r.spawn[2]
    const guess = unsure(r)
    return {
      id: `room:${r.id}`, name: r.name, ...arrive(r.id, r.spawn, Math.atan2(-dx, -dz)), level: r.level, building: b.id, guess, kind: 'room',
      blurb: SEEN[r.id] ?? (r.look !== 'confirmed' ? 'No photo of the inside exists, so this room is a guess.' : r.placement !== 'confirmed' ? 'The room is real. Where it sits in the building is a guess.' : 'Seen in public photos or video.'),
    }
  })
}

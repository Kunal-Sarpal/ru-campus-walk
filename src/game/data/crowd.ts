import type { PlaceKind } from '../../env'
import { BASE } from '../../world/buildings'
import { roomById } from '../../world/rooms'
import type { P2, P3 } from '../../types'
import type { CHATTER, Clip } from './npcs'
import { groundY } from './places'

/** Walking lines, checked against the grounds' colliders in tests/game.world.test.ts. */
export interface Route { id: string; path: P2[]; walkers: number; speed: number; kind: PlaceKind; run?: boolean; loop?: boolean }
export const ROUTES: readonly Route[] = [
  { id: 'arrival', kind: 'gate', walkers: 4, speed: 1.3, path: [[45.6, 172], [46, 158], [45.2, 144], [44.6, 132], [41, 130.8], [34, 121.6], [28, 117.8], [8, 116.4], [-8, 113.6], [-23.4, 112.2], [-33, 118], [-36, 119]] },
  { id: 'to-mess', kind: 'food', walkers: 6, speed: 1.25, path: [[6, 114.4], [-8, 112.6], [-22.8, 111.8], [-23.8, 104], [-24, 97.4], [-30.6, 96.4]] },
  { id: 'north-path', kind: 'open', walkers: 5, speed: 1.3, path: [[48, 73], [15, 73], [-14, 72.4], [-28, 72], [-32.4, 66], [-32.6, 30], [-32.6, -17]] },
  { id: 'hostels', kind: 'hostel', walkers: 5, speed: 1.35, path: [[-32.6, 24], [-32.6, -23.6], [-39.9, -29.6], [-39.9, -94], [-42, -100], [-42, -131], [-42, -158]] },
  { id: 'drive', kind: 'open', walkers: 5, speed: 1.4, path: [[48.4, 146], [48.4, 95], [49.8, 80], [52.2, 66], [52, 58], [51.3, 0], [52.3, -17], [53.2, -36]] },
  { id: 'arena-walk', kind: 'sport', walkers: 4, speed: 1.35, path: [[-25, -20], [0, -19], [30, -19], [50, -19], [54.4, -30], [55, -46], [60.6, -49.6]] },
  { id: 'south-entry', kind: 'academic', walkers: 4, speed: 1.3, path: [[-25, 161], [-25, 140], [-25, 133], [-22.4, 128], [-22.2, 118.6], [-22.2, 112.4], [-22.2, 101.6], [-28.5, 92], [-28.5, 87], [-28.5, 79], [-28, 73.4]] },
  { id: 'west-road', kind: 'hostel', walkers: 4, speed: 1.35, path: [[-65.2, 158], [-65.2, 60], [-65.2, -20], [-65, -95], [-65.4, -158]] },
  { id: 'jog', kind: 'sport', walkers: 4, speed: 3, run: true, loop: true, path: [[51.6, 68], [51.8, 20], [52, -14], [47, -18.4], [0, -18.4], [-25, -19.4], [-31.4, -14], [-31.6, 20], [-31.6, 64], [-27, 71.4], [15, 72.4], [47, 72.8]] },
]

/** People who stay put. `threshold` against the crowd level decides who is there. */
export interface Post { p: P3; heading: number; clip: Clip; kind: PlaceKind; talk: keyof typeof CHATTER }
const N = 0, E = -Math.PI / 2, S = Math.PI, W = Math.PI / 2
const g = (x: number, z: number): P3 => [x, groundY(x, z), z]
/** Two or three people facing one another. */
const chat = (x: number, z: number, kind: PlaceKind, talk: keyof typeof CHATTER, n = 3, turn = 0.4): Post[] =>
  Array.from({ length: n }, (_, i) => {
    const a = turn + (i / n) * Math.PI * 2, r = 0.62
    return { p: g(x + Math.sin(a) * r, z + Math.cos(a) * r), heading: a, clip: i === 0 ? 'talk' : i === 1 ? 'idle' : 'phone', kind, talk } satisfies Post
  })
/** A chair at `floor`, with the sitter's hips over the seat. */
const seat = ([x, y, z, heading]: readonly number[], clip: Clip, kind: PlaceKind, talk: keyof typeof CHATTER, lift = 0.04): Post => ({ p: [x, y + lift, z], heading, clip, kind, talk })

/** Fest nights only: loose rows in front of the stage, facing it, and people at the stalls under the striped canopy. */
export const FEST_POSTS: readonly Post[] = [
  ...Array.from({ length: 26 }, (_, i): Post => {
    const row = Math.floor(i / 7), across = i % 7, x = -12 + (across - 3) * 1.75 + Math.sin(i * 2.4) * 0.45 + (row % 2) * 0.7, z = -78.5 + row * 2.1 + Math.cos(i * 1.7) * 0.4
    return { p: g(x, z), heading: Math.atan2(x + 12, z + 88) * 0.8, clip: i % 3 === 1 ? 'idle' : i % 7 === 3 ? 'phone' : 'cheer', kind: 'open', talk: 'fest' }
  }),
  ...chat(-3.4, -67, 'open', 'fest'), ...chat(9.6, 51.6, 'open', 'fest', 3, 1), ...chat(20.2, 58.4, 'open', 'fest', 3, 2),
  { p: g(7.6, 54.6), heading: W, clip: 'talk', kind: 'open', talk: 'fest' }, { p: g(22.4, 50.4), heading: E, clip: 'phone', kind: 'open', talk: 'fest' }, { p: g(7.6, 58.8), heading: W, clip: 'idle', kind: 'open', talk: 'fest' },
]

/** Real chair positions in the Block A mess: x, floor, z, facing. Seats the player can use are left free. */
export const MESS_SEATS: readonly (readonly number[])[] = [
  [-48.69, 0.15, 88.53, 3.18], [-48.7, 0.15, 89.58, -0.04], [-45.71, 0.15, 89.56, 0.01], [-45.7, 0.15, 88.54, 3.18], [-45.69, 0.15, 92.24, -0.04],
  [-45.68, 0.15, 91.17, 3.1], [-39.69, 0.15, 92.23, 0.07], [-39.69, 0.15, 91.17, 3.07], [-40.29, 0.15, 83.23, 3.11], [-40.29, 0.15, 84.26, 0.03],
  [-41.49, 0.15, 83.22, 3.2], [-41.51, 0.15, 84.47, -0.33], [-42.11, 0.15, 85.9, 3.2], [-42.1, 0.15, 86.95, 0.02], [-43.89, 0.15, 87.12, 0.11],
  [-43.9, 0.15, 88.52, 3.16], [-45.69, 0.15, 80.56, 3.18], [-45.69, 0.15, 81.6, -0.05], [-40.3, 0.15, 89.77, 0], [-40.31, 0.15, 88.52, 3.2],
]
export const DINING_SEATS: readonly (readonly number[])[] = [
  [-45.48, 0.15, 23.96, 0], [-38.73, 0.15, 22.84, 3.14], [-46.22, 0.15, 25.86, 0], [-43.98, 0.15, 24.74, 3.14], [-46.22, 0.15, 27.76, 0],
  [-37.23, 0.15, 26.64, 3.14], [-46.22, 0.15, 29.66, 0], [-39.47, 0.15, 29.66, 0], [-43.98, 0.15, 31.56, 0], [-45.48, 0.15, 35.36, 0],
  [-39.47, 0.15, 35.36, 0], [-44.72, 0.15, 37.26, 0], [-43.98, 0.15, 38.04, 3.14], [-45.48, 0.15, 39.94, 3.14], [-37.97, 0.15, 39.94, 3.14],
  [-37.97, 0.15, 41.84, 3.14],
]
export const LIBRARY_SEATS: readonly (readonly number[])[] = [
  [-4.55, 7.95, 154.52, 3.14], [5.28, 7.95, 144.48, 3.14], [-7.6, 7.95, 148.52, 0], [-5.2, 7.95, 143.08, 3.14], [17.28, 7.95, 157.69, 0],
  [-2.8, 7.95, 144.92, 0], [-4.4, 7.95, 144.92, 0], [-1.35, 7.95, 157.22, 3.14], [-4.55, 7.95, 155.88, 0], [1.2, 7.95, 146.68, 3.14],
  [-8.7, 7.95, 135.82, 3.14], [-8.7, 7.95, 137.18, 0], [-4.4, 7.95, 146.68, 3.14], [-7.85, 7.95, 157.22, 3.14],
]
export const CLASS_SEATS: readonly (readonly number[])[] = [
  [-58.67, 4.2, 139.62, 0], [-57.71, 4.2, 139.62, 0], [-51.26, 4.2, 139.62, 0], [-49.34, 4.2, 139.62, 0], [-57.71, 4.35, 140.82, 0],
  [-55.79, 4.35, 140.82, 0], [-50.3, 4.35, 140.82, 0], [-58.67, 4.5, 142.02, 0], [-55.79, 4.5, 142.02, 0], [-51.26, 4.5, 142.02, 0],
  [-48.38, 4.5, 142.02, 0], [-56.75, 4.65, 143.22, 0], [-52.22, 4.65, 143.22, 0], [-57.71, 4.8, 144.42, 0], [-54.83, 4.8, 144.42, 0],
  [-49.34, 4.8, 144.42, 0], [-56.75, 4.95, 145.62, 0], [-50.3, 4.95, 145.62, 0],
]

const lounge = roomById('student-lounge').spawn, hall = roomById('sports-hall').spawn, design = roomById('design-lobby').spawn
export const POSTS: readonly Post[] = [
  ...chat(-27.9, 113.6, 'academic', 'walk'), ...chat(-14.4, 108, 'academic', 'walk', 2), ...chat(-26.4, 95.6, 'food', 'walk', 3, 1.2),
  ...chat(41.4, 135, 'gate', 'walk', 2), ...chat(-17.6, 40, 'open', 'chill', 3, 2), ...chat(-30.2, 50, 'food', 'walk', 2), ...chat(20, 116.6, 'academic', 'walk', 2, 1),
  ...chat(-40, -56, 'hostel', 'walk', 2), ...chat(-39.2, -128, 'hostel', 'walk', 3), ...chat(-37.6, -32, 'hostel', 'walk', 2), ...chat(60, -33, 'sport', 'sport', 2),
  // On the lawn, sitting on the grass.
  { p: g(18.2, 33), heading: E, clip: 'ground', kind: 'open', talk: 'chill' }, { p: g(19.7, 32.4), heading: W, clip: 'ground', kind: 'open', talk: 'chill' }, { p: g(18.9, 31.4), heading: S, clip: 'ground', kind: 'open', talk: 'chill' },
  { p: g(-6, 50), heading: S, clip: 'ground', kind: 'open', talk: 'chill' }, { p: g(-5, 51.4), heading: N, clip: 'ground', kind: 'open', talk: 'chill' },
  { p: g(32, 52), heading: W, clip: 'read', kind: 'open', talk: 'chill' },
  // Courts and hall.
  { p: g(87, -1.5), heading: N, clip: 'shoot', kind: 'sport', talk: 'sport' }, { p: g(85.2, -3), heading: E, clip: 'cheer', kind: 'sport', talk: 'sport' }, { p: g(88.8, -4), heading: W, clip: 'idle', kind: 'sport', talk: 'sport' },
  { p: g(87.4, 12), heading: S, clip: 'shoot', kind: 'sport', talk: 'sport' }, { p: g(86.65, 47), heading: N, clip: 'cheer', kind: 'sport', talk: 'sport' }, { p: g(86.2, 30), heading: S, clip: 'idle', kind: 'sport', talk: 'sport' },
  { p: g(80, 151), heading: N, clip: 'cheer', kind: 'sport', talk: 'sport' }, { p: g(81.6, 142.4), heading: S, clip: 'idle', kind: 'sport', talk: 'sport' },
  { p: [hall[0] + 1, hall[1], hall[2] + 1.2], heading: E, clip: 'cheer', kind: 'sport', talk: 'sport' },
  // Block A upstairs.
  { p: [design[0] - 3, design[1], design[2] - 1.6], heading: S, clip: 'talk', kind: 'academic', talk: 'walk' }, { p: [design[0] - 3, design[1], design[2] + 0.1], heading: N, clip: 'idle', kind: 'academic', talk: 'walk' },
  { p: [lounge[0] + 0.2, lounge[1], lounge[2] + 1.6], heading: N, clip: 'phone', kind: 'academic', talk: 'chill' },
  // Chai Adda queue.
  { p: [70.3, BASE, -47.7], heading: -2.4, clip: 'phone', kind: 'food', talk: 'chai' }, { p: [69.5, BASE, -48.3], heading: -2.2, clip: 'idle', kind: 'food', talk: 'chai' },
  ...MESS_SEATS.map((s, i) => seat(s, i % 5 === 2 ? 'sit' : 'eat', 'food', 'eat')),
  ...DINING_SEATS.map((s, i) => seat(s, i % 4 === 1 ? 'sit' : 'eat', 'food', 'eat')),
  ...LIBRARY_SEATS.map((s, i) => seat(s, i % 3 === 1 ? 'type' : 'read', 'library', 'study')),
  ...CLASS_SEATS.map((s, i) => seat(s, i % 3 === 0 ? 'type' : 'sit', 'academic', 'class')),
]

import { doorFrame, doorLeaf, putProp } from '../../../kit'
import type { P3 } from '../../../types'
import type { Cell } from '../common/atlas'
import * as F from '../common/furniture'
import type { Scenery } from '../common/scenery'
import type { Style } from './plan'

/**
 * The lived-in twin room. Local frame: the door is in the wall at z = 0, the window in the wall at z = -depth, x runs
 * across, y = 0 is the floor. Corridor wall, side walls, floor and ceiling come from the storey.
 */
export interface RoomFrame { width: number; depth: number; height: number }
/** Where the room's own door sits across its width. */
export const doorAt = (style: Style) => (style === 'new' ? -0.45 : 0)
const L = -Math.PI / 2, R = Math.PI / 2
const LOOK = {
  old: { art: ['hills', 'code', 'orbit', 'chai', 'vinyl', 'waves'], pin: F.ORANGE, rug: '#ffffff' },
  r1: { art: ['cricket', 'train', 'mandala', 'leafy', 'orbit', 'chai'], pin: '#e8762a', rug: '#ffffff' },
  new: { art: ['leafy', 'waves', 'vinyl', 'hills', 'code', 'mandala'], pin: '#e6b02e', rug: '#c8d8dc' },
} satisfies Record<Style, { art: Cell[]; pin: string; rug: string }>
/** Every bed is made, or not, in its own way: [left, right]. */
const BEDS: Record<Style, [F.Bedding, F.Bedding]> = {
  old: [{ sheet: '#e9e4d6', blanket: '#8a2f35', pillow: '#f6f2e8', how: 'smooth', seed: 4 }, { sheet: '#cfdbe0', blanket: '#3d6b74', pillow: '#e9eef0', how: 'rumpled', seed: 7 }],
  r1: [{ sheet: '#eceee6', print: 'leaves', blanket: '#5c7f6b', pillow: '#eceee6', how: 'folded', seed: 2 }, { sheet: '#dfe6ea', print: 'checks', blanket: '#c98a3c', pillow: '#f3efe4', how: 'rumpled', seed: 11 }],
  new: [{ sheet: '#efe6d3', blanket: '#5a4a7a', pillow: '#f6f1e4', how: 'rumpled', seed: 5 }, { sheet: '#d8e0d2', blanket: '#b8553a', pillow: '#eef0e8', how: 'folded', seed: 9 }],
}

export function twinRoom(s: Scenery, style: Style, f: RoomFrame) {
  if (style === 'old') oldRoom(s, f)
  else woodRoom(s, f, style)
}

/** Two posters over a bed on the side wall `side`, and washi-taped bits between them. */
function posters(s: Scenery, side: -1 | 1, wall: number, z: number, y: number, cells: readonly Cell[]) {
  const r = side < 0 ? L : R
  cells.forEach((c, i) => F.taped(s, c, [side * wall, y + (i % 2 ? 0.03 : 0), z + (i - (cells.length - 1) / 2) * 0.62], r, 0.5, 0.71, (i % 2 ? 1 : -1) * 0.018))
}
const openDoor = (s: Scenery, x: number, color: string, w = 1.08) => s.at([x - w / 2 - 0.02, 0, -0.03], 1.62, () => doorLeaf(s, [w / 2 + 0.01, 0, 0], w, 2.06, { color, collide: false }))

function oldRoom(s: Scenery, { width: W, depth: D, height: H }: RoomFrame) {
  const w = W / 2, bedZ = -2.05, deskZ = -D + 0.47
  for (const side of [-1, 1] as const) {
    const r = side < 0 ? L : R, a = side < 0
    putProp(s, 'cupboard', [side * (w - 0.3), 0, -0.54], r)
    s.shade([side * (w - 0.3), 0.006, -0.54], 0.58, 0.95, { soft: 0.28, k: 0.5 })
    F.bedWhite(s, [side * (w - 0.5), 0, bedZ], Math.PI, BEDS.old[a ? 0 : 1])
    // Orange panel along the bed.
    s.box('paint', [side * (w - 0.011), 0.97, bedZ], [0.022, 0.42, 1.98], { color: F.ORANGE })
    putProp(s, 'hostelDesk', [side * (w - 0.28), 0, deskZ], r)
    s.shade([side * (w - 0.28), 0.006, deskZ], 0.55, 0.9, { soft: 0.25, k: 0.45 })
    putProp(s, 'wheeledChair', [side * (w - 0.86), 0, deskZ + (a ? 0.02 : 0.1)], -r + (a ? 0.25 : -0.7))
    s.shade([side * (w - 0.86), 0.006, deskZ], 0.4, 0.4, { soft: 0.22, k: 0.4 })
    posters(s, side, w, bedZ, 1.72, a ? ['hills', 'code', 'orbit'] : ['chai', 'vinyl', 'waves'])
  }
  const left = -w + 0.28, right = w - 0.28
  F.laptop(s, [left + 0.04, 0.757, deskZ - 0.02], L, 'editor')
  F.deskLamp(s, [left - 0.1, 0.757, deskZ - 0.33], L)
  F.mug(s, [left + 0.16, 0.757, deskZ + 0.3], '#f3efe2')
  F.books(s, [left - 0.08, 0.757, deskZ + 0.3], 0.2, 4, 5)
  F.kettle(s, [right + 0.08, 0.757, deskZ - 0.28], R)
  F.mug(s, [right - 0.1, 0.757, deskZ - 0.16], '#2f7f86')
  F.openBook(s, [right - 0.05, 0.757, deskZ + 0.1], R + 0.15)
  F.bottle(s, [right + 0.13, 0.757, deskZ + 0.33], '#e8762a')
  F.headphones(s, [right - 0.12, 0.757, deskZ + 0.33], R)
  F.pot(s, [0.42, 0.967, -D - 0.02], 0.8)
  F.pot(s, [-0.36, 0.967, -D - 0.02], 0.65, '#e8e2d2')
  F.taped(s, 'week', [-w, 1.2, deskZ - 0.02], L, 0.36, 0.255)
  F.taped(s, 'notes', [w, 1.2, deskZ + 0.06], R, 0.26, 0.26)

  s.artFlat('dhurrie', [0.02, 0.009, -2.15], 1.15, 1.8, 0.05)
  F.slippers(s, [-0.62, 0.012, -1.5], 0.5, '#2f5f8f')
  F.slippers(s, [0.5, 0, -1.15], -0.7, '#c94f45')
  F.backpack(s, [0.6, 0, -2.86], R + 0.3, '#2f4a63')
  F.guitar(s, [-0.02, 0, -D + 0.24], Math.PI + 0.06)
  F.laundryBag(s, [w - 0.78, 0, -0.34], 0.4, '#3f7f86')
  s.box('fabric', [w - 0.92, 0.82, deskZ + 0.32], [0.05, 0.42, 0.36], { rot: [0, -0.7, 0.1], color: '#7a2f38' })

  for (const x of [-0.5, 0.5]) F.windowTrim(s, [x, 1.725, -D], Math.PI, 0.66, 1.55)
  F.curtains(s, [0, 2.62, -D], Math.PI, 2.1, 1.8, '#7d8084', 0.6)
  F.splitAc(s, [0, H - 0.36, 0], 0)
  putProp(s, 'tubeLight', [0, H, -0.9])
  putProp(s, 'ceilingFan', [0, H, -2.2])
  F.fairyLights(s, [[-w + 0.03, 2.3, -1.1], [-w + 0.03, 2.34, -2.9], [-w + 0.03, 2.5, -D + 0.05], [0, 2.62, -D + 0.05], [w - 0.03, 2.5, -D + 0.05], [w - 0.03, 2.34, -2.9], [w - 0.03, 2.3, -1.1]])
  F.taped(s, 'photos', [0.89, 1.62, 0], 0, 0.5, 0.23)
  s.glow([0, 0.012, -D + 1.1], 1.1, 1.4, { soft: 0.7, k: 0.5, when: 'day', color: '#fff3dc' })
  s.glow([0, 0.013, -1.9], 1.2, 2, { soft: 1.2, k: 0.22 })
  openDoor(s, 0, '#4a4f55')
}

function woodRoom(s: Scenery, { width: W, depth: D, height: H }: RoomFrame, style: 'r1' | 'new') {
  const w = W / 2, look = LOOK[style], pod = 1.25, wardZ = -pod - 0.52, bedZ = wardZ - 0.47 - 1.04, deskZ = -D + 0.64
  // Attached bathroom beside the door: tiled box with a frosted door.
  const px = w - (style === 'r1' ? 1.24 : 1.5)
  s.box('plaster', [px + 0.05, H / 2, -pod / 2], [0.1, H, pod], { color: F.CREAM, collide: true })
  s.box('plaster', [(px + w) / 2, H / 2, -pod - 0.0], [w - px, H, 0.1], { color: F.CREAM, collide: true })
  s.at([px - 0.02, 0, -pod / 2 - 0.02], R, () => {
    s.box('paint', [0, 1.06, 0], [0.92, 2.14, 0.03], { color: '#f0efe9' })
    s.box('paint', [0, 1.04, -0.018], [0.78, 2.02, 0.03], { color: '#d3e3e4' })
    s.box('paint', [0, 1.04, -0.036], [0.6, 1.7, 0.006], { color: '#e6f1f1' })
    s.box('chrome', [0.32, 1.02, -0.06], [0.03, 0.14, 0.05])
  })
  F.hooks(s, [(px + w) / 2 - 0.28, 1.72, -pod - 0.05], 0)

  for (const side of [-1, 1] as const) {
    const r = side < 0 ? L : R, a = side < 0
    F.wardrobe(s, [side * (w - 0.27), 0, wardZ], r, { wood: style === 'r1' || a })
    F.bedWood(s, [side * (w - 0.5), 0, bedZ], Math.PI, { ...BEDS[style][a ? 0 : 1], panel: a ? 1 : -1 })
    F.deskWood(s, [side * (w - 0.3), 0, deskZ], r)
    // Pinboard over the desk.
    s.box('fabric', [side * (w - 0.014), 1.42, deskZ], [0.028, 0.72, 1.16], { color: look.pin })
    F.taped(s, a ? 'week' : 'calendar', [side * (w - 0.028), 1.5, deskZ - 0.3], r, a ? 0.36 : 0.22, a ? 0.255 : 0.275, 0.02)
    F.taped(s, 'notes', [side * (w - 0.028), 1.45, deskZ + (a ? 0.12 : 0.02)], r, 0.3, 0.3, -0.03)
    F.taped(s, 'doorStar', [side * (w - 0.028), 1.62, deskZ + 0.43], r, 0.12, 0.12)
    posters(s, side, w, bedZ, 1.75, a ? look.art.slice(0, 3) : look.art.slice(3, 6))
  }
  F.chairWood(s, [-w + 0.92, 0, deskZ + 0.1], R + 0.2, '#e2b23b')
  F.chairWood(s, [w - 0.95, 0, deskZ + 0.3], L - 0.45, style === 'r1' ? '#c08a56' : '#e2b23b')
  F.ladderShelf(s, [w - 0.98, 0, -D + 0.28], Math.PI)
  const left = -w + 0.3, right = w - 0.3
  F.laptop(s, [left + 0.05, 0.754, deskZ + 0.05], L, 'lofi')
  F.deskLamp(s, [left - 0.12, 0.754, deskZ - 0.38], L, '#2f7f86')
  F.mug(s, [left + 0.14, 0.754, deskZ + 0.4], '#b3262e')
  F.books(s, [left - 0.1, 0.754, deskZ + 0.33], 0.1, 5, 9)
  F.kettle(s, [right + 0.1, 0.754, deskZ - 0.36], R)
  F.mug(s, [right - 0.12, 0.754, deskZ - 0.36], '#f3efe2')
  F.bottle(s, [right + 0.14, 0.754, deskZ + 0.1], '#3f7fb5')
  F.openBook(s, [right - 0.08, 0.754, deskZ + 0.05], R)
  F.headphones(s, [right - 0.02, 0.754, deskZ + 0.36], R)

  s.artFlat('dhurrie', [-0.02, 0.009, bedZ + 0.1], 1.3, 2, -0.04, { tint: look.rug })
  F.dryingRack(s, [-0.2, 0, -D + 0.5], R)
  F.slippers(s, [-0.72, 0.012, bedZ + 0.6], 0.4, '#3f7f5a')
  F.slippers(s, [0.12, 0, -0.35], 0.2, '#2f5f8f')
  F.backpack(s, [0.72, 0, bedZ - 0.75], R + 0.25, style === 'r1' ? '#8c3b2f' : '#3f7f5a')
  F.cricketBat(s, [w - 0.72, 0, wardZ + 0.36], 0.1)
  F.laundryBag(s, [-w + 0.3, 0, -0.42], -0.5, '#d9a13a', 1.05)
  F.laundryBag(s, [-w + 0.36, 0, -0.86], 0.6, '#5b7a93', 0.85)

  F.windowTrim(s, [0, 1.8, -D], Math.PI, 1.5, 1.4)
  F.curtains(s, [0, 2.62, -D], Math.PI, 1.9, 1.7, style === 'r1' ? '#4b4f59' : '#56666b', 0.56)
  F.pot(s, [0.4, 1.117, -D - 0.02], 0.75)
  F.splitAc(s, [-0.45, H - 0.36, 0], 0)
  putProp(s, 'tubeLight', [-0.3, H, -1.0])
  putProp(s, 'ceilingFan', [0, H, bedZ])
  F.taped(s, 'photos', [-w + 0.46, 1.62, 0], 0, 0.8, 0.36)
  F.fairyLights(s, [[-w + 0.03, 2.36, wardZ - 0.6], [-w + 0.03, 2.36, bedZ - 0.9], [-w + 0.03, 2.55, -D + 0.05], [0, 2.66, -D + 0.05], [w - 0.03, 2.55, -D + 0.05], [w - 0.03, 2.36, bedZ - 0.9], [w - 0.03, 2.36, wardZ - 0.6]], { colors: style === 'r1' ? ['#ffd58a', '#ff9f5c', '#ffe9bd'] : ['#ffe9bd', '#9fdcff', '#ffc7d8', '#ffd58a'] })
  s.glow([0, 0.012, -D + 1.2], 1.1, 1.5, { soft: 0.7, k: 0.5, when: 'day', color: '#fff3dc' })
  s.glow([0, 0.013, bedZ], 1.3, 2.2, { soft: 1.2, k: 0.2 })
  if (style === 'r1') openDoor(s, 0, '#ecd3a8', 1)
  else openDoor(s, doorAt(style), '#8a5a34')
}

/** Middles of room B's two beds along the room, and the bathroom's depth. */
const B = { beds: [-3.06, -4.88], bath: 2.5, wall: -0.67 }
/**
 * R1's other room, from a 2026 room tour: bathroom on the left as you come in, wardrobes on the right, two beds in line
 * with their heads on the left wall, and ladder desks across from them.
 */
export function roomB(s: Scenery, { width: W, depth: D, height: H }: RoomFrame) {
  const w = W / 2, brown = '#4a2f22'
  bathroom(s, w, H)
  for (const z of [-0.64, -1.56]) F.wardrobe(s, [w - 0.27, 0, z], R, { w: 0.9 })
  F.laundryBag(s, [w - 0.3, 2, -0.72], 0.4, '#5b7a93', 0.8)
  s.box('fabric', [w - 0.3, 2.14, -1.55], [0.42, 0.28, 0.66], { color: '#2f3b49' })
  const beds: F.Bedding[] = [
    { sheet: '#d9cdb8', blanket: '#5a3a28', pillow: '#b9ab98', how: 'rumpled', seed: 3 },
    { sheet: '#cfc4b0', blanket: '#6d4a33', pillow: '#c4b8a6', how: 'smooth', seed: 8 },
  ]
  B.beds.forEach((z, i) => {
    F.bedWood(s, [-w + 1.03, 0, z], L, beds[i])
    const dz = z + 0.02
    F.ladderDesk(s, [w - 0.3, 0, dz], R, i + 1)
    F.chairWood(s, [w - 0.72 - i * 0.05, 0, dz + 0.05], L + Math.PI + (i ? 0.3 : -0.15), '#c08a56')
  })
  const x = w - 0.3
  F.laptop(s, [x + 0.02, 0.754, B.beds[0]], R, 'lofi')
  F.mug(s, [x - 0.12, 0.754, B.beds[0] + 0.33], '#f3efe2')
  F.bottle(s, [x + 0.12, 0.754, B.beds[0] - 0.33], '#3f7fb5')
  F.openBook(s, [x - 0.06, 0.754, B.beds[1] - 0.02], R - 0.1)
  F.deskLamp(s, [x + 0.12, 0.754, B.beds[1] + 0.33], R, '#d5522f')
  F.headphones(s, [x - 0.06, 0.754, B.beds[1] - 0.34], R)

  s.box('fabric', [0.5, 0.008, B.beds[0] + 0.95], [0.62, 0.015, 0.42], { color: '#7b6a55', omit: 'y' })
  F.slippers(s, [0.3, 0, B.beds[0] - 0.75], 1.2, '#4a4a4e')
  F.slippers(s, [0.42, 0.016, B.beds[0] + 0.95], 0.1, '#2f5f8f')
  F.backpack(s, [-w + 0.4, 0, (B.beds[0] + B.beds[1]) / 2], L, '#2f4a63')
  F.taped(s, 'cricket', [-w, 1.72, B.beds[0] + 0.1], L, 0.5, 0.71, 0.012)
  F.taped(s, 'orbit', [-w, 1.74, B.beds[1] + 0.35], L, 0.46, 0.65, -0.015)
  F.taped(s, 'photos', [-w, 1.7, B.beds[1] - 0.3], L, 0.5, 0.23)

  F.windowTrim(s, [0, 1.8, -D], Math.PI, 1.5, 1.4)
  F.curtains(s, [0, 2.62, -D], Math.PI, 2.3, 2.5, brown, 0.42)
  F.splitAc(s, [0.75, H - 0.36, 0], 0)
  putProp(s, 'tubeLight', [0.5, H, -1.4])
  putProp(s, 'ceilingFan', [0.1, H, -3.95])
  s.at([w, 2.3, -3.95], R, () => putProp(s, 'tubeLight', [0, 0, 0]))
  s.glow([0.3, 0.012, -D + 1.1], 1, 1.4, { soft: 0.7, k: 0.5, when: 'day', color: '#fff3dc' })
  s.glow([0.45, 0.013, -2.4], 0.9, 2.4, { soft: 1.1, k: 0.2 })
  // Door swung right back against the corridor wall, clear of the bathroom.
  s.at([0.53, 0, -0.045], 0, () => doorLeaf(s, [0.45, 0, 0], 0.9, 2.06, { color: '#ecd3a8', collide: false }))
}

/** Room B's bathroom: big beige tiles, basin across from the door, toilet at one end and shower at the other. */
function bathroom(s: Scenery, w: number, H: number) {
  const x0 = -w, x1 = B.wall - 0.05, z1 = -B.bath + 0.05, tile = '#d9c7a8', head = 2.42, door = { z: -1.17, w: 0.9, h: 2.08 }
  const mx = (x0 + x1) / 2, mz = z1 / 2, W = x1 - x0, D = -z1
  // Partitions: plastered outside, tiled inside.
  const wall = (z: number, len: number, y0: number, y1: number) => {
    if (len > 0.01) s.box('plaster', [B.wall, (y0 + y1) / 2, z], [0.1, y1 - y0, len], { color: '#f5f3ee', faces: { x: 'gloss' }, omit: 'yY', collide: y0 < 1 })
  }
  const near = door.z + door.w / 2, far = door.z - door.w / 2
  wall(near / 2, -near, 0, H)
  wall((far - B.bath) / 2, B.bath + far, 0, H)
  s.box('plaster', [B.wall, (door.h + H) / 2, door.z], [0.1, H - door.h, door.w], { color: '#f5f3ee', omit: 'YzZ' })
  s.box('plaster', [(x0 + B.wall - 0.05) / 2, H / 2, -B.bath], [W, H, 0.1], { color: '#f5f3ee', omit: 'xXyY', collide: true })
  s.at([B.wall, 0, door.z], Math.PI / 2, () => doorFrame(s, [0, 0, 0], door.w, door.h, 0.1, '#d9b98a'))
  // Tiles as one skin with dark joints between.
  const skin = (a: P3, b: P3, c: P3, d: P3) => s.quad('gloss', [a, b, c, d], { color: tile })
  const e = 0.006, [l, r, n, f] = [x0 + e, x1 - e, -e, z1 + e]
  skin([l, 0, n], [l, 0, f], [l, head, f], [l, head, n])
  skin([r, 0, n], [l, 0, n], [l, head, n], [r, head, n])
  skin([l, 0, f], [r, 0, f], [r, head, f], [l, head, f])
  for (const [p, q, y] of [[n, near, 0], [far, f, 0], [near, far, door.h]] as const) skin([r, y, q], [r, y, p], [r, head, p], [r, head, q])
  const joint = '#b7a482'
  for (const y of [0.6, 1.2, 1.8]) {
    s.box('paint', [l + 0.001, y, mz], [0.003, 0.006, D], { color: joint, omit: 'xyYzZ' })
    s.box('paint', [mx, y, n - 0.001], [W, 0.006, 0.003], { color: joint, omit: 'ZyYxX' })
    s.box('paint', [mx, y, f + 0.001], [W, 0.006, 0.003], { color: joint, omit: 'zyYxX' })
  }
  for (let z = -0.6; z > z1; z -= 0.6) s.box('paint', [l + 0.001, head / 2, z], [0.003, head, 0.006], { color: joint, omit: 'xyYzZ' })
  for (const z of [n - 0.001, f + 0.001]) s.box('paint', [mx, head / 2, z], [0.006, head, 0.003], { color: joint, omit: 'xXyY' })
  s.box('floorTile', [mx, 0.003, mz], [W, 0.006, D], { color: '#cdbb9d', omit: 'yxXzZ' })
  s.corners([mx, 0.01, mz], W, D, { soft: 0.4, k: 0.34 })
  s.box('plaster', [mx, head + 0.03, mz], [W, 0.06, D], { color: '#f6f3ec', omit: 'xXzZY' })
  s.tube('paint', [mx, head - 0.03, mz], [mx, head, mz], 0.13, { seg: 16, color: '#e9e6dd' })
  s.tube('light', [mx, head - 0.032, mz], [mx, head - 0.03, mz], 0.115, { seg: 16, caps: true })
  s.glow([mx, 0.012, mz], 0.5, 1, { soft: 0.6, k: 0.4 })

  F.toilet(s, [mx + 0.08, 0, n], 0)
  F.washBasin(s, [l, 0, door.z - 0.05], L)
  F.shower(s, [mx - 0.1, 0, f], Math.PI)
  F.towelRail(s, [r, 1.42, -2.02], R, 0.5)
  s.box('chrome', [mx + 0.15, 0.011, f + 0.42], [0.12, 0.004, 0.12], { omit: 'y' })
  // Its door, folded back along the outside.
  s.at([B.wall + 0.085, 0, far - 0.42], Math.PI / 2, () => doorLeaf(s, [0, 0, 0], 0.82, 2.04, { color: '#ecd3a8', collide: false }))
}

/** Seat positions in the same local frame, used for "sit" prompts: centre of the seat and the way the sitter faces. */
export function roomSeats(style: Style, f: RoomFrame): { p: P3; r: number; label: string }[] {
  const w = f.width / 2, bed = style === 'old' ? -2.05 : -1.77 - 0.47 - 1.04, top = style === 'old' ? F.BED_TOP.white : F.BED_TOP.wood
  return [-1, 1].map((side) => ({ p: [side * (w - 0.3), top, bed + 0.1] as P3, r: side < 0 ? L : R, label: 'Sit on the bed' }))
}

export const roomBSeats = (f: RoomFrame): { p: P3; r: number; label: string }[] =>
  B.beds.map((z) => ({ p: [-f.width / 2 + 1.75, F.BED_TOP.wood, z] as P3, r: L, label: 'Sit on the bed' }))

// ---------------------------------------------------------------- common areas, in the same kind of frame

const SHELLS = ['#3aa648', '#e2b71f', '#3aa648', '#cf2f2c', '#3aa648', '#3aa648']

/** Old Hostel: a row of bright shell chairs under the window, as in the 2023 photo. */
export function commonOld(s: Scenery, { width: W, depth: D, height: H }: RoomFrame) {
  const w = W / 2
  F.windowTrim(s, [-0.25, 1.775, -D], Math.PI, 1.7, 1.75)
  F.curtains(s, [-0.25, 2.72, -D], Math.PI, 2.5, 1.95, '#8c8f8a', 0.72)
  F.framed(s, 'waves', [-2.1, 1.75, -D], Math.PI, 0.72, 1.02, '#2b3036')
  F.framed(s, 'cricket', [1.75, 1.75, -D], Math.PI, 0.72, 1.02, '#2b3036')
  SHELLS.forEach((color, i) => {
    const p: P3 = [-2.6 + i * 1.02 + (i === 5 ? -0.24 : 0), 0, -D + 0.42]
    putProp(s, 'shellChair', p, Math.PI + (i === 5 ? -0.5 : (i % 3 - 1) * 0.06), { color })
    s.shade([p[0], 0.006, p[2]], 0.42, 0.42, { soft: 0.22, k: 0.34 })
  })
  putProp(s, 'roundTable', [0.9, 0, -1.75])
  s.shade([0.9, 0.006, -1.75], 1, 1, { soft: 0.4, k: 0.3 })
  for (let i = 0; i < 4; i++) {
    const a = 0.5 + (i * Math.PI) / 2, p: P3 = [0.9 + Math.sin(a) * 0.9, 0, -1.75 + Math.cos(a) * 0.9]
    putProp(s, 'shellChair', p, a, { color: ['#e2b71f', '#cf2f2c', '#3aa648', '#e2b71f'][i] })
    s.shade([p[0], 0.006, p[2]], 0.42, 0.42, { soft: 0.22, k: 0.34 })
  }
  s.artFlat('carrom', [0.82, 0.768, -1.75], 0.62, 0.62, 0.2)
  F.mug(s, [1.24, 0.752, -1.6], '#e8762a')
  F.fridge(s, [-w + 0.34, 0, -0.5], L)
  s.at([-w + 0.3, 0, -1.35], L, () => {
    s.box('paint', [0, 0.84, 0], [0.9, 0.04, 0.5], { color: '#e8e6df' })
    s.box('paint', [0, 0.41, 0.02], [0.86, 0.82, 0.44], { color: '#c9b79a', omit: 'yY', collide: true })
    F.microwave(s, [-0.16, 0.86, 0.02], 0)
    F.kettle(s, [0.28, 0.86, 0], 0.4)
    s.shade([0, 0.006, 0], 0.9, 0.5, { soft: 0.25, k: 0.45 })
  })
  F.waterCooler(s, [-w + 0.23, 0, -2.2], L)
  F.framed(s, 'notice', [w - 0.002, 1.6, -1.9], R, 1.6, 0.88)
  F.planter(s, [w - 0.4, 0, -D + 0.45])
  F.taped(s, 'mandala', [-w, 1.75, -3.1], L, 0.5, 0.71)
  F.taped(s, 'vinyl', [w, 1.75, -0.6], R, 0.4, 0.57)
  for (const x of [-1.7, 1.7]) {
    putProp(s, 'ceilingFan', [x, H, -2])
    putProp(s, 'tubeLight', [x, H, -0.6])
    s.glow([x, 0.01, -1.4], 1.6, 1, { soft: 1.2, k: 0.2 })
  }
  s.glow([-0.25, 0.011, -D + 1.6], 1.5, 1.8, { soft: 0.9, k: 0.6, when: 'day', color: '#fff6e6' })
}
export const commonOldSeats = (f: RoomFrame): { p: P3; r: number; label: string }[] =>
  [0, 2, 4].map((i) => ({ p: [-2.6 + i * 1.02, 0.44, -f.depth + 0.42] as P3, r: Math.PI, label: 'Sit down' }))

/** The shell's panes across the room: middle, width and heights above the floor. */
export interface RoomPane { at: number; w: number; y0: number; y1: number }
export interface SlabWall { balcony: RoomPane; window: RoomPane }
const sofaAt = (d: number, o: SlabWall) => ({ x: o.balcony.at + 0.1, z: -d + 2.35 })

/** R1 and New Hostel: sofas by the balcony glass, a study table at the window, machines along one side. */
export function commonSlab(s: Scenery, { width: W, depth: D, height: H }: RoomFrame, style: Style, o: SlabWall) {
  const w = W / 2, accent = style === 'r1' ? F.ORANGE : '#d79a2b', { x: cx, z: cz } = sofaAt(D, o)
  for (const q of [o.balcony, o.window]) F.windowTrim(s, [q.at, (q.y0 + q.y1) / 2, -D], Math.PI, q.w, q.y1 - q.y0, q.y0 > 0.5)
  F.curtains(s, [o.balcony.at, 2.66, -D], Math.PI, o.balcony.w + 0.5, 2.6, style === 'r1' ? '#6f6a63' : '#5f7276', 0.8)
  s.box('granite', [o.balcony.at, 0.012, -D - 0.03], [o.balcony.w, 0.024, 0.2], { color: '#8d8f92', omit: 'y' })

  // Sitting corner on a rug, turned to the view.
  s.artFlat('dhurrie', [cx, 0.009, cz], 3.1, 2.1, 0, { tint: '#f2e9dc' })
  F.softSofa(s, [cx, 0, cz + 1.1], 0, accent)
  F.softSofa(s, [-w + 0.45, 0, cz - 0.05], L, '#4d6f7c')
  F.lowTable(s, [cx, 0, cz - 0.05], 0)
  s.artFlat('chess', [cx - 0.12, 0.403, cz - 0.05], 0.4, 0.4, 0.15)
  F.mug(s, [cx + 0.3, 0.4, cz + 0.03], '#f3efe2')
  putProp(s, 'tubChair', [cx + 1.6, 0, cz - 0.4], R, { color: '#e6dfd0' })
  s.shade([cx + 1.6, 0.006, cz - 0.4], 0.6, 0.6, { soft: 0.25, k: 0.4 })
  F.planter(s, [o.balcony.at + 1.9, 0, -D + 0.4])
  F.dryingRack(s, [-w + 0.5, 0, -D + 0.65], 0)

  // Study table under the window.
  const tz = -D + 0.55
  s.at([o.window.at, 0, tz], 0, () => {
    s.box('timber', [0, 0.735, 0], [1.5, 0.035, 0.7], { color: F.WOOD })
    for (const x of [-1, 1]) for (const z of [-1, 1]) s.box('paint', [x * 0.68, 0.36, z * 0.28], [0.04, 0.72, 0.04], { color: F.DARK, omit: 'yY' })
    s.collider([0, 0.38, 0], [1.5, 0.76, 0.7])
    s.shade([0, 0.006, 0], 1.5, 0.7, { soft: 0.3, k: 0.4 })
  })
  F.laptop(s, [o.window.at - 0.36, 0.754, tz + 0.02], Math.PI, 'editor')
  F.books(s, [o.window.at + 0.55, 0.754, tz - 0.12], 0.3, 5, 3)
  F.openBook(s, [o.window.at + 0.2, 0.754, tz + 0.12], Math.PI)
  F.bottle(s, [o.window.at - 0.02, 0.754, tz - 0.2], '#3f7fb5')
  F.chairWood(s, [o.window.at - 0.36, 0, tz + 0.62], 0.1, '#e2b23b')
  F.chairWood(s, [o.window.at + 0.32, 0, tz + 0.68], -0.25, accent)

  // Machines and snacks on the other side.
  F.vending(s, [w - 0.42, 0, -0.75], R)
  s.at([w - 0.3, 0, -2.1], R, () => {
    s.box('timber', [0, 0.86, 0], [1.5, 0.04, 0.54], { color: F.WOOD })
    s.box('paint', [0, 0.42, 0.02], [1.46, 0.84, 0.48], { color: '#e4ded0', omit: 'yY', collide: true })
    F.microwave(s, [-0.42, 0.88, 0.03], 0)
    F.microwave(s, [0.16, 0.88, 0.03], 0)
    F.kettle(s, [0.6, 0.88, 0.02], 0.3)
    s.shade([0, 0.006, 0], 1.5, 0.54, { soft: 0.28, k: 0.45 })
  })
  F.waterCooler(s, [w - 0.25, 0, -3.25], R)
  F.framed(s, 'notice', [-w + 0.002, 1.65, -1.1], L, 1.5, 0.82, '#30353a')
  F.taped(s, 'mandala', [w, 1.75, -2.55], R, 0.42, 0.6)
  F.taped(s, 'train', [w, 1.75, -1.72], R, 0.42, 0.6)
  const mid = -D / 2
  for (const x of [-w / 2, w / 2]) {
    putProp(s, 'ceilingFan', [x, H, mid])
    putProp(s, 'panelLight', [x, H, mid + 1.5])
    putProp(s, 'panelLight', [x, H, mid - 1.5])
    s.glow([x, 0.01, mid], 1.8, 1.8, { soft: 1.3, k: 0.22 })
  }
  s.glow([o.balcony.at, 0.011, -D + 1.3], 2.6, 2, { soft: 0.8, k: 0.7, when: 'day', color: '#fff6e6' })
  s.glow([o.window.at, 0.011, -D + 1.1], 1.1, 1.2, { soft: 0.7, k: 0.45, when: 'day', color: '#fff6e6' })
}
export function slabSeats(f: RoomFrame, o: SlabWall): { p: P3; r: number; label: string }[] {
  const { x, z } = sofaAt(f.depth, o)
  return [{ p: [x, 0.44, z + 1.05], r: 0, label: 'Sit on the sofa' }, { p: [-f.width / 2 + 0.5, 0.44, z - 0.05], r: L, label: 'Sit on the sofa' }]
}

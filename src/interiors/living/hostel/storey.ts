import { doorLeaf, putProp, rng } from '../../../kit'
import { floorY, inner, type Box2 } from '../../../world/buildings'
import * as F from '../common/furniture'
import type { Scenery } from '../common/scenery'
import { between, ceiling, floor, skirtX, skirtZ, wallX, wallZ, washRoom, washX, type Gap } from '../common/walls'
import { TOP } from './core'
import { R1_CORE, TYPICAL, bays, coreLayout, panes, type HostelPlan } from './plan'
import { commonOld, commonSlab, doorAt, roomB, twinRoom, type RoomFrame, type SlabWall } from './rooms'

const E = -Math.PI / 2, W = Math.PI / 2
/** Partition thickness. The outer walls and their windows belong to the shell. */
const T = 0.12
const HEIGHT = TOP
const DOOR = { width: 1.0, height: 2.12 }
const ROOM_DOOR = { width: 1.2, height: 2.15 }, R1_DOOR = { width: 1.1, height: 2.1 }

/** Local frame of a room on the east side: door wall on the corridor, window wall on the building's outer face. */
export function eastRoom(p: HostelPlan, b: { x0: number; x1: number; z0: number; z1: number }) {
  const x = b.x0 + T, frame: RoomFrame = { width: b.z1 - b.z0 - T, depth: b.x1 - x, height: HEIGHT }
  return { frame, origin: [x, floorY(p.b, TYPICAL), (b.z0 + b.z1) / 2] as [number, number, number] }
}

/** Across the common area's outer wall: the shell's widest glass, by which one sits, and the other window. */
export function slabWall(p: HostelPlan): SlabWall {
  const { z0, z1 } = p.common, mid = (z0 + z1) / 2, y = floorY(p.b, TYPICAL)
  const [wide, other] = panes(p.b, 'e', TYPICAL, z0, z1).map((o) => ({ at: o.at - mid, w: o.w, y0: o.y0 - y, y1: o.y1 - y })).sort((a, c) => c.w - a.w || c.at - a.at)
  return { balcony: wide, window: other }
}

/** The typical floor: one long corridor of shut doors, one room left open, and a common area. */
export function buildStorey(s: Scenery, p: HostelPlan) {
  const { b, style, corridor: { west, east }, room, common } = p, i = inner(b), y = floorY(b, TYPICAL), c = coreLayout(b)
  const old = style === 'old', r1 = style === 'r1', { z0, z1 } = i, open = p.roomB ? [room, p.roomB] : [room]
  const doorColor = old ? '#33383e' : r1 ? '#ecd3a8' : '#a06c3e', frameColor = old ? '#565c63' : r1 ? '#d9b98a' : '#6f4a2b'
  const paint = r1 ? '#f5f3ee' : F.CREAM
  const commonMid = (common.z0 + common.z1) / 2
  const commonWidth = common.z1 - common.z0 - 1.6
  const eastBays = bays(z0, z1, [...open, common], p.bay), westBays = bays(z0, z1, [{ z0: b.core.z0, z1: b.core.z1 }], p.bay)
  const shut = (list: typeof eastBays): Gap[] => list.map((q) => ({ at: (q.z0 + q.z1) / 2, ...DOOR, frame: true }))
  const eastGaps: Gap[] = [...shut(eastBays), ...open.map((q) => ({ at: (q.z0 + q.z1) / 2 + doorAt(style), ...(r1 ? R1_DOOR : ROOM_DOOR), frame: true })), { at: commonMid, width: commonWidth, height: 2.55 }]
  const westGaps = shut(westBays)

  // ---- shell of the corridor
  floor(s, { x0: west, x1: east, z0, z1 }, y, 'granite', { ao: false, color: r1 ? '#e8d6b8' : undefined })
  ceiling(s, { x0: west, x1: east, z0, z1 }, y + TOP, r1 ? { color: '#1d1e20', ao: false } : {})
  const wallOpts = { y, h: TOP, t: T, color: paint, frameColor }
  wallX(s, east + T / 2, z0, z1, { ...wallOpts, gaps: eastGaps })
  const [north, south] = [westGaps.filter((g) => g.at < b.core.z0), westGaps.filter((g) => g.at > b.core.z1)]
  wallX(s, west - T / 2, z0, b.core.z0, { ...wallOpts, gaps: north })
  wallX(s, west - T / 2, b.core.z1, z1, { ...wallOpts, gaps: south })

  // ---- shut doors and what people leave outside them
  const r = rng(b.id.length * 31 + 5), mats = ['#5c4a34', '#3f5a4d', '#6b2f2f']
  const door = (g: Gap, x: number, heading: number) => s.at([x, y, g.at], heading, () => {
    s.collider([0, g.height / 2, 0.06], [g.width, g.height, 0.12])
    if (old) doorLeaf(s, [0, 0, 0.05], g.width - 0.1, g.height - 0.05, { color: doorColor, collide: false })
    else {
      s.box('timber', [0, g.height / 2, 0.05], [g.width - 0.1, g.height - 0.04, 0.05], { color: doorColor, omit: 'y' })
      s.box('paint', [0, 1.02, 0.022], [g.width - 0.4, 0.012, 0.004], { color: r1 ? '#a87a48' : '#7c4f2b' })
      s.box('chrome', [0.36, 1.02, 0.0], [0.03, 0.16, 0.05])
    }
    // Pale panel beside the frame.
    if (r1) s.box('timber', [-g.width / 2 - 0.2, 1.2, -0.008], [0.36, 2.4, 0.02], { color: '#f0dab4', omit: 'yZ' })
    s.box('granite', [0, 0.008, 0.03], [g.width, 0.016, 0.16], { color: '#6d7074', omit: 'y' })
    const k = r()
    if (k < 0.34) {
      s.box('fabric', [0, 0.008, -0.3], [0.7, 0.014, 0.42], { color: mats[Math.floor(r() * 3)], omit: 'y' })
      if (k < 0.12) s.artFlat('welcome', [0, 0.017, -0.3], 0.66, 0.38, 0)
    }
    if (r() < 0.42) F.slippers(s, [0.34 - r() * 0.7, k < 0.34 ? 0.012 : 0, -0.24 - r() * 0.12], r() * 1.4 - 0.7, ['#2f5f8f', '#c94f45', '#3f7f5a', '#4a4a4e'][Math.floor(r() * 4)])
    const d = r()
    if (d < 0.14) F.taped(s, 'doorArt', [0, 1.52, 0.024], 0, 0.26, 0.17, 0.05)
    else if (d < 0.26) F.taped(s, 'doorStar', [0, 1.62, 0.024], 0, 0.24, 0.24)
    else if (d < 0.34) F.taped(s, 'waves', [0, 1.5, 0.024], 0, 0.36, 0.51)
    if (r() < 0.07) s.artFlat('rangoli', [0, 0.012, -0.62], 0.62, 0.62)
    s.shade([0, 0.005, -0.03], g.width, 0.1, { soft: 0.18, k: 0.4 })
  })
  eastGaps.slice(0, eastBays.length).forEach((g) => door(g, east, W))
  westGaps.forEach((g) => door(g, west, E))
  const stone = old ? '#7f8286' : r1 ? '#2b2c2e' : '#8f8a82'
  const foot = (x: number, side: 1 | -1, list: [number, number][]) => list.forEach(([a, d]) => {
    skirtX(s, x, a, d, y, side, stone)
    s.shade([x, y + 0.004, (a + d) / 2], 0.02, d - a, { soft: 0.5, k: 0.34 })
  })
  foot(east, -1, between(z0, z1, eastGaps))
  foot(west, 1, [...between(z0, b.core.z0, north), ...between(b.core.z1, z1, south)])

  washX(s, east, z0, z1, y, TOP, -1, 0.32)
  washX(s, west, z0, b.core.z0, y, TOP, 1, 0.32)
  washX(s, west, b.core.z1, z1, y, TOP, 1, 0.32)

  // ---- far ends: a window over a low wall, with daylight running along the polished floor
  const m = (west + east) / 2, w = east - west
  for (const [z, face, side] of [[z0, 1, 'n'], [z1, -1, 's']] as const) for (const o of panes(b, side, TYPICAL, west, east)) {
    F.windowTrim(s, [o.at, (o.y0 + o.y1) / 2, z], face > 0 ? Math.PI : 0, o.w, o.y1 - o.y0)
    s.glow([o.at, y + 0.012, z + face * 4.2], o.w * 0.5, 6, { soft: 0.9, k: 1.5, when: 'day', color: '#fffaf0' })
    s.glow([o.at, y + 0.013, z + face * 2], o.w * 0.8, 2.2, { soft: 0.6, k: 1.1, when: 'day', color: '#fffaf0' })
    skirtZ(s, z, west, east, y, face, stone)
  }

  // ---- ceiling: beams, services and lights
  if (r1) r1Ceiling(s, { x0: west, x1: east, z0, z1 }, y)
  const n = Math.round((z1 - z0) / (old ? 7.2 : 8)), pitch = (z1 - z0) / n
  if (!r1) for (let k = 1; k < n; k++) {
    const z = z0 + k * pitch
    if (Math.abs(z - commonMid) < 1) continue
    s.box('plaster', [m, y + TOP - 0.16, z], [w, 0.32, 0.3], { color: '#efe9dc', omit: 'xXY' })
    s.shade([m, y + TOP - 0.004, z], w, 0.3, { rot: [Math.PI / 2, 0, 0], soft: 0.35, k: 0.25 })
  }
  if (old) {
    // Perforated cable tray down the middle, with round lights below it.
    s.box('paint', [m, y + TOP - 0.36, (z0 + z1) / 2], [0.46, 0.05, z1 - z0], { color: '#777c82', omit: 'zZ' })
    for (const q of [-1, 1]) s.box('paint', [m + q * 0.23, y + TOP - 0.33, (z0 + z1) / 2], [0.012, 0.11, z1 - z0], { color: '#a4a9ae', omit: 'zZyY' })
  }
  const lights = Math.round((z1 - z0) / 4)
  if (!r1) for (let k = 0; k < lights; k++) {
    const z = z0 + ((k + 0.5) * (z1 - z0)) / lights, ly = y + TOP - (old ? 0.39 : 0)
    if (old) s.tube('light', [m, ly - 0.015, z], [m, ly, z], 0.1, { seg: 14, caps: true })
    else s.at([m, ly, z], W, () => putProp(s, 'tubeLight', [0, 0, 0]))
    s.glow([m, y + 0.008, z], 0.5, old ? 0.5 : 1.1, { soft: 1.1, k: old ? 0.38 : 0.3 })
  }

  // ---- one wall in colour, as in the slab hostel's corridor
  if (style === 'new') {
    const accent = '#d99a2b', from = b.core.z1 + 0.02, to = from + p.bay * 2 - 0.04
    for (const [a, d] of between(from, to, south)) s.box('plaster', [west + 0.006, y + TOP / 2, (a + d) / 2], [0.012, TOP, d - a], { color: accent, omit: 'xyY' })
    for (const g of south) if (g.at < to) s.box('plaster', [west + 0.006, y + (g.height + TOP) / 2, g.at], [0.012, TOP - g.height, g.width], { color: accent, omit: 'xYzZ' })
    F.framed(s, 'mandala', [west + 0.012, y + 1.65, b.core.z1 + p.bay], E, 0.55, 0.78)
  }
  if (!r1) F.plaque(s, 'floors', [c.face, y + 1.62, c.lift.z1 - 0.22], E, 0.44, 0.27)
  s.at([east, y, commonMid], W, () => F.plaque(s, 'common', [0, 2.75, 0], 0, 1.45, 0.28))
  F.framed(s, 'leafy', [east, y + 1.6, common.z0 - 0.9], W, 0.5, 0.71)

  // ---- the open rooms and the common area
  const rooms: [Box2, 'floorTile' | 'granite', (f: RoomFrame) => void][] = [
    [room, 'floorTile', (f) => twinRoom(s, style, f)],
    [common, 'granite', (f) => (old ? commonOld(s, f) : commonSlab(s, f, style, slabWall(p)))],
  ]
  if (p.roomB) rooms.push([p.roomB, 'floorTile', (f) => roomB(s, f)])
  for (const [box, mat, furnish] of rooms) {
    const inside = { x0: box.x0 + T, x1: box.x1, z0: box.z0 + T / 2, z1: box.z1 - T / 2 }, q = eastRoom(p, box)
    floor(s, box, y, mat, { ao: false })
    s.corners([(inside.x0 + inside.x1) / 2, y + 0.004, (inside.z0 + inside.z1) / 2], inside.x1 - inside.x0, inside.z1 - inside.z0, { soft: 0.55, k: 0.34 })
    ceiling(s, inside, y + HEIGHT)
    s.at(q.origin, E, () => furnish(q.frame))
    washRoom(s, inside, y, HEIGHT, 0.4)
    skirtZ(s, inside.z0, inside.x0, inside.x1, y, 1, '#8f8a82')
    skirtZ(s, inside.z1, inside.x0, inside.x1, y, -1, '#8f8a82')
  }
  // Side walls; two rooms next to each other share one.
  for (const z of new Set(rooms.flatMap(([q]) => [q.z0, q.z1]))) wallZ(s, z, east + T, room.x1, { y, h: HEIGHT, t: T, color: r1 ? '#f5f3ee' : '#f0eadd' })
}

/**
 * R1's corridor, from the 2026 room tours: a black ceiling with a tray of lit orange mesh down the middle, round lights
 * in it, an orange portal on either side of the landing, and beige terrazzo between black borders.
 */
function r1Ceiling(s: Scenery, { x0, x1, z0, z1 }: Box2, y: number) {
  const m = (x0 + x1) / 2, w = x1 - x0, top = y + TOP, half = 0.52, drop = 0.16, tile = 1.05, L = z1 - z0, mz = (z0 + z1) / 2
  const n = Math.round(L / tile), step = L / n, under = top - drop
  for (let k = 0; k < n; k++) {
    const a = z0 + k * step, c = a + step
    s.artQuad('mesh', [[m - half, under, a], [m + half, under, a], [m + half, under, c], [m - half, under, c]], { glow: 0.7 })
  }
  for (const q of [-1, 1]) {
    s.box('paint', [m + q * half, under + 0.02, mz], [0.03, 0.08, L], { color: '#d8541a', omit: 'zZ' })
    // Its light on the walls and on the polished floor.
    s.glow([q < 0 ? x0 + 0.005 : x1 - 0.005, y + 2.35, mz], L - 1, 0.7, { rot: [0, (-q * Math.PI) / 2, 0], soft: 0.5, k: 0.06, color: '#ffb070' })
    s.box('granite', [q < 0 ? x0 + 0.1 : x1 - 0.1, y + 0.002, mz], [0.17, 0.005, L], { color: '#26272a', omit: 'yzZ' })
  }
  s.glow([m, y + 0.008, mz], 0.5, L - 1, { soft: 0.7, k: 0.16, color: '#ffc490' })
  const lights = Math.round(L / 3)
  for (let k = 0; k < lights; k++) {
    const z = z0 + ((k + 0.5) * L) / lights
    s.tube('paint', [m, under - 0.02, z], [m, under + 0.01, z], 0.13, { seg: 16, color: '#f3f1ea' })
    s.tube('light', [m, under - 0.018, z], [m, under - 0.01, z], 0.115, { seg: 16, caps: true })
    s.glow([m, y + 0.009, z], 0.5, 0.7, { soft: 1, k: 0.32 })
  }
  for (const z of [R1_CORE.strip.z0 - 0.75, R1_CORE.strip.z1 + 0.65]) {
    for (const q of [-1, 1]) s.box('paint', [m + q * (w / 2 - 0.06), y + TOP / 2, z], [0.12, TOP, 0.34], { color: '#e0601c', omit: q < 0 ? 'xyY' : 'XyY', collide: true })
    s.box('paint', [m, top - 0.17, z], [w - 0.24, 0.34, 0.34], { color: '#e0601c', omit: 'xXY' })
  }
}

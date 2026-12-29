import type { P2 } from '../../types'
import { BRIDGES, BUILDINGS, NEW_TOWER, type Box2 } from '../../world/buildings'
import { PLACES, ROOMS, SUNK } from '../../world/rooms'
import { unsure } from '../data/places'
import {
  BASKETBALL, BOUNDARY, COURTS_PAD, COURT_RECTS, COVERED_RECTS, FOOTBALL, FOUNTAIN_ARC, ISLAND, NEEM, ROADS, SAND, SHELLS, TENNIS, TREES, VOLLEYBALL,
} from '../../world/site/data'

/** The part of campus anyone can reach, in world metres. */
export const VIEW: Box2 = { x0: -84, x1: 120, z0: -176, z1: 196 }
export const MAP_W = VIEW.x1 - VIEW.x0, MAP_H = VIEW.z1 - VIEW.z0
export const toMap = (x: number, z: number): P2 => [(x - VIEW.x0) / MAP_W, (z - VIEW.z0) / MAP_H]

/** Draws the campus from the same numbers it is built from. `s` is pixels a metre. */
export function drawCampus(g: CanvasRenderingContext2D, s: number, detail: boolean) {
  g.save()
  g.scale(s, s)
  g.translate(-VIEW.x0, -VIEW.z0)
  g.lineCap = g.lineJoin = 'round'
  const fill = (color: string, pts: readonly P2[]) => { g.fillStyle = color; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.closePath(); g.fill() }
  const box = (color: string, r: Box2) => { g.fillStyle = color; g.fillRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0) }
  const line = (color: string, w: number, pts: readonly P2[]) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.stroke() }
  const frame = (color: string, w: number, x: number, z: number, a: number, b: number) => { g.strokeStyle = color; g.lineWidth = w; g.strokeRect(x - a / 2, z - b / 2, a, b) }

  box('#e4dcc6', { x0: VIEW.x0, x1: VIEW.x1, z0: VIEW.z0, z1: VIEW.z1 })
  fill('#c9cc94', BOUNDARY)
  for (const r of Object.values(ROADS)) line('#efe3d6', r.width + 1.4, r.path)
  for (const r of Object.values(ROADS)) line('#d9c3b4', r.width, r.path)
  for (const r of [...Object.values(COURT_RECTS), ...COVERED_RECTS]) box('#e0dbd0', r)
  fill('#e3cf9b', SAND)
  fill('#7f8a45', ISLAND)
  line('#7f8a45', 1.6, FOUNTAIN_ARC)
  g.fillStyle = '#5f9ea8'
  g.beginPath(); g.arc(37.75, 150.25, 4.2, 0, 7); g.fill()
  // Green courts on a red-pink surround, as they are painted.
  box('#b8697a', COURTS_PAD)
  for (const [x, z] of BASKETBALL) { g.fillStyle = '#4f8a5d'; g.fillRect(x - 7.5, z - 14, 15, 28); frame('#fff', 0.5, x, z, 13, 25) }
  for (const [x, z] of TENNIS) { g.fillStyle = '#4f8a5d'; g.fillRect(x - 6.5, z - 13, 13, 26); frame('#fff', 0.5, x, z, 11, 23.8) }
  for (const [x, z] of VOLLEYBALL) { g.fillStyle = '#d9a86a'; g.fillRect(x - 6, z - 10, 12, 20); frame('#fff', 0.5, x, z, 9, 18) }
  box('#b3bf74', { x0: FOOTBALL[0] - 40, x1: FOOTBALL[0] + 40, z0: FOOTBALL[1] - 25, z1: FOOTBALL[1] + 25 })
  frame('#fff', 0.7, FOOTBALL[0], FOOTBALL[1], 78, 48)
  line('#fff', 0.7, [[FOOTBALL[0], FOOTBALL[1] - 24], [FOOTBALL[0], FOOTBALL[1] + 24]])
  if (detail) for (const [, x, z] of TREES) { g.fillStyle = '#8d9a50'; g.beginPath(); g.arc(x, z, 1.7, 0, 7); g.fill() }
  g.fillStyle = '#66763a'
  g.beginPath(); g.arc(NEEM[0], NEEM[1], 5.4, 0, 7); g.fill()
  // The unfinished tower stands with the other buildings nobody enters.
  box('#d8c9ad', { x0: NEW_TOWER.hoarding.x, x1: NEW_TOWER.rect.x1 + 2, z0: NEW_TOWER.hoarding.z0, z1: NEW_TOWER.hoarding.z1 })
  for (const r of [...Object.values(SHELLS), NEW_TOWER.rect]) box('#c9bfae', r)
  for (const b of BUILDINGS) {
    box('#7e3d2e', { x0: b.rect.x0 - 0.8, x1: b.rect.x1 + 0.8, z0: b.rect.z0 - 0.8, z1: b.rect.z1 + 0.8 })
    box('#b5604a', b.rect)
    for (const v of b.voids) box('#d3a593', v)
  }
  for (const b of BRIDGES) box('#efe6d3', b)
  line('#a5523f', 1.4, [...BOUNDARY, BOUNDARY[0]])
  g.restore()
}
/** Room outlines of one floor, for the small map while indoors. */
export function drawRooms(g: CanvasRenderingContext2D, building: string, level: number) {
  const b = BUILDINGS.find((x) => x.id === building)
  if (!b) return
  g.fillStyle = '#efe6d3'
  g.fillRect(b.rect.x0 + 0.5, b.rect.z0 + 0.5, b.rect.x1 - b.rect.x0 - 1, b.rect.z1 - b.rect.z0 - 1)
  g.fillStyle = '#cfc4ad'
  for (const c of b.core2 ? [b.core, b.core2] : [b.core]) g.fillRect(c.x0, c.z0, c.x1 - c.x0, c.z1 - c.z0)
  g.lineWidth = 0.35
  g.strokeStyle = '#a5523f'
  for (const r of ROOMS) if (r.building === building && r.level === level) {
    g.fillStyle = '#fbf7ee'
    g.fillRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0)
    g.strokeRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0)
  }
}
export interface Where { name: string; guess: boolean }
const GROUNDS: Where = { name: 'Campus grounds', guess: false }
/** How far a room's floor drops below its door: the lecture theatre's steps, and the pool with its water. */
const DEEP: Record<string, number> = { [SUNK.room]: SUNK.depth + 0.2, pool: 3 }
const inside = (r: Box2, x: number, z: number) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1
/** Open corners of a building that go by a name of their own, such as Chai Adda under the arena. */
const NOOKS = PLACES.flatMap((p) => BUILDINGS.flatMap((b) => b.voids.filter((v) => v.levels.includes(0) && inside(v, p.spawn[0], p.spawn[2])).map((v) => ({ p, v }))))
/** Sunk rooms first: at the foot of the lecture theatre one is level with the rooms below it. */
const BY_DEPTH = [...ROOMS].sort((a, b) => (DEEP[b.id] ?? 0) - (DEEP[a.id] ?? 0))
/** Nearest named spot, for the "where am I" line, and whether it is only a best guess. Smaller spots win over what holds them. */
export function whereAt(x: number, y: number, z: number): Where {
  for (const r of BY_DEPTH) if (inside(r, x, z) && y > r.spawn[1] - (DEEP[r.id] ?? 1) && y < r.spawn[1] + 3) return { name: r.name, guess: unsure(r) }
  for (const { p, v } of NOOKS) if (inside(v, x, z) && y < 3.5) return { name: p.name, guess: unsure(p) }
  for (const b of BUILDINGS) if (inside(b.rect, x, z) && y < b.height) return { name: b.name, guess: false }
  let best = GROUNDS, least = 34
  for (const p of PLACES) {
    const d = Math.hypot(p.spawn[0] - x, p.spawn[2] - z)
    if (d < least) { least = d; best = { name: p.name, guess: unsure(p) } }
  }
  return best
}

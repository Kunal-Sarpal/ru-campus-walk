import { doorFrame, rng } from '../../../kit'
import { PUSHPA_DEVI, R1 } from '../../../world/buildings'
import type { Scenery } from '../common/scenery'
import { ceiling, floor, skirtX, skirtZ, wallX, wallZ, washX, washZ } from '../common/walls'
import { NORTH, NORTH_CEILING, WAY, Y } from './plan'

const T = 0.12, BOARD = '#b4b6b2', PATCH = '#c9cac5', H = NORTH_CEILING - Y
const RECESS = PUSHPA_DEVI.voids[0]
/** The way through to the west road: an open gap in the west wall. */
const GAP = { at: -3, width: 1.8, height: 2.4 }
export const WEST_DOOR = R1.doors.find((d) => d.id === 'podium-west')!

/** Filled joints between grey wallboards. `w` runs along local x, the face looks at local -z. */
function boards(s: Scenery, w: number, seed: number, skip?: [number, number]) {
  const q = rng(seed), n = Math.round(w / 1.22)
  const strip = (x: number, y: number, a: number, b: number) => {
    if (skip && x + a / 2 > skip[0] && x - a / 2 < skip[1]) return
    s.quad('plaster', [[x + a / 2, y - b / 2, -0.003], [x - a / 2, y - b / 2, -0.003], [x - a / 2, y + b / 2, -0.003], [x + a / 2, y + b / 2, -0.003]], { color: PATCH })
  }
  for (let i = 1; i < n; i++) strip(-w / 2 + (i * w) / n, H / 2, 0.13 + q() * 0.06, H - 0.1)
  for (let i = 0; i < n; i++) {
    const c = -w / 2 + ((i + 0.5) * w) / n
    strip(c, 2.44, w / n - 0.2, 0.12)
    for (const y of [0.5, 1.2, 1.9]) strip(c + (q() - 0.5) * 0.1, y + q() * 0.1, 0.05, 0.05)
  }
}

/** Bare hall behind the recess door: unpainted boards, a dark polished floor, and a low passage out to the road. */
export function buildNorth(s: Scenery) {
  const { x0, x1, z0, z1 } = NORTH, wall = { y: Y, h: H, t: T, color: BOARD }
  floor(s, NORTH, Y, 'granite', { color: '#5c6064' })
  ceiling(s, NORTH, NORTH_CEILING, { color: '#d8d6cf' })
  wallZ(s, z0 - T / 2, x0 - T, x1 + T, wall)
  wallZ(s, z1 + T / 2, x0 - T, x1 + T, wall)
  wallX(s, x0 - T / 2, z0, z1, { ...wall, gaps: [GAP] })
  // The podium's shell builds the recess; the rest of this side is ours.
  wallX(s, x1 + T / 2, z0, RECESS.z0 - 0.28, wall)
  wallX(s, x1 + T / 2, RECESS.z1 + 0.28, z1, wall)
  washX(s, x0, z0, z1, Y, H, 1, 0.1)
  washZ(s, z0, x0, x1, Y, H, 1, 0.1)
  washZ(s, z1, x0, x1, Y, H, -1, 0.1)
  s.at([(x0 + x1) / 2, Y, z0], Math.PI, () => boards(s, x1 - x0, 3))
  s.at([(x0 + x1) / 2, Y, z1], 0, () => boards(s, x1 - x0, 5))
  const cz = (z0 + z1) / 2
  // Local x runs south on the west wall.
  s.at([x0, Y, cz], -Math.PI / 2, () => boards(s, z1 - z0, 9, [GAP.at - cz - 0.95, GAP.at - cz + 0.95]))
  skirtZ(s, z0, x0, x1, Y, 1, '#4a4d50')
  skirtZ(s, z1, x0, x1, Y, -1, '#4a4d50')
  skirtX(s, x0, z0, GAP.at - 0.9, Y, 1, '#4a4d50')
  // Cream beams low across the room, and a plain tube light in each bay.
  for (const z of [-15.6, -10.7, -5.8]) s.box('plaster', [(x0 + x1) / 2, NORTH_CEILING - 0.2, z], [x1 - x0, 0.4, 0.35], { color: '#e4dac4', omit: 'xXY' })
  for (const z of [-17.5, -13.2, -8.3, -3.6]) for (const x of [-44.6, -39.8]) {
    s.box('light', [x, NORTH_CEILING - 0.05, z], [1.2, 0.045, 0.06], { omit: 'Y' })
    s.box('paint', [x, NORTH_CEILING - 0.015, z], [1.26, 0.03, 0.1], { color: '#d9d9d5', omit: 'Y' })
    s.glow([x, Y + 0.008, z], 1.2, 0.8, { soft: 1.6, k: 0.3 })
  }
  // A few leftovers of the building work.
  for (let i = 0; i < 5; i++) s.box('plaster', [x0 + 0.16 + i * 0.022, Y + 0.62, -12.6], [0.014, 1.2, 2.4], { rot: [0, 0, -0.1], color: '#c4c6c1' })
  s.collider([x0 + 0.22, Y + 0.6, -12.6], [0.4, 1.2, 2.4])
  s.shade([x0 + 0.2, Y + 0.005, -12.6], 0.35, 2.4, { soft: 0.3, k: 0.4 })

  // The passage under R1.
  const w = { x0: WAY.x0, x1: WAY.x1 + 0.1, z0: WAY.z0, z1: WAY.z1 }, h = 2.7
  floor(s, w, Y, 'granite', { color: '#5c6064', ao: false })
  ceiling(s, w, Y + h, { color: '#d8d6cf' })
  wallZ(s, w.z0 - T / 2, w.x0, x0 - T, { ...wall, h })
  wallZ(s, w.z1 + T / 2, w.x0, x0 - T, { ...wall, h })
  washZ(s, w.z0, w.x0, x0 - T, Y, h, 1, 0.1)
  washZ(s, w.z1, w.x0, x0 - T, Y, h, -1, 0.1)
  skirtZ(s, w.z0, w.x0, x0 - T, Y, 1, '#4a4d50')
  skirtZ(s, w.z1, w.x0, x0 - T, Y, -1, '#4a4d50')
  s.at([x0 - T / 2, Y, GAP.at], Math.PI / 2, () => doorFrame(s, [0, 0, 0], GAP.width, GAP.height, T, '#4a5054'))
  for (const x of [-54, -50.4]) {
    s.box('light', [x, Y + h - 0.04, GAP.at], [1.2, 0.045, 0.06], { omit: 'Y' })
    s.glow([x, Y + 0.008, GAP.at], 1.1, 0.8, { soft: 1.2, k: 0.3 })
  }
}

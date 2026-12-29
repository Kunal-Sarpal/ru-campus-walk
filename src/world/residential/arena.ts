import * as THREE from 'three'
import { windowUnit, type Batch } from '../../kit'
import { ARENA, BASE, WALL, type Side } from '../buildings'
import { FOOT, TONE, glaze, headhouse, lightPool, onWall, pier, plant, skin, solid, threshold, type Hole } from './build'
import { ARENA_BASE, alongAt, openings, type Opening } from './layout'
import { letters } from './letters'
import { doorGap } from './r1'
import { RUNNER, SMASH, SWIMMER, relief } from './reliefs'

const H = ARENA
/** How far the entrance canopy and porch reach out from the west wall, and where they run along it (z = -55 is 0). */
export const PORCH = { s0: -0.6, s1: 25.4, out: 3.4, tread: 0.6, canopy: 3.9 }
const SLATE = '#44484c'

/**
 * The arena's windows as built: those of `layout.ts`, less the narrow ones where the lounge has its big glass, and with
 * the stair's wide pair (and the dark recess round it) over the south stair.
 */
export function arenaOpenings(side: Side): Opening[] {
  const list = openings(ARENA, side), mid = (o: Opening) => (o.s0 + o.s1) / 2
  if (side === 'w') return list.filter((o) => !(o.level === 1 && mid(o) > 14))
  if (side !== 's') return list
  return list.filter((o) => !(o.level === 1 && mid(o) < 8)).map((o) => {
    const by = o.level < 1 ? 0 : Math.abs(mid(o) - 13.7) < 0.1 ? 1.5 : Math.abs(mid(o) - 15.7) < 0.1 ? 1.7 : 0
    return by ? { ...o, s0: o.s0 + by, s1: o.s1 + by } : o
  })
}

export function buildArena(b: Batch): void {
  const roof = H.height, cap = roof + 0.55, hall = H.voids[0]
  for (const side of ['n', 's', 'e', 'w'] as const) onWall(b, H, side, (len) => {
    const list = arenaOpenings(side), front = side === 'w', main = doorGap(H, 'arena-main')
    // Big glass: the lobby's front below, the lounge's west and south sides above.
    const glass: Hole[] = H.glazing.filter((g) => g.side === side).map((g) => ({ s0: alongAt(H, side, g.from), s1: alongAt(H, side, g.to), y0: g.y0, y1: g.y1 }))
    const holes: Hole[] = [...list, ...glass, ...(front ? [main] : [])]
    // The ground storey gives way to the covered Chai Adda corner.
    const base: Hole = { s0: front ? hall.z1 - H.rect.z0 : 0, s1: side === 'n' ? H.rect.x1 - hall.x1 : len, y0: FOOT, y1: ARENA_BASE }
    skin(b, 'stone', base, holes)
    solid(b, { ...base, y1: 4.5 }, front ? [main] : [])
    solid(b, { s0: 0, s1: len, y0: 4.5, y1: cap })
    if (side === 's') {
      const [a, c, y0, y1] = [13.9, 18.7, 5.6, 13]
      skin(b, 'brick', { s0: 0, s1: a, y0: ARENA_BASE, y1: roof }, holes)
      skin(b, 'brick', { s0: c, s1: len, y0: ARENA_BASE, y1: roof }, holes)
      for (const [p, q] of [[ARENA_BASE, y0], [y1, roof]]) skin(b, 'brick', { s0: a, s1: c, y0: p, y1: q }, holes)
      skin(b, 'plaster', { s0: a, s1: c, y0, y1 }, holes, { color: '#574a45' })
    } else skin(b, 'brick', { s0: 0, s1: len, y0: ARENA_BASE, y1: roof }, holes)
    glaze(b, list, 'arena')
    pier(b, 'brick', { s0: 0, s1: len, y0: roof, y1: cap }, 0, { into: WALL })
    b.box('concrete', [len / 2, cap + 0.05, -0.12], [len + 0.16, 0.1, 0.44], { color: '#dcd9d0' })
    // Joint between stone and brick.
    pier(b, 'concrete', { s0: 0, s1: len, y0: ARENA_BASE - 0.12, y1: ARENA_BASE + 0.1 }, 0.05, { color: '#cfc6b2', omit: 'z' })
    if (!front) pier(b, 'granite', { s0: base.s0, s1: base.s1, y0: FOOT, y1: 0.45 }, 0.05, { color: '#83878a' })
    if (front) entrance(b, main, glass[0])
    for (const g of front ? glass.slice(1) : glass) lounge(b, g)
    if (side === 's') {
      // Shut service doors beside the stairs.
      for (const s of [9.6, 11, 19.4]) {
        b.box('paint', [s, BASE + 1.05, 0.05], [1.2, 2.1, 0.08], { color: '#4d555b', omit: 'yz' })
        b.box('chrome', [s + 0.42, BASE + 1, 0.1], [0.03, 0.18, 0.05])
      }
      b.box('concrete', [10.3, 2.6, 0.55], [3.6, 0.14, 1.1], { color: TONE.canopy, omit: 'z' })
    }
  })
  reliefs(b)
  roofDeck(b)
}

/** Clear glass of the Learners Lounge: wide bays with a low rail, dark frames. The south side is three windows between piers. */
function lounge(b: Batch, g: Hole): void {
  const w = g.s1 - g.s0, h = g.y1 - g.y0, wide = w > 10, c = '#2a2d30'
  b.tinting('glass', new THREE.Color(0.95, 0.72, 0.82), () => windowUnit(b, [(g.s0 + g.s1) / 2, (g.y0 + g.y1) / 2, -0.16], w, h, { cols: wide ? 12 : 6, rows: 1, color: c, frame: 0.07 }))
  b.box('paint', [(g.s0 + g.s1) / 2, g.y0 + (wide ? 0.95 : 0.8), -0.16], [w - 0.14, 0.055, 0.07], { color: c, omit: 'xX' })
  if (wide) b.box('paint', [(g.s0 + g.s1) / 2, g.y0 + 2.35, -0.16], [w - 0.14, 0.055, 0.07], { color: c, omit: 'xX' })
  b.box('stone', [(g.s0 + g.s1) / 2, g.y0 - 0.05, 0.04], [w + 0.2, 0.1, 0.12], { color: '#d9cdb5', omit: 'z' })
}

function entrance(b: Batch, main: Hole, glass: Hole): void {
  const d = (main.s0 + main.s1) / 2, { s0, s1, out, tread, canopy } = PORCH
  b.tinting('glass', new THREE.Color(0.95, 0.68, 0.78), () => {
    const parts: Hole[] = [{ ...glass, s1: main.s0 }, { ...glass, s0: main.s1 }, { ...main, y0: main.y1, y1: glass.y1 }]
    for (const p of parts) windowUnit(b, [(p.s0 + p.s1) / 2, (p.y0 + p.y1) / 2, -0.16], p.s1 - p.s0, p.y1 - p.y0, { cols: Math.round((p.s1 - p.s0) / 1.4), rows: p.y0 > 1 ? 1 : 2, color: '#2a2d30', frame: 0.07 })
  })
  threshold(b, d, main.s1 - main.s0, BASE, SLATE)
  // Porch and three wide steps. The floor is only 15 cm up, so each step is a shallow 5 cm.
  const flat = (a: number, c: number, z0: number, z1: number, top: number, color: string) => b.box('granite', [(a + c) / 2, (top + FOOT) / 2, (z0 + z1) / 2], [c - a, top - FOOT, z1 - z0], { color, omit: 'yz', collide: true })
  flat(s0, s1, 0, out, BASE, SLATE)
  const [a, c] = [9.7, 24.1]
  for (let i = 1; i < 3; i++) flat(a, c, out + (i - 1) * tread, out + i * tread, BASE * (1 - i / 3), SLATE)
  for (let i = 0; i < 2; i++) b.box('stone', [a - 0.2, (0.42 - i * 0.14 + FOOT) / 2, out + (i + 0.5) * tread], [0.4, 0.42 - i * 0.14 - FOOT, tread], { color: '#d9cdb5', omit: 'yz', collide: true })
  // Pale nosings, so three low dark steps read from the road.
  for (let i = 0; i < 3; i++) b.box('granite', [(a + c) / 2, BASE * (1 - i / 3) + 0.003, out + i * tread - 0.035], [c - a, 0.008, 0.05], { color: '#c9cccd', omit: 'yz' })

  // Deep flat canopy on cream piers, dark underneath, with small downlights.
  const y = 4.4
  b.box('concrete', [(s0 + 28) / 2, y + 0.19, canopy / 2], [28 - s0, 0.36, canopy], { color: '#6d7378', faces: { y: 'plaster' }, omit: 'z' })
  b.box('plaster', [(s0 + 28) / 2, y - 0.01, canopy / 2], [28 - s0 - 0.1, 0.04, canopy - 0.1], { color: '#2f3337', omit: 'Yz' })
  for (let s = 0.9; s < 27.6; s += 2.1) for (const z of [1, 2.7]) b.tube('lampGlow', [s, y - 0.05, z], [s, y - 0.02, z], 0.075, { seg: 8, caps: true })
  for (const s of [0.1, 9.3, 24.6]) b.box('stone', [s, (y + FOOT) / 2, 2.95], [0.75, y - FOOT, 0.55], { omit: 'yY', collide: true })
  for (const s of [3, 8.5, 13.2, d, 23]) lightPool(b, [s, BASE + 0.012, 1.75], 5.2, 3.2)

  // Low cream wall with the building's name, and planting behind it.
  const w0 = 25.9, w1 = 34.1, face = 4.1, top = 1.3
  b.box('stone', [(w0 + w1) / 2, (top + FOOT) / 2, face - 0.15], [w1 - w0, top - FOOT, 0.3], { omit: 'y', collide: true })
  b.box('stone', [(w0 + w1) / 2, top + 0.03, face - 0.15], [w1 - w0 + 0.08, 0.06, 0.38], { color: '#d3c8b0' })
  letters(b, 'LEARNERS ARENA', [(w0 + w1) / 2, 0.42, face], 0.6, { color: TONE.red, side: '#8d9195', depth: 0.08 })
  b.box('earth', [(w0 + 33) / 2, 0.05, 2], [33 - w0, 0.3, 3.6], { omit: 'yxXzZ' })
  for (let i = 0; i < 9; i++) plant(b, i % 3 === 1 ? 'shrubPalm' : 'bush', [w0 + 0.9 + (i % 5) * 1.4, 0.2, i < 5 ? 2.75 : 1.5], i * 1.7, i % 3 === 1 ? 0.75 : 0.95)
}

function reliefs(b: Batch): void {
  onWall(b, H, 'w', () => {
    relief(b, RUNNER, 8.4, 7.4, 6)
    relief(b, SWIMMER, 15.6, 10.3, 3.1)
    relief(b, SMASH, 25.7, 9.3, 5)
  })
}

/** Rows of solar panels over most of the roof, tilted south. */
function roofDeck(b: Batch): void {
  const { x0, x1, z0, z1 } = H.rect, y = H.height
  b.box('concrete', [(x0 + x1) / 2, y - 0.13, (z0 + z1) / 2], [x1 - x0 - 0.2, 0.26, z1 - z0 - 0.2], { color: '#aeaba2', faces: { y: 'plaster' }, collide: true })
  headhouse(b, [79, y, -26.4], [7, 2.6, 5])
  const tilt = 0.26, l = 2, n = 30, w = 1.12
  const rise = (Math.sin(tilt) * l) / 2, run = (Math.cos(tilt) * l) / 2, mid = y + 0.45 + rise
  for (let r = 0; r < 9; r++) {
    const z = z0 + 3.4 + r * 3.1
    // The rows nearest the stair head stop short of it.
    const from = z > -30.5 ? 17 : 0, a = x0 + 4 + from * w, c = x0 + 4 + n * w
    for (let i = from; i < n; i++) {
      const p = x0 + 4 + i * w
      b.quad('solar', [[p + 0.02, mid - rise, z + run], [p + w - 0.02, mid - rise, z + run], [p + w - 0.02, mid + rise, z - run], [p + 0.02, mid + rise, z - run]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
    }
    b.box('paint', [(a + c) / 2, mid - 0.03, z], [c - a, 0.04, l], { rot: [tilt, 0, 0], color: '#a4aab0', omit: 'Y' })
    for (let x = a + 0.6; x < c; x += 4.6) b.box('paint', [x, y + 0.3 + rise * 0.9, z - run * 0.8], [0.06, 0.6 + rise * 1.8, 0.06], { color: '#8d9398', omit: 'yY' })
  }
}

import { hedge, railing, type Batch } from '../../kit'
import { BASE, NEW_HOSTEL, OLD_HOSTEL, floorY } from '../buildings'
import { FOOT, TONE, acUnit, glaze, headhouse, landing, lightPool, onWall, paintedPot, plant, pier, skin, solid, threshold, waterTank, type Hole } from './build'
import { OLD_BALCONIES, OLD_JALI, OLD_STONE, OLD_STRIP, openings } from './layout'
import { canopy, doorGap } from './r1'
import { endWall, longSide, towerRoof } from './slab'

const middle = (g: Hole) => (g.s0 + g.s1) / 2

/** Pots either side of a landing. */
function pots(b: Batch, s: number, spread: number, out: number, each = 2): void {
  for (const k of [-1, 1]) for (const [i, gap] of [0, 0.75].slice(0, each).entries()) {
    const x = s + k * (spread + gap)
    paintedPot(b, [x, BASE, out], i > 0)
    plant(b, 'shrubPalm', [x, BASE + 0.42, out], x, 0.5)
  }
}

/**
 * New Hostel. Its east face follows 2026 video: brick piers and grey panels down to the grass, long white balconies near
 * the far end, an unbroken roof frame, and blank brick on the short ends. Nobody has filmed the door, so that is a
 * best guess and carries no name.
 */
export function buildNewHostel(b: Batch): void {
  const h = NEW_HOSTEL, main = doorGap(h, 'new-main')
  longSide(b, h, 'e', { from: FOOT, gaps: [main] })
  longSide(b, h, 'w', { from: FOOT })
  endWall(b, h, 'n')
  endWall(b, h, 's')
  towerRoof(b, h)
  onWall(b, h, 'e', (len) => {
    const s = middle(main)
    threshold(b, s, 2.4, BASE)
    landing(b, s - 2.4, s + 2.4, 1.7, [s - 1.6, s + 1.6, 1.5], BASE)
    // A plain slab between the piers keeps the rain off.
    b.box('concrete', [s, 3.1, 0.75], [4, 0.2, 1.5], { color: TONE.canopy, omit: 'z', collide: true })
    for (const k of [-1, 1]) b.tube('lampGlow', [s + k * 1.1, 2.97, 0.8], [s + k * 1.1, 3, 0.8], 0.11, { seg: 12, caps: true })
    lightPool(b, [s, BASE + 0.012, 0.8], 3.8, 1.5)
    pots(b, s, 1.9, 1.35, 1)
    planting(b, 1, s - 3.4)
    planting(b, s + 3.4, len - 1)
  })
}

/** Clipped hedge along a wall, clear of the piers. */
function planting(b: Batch, s0: number, s1: number, out = 1): void {
  hedge(b, [[s0 + 0.3, out], [s1 - 0.3, out]], { height: 0.75, width: 0.7 })
}

const PAIRS = [2, 4, 6, 8]
const FRAME = 2.7

/** Old Hostel: brick with jali stacks, grey bands every two storeys, cream patches low down, and an open roof frame. */
export function buildOldHostel(b: Batch): void {
  const h = OLD_HOSTEL, main = doorGap(h, 'old-main'), roof = h.height, y2 = floorY(h, 2)
  for (const side of ['e', 'w'] as const) onWall(b, h, side, (len) => {
    const list = openings(h, side), front = side === 'e', gaps = front ? [main] : [], holes: Hole[] = [...list, ...gaps]
    // Two storeys of brick with cream patches, then brick to the roof in pairs of storeys.
    const cuts = front ? [0, ...OLD_STONE.flat(), len] : [0, len]
    for (let i = 0; i + 1 < cuts.length; i++) skin(b, i % 2 ? 'stone' : 'brick', { s0: cuts[i], s1: cuts[i + 1], y0: FOOT, y1: y2 }, holes)
    for (const level of PAIRS) skin(b, 'brick', { s0: 0, s1: len, y0: floorY(h, level), y1: level === 8 ? roof : floorY(h, level + 2) }, holes)
    glaze(b, list, 'hostel')

    // Pale concrete panel under every window above the base, as in the photos.
    for (const o of list) if (o.level > 1 && o.fill === 'glass' && Math.abs((o.s0 + o.s1) / 2 - OLD_STRIP) > 1) {
      b.box('concrete', [(o.s0 + o.s1) / 2, o.y0 - 0.34, 0.005], [o.s1 - o.s0, 0.66, 0.03], { color: '#aaa79f', omit: 'z' })
    }
    // Bands stop at the plain brick by the ends and at the glazed strip.
    const runs = front ? [[6.2, OLD_STRIP - 2.6], [OLD_STRIP + 2, len - 0.02]] : [[0.02, len - 6.2]]
    for (const level of PAIRS) for (const [s0, s1] of runs) pier(b, 'concrete', { s0, s1, y0: floorY(h, level) - 0.12, y1: floorY(h, level) + 0.1 }, 0.09, { color: '#bdb9ae', omit: 'z' })

    roofFrame(b, len, roof, front)
    solid(b, { s0: 0, s1: len, y0: FOOT, y1: 3.2 }, gaps)
    solid(b, { s0: 0, s1: len, y0: 3.2, y1: roof + 0.9 })
    if (front) frontDetail(b, len, middle(main))
  })
  for (const side of ['n', 's'] as const) onWall(b, h, side, (len) => {
    const list = openings(h, side)
    skin(b, 'brick', { s0: 0, s1: len, y0: FOOT, y1: roof }, list)
    glaze(b, list, 'hostel')
    pier(b, 'brick', { s0: 0, s1: len, y0: roof, y1: roof + FRAME }, 0, { into: 0.3 })
    solid(b, { s0: 0, s1: len, y0: FOOT, y1: roof })
    if (side === 'n') cornerBalconies(b)
  })

  const { x0, x1, z0, z1 } = h.rect, mx = (x0 + x1) / 2
  b.box('concrete', [mx, roof - 0.1, (z0 + z1) / 2], [x1 - x0 - 0.1, 0.2, z1 - z0 - 0.1], { color: '#a9a69d', faces: { y: 'plaster' }, collide: true })
  b.at([mx - 1.5, roof, OLD_HOSTEL.doors[0].p[2]], Math.PI / 2, () => headhouse(b, [0, 0, 0], [9, 3.4, 6]))
  for (let i = 0; i < 3; i++) waterTank(b, [mx, roof, z1 - 6 - i * 2])
  for (let i = 0; i < 14; i++) acUnit(b, [mx + 1.8, roof, z0 + 4 + i * 1.6], Math.PI / 2)
  b.tube('paint', [mx, roof + 3.6, h.doors[0].p[2]], [mx, roof + 8, h.doors[0].p[2]], 0.05, { r2: 0.02, color: '#9aa0a5' })
}

/** Brick frame above the roof: square openings, solid over the south end and above the glazed strip. */
function roofFrame(b: Batch, len: number, roof: number, front: boolean): void {
  const y0 = roof, y1 = roof + FRAME, holes: Hole[] = []
  const run = (s0: number, s1: number, n: number) => {
    const pitch = (s1 - s0) / n
    for (let i = 0; i < n; i++) holes.push({ s0: s0 + i * pitch + 0.27, s1: s0 + (i + 1) * pitch - 0.27, y0: y0 + 0.85, y1: y1 - 0.6 })
  }
  if (front) {
    run(6.2, 26.4, 7)
    run(33.2, len - 0.4, 9)
  } else run(1, len - 6.2, 18)
  skin(b, 'brick', { s0: 0, s1: len, y0, y1 }, holes, { back: '#b08470' })
  b.box('brick', [len / 2, y1 + 0.005, -0.15], [len, 0.02, 0.32], { omit: 'yxXzZ' })
  for (const [s0, s1] of front ? [[6.2, 26.6], [33, len]] : [[0.8, len - 6.2]]) pier(b, 'concrete', { s0, s1, y0: y0 + 0.02, y1: y0 + 0.87 }, 0.03, { color: '#aaa79f', omit: 'z' })
}

function frontDetail(b: Batch, len: number, door: number): void {
  const h = OLD_HOSTEL, roof = h.height
  // Jali stacks: one panel per pair of storeys, standing just proud of the brick.
  for (const c of OLD_JALI) for (const level of PAIRS) {
    const y0 = floorY(h, level) + 0.3, y1 = (level === 8 ? roof : floorY(h, level + 2)) - 0.3
    b.jali([c, (y0 + y1) / 2, 0.09], 1.4, y1 - y0, { rim: 0.08, depth: 0.07 })
  }
  // Central strip: framed panes and pale panels in turn, from the canopy to the roof.
  const w = 1.7
  for (let level = 1; level < h.floors; level++) {
    const y0 = floorY(h, level) - (level === 1 ? 0.2 : 0.65), y1 = floorY(h, level) + 0.9
    b.box('paint', [OLD_STRIP, (y0 + y1) / 2, 0.01], [w, y1 - y0, 0.05], { color: '#c3dcd8', omit: 'z' })
  }
  for (const s of [-1, 1]) b.box('paint', [OLD_STRIP + s * (w / 2 + 0.04), (floorY(h, 1) + roof - 0.6) / 2, 0.03], [0.09, roof - 0.8 - floorY(h, 1), 0.12], { color: '#4a5156', omit: 'yz' })
  // Dark louvred slots through the two lowest storeys.
  for (const c of [13.6, 22.9, 37.4, 44.8, 54]) for (const level of [0, 1]) {
    const y = floorY(h, level)
    b.box('paint', [c, y + 1.65, 0.01], [0.62, 2.7, 0.04], { color: '#2d3236', omit: 'z' })
    for (let k = 0; k < 9; k++) b.box('paint', [c, y + 0.45 + k * 0.3, 0.05], [0.56, 0.05, 0.05], { color: '#444b50', omit: 'zxX' })
  }
  for (const c of OLD_BALCONIES) {
    const y = floorY(h, 1)
    b.box('concrete', [c, y - 0.08, 0.6], [3, 0.24, 1.2], { color: '#5e646a', omit: 'z' })
    railing(b, [[c - 1.42, y + 0.04, 0], [c - 1.42, y + 0.04, 1.12], [c + 1.42, y + 0.04, 1.12], [c + 1.42, y + 0.04, 0]], { height: 1, bars: 0.18, collide: false })
  }

  // Entrance: granite landing with one step, a ramp beside it, a wide flat canopy running on to the right.
  threshold(b, door, 2.4, BASE)
  landing(b, door - 3.4, door + 3.4, 2.4, [door - 2.95, door - 1.35, 1.5], BASE, '#7c7f82')
  b.box('granite', [door + 0.85, 0.02, 2.6], [5, 0.1, 0.4], { color: '#6c6f72', omit: 'yz', collide: true })
  for (const [x, z1] of [[door - 3.35, 2.4], [door + 3.35, 2.4]]) railing(b, [[x, BASE, 0.35], [x, BASE, z1 - 0.1]], { height: 0.9 })
  canopy(b, door + 0.8, 9.2, 2.6, 2.95, 'OLD HOSTEL', false, 2.2)
  for (const s of [door - 3.2, door + 4.8]) b.box('concrete', [s, 1.35, 1.9], [0.3, 3.2, 0.3], { color: '#a9aaa8', omit: 'yY', collide: true })
  pots(b, door, 1.75, 0.6)

  // AC units behind a clipped hedge along the foot of the wall.
  for (const s of [9.6, 13.2, 19, 22.2, 24, 36.2, 40.7, 44, 49.3, 53]) acUnit(b, [s, 0.05, 0.35])
  planting(b, 6.4, door - 4.4, 1.5)
  planting(b, door + 5.6, len - 0.8, 1.5)
}

/** Two pale box balconies high on the north-east corner. Built in the north wall's frame, where s = 0 is that corner. */
function cornerBalconies(b: Batch): void {
  for (const level of [8, 9]) {
    const y = floorY(OLD_HOSTEL, level), x0 = -0.95, x1 = 3.4, out = 2.3
    b.box('concrete', [(x0 + x1) / 2, y - 0.17, out / 2], [x1 - x0, 0.34, out], { color: '#e4e2da', omit: '' })
    b.box('concrete', [(x0) / 2, y - 0.17, -1.2], [-x0, 0.34, 2.4], { color: '#e4e2da' })
    railing(b, [[x0 + 0.06, y, -2.35], [x0 + 0.06, y, out - 0.06], [x1 - 0.06, y, out - 0.06], [x1 - 0.06, y, 0.05]], { height: 1, bars: 0.2, collide: false, color: '#5b6268' })
  }
}

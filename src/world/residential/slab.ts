import { railing, type Batch } from '../../kit'
import { NEW_HOSTEL, floorY, type Building } from '../buildings'
import { FOOT, TONE, acUnit, glaze, headhouse, lightPool, onWall, pier, skin, solid, waterTank, type Hole } from './build'
import { openings, slabBays } from './layout'

/**
 * R1's elevation, also used for New Hostel: thick brick piers in pairs of bays that run on above the roof into an
 * open frame, slimmer brick piers between, narrow grey bays with one window per room, and stacks of balconies.
 * From the lawn it must read as a brick building, so the piers are wide and stand well out from the wall.
 */
const THICK = 1.4, FIN = 0.8, PROUD = 0.5, FIN_PROUD = 0.36
/** Glazed and balcony bays are as wide as the bay less this, on either side. */
const BESIDE = 0.5
const BAY = '#7f8179', TOP_BAY = '#8f918a', LEDGE = '#777970'
export const FRAME_TOP = 3.1
/** How far balconies stand out from the wall: R1's, and New Hostel's long ones. */
export const BALCONY = 1.7

export interface LongSide {
  /** Height where this side's elevation starts: the ground, or the podium roof. */
  from: number
  /** Gaps a player can walk through at ground level. */
  gaps?: Hole[]
}

export function longSide(b: Batch, h: Building, side: 'e' | 'w', o: LongSide): void {
  const { edges, thick, recess, stacks } = slabBays(h, side), list = openings(h, side), roof = h.height, top = floorY(h, h.floors - 1)
  onWall(b, h, side, (len) => {
    const gaps = o.gaps ?? [], holes: Hole[] = [...list, ...gaps], foot = o.from > 1 ? o.from : FOOT
    skin(b, 'plaster', { s0: 0, s1: len, y0: foot, y1: top - 0.1 }, holes, { color: BAY })
    skin(b, 'plaster', { s0: 0, s1: len, y0: top - 0.1, y1: roof }, holes, { color: TOP_BAY })
    glaze(b, list, 'hostel')

    const post = (s0: number, s1: number) => {
      pier(b, 'brick', { s0, s1, y0: foot, y1: roof }, PROUD)
      // Above the roof the pier is a free-standing post of the frame.
      pier(b, 'brick', { s0, s1, y0: roof, y1: roof + FRAME_TOP }, PROUD, { into: 0.36 })
      if (foot < 1) b.collider([(s0 + s1) / 2, 1.5, PROUD / 2], [s1 - s0, 3, PROUD])
    }
    const open = (bay: number) => bay === recess || stacks.some((k) => k.bay === bay) || gaps.some((g) => g.s0 > edges[bay] && g.s1 < edges[bay + 1])
    const last = edges.length - 1, half = (i: number, way: -1 | 1) => (open(way > 0 ? i : i - 1) ? BESIDE : THICK / 2)
    edges.forEach((e, i) => {
      if (i === 0) post(0, e + half(i, 1))
      else if (i === last) post(e - half(i, -1), len)
      else if (thick.includes(i)) post(e - half(i, -1), e + half(i, 1))
      else {
        pier(b, 'brick', { s0: e - FIN / 2, s1: e + FIN / 2, y0: foot, y1: top - 0.1 }, FIN_PROUD)
        if (foot < 1) b.collider([e, 1.5, FIN_PROUD / 2], [FIN, 3, FIN_PROUD])
      }
    })
    // Between thick piers: a grey shelf at every floor, a deeper one under the top storey, the beam of the roof frame.
    for (let k = 0; k + 1 < thick.length; k++) {
      const s0 = edges[thick[k]] + half(thick[k], 1), s1 = edges[thick[k + 1]] - half(thick[k + 1], -1)
      const stack = stacks.find((q) => q.bay === thick[k]), wide = thick[k] === recess
      for (let level = 1; level < h.floors; level++) {
        const y = floorY(h, level)
        if (y < o.from + 0.4 || (stack && level >= stack.from)) continue
        const ledge = level === h.floors - 1
        // The wide glazed bay has pale spandrels between its windows.
        if (wide) pier(b, 'concrete', { s0, s1, y0: y - 0.75, y1: y + 0.06 }, 0.06, { color: '#c4c5bf', omit: 'xXz' })
        else pier(b, 'concrete', { s0, s1, y0: y - (ledge ? 0.3 : 0.26), y1: y + 0.04 }, ledge ? 0.44 : 0.3, { color: ledge ? TOP_BAY : LEDGE, omit: 'xXz' })
      }
      // R1's frame is open over its wide bay; New Hostel's runs unbroken.
      if (!wide) pier(b, 'brick', { s0, s1, y0: roof + FRAME_TOP - 0.6, y1: roof + FRAME_TOP }, PROUD, { into: 0.36, omit: 'xX' })
    }
    pier(b, 'concrete', { s0: 0.03, s1: len - 0.03, y0: roof - 0.3, y1: roof + 1 }, 0.03, { into: 0.18, color: TOP_BAY, omit: 'y' })
    for (const k of stacks) balconies(b, h, edges[k.bay] + BESIDE, edges[k.bay + 1] - BESIDE, k.from, roof)

    // Openings at ground level may be taller than a storey, so the solid wall changes over their heads.
    const over = Math.max(floorY(h, 1) - 0.25, ...gaps.map((g) => g.y1 + 0.05))
    solid(b, { s0: 0, s1: len, y0: FOOT, y1: over }, gaps)
    solid(b, { s0: 0, s1: len, y0: over, y1: roof })
  })
}

/** One balcony per floor between two piers. R1: grey slab with a deep front and a thin rail. New Hostel: long, thin and white-edged. */
function balconies(b: Batch, h: Building, s0: number, s1: number, from: number, roof: number): void {
  const long = s1 - s0 > 8, c = (s0 + s1) / 2, w = s1 - s0, out = BALCONY, front = long ? '#e9e8e2' : BAY, [down, up] = long ? [0.2, 0.12] : [0.4, 0.5]
  for (let level = from; level < h.floors; level++) {
    const y = floorY(h, level)
    b.box('concrete', [c, y - down / 2, (out + 0.02) / 2], [w, down, out - 0.02], { color: long ? '#d9d8d1' : '#b9bab3', omit: 'zZ' })
    b.box('plaster', [c, y + (up - down) / 2, out - 0.06], [w, up + down, 0.12], { color: front })
    for (const s of [s0 + 0.05, s1 - 0.05]) b.box('plaster', [s, y + (up - down) / 2, out / 2], [0.1, up + down, out - 0.12], { color: front, omit: 'yz' })
    const rail = y + up
    b.quiet(() => railing(b, [[s0 + 0.05, rail, PROUD], [s0 + 0.05, rail, out - 0.06], [s1 - 0.05, rail, out - 0.06], [s1 - 0.05, rail, PROUD]], { height: long ? 0.95 : 0.65, bars: long ? 0.45 : 0.2, color: '#4b4f50', collide: false }))
  }
  // A flat hood closes the stack at roof level.
  if (!long) b.box('concrete', [c, roof + 0.1, out / 2 + 0.1], [w + 0.9, 0.24, out + 0.2], { color: '#5d605e' })
}
/** Lit underside of the lowest balcony, over a door. In the wall's own frame. */
export function soffit(b: Batch, h: Building, s: number, w: number, level: number): void {
  const y = floorY(h, level) - 0.4
  for (const k of [-1, 1]) b.tube('lampGlow', [s + k * w * 0.25, y - 0.03, BALCONY * 0.55], [s + k * w * 0.25, y, BALCONY * 0.55], 0.11, { seg: 12, caps: true })
  lightPool(b, [s, floorY(h, 0) + 0.012, BALCONY * 0.6], w * 0.9, BALCONY * 1.1)
}

/** Short end. R1's has a pale strip of corridor windows up the middle; New Hostel's is blank brick with one line of small windows. */
export function endWall(b: Batch, h: Building, side: 'n' | 's'): void {
  const list = openings(h, side)
  onWall(b, h, side, (len) => {
    const base = floorY(h, 1), roof = h.height
    glaze(b, list, 'hostel')
    if (h === NEW_HOSTEL) {
      skin(b, 'brick', { s0: 0, s1: len, y0: FOOT, y1: roof }, list)
      pier(b, 'brick', { s0: 0, s1: len, y0: roof, y1: roof + 1.1 }, 0, { into: 0.34 })
      pier(b, 'brick', { s0: 0, s1: len, y0: roof + FRAME_TOP - 0.6, y1: roof + FRAME_TOP }, 0, { into: 0.34 })
      for (const s of [0.5, len / 2, len - 0.5]) pier(b, 'brick', { s0: s - 0.5, s1: s + 0.5, y0: roof + 1.1, y1: roof + FRAME_TOP - 0.6 }, 0, { into: 0.34, omit: 'yY' })
    } else {
      const mid = len / 2, a = mid - 1.5, c = mid + 1.5
      skin(b, 'brick', { s0: 0, s1: len, y0: FOOT, y1: base }, list)
      skin(b, 'brick', { s0: 0, s1: a, y0: base, y1: roof }, list)
      skin(b, 'plaster', { s0: a, s1: c, y0: base, y1: roof }, list, { color: TONE.band })
      skin(b, 'brick', { s0: c, s1: len, y0: base, y1: roof }, list)
      for (const s of [a, c]) pier(b, 'brick', { s0: s - 0.25, s1: s + 0.25, y0: base, y1: roof + FRAME_TOP }, 0.25)
      for (let level = 1; level < h.floors; level++) pier(b, 'concrete', { s0: a + 0.25, s1: c - 0.25, y0: floorY(h, level) - 0.12, y1: floorY(h, level) + 0.06 }, 0.08, { color: '#a19d90', omit: 'xXz' })
      // Brick returns of the roof frame: solid over the flanks, open in the middle.
      for (const [s0, s1] of [[0, a + 0.25], [c - 0.25, len]]) pier(b, 'brick', { s0, s1, y0: roof, y1: roof + FRAME_TOP }, 0, { into: 0.34 })
      pier(b, 'brick', { s0: a + 0.25, s1: c - 0.25, y0: roof + FRAME_TOP - 0.6, y1: roof + FRAME_TOP }, 0.2, { into: 0.34, omit: 'xX' })
      pier(b, 'concrete', { s0: a + 0.25, s1: c - 0.25, y0: roof - 0.2, y1: roof + 1 }, 0, { into: 0.18, color: TONE.band, omit: 'y' })
    }
    solid(b, { s0: 0, s1: len, y0: FOOT, y1: base - 0.25 })
    solid(b, { s0: 0, s1: len, y0: base - 0.25, y1: roof })
  })
}

/** Roof deck with its stair head, tanks and rows of AC units. */
export function towerRoof(b: Batch, h: Building): void {
  const { x0, x1, z0, z1 } = h.rect, y = h.height, mx = (x0 + x1) / 2, { core } = h
  b.box('concrete', [mx, y - 0.1, (z0 + z1) / 2], [x1 - x0 - 0.1, 0.2, z1 - z0 - 0.1], { color: '#a9a69d', faces: { y: 'plaster' }, collide: true })
  const cz = (core.z0 + core.z1) / 2
  b.at([(core.x0 + core.x1) / 2, y, cz], Math.PI / 2, () => headhouse(b, [0, 0, 0], [core.z1 - core.z0, 2.8, core.x1 - core.x0]))
  const far = cz < (z0 + z1) / 2 ? z1 : z0, step = Math.sign(cz - far)
  for (let i = 0; i < 4; i++) waterTank(b, [mx - 2, y + 0.25, far + step * (6 + i * 2)])
  b.box('concrete', [mx - 2, y + 0.12, far + step * 9], [1.8, 0.25, 8.4], { color: TONE.band, omit: 'y' })
  const n = Math.floor((z1 - z0 - 40) / 2.2)
  for (let i = 0; i < n; i++) acUnit(b, [mx + 2.5, y, (z0 + z1) / 2 + (i - (n - 1) / 2) * 2.2], Math.PI / 2)
}

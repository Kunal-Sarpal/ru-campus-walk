import * as THREE from 'three'
import { beam, hedge, railing, windowUnit, type Batch } from '../../kit'
import { BASE, PODIUM, PUSHPA_DEVI, R1, WALL, floorY } from '../buildings'
import { roomById } from '../rooms'
import { FOOT, TONE, acUnit, landing, lightPool, onWall, paintedPot, plant, pier, roundPot, skin, solid, threshold, type Hole } from './build'
import { alongAt } from './layout'
import { letters, lettersWidth } from './letters'
import { BALCONY, endWall, longSide, soffit, towerRoof } from './slab'

/** Door gap of a contract door in its wall's own frame, down past the floor. */
export const doorGap = (h: typeof R1, id: string): Hole => {
  const d = h.doors.find((x) => x.id === id)!, s = alongAt(h, d.side, d.side === 'e' || d.side === 'w' ? d.p[2] : d.p[0])
  return { s0: s - d.width / 2, s1: s + d.width / 2, y0: FOOT, y1: d.p[1] + d.height }
}
const middle = (g: Hole) => (g.s0 + g.s1) / 2

/** Flat grey canopy with metal letters standing on its front edge. */
export function canopy(b: Batch, s: number, width: number, out: number, y: number, name: string, posts: boolean, shift = 0): void {
  b.box('concrete', [s, y + 0.15, out / 2], [width, 0.3, out], { color: TONE.canopy, omit: 'z', collide: true })
  b.box('paint', [s, y - 0.01, out / 2], [width - 0.4, 0.02, out - 0.4], { color: '#e9e6dd', omit: 'Y' })
  for (const k of [-1, 0, 1]) b.tube('lampGlow', [s + k * width * 0.3, y - 0.05, out * 0.55], [s + k * width * 0.3, y - 0.02, out * 0.55], 0.12, { seg: 12, caps: true })
  lightPool(b, [s, BASE + 0.012, out * 0.3], width * 0.75, out * 0.6)
  if (posts) for (const k of [-1, 1]) b.box('concrete', [s + k * (width / 2 - 0.4), y / 2 + FOOT / 2, out - 0.35], [0.3, y - FOOT, 0.3], { color: '#a9aaa8', omit: 'yY', collide: true })
  const cap = 0.46
  letters(b, name, [s + shift, y + 0.36, out - 0.2], cap, { color: '#d5d9dc', side: '#7f868c', depth: 0.07 })
  b.box('paint', [s + shift, y + 0.33, out - 0.16], [lettersWidth(name, cap) + 0.2, 0.05, 0.06], { color: '#7f868c', omit: 'y' })
}

/** Holes in R1's wall behind the podium, where the podium's rooms run on under the tower. */
const UNDER = ['pushpa-devi', 'podium-hall'].map((id): Hole => {
  const r = roomById(id)
  return { s0: R1.rect.z1 - r.z1, s1: R1.rect.z1 - r.z0, y0: FOOT, y1: PODIUM.ceiling + 0.1 }
})

export function buildR1(b: Batch): void {
  const podium = PUSHPA_DEVI.rect, main = doorGap(R1, 'r1-main'), way = doorGap(R1, 'podium-west')
  longSide(b, R1, 'w', { from: FOOT, gaps: [main, way] })
  longSide(b, R1, 'e', { from: PODIUM.deck, gaps: UNDER })
  // Behind the podium: a plain wall, open where its rooms run through under the tower.
  onWall(b, R1, 'e', (len) => {
    skin(b, 'plaster', { s0: 0, s1: len, y0: FOOT, y1: PODIUM.deck }, UNDER, { color: TONE.white })
    pier(b, 'brick', { s0: 0, s1: R1.rect.z1 - podium.z1, y0: FOOT, y1: PODIUM.deck }, 0.34, { omit: 'yYz', collide: true })
  })
  endWall(b, R1, 's')
  endWall(b, R1, 'n')
  towerRoof(b, R1)
  onWall(b, R1, 'w', (len) => {
    entrance(b, middle(main))
    wayOut(b, middle(way))
    // Low planting along the foot of the wall, clear of both doors, the stair's glass and the road.
    for (const [a, c] of [[1, middle(way) - 3.4], [middle(way) + 3.4, middle(main) - 13], [middle(main) + 5, len - 1]]) for (let x = a + 0.5; x < c; x += 1.35) plant(b, Math.round(x) % 4 ? 'bush' : 'shrubPalm', [x, 0, 0.95], x * 3, 0.62)
  })
  buildPodium(b)
}

/** The front door under the first balcony: metal letters on its edge, a broad granite step, pots on both sides. In the west wall's frame, north on the left. */
function entrance(b: Batch, s: number): void {
  const out = 3.4, name = 'RESIDENCY-1', cap = 0.42
  threshold(b, s, 2.4, BASE)
  landing(b, s - 4, s + 4.2, out, [s - 1.8, s + 1.8, 1.6], BASE, '#9b8b82')
  // Dark head over the glass, up to the balcony.
  b.box('paint', [s, BASE + 2.68, -0.1], [5, 0.2, 0.24], { color: '#30353a', omit: 'xXz' })
  letters(b, name, [s - 2.5 + 0.35 + lettersWidth(name, cap) / 2, floorY(R1, 1) - 0.16, BALCONY], cap, { color: '#dcdfe0', side: '#8b9196', depth: 0.06 })
  soffit(b, R1, s, 5, 1)
  // White stone pots on a granite ledge to the right, painted pots among green on the left.
  b.box('granite', [s + 3.75, BASE + 0.09, out / 2 + 0.35], [0.7, 0.18, out - 0.9], { color: '#8d7f78', omit: 'y', collide: true })
  for (let i = 0; i < 4; i++) roundPot(b, [s + 3.75, BASE + 0.18, 0.95 + i * 0.68], i * 1.7)
  const RED = ['#b8392b', '#e8b04a'] as const
  for (const [x, z, blue] of [[-3.6, 0.95, 0], [-3.6, 1.75, 1], [-3.6, 2.55, 0], [3.0, 1.0, 0]] as const) {
    if (blue) paintedPot(b, [s + x, BASE, z])
    else paintedPot(b, [s + x, BASE, z], false, RED)
    plant(b, 'shrubPalm', [s + x, BASE + 0.42, z], x + z, 0.42)
  }
  for (let i = 0; i < 4; i++) plant(b, i % 2 ? 'bushYellow' : 'bush', [s - 4.7, 0, 0.8 + i * 0.8], i * 2, 0.75)
}

/** Under the second balcony stack: the podium's plain way out to the road, between double metal doors. */
function wayOut(b: Batch, s: number): void {
  threshold(b, s, 1.8, BASE)
  landing(b, s - 1.7, s + 1.7, 1.5, [s - 1.1, s + 1.1, 1.4], BASE)
  b.box('paint', [s, BASE + 2.5, 0.02], [2.1, 0.14, 0.1], { color: '#2d3236', omit: 'z' })
  soffit(b, R1, s, 5, 1)
}

const BLUE = new THREE.Color(1.5, 1.02, 1.32), FRAME = '#2f3539'

/**
 * Two hostel storeys high. A flat curtain wall from the south corner to `PODIUM.glassTo`, then blank cream stone with one
 * low recess, all under a cream fascia. How far the glass runs and the height are read from video, good to a few metres.
 */
function buildPodium(b: Batch): void {
  const h = PUSHPA_DEVI, front = h.glazing[0], door = doorGap(h, 'pd-main'), { parapet: cap, glassTop, glassTo, recessTop } = PODIUM
  const s = (z: number) => h.rect.z1 - z, nook = h.voids[0], y0 = front.y0
  onWall(b, h, 'e', (len) => {
    const glass: Hole = { s0: s(front.to), s1: s(glassTo), y0, y1: glassTop }, mouth: Hole = { s0: s(nook.z1), s1: s(nook.z0), y0: FOOT, y1: recessTop }
    skin(b, 'stone', { s0: 0, s1: len, y0: FOOT, y1: cap }, [glass, { ...door, y1: y0 + 0.01 }, mouth])
    // Bays of 4 m in step with the tower's rooms, four panes to a bay, one rail low down.
    const lines = [glass.s0]
    for (let x = s(60); x < glass.s1 - 0.5; x += 4) lines.push(x)
    lines.push(glass.s1)
    b.tinting('glass', BLUE, () => {
      for (let i = 0; i + 1 < lines.length; i++) {
        const a = lines[i], c = lines[i + 1], has = door.s0 > a - 0.5 && door.s0 < c && door.s1 < c + 0.5
        const parts: [number, number, number][] = has ? [[a, door.s0, y0], [door.s0, door.s1, door.y1], [door.s1, c, y0]] : [[a, c, y0]]
        for (const [p, q, from] of parts) {
          if (q - p < 0.08) continue
          windowUnit(b, [(p + q) / 2, (from + glassTop) / 2, -0.12], q - p, glassTop - from, { cols: Math.max(1, Math.round((q - p) / 1.05)), color: FRAME })
          if (from < 1) b.box('paint', [(p + q) / 2, 1.5, -0.12], [q - p, 0.06, 0.08], { color: FRAME, omit: 'xX' })
        }
        // North of the hall nothing is built inside: a drawn blind, seen from outside only.
        if (a > s(front.from) - 0.5) b.quad('paint', [[a, y0, -0.28], [c, y0, -0.28], [c, glassTop, -0.28], [a, glassTop, -0.28]], { color: i % 3 ? '#5f6664' : '#525a5c' })
      }
    })
    for (const [a, c] of [[glass.s0, door.s0], [door.s1, glass.s1]]) b.box('granite', [(a + c) / 2, y0 - 0.06, 0.02], [c - a, 0.12, 0.1], { color: '#74777a', omit: 'z' })
    b.box('concrete', [len / 2, cap + 0.04, -0.12], [len + 0.1, 0.1, 0.46], { color: TONE.band })
    const title = 'PUSHPA DEVI DINING HALL', size = 0.86
    letters(b, title, [glass.s0 + 0.5 + lettersWidth(title, size) / 2, glassTop + 0.28, 0.02], size, { color: TONE.red, side: '#8f1722', depth: 0.12 })
    solid(b, { s0: 0, s1: len, y0: FOOT, y1: cap }, [door, mouth])

    const d = middle(door)
    threshold(b, d, 2.4, BASE)
    landing(b, d - 2.6, d + 2.6, 1.3, [d - 1.5, d + 1.5, 1.5], BASE)
    lightPool(b, [d, BASE + 0.012, 0.68], 4.8, 1.2)
    for (const k of [-1, 1]) {
      b.tube('lampGlow', [d + k * 1.5, glassTop - 0.1, 0.02], [d + k * 1.5, glassTop - 0.1, 0.1], 0.1, { seg: 10, caps: true })
      paintedPot(b, [d + k * 2.1, BASE, 0.85], k > 0)
      plant(b, 'shrubPalm', [d + k * 2.1, BASE + 0.42, 0.85], k, 0.5)
    }
    // Young plants in a low kerb between the wall and the path, up to the recess.
    for (const [a, c] of [[1, d - 3.2], [d + 3.2, mouth.s0 - 0.8]]) {
      b.box('concrete', [(a + c) / 2, 0.02, 1.15], [c - a, 0.24, 0.12], { color: TONE.band, omit: 'y' })
      b.box('earth', [(a + c) / 2, 0.02, 0.6], [c - a, 0.12, 1], { omit: 'yzxX' })
      for (let x = a + 0.8; x < c; x += 1.9) plant(b, Math.round(x) % 3 ? 'bush' : 'shrubPalm', [x, 0.06, 0.66], x * 2.3, 0.62)
    }
    recess(b, mouth, h.rect.x1 - nook.x0)
  })

  // The end towards Block A: brick beside the tower, a tall dark door, then cream stone.
  onWall(b, h, 's', (len) => {
    const south = doorGap(h, 'pd-south'), above: Hole = { s0: south.s0, s1: south.s1, y0: south.y1 + 0.02, y1: PODIUM.ceiling }, d = middle(south)
    skin(b, 'brick', { s0: 0, s1: south.s0, y0: FOOT, y1: cap }, [])
    skin(b, 'stone', { s0: south.s0, s1: len, y0: FOOT, y1: cap }, [south, above], { proud: 0.02 })
    b.tinting('glass', BLUE, () => windowUnit(b, [d, (above.y0 + above.y1) / 2, -0.12], south.s1 - south.s0, above.y1 - above.y0, { cols: 2, color: FRAME }))
    for (const k of [south.s0, south.s1]) b.box('paint', [k, (FOOT + above.y1) / 2, 0], [0.09, above.y1 - FOOT, 0.14], { color: FRAME, omit: 'yYz' })
    b.box('paint', [d, above.y1, 0], [2.09, 0.1, 0.14], { color: FRAME, omit: 'xXz' })
    b.box('concrete', [len / 2, cap + 0.04, -0.12], [len + 0.1, 0.1, 0.46], { color: TONE.band })
    threshold(b, d, 2, BASE)
    landing(b, d - 1.3, d + 1.3, 1, [d - 1.1, d + 1.1, 1.3], BASE)
    lightPool(b, [d, BASE + 0.012, 0.5], 2.4, 0.9)
    solid(b, { s0: 0, s1: len, y0: FOOT, y1: cap }, [south])
    // Bushes close on either side of the door.
    hedge(b, [[d + 1.75, 0.75], [len - 0.5, 0.75]], { height: 1.15, width: 0.85 })
  })
  onWall(b, h, 'n', (len) => {
    skin(b, 'stone', { s0: 0, s1: len, y0: FOOT, y1: cap }, [])
    b.box('concrete', [len / 2, cap + 0.04, -0.12], [len + 0.1, 0.1, 0.46], { color: TONE.band })
    solid(b, { s0: 0, s1: len, y0: FOOT, y1: cap })
  })
  hedge(b, [[h.rect.x0 + 0.8, h.rect.z0 - 0.7], [h.rect.x1 - 0.6, h.rect.z0 - 0.7]], { height: 0.7, width: 0.7 })
  terrace(b)
}

/** The low opening near the north end: a paved nook with dark glass and one door across its back. In the east wall's frame. */
function recess(b: Batch, m: Hole, deep: number): void {
  const door = doorGap(PUSHPA_DEVI, 'pd-north'), c = (m.s0 + m.s1) / 2, top = m.y1, w = m.s1 - m.s0, d = middle(door)
  b.box('granite', [c, (BASE + FOOT) / 2, -deep / 2], [w, BASE - FOOT, deep], { color: '#7d8083', omit: 'yxXz', collide: true })
  landing(b, m.s0 + 0.1, m.s1 - 0.1, 0.5, [d - 1.6, d + 1.6, 1.4], BASE, '#7d8083')
  b.box('plaster', [c, top + 0.05, -deep / 2], [w, 0.1, deep], { color: '#d8d3c6', omit: 'xXYzZ' })
  for (const [x, way] of [[m.s0, 1], [m.s1, -1]] as const) {
    const [z0, z1] = way > 0 ? [0, -deep] : [-deep, 0]
    b.quad('stone', [[x, FOOT, z0], [x, FOOT, z1], [x, top, z1], [x, top, z0]])
    b.collider([x - way * WALL / 2, 1.5, -deep / 2], [WALL, 3, deep])
  }
  b.at([0, 0, -deep], 0, () => {
    const all: Hole = { s0: m.s0, s1: m.s1, y0: BASE + 0.12, y1: top - 0.1 }, sides: Hole[] = [{ ...all, s1: door.s0 }, { ...all, s0: door.s1 }]
    skin(b, 'plaster', { s0: m.s0, s1: m.s1, y0: FOOT, y1: top }, [door, ...sides, { ...door, y0: door.y1, y1: all.y1 }], { color: '#3a4044' })
    b.tinting('glass', BLUE, () => {
      for (const p of sides) windowUnit(b, [(p.s0 + p.s1) / 2, (p.y0 + p.y1) / 2, -0.12], p.s1 - p.s0, p.y1 - p.y0, { cols: 3, color: FRAME })
    })
    b.box('paint', [d, (door.y1 + all.y1) / 2, -0.1], [door.s1 - door.s0, all.y1 - door.y1, 0.1], { color: FRAME, omit: 'xXyY' })
    threshold(b, d, door.s1 - door.s0, BASE)
    solid(b, { s0: m.s0, s1: m.s1, y0: FOOT, y1: top }, [door])
  })
  for (const k of [-1, 1]) b.tube('lampGlow', [c + k * w * 0.3, top - 0.03, -deep / 2], [c + k * w * 0.3, top, -deep / 2], 0.1, { seg: 10, caps: true })
  lightPool(b, [c, BASE + 0.012, -deep / 2], w * 0.9, deep)
}

/** The podium's roof: deck, a few cooling units, and at the academic end a railed terrace under a dark steel pergola. */
function terrace(b: Batch): void {
  const { x0, x1, z0, z1 } = PUSHPA_DEVI.rect, { deck, parapet } = PODIUM, mx = (x0 + x1) / 2, steel = '#3b4247'
  b.box('concrete', [mx, deck - 0.1, (z0 + z1) / 2], [x1 - x0, 0.2, z1 - z0], { color: '#b5b1a6', faces: { y: 'plaster' }, omit: 'xXzZ', collide: true })
  const to = 22, y = parapet + 0.09
  b.quiet(() => {
    railing(b, [[x0 + 0.4, y, z1 - 0.12], [x1 - 0.12, y, z1 - 0.12], [x1 - 0.12, y, to]], { height: 0.72, bars: 0.32, color: steel, collide: false })
  })
  for (let i = 0; i < 4; i++) acUnit(b, [x0 + 2.2, deck, 16 - i * 1.2], Math.PI / 2)

  const [a, c, n, s] = [x0 + 0.9, x1 - 0.9, 51.5, z1 - 1.2], top = deck + 3.5, size = 0.16
  for (const z of [n, (n + s) / 2, s]) {
    for (const x of [a, c]) b.box('paint', [x, (deck + top) / 2, z], [size, top - deck, size], { color: steel, omit: 'yY', collide: true })
    b.box('paint', [(a + c) / 2, top + 0.02, z], [c - a + 1.2, 0.2, size], { color: steel })
  }
  for (const x of [a, c]) b.box('paint', [x, top - 0.1, (n + s) / 2], [size, 0.2, s - n + 0.8], { color: steel })
  for (let i = 0; i <= 14; i++) b.box('paint', [a - 0.5 + (i * (c - a + 1)) / 14, top + 0.17, (n + s) / 2], [0.06, 0.1, s - n + 1], { color: steel, omit: 'zZ' })
  // Louvred screen towards the lawn, and the raking struts behind it.
  for (let i = 0; i < 6; i++) b.box('paint', [c + 0.02, deck + 2.05 + i * 0.24, (n + s) / 2], [0.05, 0.07, s - n], { color: steel, omit: 'zZ' })
  for (const z of [n, (n + s) / 2]) beam(b, 'paint', [c, deck + 0.9, z + 0.1], [c, top - 0.2, z + 2.8], 0.1, 0.1, { color: steel })
}

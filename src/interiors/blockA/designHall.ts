/**
 * The design floor's corridor. North of the lift: red and blue outfits in two coloured recesses, the striped ceramics
 * window over a row of clay pots, card models on a table and glass doors at the end. South of it: the ball of sticks in
 * an orange recess, a chain of folded solids fading from dark to pale blue, and framed knotted cloth before a big window.
 */
import * as THREE from 'three'
import { rng, type Batch } from '../../kit'
import type { P3 } from '../../types'
import { CREAM, DOOR, F2 as F, HALL_E, HALL_W, NORTH, SOUTH, WE, WW, leafy, outfit, tinyChair, type Outfit } from './designBase'
import { abstract, bench, easel, pot } from './pieces'
import { fill, line, plate, type Draw } from './sheet'
import { FACE, IN, INK, LOOK, ceiling, floor, framed, shutDoor, skirting, wallX, wallZ, type Space } from './space'
import { HALL, brightEnd, dashes, downlights } from './upperKit'

/** Recesses in the west wall: from, to, colour of the back wall. */
const GREEN = [111.9, 114.4, '#2f7f62'] as const, BLUE = [109.1, 111.6, '#1f6fc4'] as const
const ORANGE = [145.9, 148.4, '#d8622c'] as const, SOLIDS = [148.9, 151.4, '#4f9fd8'] as const
const DEPTH = 1.95, LOW = 2.7, BACK = WW - DEPTH

export function corridor(s: Space) {
  const { b } = s, top = F + HALL
  floor(b, WW, WE, NORTH - 0.15, SOUTH + 0.15, F, 'granite', '#a9adad')
  dashes(b, -45.8, NORTH + 0.1, SOUTH - 0.2, F)
  ceiling(s, WW, WE, NORTH - 0.15, 124.95, top)
  ceiling(s, WW, WE, 135.05, SOUTH + 0.15, top)
  for (let z = 102; z < 158; z += 2.9) if (z < 124.6 || z > 135.4) {
    downlights(b, [-45.8], [z], top)
    s.soft.patch(-45.8, F + 0.013, z, 2.3, 2.7, [1.18, 1.16, 1.1])
  }
  wallZ(b, NORTH - 0.075, WW, WE, F, HALL, { color: CREAM })
  brightEnd(s, NORTH, 's', -46.9, -44.7, F, '#f8e6e6')
  const gap = (at: number, w = 1.3) => ({ at, w, h: 2.35 })
  wallX(b, WE, NORTH, 125, F, HALL, { color: CREAM, gaps: [gap(121.6), gap(113.8)] })
  wallX(b, WE, 135, SOUTH, F, HALL, { color: CREAM, gaps: [gap(137.6)] })
  // West side, broken by the recesses and the open studios.
  wallX(b, WW, NORTH, BLUE[0], F, HALL, { color: CREAM })
  wallX(b, WW, BLUE[1], GREEN[0], F, HALL, { color: CREAM })
  wallX(b, WW, GREEN[1], 125.9, F, HALL, { color: CREAM, gaps: [gap(123.9)] })
  wallX(b, WW, 134.9, ORANGE[0], F, HALL, { color: CREAM, gaps: [gap(137.6)] })
  wallX(b, WW, ORANGE[1], SOLIDS[0], F, HALL, { color: CREAM })
  wallX(b, WW, SOLIDS[1], SOUTH, F, HALL, { color: CREAM })
  // The studios are taller than the corridor: carry its walls up to their ceilings on the studio side.
  for (const [x, a, c] of [[WE + 0.04, NORTH, 125], [WE + 0.04, 135, SOUTH], [WW - 0.04, GREEN[1] + 0.15, 125.9], [WW - 0.04, 134.9, ORANGE[0] - 0.15]] as const) b.box('plaster', [x, F + HALL + 0.1, (a + c) / 2], [0.07, 0.2, c - a], { color: CREAM, omit: 'yYzZ' })
  const hole = ([a, c]: readonly [number, number, string]) => ['w', a, c] as const
  skirting(b, HALL_W, HALL_E, NORTH, 125, F, [['e', 120.95, 122.25], ['e', 113.15, 114.45], hole(BLUE), hole(GREEN), ['w', 123.25, 124.55], ['s', HALL_W, HALL_E], ['n', HALL_W, HALL_E]], '#4a4f52')
  skirting(b, HALL_W, HALL_E, 135, SOUTH, F, [['e', 136.95, 138.25], ['w', 136.95, 138.25], hole(ORANGE), hole(SOLIDS), ['n', HALL_W, HALL_E]], '#4a4f52')
  s.soft.room(HALL_W, HALL_E, NORTH, 125, F, top, { width: 0.55, open: 's' })
  s.soft.room(HALL_W, HALL_E, 135, SOUTH, F, top, { width: 0.55, open: 'n' })
  // Rooms that stay shut.
  shutDoor(s, [HALL_W, F, 106.6], 'e', { name: ['COMMUNICATION', 'AND GAME DESIGN'], leaves: 2, color: DOOR })
  shutDoor(s, [HALL_W, F, 102.6], 'e', { name: 'RESOURCE CENTRE', leaves: 2, color: DOOR })
  shutDoor(s, [HALL_E, F, 102.6], 'w', { name: 'SCULPTURE', leaves: 2, color: DOOR })
  shutDoor(s, [HALL_E, F, 108.6], 'w', { name: ['WEAVING AND', 'INTERIOR ARCHITECTURE'], color: DOOR })
  shutDoor(s, [HALL_W, F, 142.2], 'e', { name: 'LECTURE THEATRE', leaves: 2, color: DOOR })
  shutDoor(s, [HALL_W, F, 144.6], 'e', { name: 'ADDA', color: DOOR, bg: INK })
  shutDoor(s, [HALL_E, F, 143], 'w', { name: 'FASHION', color: DOOR })
  shutDoor(s, [HALL_E, F, 147.6], 'w', { name: 'PRODUCT DESIGN', leaves: 2, color: DOOR })
  // Room names by the open doors.
  const name = (z: number, east: boolean, text: string[]) => s.signs.sign([east ? HALL_E - 0.012 : HALL_W + 0.012, F + 1.65, z], east ? FACE.w : FACE.e, 0.46, 0.3, plate(text, { sub: 1 }), 300)
  name(120.5, true, ['PRINT', 'STUDIO'])
  name(115, true, ['LIVE ART', 'STUDIO'])
  name(122.95, false, ['CERAMICS'])
  name(138.75, true, ['DIGITAL', 'MEDIA LAB'])
  name(138.75, false, ['TEXTILES'])
  north(s)
  south(s)
}

/** Shell of a recess: coloured back, cream cheeks with a line at rail height, slatted low ceiling. */
function recess(s: Space, [z0, z1, color]: readonly [number, number, string]) {
  const { b } = s, zc = (z0 + z1) / 2, w = z1 - z0, cheek = '#eee9dd'
  floor(b, BACK - 0.1, WW, z0 - 0.15, z1 + 0.15, F, 'granite', '#a9adad')
  wallX(b, BACK - 0.075, z0 - 0.15, z1 + 0.15, F, HALL, { color })
  wallZ(b, z0 - 0.075, BACK, WW - 0.075, F, HALL, { color: cheek })
  wallZ(b, z1 + 0.075, BACK, WW - 0.075, F, HALL, { inner: cheek })
  for (const [z, k] of [[z0, 1], [z1, -1]] as const) b.box('paint', [BACK + DEPTH / 2, F + 1, z + k * 0.004], [DEPTH, 0.012, 0.008], { color: '#a8a396', omit: k > 0 ? 'zxX' : 'ZxX' })
  ceiling(s, BACK, WW + 0.075, z0, z1, F + LOW + 0.12, { color: '#efece4' })
  b.box('plaster', [WW, F + (LOW + 0.05 + HALL) / 2, zc], [0.15, HALL - LOW - 0.05, w], { color: CREAM, collide: true, omit: 'zZY' })
  b.box('light', [WW - 0.35, F + LOW + 0.1, zc], [0.1, 0.04, w - 0.5], { omit: 'Y' })
  s.soft.strip([BACK + 0.01, F + LOW, z1], [BACK + 0.01, F + LOW, z0], [BACK + 0.01, F + 0.2, z0], [BACK + 0.01, F + 0.2, z1], 2.2, [1.4, 1.38, 1.3])
  s.soft.patch(BACK + DEPTH / 2, F + 0.013, zc, 1.8, w - 0.2, 0.7, 0.7)
}

function north(s: Space) {
  const { b } = s
  recess(s, GREEN)
  recess(s, BLUE)
  const red = { kind: 'gown', top: '#b3202c', skirt: '#a81c28', trim: '#e0b070' } as const, white = '#f1efe8', navy = '#1f3f8a'
  const row = (z0: number, sets: Outfit[]) => sets.forEach((o, i) => outfit(b, [BACK + 0.75 + (i % 2) * 0.18, F, z0 + 0.34 + i * 0.6], Math.PI / 2 + (i - 1.5) * 0.1, o))
  row(GREEN[0], [red, { ...red, kind: 'tiers', skirt: '#c32a35', trim: '#8f1722' }, { ...red, top: '#8f1722' }, { ...red, skirt: '#c02733' }])
  row(BLUE[0], [{ kind: 'trousers', top: white, skirt: white, trim: '#d9d6cc' }, { kind: 'tiers', top: '#3a5fb0', skirt: navy, trim: '#5a7fc8' }, { kind: 'trousers', top: '#dfe6f2', skirt: white, trim: navy }, { kind: 'tiers', top: white, skirt: navy, trim: '#2c56a8' }])
  for (const [z0, z1] of [GREEN, BLUE]) b.collider([BACK + 0.62, F + 0.85, (z0 + z1) / 2], [1.2, 1.7, z1 - z0])
  s.signs.sign([HALL_W + 0.012, F + 1.62, 114.78], FACE.e, 0.42, 0.3, plate(['FASHION', 'Student work'], { bg: '#365e4d', sub: 0.8 }), 260)
  // Cream blouses on forms, just before the recesses.
  for (const z of [115.35, 116.15]) {
    outfit(b, [HALL_W + 0.34, F, z], Math.PI / 2, { kind: 'blouse', top: '#efe4cd', skirt: '#efe4cd' })
    b.collider([HALL_W + 0.3, F + 0.8, z], [0.44, 1.6, 0.5])
    s.soft.patch(HALL_W + 0.36, F + 0.013, z, 0.8, 0.8, 0.5)
  }
  // Ceramics window: dark glass behind a striped blind, and a long white plinth of pots under it.
  const [z0, z1] = [117.1, 122.3], zc = (z0 + z1) / 2, y0 = F + 0.95, h = 1.65
  b.box('gloss', [HALL_W + 0.008, y0 + h / 2, zc], [0.016, h, z1 - z0], { color: '#1d2226', omit: 'x' })
  for (let i = 0; i < 9; i++) b.box('fabric', [HALL_W + 0.024, y0 + 0.12 + i * 0.178, zc], [0.012, 0.085, z1 - z0 - 0.1], { color: '#f2f1ec', omit: 'x' })
  for (const [y, z, q, w] of [[y0, zc, 0.06, z1 - z0], [y0 + h, zc, 0.06, z1 - z0], [y0 + h / 2, z0, h, 0.06], [y0 + h / 2, z1, h, 0.06]] as const) b.box('paint', [HALL_W + 0.03, y, z], [0.06, q, w], { color: INK, omit: 'x' })
  b.box('paint', [HALL_W + 0.19, F + 0.58, zc], [0.36, 0.1, z1 - z0], { color: '#f6f5f1' })
  b.box('paint', [HALL_W + 0.34, F + 0.42, zc], [0.03, 0.24, z1 - z0], { color: '#f6f5f1' })
  for (const z of [z0 + 0.02, zc, z1 - 0.02]) b.box('paint', [HALL_W + 0.19, F + 0.27, z], [0.34, 0.54, 0.04], { color: '#efeee9', omit: 'yY' })
  b.collider([HALL_W + 0.19, F + 0.32, zc], [0.36, 0.64, z1 - z0])
  s.soft.patch(HALL_W + 0.25, F + 0.013, zc, 0.9, z1 - z0 + 0.4, 0.5, 0.4)
  for (let i = 0; i < 14; i++) pot(b, [0, 3, 2, 0, 1, 2][i % 6], [HALL_W + 0.17 + (i % 2) * 0.05, F + 0.63, z0 + 0.25 + i * 0.362], 0.62 + ((i * 5) % 4) * 0.1, ['#a8583c', '#8a5638', '#b9683f', '#7a4630', '#c08a5c'][(i * 3) % 5])
  // Student sheets pinned up opposite, and studies in frames further on.
  s.signs.sign([HALL_E - 0.012, F + 1.65, 118.4], FACE.w, 2.9, 1.5, pinUp, 130)
  const warm = ['#d23b2f', '#f0a02c', '#1f1f22', '#2f7fa5', '#f3ead7'], cool = ['#3b7a57', '#e8d9b5', '#c1592f', '#24465e']
  ;[[110.4, 2], [111.7, 1]].forEach(([z, k], i) => framed(s, [HALL_E, F + 1.65, z], 'w', 1.05, 0.8, abstract(k + i * 4, '#f1e7d2', i % 2 ? warm : cool), { ppm: 150 }))
  // Table of card models, on the right as you walk north.
  const x = HALL_E - 0.34, zt = 105.6
  bench(b, [x, F, zt], Math.PI / 2, { w: 1.9, d: 0.56, h: 0.76, top: '#26282b', leg: '#e9e7e2' })
  s.soft.patch(x, F + 0.013, zt, 1.2, 2.4, 0.5, 0.4)
  const card = '#b98f5e', y = F + 0.76
  for (const [dz, w] of [[-0.6, 0.42], [0.62, 0.34]] as const) {
    for (const k of [-1, 1]) b.box('paint', [x, y + 0.14, zt + dz + k * (w / 2)], [0.3, 0.28, 0.015], { color: card })
    b.box('paint', [x, y + 0.285, zt + dz], [0.32, 0.015, w + 0.03], { color: '#c79d6b' })
    b.box('paint', [x + 0.1, y + 0.09, zt + dz], [0.015, 0.18, w], { color: '#a87f50' })
  }
  b.tube('paint', [x, y, zt + 0.05], [x, y + 0.1, zt + 0.05], 0.2, { r2: 0.17, seg: 18, caps: true, color: card })
  b.tube('paint', [x + 0.03, y + 0.1, zt + 0.05], [x + 0.03, y + 0.2, zt + 0.05], 0.12, { r2: 0.1, seg: 16, caps: true, color: '#c79d6b' })
  tinyChair(b, [x - 0.14, y, zt - 0.24], [0, 0.6, 0], '#f4f4f1', 1.1)
}

/** Loose sheets of drawings and photographs, pinned close together. */
const pinUp: Draw = (g, w, h) => {
  const r = rng(23)
  for (let i = 0; i < 34; i++) {
    const q = h * (0.13 + r() * 0.1), v = q * (r() > 0.5 ? 1.35 : 0.75), x = w * (0.02 + ((i % 9) / 9) * 0.96), y = h * (0.02 + Math.floor(i / 9) * 0.25 + r() * 0.03)
    fillAt(g, x, y, q, v, ['#fbfaf6', '#eef0f0', '#f4efe2'][i % 3])
    if (i % 3 === 0) fillAt(g, x + q * 0.1, y + v * 0.12, q * 0.8, v * 0.5, ['#7fa08a', '#a9b7c4', '#d0a07a', '#5a6673'][i % 4])
    g.fillStyle = '#6a7177'
    for (let k = 0; k < 4; k++) g.fillRect(x + q * 0.1, y + v * (0.68 + k * 0.07), q * (0.5 + r() * 0.3), Math.max(1, v * 0.025))
  }
}
const fillAt = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => {
  g.fillStyle = color
  g.fillRect(x, y, w, h)
}

const SOLID = new THREE.IcosahedronGeometry(1, 0)

function south(s: Space) {
  const { b } = s
  recess(s, ORANGE)
  recess(s, SOLIDS)
  stickBall(b, [BACK + 1.02, F, (ORANGE[0] + ORANGE[1]) / 2])
  s.soft.patch(BACK + 1.02, F + 0.014, (ORANGE[0] + ORANGE[1]) / 2, 2.1, 2.4, 0.5, 0.6)
  // Folded solids: a chain at eye height from dark to pale, a few larger ones on the floor.
  const [z0, z1] = SOLIDS, blues = ['#142445', '#1c3767', '#26508f', '#3a70b8', '#5c93d2', '#8ab6e4', '#b5d3f0', '#dbe9f7']
  blues.forEach((color, i) => {
    const t = i / 7, z = z0 + 0.22 + t * (z1 - z0 - 0.44), y = F + 2.12 - 0.3 * Math.sin(t * Math.PI), x = BACK + 0.55
    b.geometry('paint', SOLID, [x, y, z], { scale: 0.155, rot: [i * 0.7, i * 0.4, 0], color, uv: 'keep' })
    b.box('paint', [x, (y + F + LOW + 0.12) / 2, z], [0.004, F + LOW + 0.12 - y, 0.004], { color: '#dfe5e8', omit: 'yY' })
  })
  for (const [dx, dz, q, i] of [[0.45, 0.5, 0.24, 7], [0.95, 0.38, 0.16, 6], [0.4, 1.02, 0.17, 5], [0.9, 0.95, 0.13, 0]] as const) b.geometry('paint', SOLID, [BACK + dx, F + q * 0.8, z0 + dz], { scale: q, rot: [0.4, i, 0.2], color: blues[i], uv: 'keep' })
  b.collider([BACK + 0.65, F + 0.3, z0 + 0.7], [1.1, 0.6, 1.2])
  easel(s, [BACK + 0.7, F, z1 - 0.5], LOOK.w, abstract(9, '#f7f4ec', ['#8ab6e4', '#26508f', '#dbe9f7']), 0.5, 0.6)
  // The cream column between textiles and the lecture theatre.
  b.box('stone', [HALL_W + 0.12, F + HALL / 2, 140.2], [0.24, HALL, 0.7], { color: '#eadfc8', collide: true, omit: 'xyY' })
  for (let i = 0; i < 12; i++) for (const k of [-1, 1]) b.box('stone', [HALL_W + 0.25, F + 0.42 + i * 0.22, 140.2 + k * 0.15], [0.03, 0.19, 0.27], { color: i % 3 === (k > 0 ? 0 : 1) ? '#d5b98c' : '#e6d6b6', omit: 'x' })
  // Tall strips about design classics, hung edge to edge at uneven heights.
  for (let i = 0; i < 8; i++) s.signs.sign([HALL_E - 0.014 - (i % 2) * 0.006, F + 1.75 + [0.08, -0.06, 0.12, 0, -0.1, 0.06, -0.02, 0.1][i], 139.5 + i * 0.285], FACE.w, 0.28, 1.85, designStrip(i), 120)
  for (const [i, z] of [145.05, 149.3].entries()) framed(s, [HALL_E, F + 1.65, z], 'w', 0.9, 1.2, abstract(30 + i * 3, '#f4eee0', ['#2f7fa5', '#c3202f', '#365e4d', '#f0a02c']), { ppm: 150, frame: '#f3efe6' })
  // Character board on its own feet, then black doors across from it.
  const cz = 151.2, cx = HALL_E - 0.2
  b.box('paint', [cx, F + 1.02, cz], [0.07, 1.95, 1.05], { color: '#f7f6f3', collide: true })
  for (const k of [-0.4, 0.4]) b.box('paint', [cx, F + 0.03, cz + k], [0.36, 0.04, 0.06], { color: '#e3e1dc' })
  s.signs.sign([cx - 0.038, F + 1.08, cz], FACE.w, 0.95, 1.75, characters, 170)
  s.soft.patch(cx, F + 0.013, cz, 0.8, 1.5, 0.55, 0.3)
  shutDoor(s, [HALL_W, F, 152.75], 'e', { leaves: 2, color: '#1b1d1f', frame: '#2a2d30', name: 'EXIT', glazed: true })
  endWall(s)
}

/** A ball of black sticks, taller than a person's chest, with doll-sized chairs caught all over it, on a wooden stand. */
function stickBall(b: Batch, p: P3) {
  const r = rng(77), R = 0.92, cy = F + 0.34 + R, wood = '#b07f4c'
  b.box('timber', [p[0], F + 0.29, p[2]], [1.55, 0.09, 1.55], { color: wood })
  for (const i of [-1, 1]) for (const k of [-1, 1]) b.tube('timber', [p[0] + i * 0.65, F, p[2] + k * 0.65], [p[0] + i * 0.65, F + 0.25, p[2] + k * 0.65], 0.05, { r2: 0.065, seg: 8, color: '#8d6238' })
  b.collider([p[0], F + 1.05, p[2]], [1.7, 2.1, 1.7])
  const n = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0)
  const aim = () => {
    const y = r() * 2 - 1, a = r() * Math.PI * 2, q = Math.sqrt(1 - y * y)
    n.set(Math.cos(a) * q, y, Math.sin(a) * q)
    u.crossVectors(Math.abs(n.y) > 0.9 ? v.set(1, 0, 0) : up, n).normalize()
    v.crossVectors(n, u)
    return r() * Math.PI
  }
  for (let i = 0; i < 170; i++) {
    const a = aim(), half = 0.34 + r() * 0.2, d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)), c = n.clone().multiplyScalar(R * (0.9 + r() * 0.05))
    const e = (k: number): P3 => [p[0] + c.x + d.x * half * k, cy + c.y + d.y * half * k, p[2] + c.z + d.z * half * k]
    b.tube('paint', e(-1), e(1), 0.013, { seg: 4, color: i % 5 ? '#151617' : '#26231f' })
  }
  const dye = ['#c3303a', '#2b4f9a', '#e9e2d0', '#b98a5a', '#d8a33a'], turn = new THREE.Euler(), q = new THREE.Quaternion()
  for (let i = 0; i < 30; i++) {
    aim()
    q.setFromUnitVectors(up, n)
    turn.setFromQuaternion(q)
    if (n.y > -0.75) tinyChair(b, [p[0] + n.x * R * 0.98, cy + n.y * R * 0.98, p[2] + n.z * R * 0.98], [turn.x, turn.y, turn.z], dye[i % 5], 1.25)
  }
}

/** Tall poster about one everyday object, drawn as a flat outline. */
const designStrip = (i: number): Draw => (g, w, h) => {
  fill(g, w, h, ['#121417', '#1d2b33', '#e9e6df', '#23211e', '#8fb0bd', '#17181a', '#d9d4c8', '#7c8f6a'][i])
  const ink = [2, 4, 6].includes(i) ? '#22262a' : '#e9ecee'
  g.strokeStyle = g.fillStyle = ink
  g.lineWidth = w * 0.02
  for (let k = 0; k < 4; k++) {
    const y = h * (0.2 + k * 0.18), x = w / 2, q = w * 0.26, kind = (k + i) % 4
    g.beginPath()
    if (kind === 0) g.rect(x - q, y - q * 0.7, q * 2, q * 1.4)
    else if (kind === 1) g.arc(x, y, q * 0.9, 0, 7)
    else if (kind === 2) { g.moveTo(x - q, y + q); g.lineTo(x - q * 0.6, y - q); g.lineTo(x + q * 0.6, y - q); g.lineTo(x + q, y + q); g.moveTo(x - q * 0.8, y); g.lineTo(x + q * 0.8, y) }
    else { g.moveTo(x, y - q); g.lineTo(x, y + q); g.ellipse(x, y - q, q, q * 0.5, 0, 0, 7) }
    g.stroke()
    g.fillRect(w * 0.14, y + q * 1.15, w * 0.5, h * 0.004)
    g.fillRect(w * 0.14, y + q * 1.15 + h * 0.01, w * 0.34, h * 0.004)
  }
  line(g, ['radio', 'trolley', 'camera', 'guitar', 'clock', 'lamp', 'chair', 'kettle'][i], w * 0.1, h * 0.05, h * 0.03, { align: 'left', weight: 700, color: ink, max: w * 0.8 })
}
/** Twenty small characters on bright squares; all invented. */
const characters: Draw = (g, w, h) => {
  fill(g, w, h, '#f7f6f3')
  const ground = ['#e8b730', '#8f4a8b', '#2f7fa5', '#d8c5e6', '#b33a3a', '#3b7a57', '#e2762a', '#24465e'], coat = ['#22262a', '#f4efe2', '#c3202f', '#3a5fb0', '#5b8f3a'], skin = ['#8d5a3b', '#c98f62', '#e8c39a', '#5f3d2a']
  for (let i = 0; i < 20; i++) {
    const q = w * 0.225, x = w * 0.035 + (i % 4) * w * 0.235, y = h * 0.02 + Math.floor(i / 4) * h * 0.193, c = x + q / 2
    fillAt(g, x, y, q, q * 1.5, ground[(i * 3) % 8])
    const at = (px: number, py: number, rx: number, ry: number, color: string) => { g.fillStyle = color; g.beginPath(); g.ellipse(c + px * q, y + py * q, rx * q, ry * q, 0, 0, 7); g.fill() }
    at(0, 1, 0.2, 0.3, coat[i % 5])
    for (const k of [-1, 1]) at(k * 0.1, 1.32, 0.06, 0.13, '#2a2622')
    at(0, 0.5, 0.19, 0.22, skin[i % 4])
    at(0, 0.36, 0.22, 0.13, ['#2a1c16', '#d23b2f', '#3b9a57', '#e8d9b5'][(i * 5) % 4])
    for (const k of [-1, 1]) at(k * 0.07, 0.52, 0.022, 0.03, '#17181a')
  }
}

/** The south end: comic mural on the left, knotted cloth in white frames on the right, and a wide window with words on it. */
function endWall(s: Space) {
  const { b } = s, z = SOUTH, sill = 0.95, h = 1.85, w = 2.3, xc = (HALL_W + HALL_E) / 2, y0 = F + sill
  wallZ(b, z + 0.075, WW, WE, F, HALL, { inner: CREAM, collide: false, gaps: [{ at: xc, w, h, sill, fill: 'open' }] })
  b.collider([xc, F + HALL / 2, z + 0.075], [2.65, HALL, 0.15])
  const pane = IN.z1 - 0.06
  s.view.pane([xc + w / 2, y0, pane], [xc - w / 2, y0, pane], [xc - w / 2, y0 + h, pane], [xc + w / 2, y0 + h, pane])
  for (const x of [-w / 2 + 0.03, -0.32, w / 2 - 0.03]) b.box('paint', [xc + x, y0 + h / 2, z + 0.1], [0.06, h, 0.08], { color: INK, omit: 'yYZ' })
  for (const y of [0.03, 1.28, h - 0.03]) b.box('paint', [xc, y0 + y, z + 0.1], [w, 0.06, 0.08], { color: INK, omit: 'xXZ' })
  b.box('granite', [xc, y0 - 0.02, z - 0.02], [w + 0.1, 0.04, 0.2], { color: '#6d7174' })
  s.soft.patch(xc, F + 0.014, z - 1.6, 2.5, 3.6, [1.55, 1.5, 1.4], 1.2, 'day')
  // Strips of lettering hung in front of the glass.
  for (const [i, [t, x, y, sw, sh, turn]] of ([['ARTIFICIAL', 0.4, 1.6, 1.35, 0.3, 0.05], ['INTELLIGENCE', -0.42, 1.16, 1.2, 0.24, 0], ['VS', -0.2, 0.76, 0.4, 0.26, -0.04], ['DESIGNER', 0.36, 0.34, 1.3, 0.38, -0.07]] as const).entries()) {
    const c = Math.cos(turn), n = Math.sin(turn), at = (u: number, v: number): P3 => [xc + x - (u * c - v * n), y0 + y + u * n + v * c, z - 0.03]
    s.signs.panel(s.signs.cell(sw, sh, (g, cw, ch) => {
      if (i < 3) fill(g, cw, ch, '#f4f5f5')
      line(g, t, cw / 2, ch * 0.54, ch * 0.78, { weight: 800, color: '#141517', max: cw * 0.94 })
    }, 170), [at(-sw / 2, -sh / 2), at(sw / 2, -sh / 2), at(sw / 2, sh / 2), at(-sw / 2, sh / 2)])
  }
  // Knotted white net from the ceiling, over two plants.
  for (let i = 0; i < 5; i++) b.tube('timber', [xc - 0.7, F + HALL - 0.35, 156.85 + i * 0.16], [xc + 0.7, F + HALL - 0.35, 156.85 + i * 0.16], 0.014, { seg: 5, color: '#6b4a33' })
  for (const k of [-0.6, 0.6]) b.box('paint', [xc + k, F + HALL - 0.17, 157.2], [0.005, 0.34, 0.005], { color: '#cfd6d8', omit: 'yY' })
  const cell = s.signs.cell(1.3, 1.1, net, 170)
  for (const [zn, ry] of [[156.95, FACE.n], [157.3, FACE.n], [157.31, FACE.s]] as const) s.signs.hang(cell, [xc, F + HALL - 0.92, zn], ry, 1.3, 1.1)
  leafy(b, [xc + 0.75, F, 157.85], 1.05, 1)
  leafy(b, [xc - 0.2, F, 157.95], 0.9, 2)
  // Three rows of framed knots along the west wall.
  const knots = [0, 1].map((i) => s.signs.cell(0.62, 0.4, knot(i), 150))
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
    const p: P3 = [HALL_W, F + 1.05 + r * 0.56, 154.5 + i * 0.78 + (r % 2) * 0.1]
    b.box('paint', [p[0] + 0.02, p[1], p[2]], [0.04, 0.5, 0.72], { color: '#fbfbf9', omit: 'x' })
    s.signs.hang(knots[(r + i) % 2], [p[0] + 0.043, p[1], p[2]], FACE.e, 0.6, 0.38)
  }
  s.signs.sign([HALL_E - 0.012, F + 1.65, 156.2], FACE.w, 3.9, 2.1, comic, 110)
}
const net: Draw = (g, w, h) => {
  g.strokeStyle = '#f4f2ec'
  g.lineWidth = w * 0.012
  const n = 15, m = 10
  for (let i = 0; i <= n; i++) {
    const deep = 0.62 + 0.36 * Math.abs(Math.sin(i * 1.9)), x = (w * (i + 0.5)) / (n + 1)
    for (const k of [-1, 1]) {
      g.beginPath()
      for (let j = 0; j <= m * deep; j++) g.lineTo(x + ((j % 2 ? k : 0) * w) / (n + 1) / 2, (h * j) / m)
      g.stroke()
    }
  }
}
const knot = (i: number): Draw => (g, w, h) => {
  fill(g, w, h, '#17181a')
  for (const k of [0, 1]) {
    const x0 = w * (0.1 + k * 0.42), q = w * 0.38
    fillAt(g, x0, h * 0.14, q, h * 0.72, '#d8ceb9')
    g.strokeStyle = '#8f8570'
    g.lineWidth = w * 0.01
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
      g.beginPath()
      if (i + k === 1) g.arc(x0 + q * ((c + 0.5) / 6), h * (0.14 + 0.12 * (r + 0.5)), q * 0.07, (r + c) % 2, 4)
      else { g.moveTo(x0 + (q * c) / 6, h * (0.14 + 0.12 * r)); g.lineTo(x0 + (q * (c + 1)) / 6, h * (0.14 + 0.12 * (r + ((c + r) % 2 ? 1 : 0.4)))) }
      g.stroke()
    }
  }
}
/** Comic page as a mural: bright panels, rounded figures, speech balloons without words. */
const comic: Draw = (g, w, h) => {
  fill(g, w, h, '#f7f6f2')
  const ground = ['#7fc4e8', '#f2c14a', '#e8604a', '#8fd0a4', '#c9a3dc', '#f4efe2', '#3a70b8']
  let i = 0
  for (const [y, k, cols] of [[0.02, 0.3, [0.3, 0.42, 0.28]], [0.35, 0.3, [0.45, 0.25, 0.3]], [0.68, 0.3, [0.26, 0.34, 0.4]]] as const) {
    let x = 0.01
    for (const c of cols) {
      const [px, py, pw, ph] = [w * x, h * y, w * (c * 0.98 - 0.012), h * k]
      fillAt(g, px, py, pw, ph, ground[i % 7])
      g.save()
      g.beginPath()
      g.rect(px, py, pw, ph)
      g.clip()
      const cx = px + pw * (i % 2 ? 0.34 : 0.62), dot = (dx: number, dy: number, rx: number, ry: number, color: string) => { g.fillStyle = color; g.beginPath(); g.ellipse(cx + dx * ph, py + dy * ph, rx * ph, ry * ph, 0, 0, 7); g.fill() }
      dot(0, 1.05, 0.34, 0.42, ['#24465e', '#c3202f', '#2f8a5a', '#f2c14a'][i % 4])
      dot(0, 0.5, 0.2, 0.22, ['#8d5a3b', '#c98f62', '#e8c39a'][i % 3])
      dot(0, 0.36, 0.23, 0.14, ['#2a1c16', '#3a2a5a', '#7a3a1c'][i % 3])
      for (const s of [-1, 1]) dot(s * 0.08, 0.52, 0.025, 0.035, '#17181a')
      dot(i % 2 ? 0.75 : -0.7, 0.3, 0.27, 0.17, '#ffffff')
      g.fillStyle = '#3a3f44'
      for (let n = 0; n < 3; n++) g.fillRect(cx + (i % 2 ? 0.6 : -0.86) * ph, py + (0.23 + n * 0.06) * ph, (0.3 - n * 0.06) * ph, ph * 0.018)
      g.restore()
      g.strokeStyle = '#17181a'
      g.lineWidth = h * 0.008
      g.strokeRect(px, py, pw, ph)
      x += c * 0.98
      i++
    }
  }
}

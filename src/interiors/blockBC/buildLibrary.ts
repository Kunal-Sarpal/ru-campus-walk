/**
 * Ashok Goel Library, Block B levels 2 and 3. The rooms and their order follow the lead video's sketch; which way
 * the plan faces, and what stands on the upper floor, is inferred. You come in from the landing in the west: bag racks
 * and the community's books on your left, the oval ahead.
 */
import { CircleGeometry } from 'three'
import { Batch, beam, column, putProp, railing, rng, slab, wall } from '../../kit'
import { BLOCK_B, inner } from '../../world/buildings'
import type { P2, P3 } from '../../types'
import { decal } from './atlas'
import { COVERS, libraryAtlas as A, sutraWidth } from './libraryArt'
import { chair, cassette, corner, disc, magazines, pouffe, raft, readingTable, triangles, woodTable, type Furniture } from './furniture'
import { C, SLAB, Y, blindWindow, glassScreen, lining, onWall, openGlassLeaf, patch, shutDoor, skirting, soffit } from './shared'
import { CEILING } from './sizes'
import { STONE, buildLanding } from './buildLanding'
import { WELL } from './redStair'
import { OVAL, buildStair, rimFloor, rimRail } from './stair'
import { SUTRAS } from './sutras'

const core = BLOCK_B.core, box = inner(BLOCK_B)
/** Block B's rooms stop at the terrace wall. */
const X0 = BLOCK_B.voids[1].x1 + 0.3, X1 = box.x1, Z0 = box.z0, Z1 = box.z1
/** Atrium's east wall, its glass front on the gallery, the solid wall by the stair, and the glass wall with the sutras. */
const EAST = core.x0 - 0.2, FRONT = 126.6, NORTH = 129.5, BESIDE = 0.5, GLASS = 141.7
export const LIBRARY = { X0, X1, Z0, Z1, EAST, FRONT, NORTH, BESIDE, GLASS }
const Y2 = Y[2], Y3 = Y[3]
const HEAD = 2.7
const door = (id: string) => BLOCK_B.doors.find((d) => d.id === id)!

const N = 0, S = Math.PI, W = Math.PI / 2, E = -Math.PI / 2
const INK = '#232528', RED = '#b5121f', MAGENTA = '#b32a6b', LIME = '#9cbb2f', SLATE = '#53575c'

/** Carpet tiles, half a metre by one, coloured by `tone`; runs of one colour become one quad. */
function carpet(b: Batch, x: [number, number], z: [number, number], y: number, tone: (i: number, j: number) => string) {
  const nx = Math.round(x[1] - x[0]), nz = Math.round((z[1] - z[0]) * 2), w = (x[1] - x[0]) / nx, d = (z[1] - z[0]) / nz
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx;) {
    const color = tone(i, j)
    let k = i + 1
    while (k < nx && tone(k, j) === color) k++
    patch(b, 'fabric', [x[0] + i * w, x[0] + k * w], [z[0] + j * d, z[0] + (j + 1) * d], y, color)
    i = k
  }
}
const noise = (i: number, j: number) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s) }
const GREYS = ['#8d9293', '#858a8c', '#949999'], MOSS = ['#4f7a45', '#456e3e', '#5b8349'], LIMES = ['#a3b936', '#97ad30']
/** Grey field; a mossy band that wanders; lime tiles scattered along its edge. */
const field = (seed: number, centre: (x: number) => number, wide: number) => (i: number, j: number) => {
  const off = (j / 2 - centre(i)) / wide, n = noise(i + seed, j)
  if (Math.abs(off) < 0.55 + n * 0.35) return n < 0.16 ? GREYS[1] : MOSS[Math.floor(n * 17) % 3]
  if (Math.abs(off) < 1.25 && n > 0.42) return LIMES[Math.floor(n * 31) % 2]
  return GREYS[Math.floor(noise(i * 3 + seed, j * 5) * 3)]
}

/** Row of double-sided bays. */
function shelfRow(f: Furniture, x: number, y: number, z: number, bays: number, along: 'x' | 'z') {
  for (let i = 0; i < bays; i++) f.shelves.push(along === 'z' ? { p: [x, y, z + (i + 0.5) * 0.95], r: W } : { p: [x + (i + 0.5) * 0.95, y, z] })
}
/** Long desk with lime dividers and four chairs a side. */
function studyDesk(b: Batch, f: Furniture, x: number, y: number, z: number, k: number) {
  putProp(b, 'longDesk', [x, y, z])
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) chair(f, [x - 1.2 + i * 0.8, y, z + s * 0.92], s > 0 ? N : S, [RED, RED, LIME, RED, MAGENTA][(i + k + (s > 0 ? 2 : 0)) % 5])
}

/** White cubbies with red edges, four by four, with a few bags left in them. Its back is on `z`, facing south. */
function bagRack(b: Batch, x: number, y: number, z: number) {
  const n = 4, cell = 0.5, w = n * cell, d = 0.42, foot = 0.08, red = '#c3202f'
  b.box('paint', [x + w / 2, y + foot + w / 2, z + 0.015], [w, w, 0.03], { color: '#c9ccd6', omit: 'z' })
  for (let i = 0; i <= n; i++) {
    b.box('paint', [x + i * cell, y + foot + w / 2, z + d / 2], [0.025, w, d], { color: '#dfe1e8', omit: 'zZ' })
    b.box('paint', [x + w / 2, y + foot + i * cell, z + d / 2], [w, 0.025, d], { color: '#dfe1e8', omit: 'zZ' })
    b.box('paint', [x + i * cell, y + foot + w / 2, z + d], [0.04, w + 0.04, 0.012], { color: red })
    b.box('paint', [x + w / 2, y + foot + i * cell, z + d], [w + 0.04, 0.04, 0.014], { color: red })
  }
  b.box('paint', [x + w / 2, y + foot / 2, z + d / 2], [w, foot, d - 0.03], { color: red, omit: 'y' })
  for (const [i, j, color] of [[0, 2, '#23262d'], [1, 2, '#8e2433'], [2, 2, '#2b3a55'], [1, 1, '#3b3f3a'], [3, 1, '#23262d'], [2, 0, '#5a4a3a']] as const) {
    const cx = x + (i + 0.5) * cell, cy = y + foot + j * cell + 0.013
    b.box('fabric', [cx, cy + 0.17, z + 0.24], [0.34, 0.34, 0.24], { color, omit: 'y' })
    b.box('fabric', [cx, cy + 0.12, z + 0.375], [0.24, 0.18, 0.05], { color, omit: 'z' })
    b.tube('fabric', [cx - 0.05, cy + 0.35, z + 0.24], [cx + 0.05, cy + 0.38, z + 0.24], 0.012, { seg: 5, color })
  }
  b.collider([x + w / 2, y + (foot + w) / 2, z + d / 2], [w, foot + w, d])
}

/** Drinking water: a white cabinet with a blue bottle on top. */
function cooler(b: Batch, x: number, y: number, z: number) {
  b.box('paint', [x, y + 0.48, z], [0.34, 0.96, 0.34], { color: '#eef0f1', omit: 'y', collide: true })
  b.box('paint', [x + 0.172, y + 0.72, z], [0.01, 0.2, 0.24], { color: '#50565c' })
  for (const [s, color] of [[-1, '#3f79b8'], [1, '#c3202f']] as const) b.box('paint', [x + 0.2, y + 0.76, z + s * 0.05], [0.05, 0.03, 0.03], { color })
  b.tube('paint', [x, y + 0.96, z], [x, y + 1.02, z], 0.07, { seg: 12, color: '#4f8fd0' })
  b.tube('paint', [x, y + 1.02, z], [x, y + 1.36, z], 0.14, { seg: 16, caps: true, color: '#4f8fd0' })
}

function outerWalls(b: Batch, day: Batch, level: 2 | 3) {
  const y = Y[level], h = CEILING[level] - y, color = C.white
  const link = door(`b-link-${level}`), out = door('b-terrace')
  // On this level the landing's own wall stands north of the library in the west.
  const w0 = level === 2 ? 134.3 : Z0
  const gap = (at: number, d: { width: number; height: number }) => ({ at, width: d.width + 0.1, height: d.height + 0.05 })
  lining(b, { from: [EAST, Z0 + 0.025], to: [X0, Z0 + 0.025], y, height: h, color, openings: [gap(EAST - link.p[0], link)] })
  const glazed = BLOCK_B.glazing[0]
  lining(b, {
    from: [X0 + 0.025, w0], to: [X0 + 0.025, Z1], y, height: h, color,
    openings: level === 2 ? [{ at: (glazed.from + glazed.to) / 2 - w0, width: glazed.to - glazed.from, height: glazed.y1 - glazed.y0, sill: glazed.y0 - y }] : [],
  })
  if (level === 2) b.collider([X0 + 0.02, (glazed.y0 + glazed.y1) / 2, (glazed.from + glazed.to) / 2], [0.04, glazed.y1 - glazed.y0, glazed.to - glazed.from])
  lining(b, { from: [X0, Z1 - 0.025], to: [X1, Z1 - 0.025], y, height: h, color })
  lining(b, { from: [X1 - 0.025, Z1], to: [X1 - 0.025, core.z1], y, height: h, color })
  /** Blinds along one wall, given by world positions. */
  const windows = (from: P2, to: P2, list: readonly (readonly [at: number, w: number])[], sill = 0.35, high = 2.65) => onWall(b, from, to, y, () => {
    day.at([from[0], y, from[1]], Math.atan2(-(to[1] - from[1]), to[0] - from[0]), () => {
      for (const [at, w] of list) blindWindow(b, day, at, sill, w, high, { transom: 0.95 })
    })
  })
  const south = [-6.9, -2.1, 2.7, 7.3, 12.4, 17.3].map((x) => [X1 - x, x > 10 ? 3.6 : 3.9] as const)
  windows([X1, Z1 - 0.05], [X0, Z1 - 0.05], south)
  onWall(b, [X1, Z1 - 0.05], [X0, Z1 - 0.05], y, (n) => skirting(b, 0, n))
  windows([X1 - 0.05, core.z1 + 0.3], [X1 - 0.05, Z1], level === 2 ? [[11.7, 3], [15.6, 2.4]] : [[4, 3.6], [9.4, 3.8], [14.8, 3.8], [20.4, 3.8]])
  windows([X0 + 0.05, Z1], [X0 + 0.05, Z0], level === 2 ? [[Z1 - 136.75, 2.5]] : [[Z1 - 130.4, 3.4], [Z1 - 135.2, 3.4], [Z1 - 140, 3.4], [10.6, 3.6], [5.4, 3.6]])
  // The glazed pair to the terrace is kept shut.
  if (level === 2) onWall(b, [X0 + 0.05, Z1], [X0 + 0.05, Z0], y, () => {
    day.at([X0 + 0.05, y, Z1], W, () => blindWindow(b, day, Z1 - out.p[2], 0.06, out.width, out.height - 0.06, { cols: 2 }))
    for (const s of [-1, 1]) b.box('chrome', [Z1 - out.p[2] + s * 0.09, 1.1, 0.12], [0.025, 0.5, 0.025])
  })
  windows([X0, Z0 + 0.05], [EAST, Z0 + 0.05], [[3.2, 3.6], [link.p[0] - X0 + 4.4, 3.8], [link.p[0] - X0 + 9.4, 3.2]])
}

function atrium(b: Batch, art: Batch, f: Furniture) {
  const y = Y2, top = CEILING[2], h = top - y
  // --- North: solid beside the stair, then set forward and glazed towards the gallery.
  wall(b, { from: [X0 - 0.2, NORTH], to: [BESIDE + 0.1, NORTH], y, height: h, color: C.white })
  wall(b, { from: [BESIDE, NORTH], to: [BESIDE, FRONT], y, height: h, color: C.white })
  onWall(b, [EAST, FRONT], [BESIDE, FRONT], y, (n) => {
    b.box('plaster', [n / 2, (HEAD + h) / 2, 0], [n, h - HEAD, 0.2], { color: C.white, collide: true, omit: 'xXY' })
    glassScreen(b, 0, n, HEAD, { pane: 1.4 })
  })
  onWall(b, [X0, NORTH + 0.1], [BESIDE, NORTH + 0.1], y, (n) => skirting(b, 0, n, INK))
  onWall(b, [BESIDE, NORTH - 0.1], [X0, NORTH - 0.1], y, (n) => skirting(b, 0, n - 1.6, INK))
  decal(art, A, 'bridge', [door('b-link-2').p[0], y + 2.75, Z0 + 0.06], N, 1.3, 0.28)
  bagRack(b, -9.25, y, NORTH + 0.1)
  cooler(b, X0 + 0.24, y, 134.85)

  // --- East wall: tall shelves, book processing, and the white counter behind glass.
  wall(b, { from: [EAST + 0.1, 132], to: [EAST + 0.1, GLASS + 0.1], y, height: h, color: C.white, openings: [{ at: 138.4 - 132, width: 4.4, height: 1.65, sill: 1.0, fill: 'open' }] })
  onWall(b, [EAST, FRONT], [EAST, GLASS], y, () => {
    const at = (z: number) => z - FRONT
    skirting(b, 0, at(134.2))
    shutDoor(b, at(134.9), 0, { w: 1, h: 2.1, color: '#2d2a2b', frame: '#1f1d1e' })
    // Counter front, top and the glass above it.
    b.box('paint', [at(138.4), 0.5, 0.22], [4.5, 1, 0.44], { color: '#f4f3f0', omit: 'zy', collide: true })
    b.box('paint', [at(138.4), 1.02, 0.1], [4.6, 0.05, 0.78], { color: '#ffffff' })
    for (const x of [136.2, 137.67, 139.13, 140.6]) b.box('paint', [at(x), 1.83, -0.05], [0.05, 1.62, 0.06], { color: C.dark })
    for (const [a, c] of [[136.2, 137.67], [139.13, 140.6]] as const) b.quad('clearGlass', [[at(c), 1.05, -0.05], [at(a), 1.05, -0.05], [at(a), 2.64, -0.05], [at(c), 2.64, -0.05]])
    for (let i = 0; i < 9; i++) b.box('paint', [at(137.7) - 0.06 + (i % 3) * 0.008, 1.06 + i * 0.03, 0.28], [0.24, 0.028, 0.17], { color: ['#8e2f2f', '#2f4d73', '#d8cfbd', '#3f6b4c', '#c9a24b'][i % 5], omit: 'y' })
    b.collider([at(138.4), 1.85, -0.05], [4.5, 1.7, 0.1])
  })
  // The issue room behind the counter.
  patch(b, 'granite', [core.x0, 14.8], [136, 140.9], y + 0.003, '#cfcac0')
  for (const [from, to] of [[[14.8, 136], [14.8, 140.9]], [[core.x0, 136], [14.8, 136]], [[14.8, 140.9], [core.x0, 140.9]]] as [P2, P2][]) {
    onWall(b, from, to, y, (n) => b.quad('plaster', [[0, 0, 0], [n, 0, 0], [n, h, 0], [0, h, 0]], { color: '#e6e0d3' }))
  }
  shelfRow(f, 14.4, y, 136.2, 4, 'z')
  putProp(b, 'wheeledChair', [12.9, y, 138.6], W, { color: '#2b2d31' })
  putProp(b, 'panelLight', [13.3, top, 138.4])
  decal(art, A, 'returns', [EAST - 0.45, y + 0.55, 138.4], W + S, 1.1, 0.29)
  decal(art, A, 'processing', [EAST - 0.02, y + 2.32, 134.9], E, 0.9, 0.19)

  shelfRow(f, EAST - 0.34, y, 128.2, 5, 'z')

  // --- The community's books on the wall you pass as you come in.
  const pitch = 0.62, first = -5.6, face = NORTH + 0.1
  decal(art, A, 'community', [first + 3 * pitch, y + 2.78, face + 0.015], N, 4.7, 0.44)
  for (let i = 0; i < COVERS; i++) {
    // Rows of seven, read from the left as you face the wall.
    const x = first + (i % 7) * pitch, cy = y + 2.12 - Math.floor(i / 7) * 0.72
    b.box('paint', [x, cy, face + 0.018], [0.47, 0.63, 0.036], { color: '#2b2320', omit: 'z' })
    b.box('paint', [x, cy, face + 0.037], [0.41, 0.57, 0.004], { color: '#f3efe6', omit: 'zxXyY' })
    decal(art, A, `cover${i}`, [x, cy, face + 0.041], N, 0.36, 0.497)
  }
  for (const x of [-5, -3.7, -2.4]) {
    b.tube('paint', [x, top, face + 0.75], [x, top - 0.12, face + 0.75], 0.05, { seg: 10, caps: true, color: C.dark })
    b.tube('light', [x, top - 0.12, face + 0.75], [x, top - 0.126, face + 0.75], 0.042, { seg: 10, caps: true })
  }
  b.box('paint', [EAST - 0.02, y + 1.65, 141.15], [0.04, 0.78, 0.7], { color: C.dark })
  decal(art, A, 'notices', [EAST - 0.045, y + 1.65, 141.15], E, 0.64, 0.72)

  // --- Glass wall to the study zone, with the sutras at reading height.
  onWall(b, [X0, GLASS], [EAST, GLASS], y, (n) => {
    const at = (x: number) => x - X0
    b.box('plaster', [n / 2, (HEAD + h) / 2, 0], [n, h - HEAD, 0.2], { color: C.white, collide: true, omit: 'xXY' })
    glassScreen(b, 0, at(-7.4), HEAD)
    glassScreen(b, at(-5.8), at(9.1), HEAD, { pane: 1.35 })
    glassScreen(b, at(10.7), n, HEAD)
  })
  openGlassLeaf(b, [-7.35, y, GLASS + 0.06], -W - 0.12, 0.76, 2.6)
  openGlassLeaf(b, [-5.85, y, GLASS + 0.06], -W + 0.12, 0.76, 2.6)
  openGlassLeaf(b, [9.15, y, GLASS + 0.06], -W - 0.12, 0.76, 2.6)
  openGlassLeaf(b, [10.65, y, GLASS + 0.06], -W + 0.12, 0.76, 2.6)
  // The first verse is on the left as you face the glass, which is east.
  const wide = SUTRAS.map((_, i) => sutraWidth(i))
  let east = 1.65 + wide.reduce((a, w) => a + w, 0) / 2
  for (const [i, w] of wide.entries()) {
    decal(art, A, `sutra${i}`, [east - w / 2, y + 1.42, GLASS - 0.06], S, w, 0.93)
    east -= w
  }

  // --- West side: shelves and red chairs at white tables under tall windows.
  for (const z of [135.5, 138.7]) shelfRow(f, X0 + 0.12, y, z, 2, 'x')
  for (const z of [136.5, 137.75]) readingTable(b, f, X0 + 1.45, y, z, false, [RED])

  // --- Ceiling: white, with a deep ring round the oval and beams running out from it.
  /** Kept on this side of the wall by the stair, which the oval all but touches. */
  const ring = (t: number, out: number): P2 => {
    const x = OVAL.x + Math.cos(t) * (OVAL.rx + out), z = OVAL.z + Math.sin(t) * (OVAL.rz + out)
    return [x, x < BESIDE + 0.6 ? Math.max(z, NORTH + 0.11) : z]
  }
  const M = 48, low = top - 0.22
  for (let i = 0; i < M; i++) {
    const [t0, t1] = [(i / M) * Math.PI * 2, ((i + 1) / M) * Math.PI * 2]
    const [a, c, d, e] = [ring(t0, 0), ring(t1, 0), ring(t1, 0.45), ring(t0, 0.45)]
    b.quad('plaster', [[a[0], low, a[1]], [c[0], low, c[1]], [c[0], top, c[1]], [a[0], top, a[1]]], { color: C.white })
    b.quad('plaster', [[a[0], low, a[1]], [e[0], low, e[1]], [d[0], low, d[1]], [c[0], low, c[1]]], { color: C.white })
    b.quad('plaster', [[d[0], low, d[1]], [e[0], low, e[1]], [e[0], top, e[1]], [d[0], top, d[1]]], { color: C.white })
    // A line of light tucked under the ring.
    if (i % 2 === 0) b.quad('light', [[e[0], low - 0.002, e[1]], [d[0], low - 0.002, d[1]], [d[0] * 0.985 + OVAL.x * 0.015, low - 0.002, d[1] * 0.985 + OVAL.z * 0.015], [e[0] * 0.985 + OVAL.x * 0.015, low - 0.002, e[1] * 0.985 + OVAL.z * 0.015]])
  }
  for (const [x, z] of [[X0, 132], [X0, 139.4], [EAST, 129.2], [EAST, 139.4]] as const) {
    const t = Math.atan2(z - OVAL.z, x - OVAL.x), p = ring(t, 0.3)
    beam(b, 'plaster', [p[0], top - 0.14, p[1]], [x, top - 0.14, z], 0.4, 0.28, { color: C.white })
  }
  for (const [x, z] of [[-6.4, 130.4], [-6.4, 138.6], [8, 127.55], [9.4, 138.8]] as const) column(b, [x, y, z], CEILING[3] - y, 0.62, { shape: 'round', material: 'plaster', color: C.white })
  for (const [x, z] of [[-8, 133.2], [10.4, 134.6], [5.4, 140.6], [-2.4, 140.6], [4.6, 128.2], [-3.6, 128.2], [-7, 125.1], [0.8, 125.1], [8.6, 125.1]] as const) putProp(b, 'panelLight', [x, top, z])
  for (const p of [[EAST - 0.5, 133.6], [EAST - 0.5, 127.4], [1.1, 127.2]] as const) putProp(b, 'planter', [p[0], y, p[1]])

  // Self-service kiosk and a rack of magazines.
  b.at([9.9, y, 137.2], E, () => {
    b.box('paint', [0, 0.55, 0], [0.42, 1.1, 0.3], { color: '#e9e7e2', omit: 'y', collide: true })
    b.box('paint', [0, 1.3, 0.02], [0.5, 0.42, 0.06], { rot: [0.35, 0, 0], color: '#23262a' })
    b.box('light', [0, 1.3, -0.013], [0.43, 0.34, 0.004], { rot: [0.35, 0, 0] })
  })
}

/** Lime cubicles: two rows back to back, each with a desk, a shelf and a chair. */
function booths(b: Batch, f: Furniture, x: number, y: number, z: number, n: number) {
  const w = 1.25, d = 1.15, h = 1.35
  const panel = (p: P3, size: P3) => {
    b.box('fabric', p, size, { color: C.lime, collide: true, omit: 'yY' })
    b.box('paint', [p[0], p[1] + size[1] / 2 + 0.015, p[2]], [size[0] + 0.03, 0.035, size[2] + 0.03], { color: C.dark })
    b.box('paint', [p[0], p[1] - size[1] / 2 + 0.03, p[2]], [size[0] + 0.012, 0.06, size[2] + 0.012], { color: C.dark, omit: 'y' })
  }
  panel([x + (n * w) / 2, y + h / 2, z], [n * w, h, 0.05])
  for (let i = 0; i <= n; i++) panel([x + i * w, y + h / 2, z], [0.05, h, d * 2])
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const cx = x + (i + 0.5) * w
    b.box('timber', [cx, y + 0.735, z + s * 0.32], [w - 0.07, 0.035, 0.56], { color: '#fff3de', collide: true })
    b.box('timber', [cx, y + 1.12, z + s * 0.14], [w - 0.07, 0.025, 0.22], { color: '#fff3de' })
    b.box('light', [cx, y + 1.1, z + s * 0.2], [w * 0.6, 0.012, 0.03])
    chair(f, [cx, y, z + s * 0.92], s > 0 ? N : S, (i + s) % 2 ? MAGENTA : LIME)
  }
}

function studyZone(b: Batch, art: Batch, f: Furniture) {
  const y = Y2 + 0.012, base = Y2, top = CEILING[2] - 0.05, h = top - base
  carpet(b, [X0, X1], [GLASS, Z1], y, field(3, (i) => 8.6 + Math.sin(i * 0.33) * 1.6, 1.7))
  soffit(b, 'paint', [X0, X1], [GLASS + 0.1, Z1], top, '#1d1f21')

  // Services under the dark ceiling, timber rafts first, then green and grey discs.
  for (const z of [146.4, 156.4]) b.tube('paint', [X0, top - 0.24, z], [X1, top - 0.24, z], 0.17, { seg: 10, color: '#2a2d30' })
  for (const [x, z] of [[-6.6, 144.6], [-1.4, 144.6], [-6.6, 148.6], [-1.4, 148.6], [-6.6, 154], [-1.4, 154]] as const) raft(b, x, z, 4.4, 2.9, base + 2.92)
  const r = rng(12)
  for (const [x, z] of [[4.4, 144], [7, 145.6], [3.6, 147.6], [6.2, 148.6], [9.6, 147.4], [12.2, 148.4], [15, 147.6], [17.8, 148.8], [4.6, 151.4], [8, 151.6], [11.4, 151.8], [14.4, 151], [17, 152.4], [6.8, 154.6], [3.4, 155.4], [8.4, 157]] as const) {
    disc(b, x, base + 2.75 + r() * 0.35, z, 0.5 + r() * 0.32, r() < 0.68 ? [C.green, '#2f7a45', '#4b9a57'][Math.floor(r() * 3)] : '#b9bdbb', top)
  }
  for (const [x, z] of [[-4, 146.6], [1.6, 151], [9.8, 149.6], [15.6, 149.8], [5.4, 146.4]] as const) putProp(b, 'ceilingFan', [x, top - 0.1, z])
  for (const [x, z] of [[-4, 151.4], [1.4, 146.6], [13, 153.4], [18.6, 150.6]] as const) cassette(b, x, top - 0.02, z)
  for (const x of [-6.6, -1.6, 3.4, 8.4, 13.4, 18.4]) putProp(b, 'tubeLight', [x, top - 0.3, 150.4])
  for (const [x, z] of [[2.6, 149.9], [10.8, 152.2], [-9.2, 150.4]] as const) column(b, [x, base, z], h, 0.6, { shape: 'round', material: 'plaster', color: C.white })

  // Atrium side: long desks, then lime booths.
  let k = 0
  for (const z of [144, 147.6]) for (const x of [-6.4, -3.2, 0]) studyDesk(b, f, x, base, z, k++)
  booths(b, f, 3.4, base, 145.4, 4)
  for (const [x, z, c] of [[12.4, 147.4, LIME], [13.2, 148, '#4f7a45'], [17, 147.5, LIME], [17.7, 148.2, MAGENTA]] as const) {
    pouffe(b, [x, base, z], c)
    f.seats.push({ p: [x, base, z], h: S })
  }

  // Window side: white tables, tall shelves, white tables, a white wall, then the glass rooms.
  for (const z of [152.6, 155.2]) for (const x of [-7.9, -5]) readingTable(b, f, x, base, z, false, [MAGENTA, LIME, RED])
  for (const x of [-2.6, -0.8, 1, 2.8, 4.6]) shelfRow(f, x, base, 151.7, 4, 'z')
  for (const x of [-7.4, -4.6, -1.8, 1, 3.8]) readingTable(b, f, x, base, 157.9, false, [LIME, RED, MAGENTA], [-1])
  wall(b, { from: [6, 152], to: [9.6, 152], y: base, height: h, thickness: 0.15, color: C.white })
  b.at([7.8, base, 152 - 0.08], S, () => skirting(b, -1.8, 1.8))
  putProp(b, 'roundTable', [7.8, base, 155.4])
  for (const [dx, dz, turn] of [[-1.1, 0, E], [1.1, 0, W], [0, 1.1, N]] as const) {
    putProp(b, 'tubChair', [7.8 + dx, base, 155.4 + dz], turn, { color: dx ? '#b3c04a' : '#d6d0c2' })
    f.seats.push({ p: [7.8 + dx, base, 155.4 + dz], h: turn })
  }
  magazines(b, [9.3, base, 153.2])

  // Room B on the atrium side: two bays, lime door frames, triangles on the back wall.
  glassRooms(b, f, { x0: 11.2, bays: 2, bay: 4.42, front: 146, back: GLASS + 0.12, frame: '#80878b', doorFrame: C.limeFrame, kind: 'round' })
  // Room A and its neighbour on the window side: dark green frames, tan wall, writing board.
  glassRooms(b, f, { x0: 10, bays: 2, bay: 5.02, front: 154.6, back: Z1 - 0.06, frame: C.greenDark, doorFrame: C.greenDark, kind: 'board' })
  // Blank wall behind the east end of the atrium's glass, and a shut store at the end of the aisle.
  wall(b, { from: [EAST, GLASS], to: [X1, GLASS], y: base, height: h + 0.05, color: C.white })
  onWall(b, [X1 - 0.05, core.z1], [X1 - 0.05, Z1], base, () => shutDoor(b, 151.2 - core.z1, 0, { w: 1, h: 2.1, color: '#5a6066', glazed: true }))
  decal(art, A, 'store', [X1 - 0.13, base + 2.35, 151.2], E, 0.8, 0.17)
}

/** A row of glass-fronted rooms behind a coloured frame, each with a door standing open. */
interface RoomRow { x0: number; bays: number; bay: number; front: number; back: number; frame: string; doorFrame: string; kind: 'round' | 'board' }
function glassRooms(b: Batch, f: Furniture, o: RoomRow) {
  const y = Y2, h = 2.75, x1 = o.x0 + o.bays * o.bay, dir = Math.sign(o.back - o.front), top = CEILING[2] - 0.06
  // Face of the front looks away from the room.
  const [a, c]: [P2, P2] = dir > 0 ? [[x1, o.front], [o.x0, o.front]] : [[o.x0, o.front], [x1, o.front]]
  onWall(b, a, c, y, () => {
    for (let i = 0; i < o.bays; i++) {
      const x = i * o.bay, d0 = x + 0.35, d1 = d0 + 1.2
      b.box('paint', [x + 0.175, h / 2, 0], [0.35, h, 0.1], { color: o.frame, collide: true, omit: 'yY' })
      glassScreen(b, d1 + 0.09, x + o.bay, h, { color: o.frame, rail: 1.05, pane: 1.4 })
      for (const s of [d0 - 0.045, d1 + 0.045]) b.box('paint', [s, 1.18, 0], [0.09, 2.36, 0.15], { color: o.doorFrame, omit: 'y', collide: true })
      b.box('paint', [(d0 + d1) / 2, 2.41, 0], [d1 - d0 + 0.18, 0.1, 0.15], { color: o.doorFrame })
      b.quad('clearGlass', [[d0, 2.46, 0], [d1, 2.46, 0], [d1, h, 0], [d0, h, 0]])
      openGlassLeaf(b, [d0 + 0.03, 0, -0.08], W + 0.15, 1.08, 2.3, o.doorFrame)
    }
    b.box('paint', [(x1 - o.x0) / 2, (h + top - y) / 2, 0], [x1 - o.x0, top - y - h, 0.12], { color: '#2b2e30', collide: true, omit: 'yY' })
  })
  // Side walls and the partitions between bays.
  for (let i = 0; i <= o.bays; i++) {
    const x = o.x0 + i * o.bay
    if (x > X1 - 0.3) continue
    if (i === 0 || i === o.bays) wall(b, { from: [x, o.front], to: [x, o.back], y, height: top - y, thickness: 0.12, color: o.kind === 'board' ? '#cdb48c' : '#e4e2dc' })
    else onWall(b, [x, o.front], [x, o.back], y, (n) => glassScreen(b, 0, n, h, { color: o.frame }))
  }
  for (let i = 0; i < o.bays; i++) {
    const cx = o.x0 + (i + 0.5) * o.bay, cz = (o.front + o.back) / 2
    for (const s of [-1, 1]) putProp(b, 'panelLight', [cx + s * 0.9, top - 0.01, cz])
    if (o.kind === 'round') {
      onWall(b, [cx - o.bay / 2, o.back], [cx + o.bay / 2, o.back], y, (n) => triangles(b, 0.25, n - 0.2, 0.7, 2.75, 0.52, ['#3f9a52', '#2c6b3e', '#c8323c', '#b9bdbb', '#e8dfc8'], 21 + i))
      woodTable(b, [cx + 0.35, y, cz])
      for (let k = 0; k < 4; k++) {
        const t = (k / 4) * Math.PI * 2 + 0.6, p: P3 = [cx + 0.35 + Math.cos(t) * 0.98, y, cz + Math.sin(t) * 0.98], turn = Math.atan2(Math.cos(t), Math.sin(t))
        putProp(b, 'shellChair', p, turn, { color: '#e7e3d8' })
        f.seats.push({ p, h: turn })
      }
      continue
    }
    putProp(b, 'messTable', [cx + 0.3, y, cz + 0.1], N)
    for (const s of [-1, 1]) for (const e of [-0.55, 0, 0.55]) chair(f, [cx + 0.3 + e, y, cz + 0.1 + s * 0.72], s > 0 ? N : S, SLATE)
    // Rounded white writing board on the wall between the bays or at the end, and the wall unit above it.
    const wx = i === 0 ? o.x0 + 0.07 : x1 - 0.1
    onWall(b, i === 0 ? [wx, o.back] : [wx, o.front], i === 0 ? [wx, o.front] : [wx, o.back], y, (n) => {
      for (const [w, hh] of [[1.9, 1.1], [2.1, 0.9]] as const) b.box('paint', [n / 2, 1.5, 0.02], [w, hh, 0.03], { color: '#fbfbf8', omit: 'z' })
      for (const s of [-1, 1]) for (const e of [-1, 1]) b.geometry('paint', new CircleGeometry(0.1, 16), [n / 2 + s * 0.95, 1.5 + e * 0.45, 0.035], { color: '#fbfbf8' })
      b.box('paint', [n / 2, 0.93, 0.05], [0.7, 0.03, 0.07], { color: '#9aa0a4' })
      b.box('paint', [n / 2, 2.55, 0.12], [0.95, 0.28, 0.22], { color: '#f1f0ec', omit: 'z' })
      b.box('paint', [n / 2, 2.44, 0.232], [0.8, 0.04, 0.01], { color: '#7f8589' })
    })
  }
}

function upper(b: Batch, art: Batch, f: Furniture) {
  const y = Y3, top = CEILING[3]
  soffit(b, 'plaster', [X0, X1], [Z0, Z1], top, C.white)
  railing(b, rimRail(), { style: 'glass', height: 1.08, color: '#3a2620' })

  // Stacks, seen across the opening as you come up.
  for (const x of [-7.4, -5.5, -3.6, -1.7, 0.2, 2.1, 4, 5.9, 7.8]) shelfRow(f, x, y, 142.2, 7, 'z')
  // South windows: tables in the middle, soft corners either side.
  for (const x of [-3.4, -0.4, 2.6]) for (const z of [152.6, 156]) readingTable(b, f, x, y, z, false, [LIME, RED, MAGENTA])
  corner(b, f, -7.6, y, 152.6, ['#b3c04a', '#d6d0c2'], 0.5)
  corner(b, f, -7.6, y, 156.8, ['#c8323c', '#d6d0c2'], 0.2)
  corner(b, f, 7, y, 154.6, ['#d6d0c2', '#5f8f6a'], 0.6)
  corner(b, f, -7.2, y, 126.6, ['#c8323c', '#d6d0c2'], 0.78)
  for (const [x, z] of [[-9.1, 131.8], [-9.1, 137.4], [EAST - 0.5, 129.8], [-9.1, 150.4], [9.4, 158.4]] as const) putProp(b, 'planter', [x, y, z])
  for (const [x, z, c] of [[-8.8, 133.6, LIME], [-8.8, 135, '#4f7a45'], [-8.8, 136.2, MAGENTA]] as const) {
    pouffe(b, [x, y, z], c)
    f.seats.push({ p: [x, y, z], h: W + S })
  }
  magazines(b, [9.6, y, 141.6])

  // Talks corner behind the stairs: pinboard of triangles, a screen, rows of chairs, green discs.
  onWall(b, [EAST, core.z1 + 0.3], [X1, core.z1 + 0.3], y, () => {
    triangles(b, 0.5, 4.14, 0.75, 2.83, 0.52, ['#3f9a52', '#2c6b3e', '#c8323c', '#b9bdbb', '#e8dfc8'], 9)
    b.box('paint', [6.4, 2.98, 0.08], [3.3, 0.12, 0.14], { color: '#e9e7e2' })
  })
  decal(art, A, 'screen', [EAST + 6.4, y + 1.95, core.z1 + 0.4], N, 3, 1.92)
  b.at([17.2, y, 134.2], S, () => {
    b.box('timber', [0, 0.52, 0], [0.55, 1.04, 0.4], { color: '#d9b084', collide: true })
    b.box('timber', [0, 1.07, 0], [0.64, 0.05, 0.5], { rot: [0.18, 0, 0], color: '#c4935f' })
  })
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) chair(f, [13.1 + i * 0.86, y, 136.8 + j * 1.05], N, (i + j) % 3 ? SLATE : LIME)
  const r = rng(30)
  for (const [x, z] of [[13.4, 135], [15.6, 136.6], [18, 135.2], [13, 138.2], [16.6, 139.2], [18.8, 138], [14.4, 141], [17.6, 142]] as const) disc(b, x, y + 2.75 + r() * 0.3, z, 0.55 + r() * 0.35, r() < 0.65 ? C.green : '#b9bdbb', top)
  for (const x of [12.4, 15.2, 18]) for (const z of [148.6, 152.4, 156.4]) readingTable(b, f, x + 0.6, y, z, false, [RED, SLATE, LIME])

  // Lights: rafts by the windows, panels over the stacks, a ring of lamps above the stair.
  for (const [x, z] of [[-6.8, 154.4], [-0.4, 154.4], [6.6, 154.4], [15.8, 154.4], [15.8, 148.4]] as const) raft(b, x, z, 4.6, 3, y + 2.95)
  for (const x of [-6.45, -2.65, 1.15, 4.95, 8.85]) for (const z of [143.6, 147.2]) putProp(b, 'panelLight', [x, top, z])
  for (const [x, z] of [[-7.6, 126], [-3.4, 126], [0.8, 126], [5, 126], [9.4, 126], [-7.8, 131.4], [-7.8, 137.2], [10, 131.6], [10, 137.2]] as const) putProp(b, 'panelLight', [x, top, z])
  for (const [x, z] of [[-7.4, 150.8], [10.2, 146], [16, 145.6]] as const) putProp(b, 'ceilingFan', [x, top, z])
  for (let i = 0; i < 9; i++) {
    const t = (i / 9) * Math.PI * 2 + 0.2, k = 0.5 + (i % 3) * 0.12
    putProp(b, 'pendantDisc', [OVAL.x + Math.cos(t) * OVAL.rx * k, top, OVAL.z + Math.sin(t) * OVAL.rz * k])
  }
  decal(art, A, 'upstairs', [EAST - 0.03, y + 2.6, 128.4], E, 1.4, 0.3)
}

export function buildLibrary() {
  const batch = new Batch(), art = new Batch(), day = new Batch()
  const f: Furniture = { chairs: [], shelves: [], seats: [] }
  const stairs = { x: (EAST + 0.1 + X1 + 0.05) / 2, z: (Z0 - 0.05 + 132.1) / 2, w: X1 + 0.05 - EAST - 0.1, d: 132.1 - Z0 + 0.05 }
  const well = { x: (WELL.x0 + WELL.x1) / 2, z: (WELL.z0 + WELL.z1) / 2, w: WELL.x1 - WELL.x0, d: WELL.z1 - WELL.z0 }
  slab(batch, { x: [X0, X1], z: [Z0, Z1], y: Y2, thickness: SLAB, material: 'granite', color: STONE, underColor: C.white, edge: 'plaster', holes: [stairs, well] })
  slab(batch, { x: [X0, X1], z: [Z0, Z1], y: Y3, thickness: SLAB, material: 'carpet', edge: 'plaster', holes: [stairs, { x: OVAL.x, z: OVAL.z, rx: OVAL.rx, rz: OVAL.rz }] })
  rimFloor(batch)
  outerWalls(batch, day, 2)
  outerWalls(batch, day, 3)
  buildLanding(batch, art)
  atrium(batch, art, f)
  studyZone(batch, art, f)
  upper(batch, art, f)
  buildStair(batch, CEILING[3])
  return { batch, art, day, ...f }
}

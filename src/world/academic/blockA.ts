/**
 * Block A: the tall slab that closes the court. From the ground up on the court side: a two-storey undercroft
 * on cream columns with the first floor gallery open behind it, a cream stone band, one ribbon of glass, then three
 * brick frames that stand proud of the wall and rise past the roof. The mess door sits in a bay between the last
 * stone column and the mess's glass box. The north wing is lower and carries the terrace garden.
 */
import { FRAME, putProp, railing, slab, stairPlan, stairs, type Batch } from '../../kit'
import { BASE, BLOCK_A as A, WALL, floorY } from '../buildings'
import {
  CREAM, SLATE, acUnits, along, cabin, coping, curtain, doorTrim, doorWin, downlight, guard, kerbCut, jaliGrid, letters, onSide, pot, roomCuts, screen, skin, splitAt, threshold, type Win,
} from './parts'

const { x0: W, x1: E, z0: N, z1: S } = A.rect
const [U, BAY, GARDEN] = ['undercroft', 'mess-recess', 'terrace-garden'].map((id) => A.voids.find((v) => v.id === id)!)
const AIR = A.airs![0]
const y = (level: number) => floorY(A, level)
/** Where the tall slab starts; north of it the wing stops at level 4. */
export const WING = GARDEN.z1
/** Underside of the slab over the undercroft. The interior's level 2 floor sits just above. */
const SOFFIT = y(2) - 0.42
/** Ends of the cream band and of the three frames above it, south to north. The stone stops where the mess door's bay begins. */
const BAND: [number, number] = [BAY.z1, 144.4]
export const FRAMES = [
  { a: 128.3, c: BAND[1], rows: ['TRLT', 'LTBR', 'BRLB'], crown: 'fblr' },
  { a: 114.9, c: 126.9, rows: ['RTL', 'BRB', 'LBR'], crown: 'lrf' },
  { a: BAND[0], c: 113.5, rows: ['TRLT', 'RBTL', 'BRLB'], crown: 'rflb' },
] as const
/** Frames stand this far in front of the wall and this far above the roof. */
const PROUD = 0.9
const CROWN = 3.1
/** Undercroft columns, on the outer line. The gap in the middle frames the main door. */
export const COLUMNS = [107.9, 115.2, 122.5, 129.8, 137.1, 144.4, 151.7]
/** The outside stair on the north face. */
const STAIR = { x: -52, width: 1.25, zS: 77.2, zN: 75.75, landing: 1.5 }
const STEEL = '#59626a'
/** Cross wall that closes the undercroft's upper half to the south and carries the mountain mural. People walk under it. */
export const MURAL_WALL = { z0: 129.3, z1: 129.65, y0: y(1) - 0.6 }
/** Terrace garden furniture, as [x, z]: posts along the edge, pots, and benches with the way they face. */
export const GARDEN_POTS: [number, number][] = [[-58.9, 87.3], [-54.2, 87.7], [-49.4, 87.7], [-42.2, 87.7], [-37.6, 87.7], [-33.7, 87.3], [-58.9, 82.2], [-33.7, 82.2], [-54.6, 79.1], [-44.9, 79.1], [-37.2, 79.1]]
export const GARDEN_BENCHES: [number, number, number][] = [[-56.6, 87.4, 0], [-51.8, 87.4, 0], [-39.9, 87.4, 0], [-35.6, 87.4, 0], [-41, 79.8, 0], [-48.4, 79.8, 0]]
const POSTS = [-57.4, -52.9, -49.6, -45.1, -40.6, -36.4]

/** Every window, by wall, in world metres. Exported so a test can hold them against the room plan. */
export function windowsA() {
  const row = (level: number, spans: [number, number][], lo: number, hi: number, o: Partial<Win> = {}): Win[] =>
    spans.map(([a, c]) => ({ a, c, y0: y(level) + lo, y1: y(level) + hi, ...o }))
  const east = (level: number) => {
    const cuts = roomCuts(A, level, 'e'), strip: [number, number][] = []
    if (level >= 2 && level <= 7) strip.push([145.2, 148.9])
    if (level >= 2 && level <= 6) strip.push([93.6, 96.8])
    const out = row(level, strip, 0.95, 3.35)
    if (level >= 2 && level <= 4) out.push(...row(level, [[91.2, 92.7], [89, 90.5]], 1.05, 2.9))
    if (level === 4) out.push(...row(4, [[137.6, 143.1], [130.4, 136.3], [119, 128.2], [110.8, 116.7], [104.3, 109.7]], 0.7, 3.1))
    if (level === 3) out.push(...row(3, [[143.5, 144.2], [139.1, 143.1], [137.7, 138.7], [135.7, 136.8], [131.7, 135.3], [130.1, 131.2], [126.6, 128.9], [110.8, 113.1], [102.9, 109.7]], 0.75, 2.95))
    if (level === 2) out.push(...row(2, [[143.5, 144.2], [139.1, 143.1], [137.7, 138.7], [135.7, 136.8], [132.5, 134.4], [125.6, 127.4], [110.8, 113.1], [102.9, 109.7]], 0.75, 2.95))
    return splitAt(out, cuts)
  }
  const west = (level: number) => {
    const spans: [number, number][] = []
    for (let z = 90.4; z < 157; z += 4.6) if (z + 2.6 < A.core.z0 || z > A.core.z1) spans.push([z, z + 2.6])
    if (level < 4 && level > 0) spans.unshift([80, 82.6], [84.6, 87.2])
    spans.push([128.8, 131.2])
    // The mess has its serving side here: high windows only.
    return splitAt(row(level, spans.sort((p, q) => p[0] - q[0]), level === 0 ? 2 : 1, level === 0 ? 3.1 : 3), roomCuts(A, level, 'w'))
  }
  const north = [
    ...row(2, [[-58.4, -55.6], [-49, -46.2], [-43.6, -41.8], [-38.6, -35.2]], 0.7, 3.1),
    ...row(3, [[-54.8, -53], [-47.4, -43.6], [-40.8, -38], [-35.8, -34]], 0.7, 3.1),
  ]
  return { east: [2, 3, 4, 5, 6, 7].flatMap(east), west: [0, 1, 2, 3, 4, 5, 6, 7].flatMap(west), north }
}

export function blockA(b: Batch) {
  const win = windowsA()
  const [gE, gN, gU, gBay] = A.glazing
  const door = (id: string) => A.doors.find((d) => d.id === id)!
  const main = door('a-main'), mess = door('a-mess'), bridge = door('a-bridge'), garden = door('a-terrace')
  const glazed = (g: (typeof A.glazing)[number]): Win => ({ a: g.from, c: g.to, y0: g.y0, y1: g.y1, fill: 'none', walk: false })
  const inZ = (a: number, c: number, lo: number, hi: number) => win.east.filter((w) => w.a >= a - 0.01 && w.c <= c + 0.01 && w.y0 >= lo && w.y1 <= hi)

  // ---- East front
  const wingTop = y(4) + 1.1, strips = inZ(WING, BAND[0], y(2), y(8))
  skin(b, 'e', E, { a: N, c: WING, y0: 0, y1: wingTop, wins: [glazed(gE)], collide: false, rim: false })
  // The door bay: open from the paving to the brick above it.
  const bayTop = gBay.y1 + 0.05
  skin(b, 'e', E, { a: WING, c: BAY.z1, y0: 0, y1: y(8), collide: false, rim: false, wins: [glazed(gE), { a: BAY.z0, c: BAY.z1, y0: -1, y1: bayTop, fill: 'none' }, ...strips] })
  const c = (z0: number, z1: number, y0: number, y1: number, x = E) => b.collider([x - WALL / 2, (y0 + y1) / 2, (z0 + z1) / 2], [WALL, y1 - y0, z1 - z0])
  c(N, BAY.z0, 0, wingTop)
  c(BAY.z0, BAY.z1, bayTop, y(8))
  c(BAY.z1, U.z0 + WALL, 0, y(8))
  c(U.z0 + WALL, bridge.p[2] - bridge.width / 2, SOFFIT, y(8))
  c(bridge.p[2] + bridge.width / 2, S, SOFFIT, y(8))
  c(bridge.p[2] - bridge.width / 2, bridge.p[2] + bridge.width / 2, y(2) + bridge.height, y(8))
  // Stone frame between the bay and the undercroft.
  skin(b, 'e', E + 0.06, { a: BAY.z1, c: U.z0 + WALL, y0: 0, y1: SOFFIT - 0.25, material: 'stone', color: CREAM, depth: WALL + 0.06, collide: false })
  // Cream band, a touch proud of the brick, with the blank white panel beside the bridge.
  skin(b, 'e', E + 0.06, { a: BAND[0], c: BAND[1], y0: SOFFIT - 0.25, y1: y(4), material: 'stone', color: CREAM, depth: WALL + 0.06, collide: false, wins: [doorWin(bridge), ...inZ(BAND[0], BAND[1], y(2), y(4))] })
  onSide(b, 'e', E + 0.06, () => b.box('paint', [along('e', 117.4), 10.75, 0.04], [6.5, 3, 0.08], { color: '#f1f1ee', omit: 'z' }))
  skin(b, 'e', E, { a: BAND[0], c: BAND[1], y0: y(4), y1: y(8), collide: false, wins: inZ(BAND[0], BAND[1], y(4), y(5)) })
  skin(b, 'e', E, { a: BAND[1], c: S, y0: SOFFIT - 0.25, y1: y(8), collide: false, wins: inZ(BAND[1], S, y(2), y(8)) })
  for (const f of FRAMES) {
    const g = jaliGrid(b, 'e', E + PROUD, { a: f.a, c: f.c, y0: y(5) + 0.1, rows: f.rows, rowHeight: (y(8) - y(5) - 0.1) / 3, endPier: 0.45, pier: 0.34, depth: PROUD, head: 0, foot: 0.4, inner: 'brick' })
    const top = y(8) + CROWN
    onSide(b, 'e', E + PROUD, () => {
      const l = g.piers[0][0], r = g.piers[g.piers.length - 1][1]
      for (const [p, q] of g.piers) b.box('brick', [(p + q) / 2, y(8) + CROWN / 2, -PROUD / 2], [q - p, CROWN, PROUD], { omit: 'yY' })
      b.box('brick', [(l + r) / 2, top + 0.2, -PROUD / 2], [r - l, 0.4, PROUD])
      // Low leftovers of the screen pattern, with open sky above.
      ;[...f.crown].forEach((k, i) => {
        const p = g.piers[i][1], q = g.piers[i + 1][0], w = q - p, cx = (p + q) / 2, h = 1.25
        b.box('concrete', [cx, y(8) + 0.1, -PROUD / 2], [w, 0.2, PROUD - 0.1], { omit: 'xX', color: '#8d979c' })
        b.box('paint', [cx, y(8) + 0.2 + h / 2, -0.55], [w, h, 0.06], { color: '#8d979c', omit: 'xX' })
        b.box('paint', [cx, y(8) + 0.25 + h, -0.2], [w, 0.05, 0.05], { color: STEEL, omit: 'xX' })
        if (k === 'f') screen(b, [cx, y(8) + 0.2 + h / 2, -0.06], w, h)
        else if (k !== 'b') screen(b, [cx + (k === 'l' ? -1 : 1) * w * 0.25, y(8) + 0.2 + h / 2, -0.06], w / 2, h)
      })
    })
  }

  /** The mess door stands back between the stone frame on its left and the glass box on its right, glass over it. */
  function messBay() {
    const X = BAY.x0, cz = (BAY.z0 + BAY.z1) / 2, dz = BAY.z1 - BAY.z0, dx = E - X
    onSide(b, 'e', X, () => curtain(b, rectOf('e', gBay), [hole(mess)], -0.15, { cols: 3, rows: 4 }))
    c(BAY.z0, BAY.z1, mess.p[1] + mess.height, y(2), X)
    // Side of the glass box.
    onSide(b, 's', BAY.z0, () => curtain(b, { x0: X + 0.02, x1: E - 0.06, y0: gBay.y0, y1: gBay.y1 }, [], -0.05, { cols: 1, rows: 4 }))
    b.box('paint', [X + dx / 2, gBay.y0 / 2, BAY.z0 - 0.07], [dx, gBay.y0, 0.14], { color: SLATE })
    b.collider([X + dx / 2, y(2) / 2, BAY.z0 - 0.08], [dx, y(2), 0.16])
    b.box('paint', [E - 0.06, bayTop / 2, BAY.z0 - 0.04], [0.16, bayTop, 0.16], { color: FRAME, omit: 'yY' })
    skin(b, 'n', BAY.z1, { a: X, c: E - WALL, y0: 0, y1: y(2) - 0.3, material: 'stone', color: CREAM })
    // Dark lintel and lid, and a slate floor level with the mess.
    b.box('paint', [X + dx / 2 - 0.1, bayTop + 0.02, cz], [dx + 0.32, 0.2, dz], { color: '#2c3136' })
    slab(b, { x: [X, E], z: [BAY.z0 - 0.02, BAY.z1], y: BASE, thickness: 0.3, material: 'granite', color: '#8d979b' })
    b.box('lampGlow', [X + dx / 2, bayTop - 0.09, cz], [0.9, 0.04, 0.16], { omit: 'Y' })
  }

  // ---- Mess glazing, clear, with a sloped glass edge on steel ribs along its top
  const rectOf = (side: 'e' | 'n', g: { from: number; to: number; y0: number; y1: number }) => {
    const [p, q] = [along(side, g.from), along(side, g.to)]
    return { x0: Math.min(p, q), x1: Math.max(p, q), y0: g.y0, y1: g.y1 }
  }
  const hole = (d: typeof mess) => ({ x0: along('e', d.p[2]) - d.width / 2, x1: along('e', d.p[2]) + d.width / 2, y0: d.p[1], y1: d.p[1] + d.height })
  onSide(b, 'e', E, () => curtain(b, rectOf('e', gE), [], -0.15, { cols: 10, rows: 4 }))
  onSide(b, 'n', N, () => curtain(b, rectOf('n', gN), [], -0.15, { cols: 16, rows: 4 }))
  const eave = (side: 'e' | 'n', at: number, a: number, k: number) => onSide(b, side, at, () => {
    const p = Math.min(along(side, a), along(side, k)), q = Math.max(along(side, a), along(side, k)), n = Math.round((q - p) / 1.65)
    const [yi, yo, d] = [7.95, 7.62, 0.55]
    b.quad('clearGlass', [[p, yo, d], [q, yo, d], [q, yi, 0], [p, yi, 0]], { color: '#8fb6b4' })
    const len = Math.hypot(d, yi - yo), t = Math.atan2(yi - yo, d)
    for (let i = 0; i <= n; i++) b.box('paint', [p + ((q - p) * i) / n, (yi + yo) / 2, d / 2], [0.06, 0.12, len], { rot: [t, 0, 0], color: STEEL })
    b.box('paint', [(p + q) / 2, yo, d], [q - p + 0.1, 0.16, 0.12], { color: STEEL })
    b.box('paint', [(p + q) / 2, yi, 0.05], [q - p + 0.1, 0.16, 0.12], { color: STEEL })
  })
  eave('e', E, N, BAY.z0)
  eave('n', N, -49, E)
  messBay()

  // ---- North face of the wing, its roofed gallery at level 4 and the tall slab's own north wall behind it
  const gate: Win = { a: STAIR.x + 0.1, c: STAIR.x + STAIR.landing - 0.1, y0: y(4), y1: wingTop, fill: 'none' }
  skin(b, 'n', N, { a: W, c: E, y0: 0, y1: wingTop, wins: [glazed(gN), ...win.north, gate] })
  slab(b, { x: [W + 0.3, E - 0.3], z: [N + 0.3, WING], y: y(4) + 0.02, thickness: 0.32, material: 'court' })
  b.box('granite', [STAIR.x + STAIR.landing / 2, y(4) - 0.13, N + 0.15], [STAIR.landing - 0.2, 0.3, 0.3], { collide: true })
  coping(b, 'e', E, N, WING, wingTop, { over: 0.06, depth: 0.42, h: 0.08, color: '#b9b8b2' })
  coping(b, 'w', W, N, WING, wingTop, { over: 0.06, depth: 0.42, h: 0.08, color: '#b9b8b2' })
  coping(b, 'n', N, W, gate.a, wingTop, { over: 0.06, depth: 0.42, h: 0.08, color: '#b9b8b2' })
  coping(b, 'n', N, gate.c, E, wingTop, { over: 0.06, depth: 0.42, h: 0.08, color: '#b9b8b2' })
  // Brick lining on the garden side of its low walls; below, the same walls are painted for the rooms inside.
  const lining = (x: number, z: number, w: number, d: number) => b.box('brick', [x, y(4) + 0.55, z], [w, 1.1, d], { omit: 'yY' })
  lining(W + 0.31, (N + WING) / 2, 0.04, WING - N)
  lining(E - 0.31, (N + WING) / 2, 0.04, WING - N)
  lining((W + gate.a) / 2, N + 0.31, gate.a - W, 0.04)
  lining((gate.c + E) / 2, N + 0.31, E - gate.c, 0.04)
  // A steel rail on top of them, and a solid line above it that no jump clears.
  const bar = (x0: number, x1: number, z0: number, z1: number) => {
    b.box('paint', [(x0 + x1) / 2, wingTop + 0.32, (z0 + z1) / 2], [Math.max(0.05, x1 - x0), 0.05, Math.max(0.05, z1 - z0)], { color: STEEL })
    const n = Math.max(1, Math.round(Math.max(x1 - x0, z1 - z0) / 2.2))
    for (let i = 0; i <= n; i++) b.box('paint', [x0 + ((x1 - x0) * i) / n, wingTop + 0.18, z0 + ((z1 - z0) * i) / n], [0.04, 0.3, 0.04], { color: STEEL, omit: 'yY' })
  }
  const pier = 2.4
  for (const x of [W + WALL / 2, E - WALL / 2]) {
    bar(x, x, N + pier, WING - 0.05)
    guard(b, x - WALL / 2, x + WALL / 2, N, WING, y(4), A.storey)
  }
  bar(W + 1.4, gate.a - 0.05, N + 0.15, N + 0.15)
  bar(gate.c + 0.05, E - 1.4, N + 0.15, N + 0.15)
  guard(b, W, gate.a, N, N + WALL, y(4), A.storey)
  guard(b, gate.c, E, N, N + WALL, y(4), A.storey)
  const roof = y(5) + 0.1
  slab(b, { x: [W - 0.25, E + 0.25], z: [N - 0.25, WING], y: roof + 0.35, thickness: 0.4, material: 'concrete', color: '#d9d5ca', holes: [{ x: (W + E) / 2, z: 83.4, w: 20.5, d: 4.2 }] })
  // Brick corners and square grey posts between the low walls and the roof.
  const [up, tall] = [(wingTop + roof) / 2, roof - wingTop]
  for (const [x, k] of [[W, 1], [E, -1]] as const) {
    b.box('brick', [x + k * 0.15, up, N + pier / 2], [0.3, tall, pier], { omit: 'yY', collide: true })
    b.box('brick', [x + k * 0.85, up, N + 0.15], [1.1, tall, 0.3], { omit: 'yY', collide: true })
    for (const z of [83.3, 86.2]) b.box('concrete', [x + k * 0.2, up, z], [0.4, tall, 0.5], { color: '#b5b2aa', omit: 'yY', collide: true })
  }
  for (const x of POSTS) b.box('concrete', [x, up, N + 0.2], [0.55, tall, 0.4], { color: '#b5b2aa', omit: 'yY', collide: true })
  const leaf = (k: Batch) => putProp(k, 'shrubPalm', [0, 0, 0], 0, { collide: false })
  GARDEN_POTS.forEach(([x, z], i) => pot(b, [x, y(4) + 0.02, z], 0.85 + (i % 3) * 0.12, i % 3 ? (k) => putProp(k, i % 2 ? 'bushYellow' : 'bush', [0, 0, 0], i, { collide: false }) : leaf))
  for (const [x, z, r] of GARDEN_BENCHES) putProp(b, 'bench', [x, y(4) + 0.02, z], r)
  const high = [5, 6, 7].flatMap((l) => [[-57, -54.6], [-51, -47.4], [-44.6, -42.2], [-39.4, -35.8]].map(([a, k], i): Win => ({ a: a + (l % 2) * (i % 2 ? 0.9 : -0.6), c: k + (l % 2) * (i % 2 ? 0.9 : -0.6), y0: y(l) + 0.9, y1: y(l) + 3.1 })))
  skin(b, 'n', WING, { a: W, c: E, y0: y(4) - 0.1, y1: y(8), wins: [doorWin(garden), ...high, { a: -55, c: -51.4, y0: y(4) + 0.9, y1: y(4) + 2.9 }, { a: -41, c: -37.4, y0: y(4) + 0.9, y1: y(4) + 2.9 }] })
  outsideStair(b)

  // ---- South end: the tall screen wall, running past the roof
  const cols = 7
  const south = jaliGrid(b, 's', S + 0.25, { a: W, c: E, y0: y(2), rows: ['TLBRTLT', 'RBLTRBL', 'BRTLBRT', 'LTBRLTB', 'TRLBTRL', 'BLRTBLR'], endPier: 0.95, pier: 0.36, depth: WALL + 0.25, head: 0, foot: 0.6 })
  b.collider([(W + E) / 2, (y(2) - 0.6 + y(8) + 2.6) / 2, S - 0.02], [E - W, y(8) + 3.2 - y(2), WALL + 0.25])
  const capTop = y(8) + 2.5
  onSide(b, 's', S + 0.25, () => {
    for (const [p, q] of south.piers) b.box('brick', [(p + q) / 2, (y(8) + capTop) / 2, -0.28], [q - p, capTop - y(8), 0.55], { omit: 'yY' })
    for (let i = 0; i < cols; i++) {
      const p = south.piers[i][1], q = south.piers[i + 1][0]
      screen(b, [(p + q) / 2, y(8) + 0.95, -0.06], q - p, 1.6)
      b.box('brick', [(p + q) / 2, y(8) + 1.25, -0.4], [q - p, 2.5, 0.3], { omit: 'xXyY' })
    }
  })
  // The box behind that crown, seen from the air as a long flat-topped bar.
  b.box('brick', [(W + E) / 2, (y(8) + capTop) / 2, S - 2.55], [E - W, capTop - y(8), 0.3], { omit: 'yY' })
  for (const x of [W + 0.15, E - 0.15]) b.box('brick', [x, (y(8) + capTop) / 2, S - 1.35], [0.3, capTop - y(8), 2.1], { omit: 'yY' })
  b.box('concrete', [(W + E) / 2, capTop + 0.1, S - 1.2], [E - W + 0.3, 0.2, 3.2], { color: '#cfcabf' })
  skin(b, 's', S, {
    a: W, c: U.x0, y0: 0, y1: y(2) - 0.5,
    wins: [[-58.4, -55.2], [-53.2, -50], [-48, -44.8], [-42.8, -39.8]].flatMap(([a, k]) => [0, 1].map((l): Win => ({ a, c: k, y0: y(l) + 1, y1: y(l) + 3 }))),
  })

  // ---- West side
  skin(b, 'w', W, { a: N, c: WING, y0: 0, y1: wingTop, wins: win.west.filter((w) => w.c < WING) })
  skin(b, 'w', W, { a: WING, c: S, y0: 0, y1: y(8), wins: win.west.filter((w) => w.a > WING) })

  // ---- Undercroft
  const t = 0.3
  slab(b, { x: [U.x0, U.x1 + 0.12], z: [U.z0, U.z1 + 0.12], y: BASE, thickness: t, material: 'granite', color: '#e9e6df' })
  b.box('plaster', [(U.x0 + U.x1) / 2, SOFFIT + 0.06, (U.z0 + U.z1) / 2], [U.x1 - U.x0, 0.12, U.z1 - U.z0], { color: CREAM, omit: 'xXzZ' })
  const deep = 7.35 - 0.02
  skin(b, 'e', U.x0, {
    a: U.z0, c: U.z1, y0: 0, y1: y(2) - 0.3, material: 'stone', color: CREAM, collide: false,
    wins: [
      { a: gU.from, c: gU.to, y0: gU.y0, y1: gU.y1, fill: 'none', walk: false }, kerbCut(main, gU.y0),
      ...([[101.2, 107.3], [132.4, 135.8], [138.4, 141.8], [146, 149.4], [152.8, 156.2]] as const).map(([a, k]): Win => ({ a, c: k, y0: a < 110 ? 0.35 : 1.05, y1: 3.1 })),
      // The first floor gallery is open to the air here. Its builder puts the balustrade up.
      { a: AIR.from, c: AIR.to, y0: AIR.y0, y1: AIR.y1, fill: 'none', walk: false },
      ...([[101.2, 107.3], [130.7, 136.2], [138, 143.5], [146, 149.4], [152.8, 156.2]] as const).map(([a, k]): Win => ({ a, c: k, y0: y(1) + 0.15, y1: y(1) + 2.95, rows: 2 })),
    ],
  })
  const back = (z0: number, z1: number, y0: number, y1: number) => b.collider([U.x0 - WALL / 2, (y0 + y1) / 2, (z0 + z1) / 2], [WALL, y1 - y0, z1 - z0])
  back(U.z0, AIR.from, 0, y(2))
  back(AIR.to, U.z1, 0, y(2))
  back(AIR.from, main.p[2] - main.width / 2, 0, AIR.y0)
  back(main.p[2] + main.width / 2, AIR.to, 0, AIR.y0)
  back(main.p[2] - main.width / 2, main.p[2] + main.width / 2, BASE + main.height, AIR.y0)
  back(AIR.from, AIR.to, AIR.y1, y(2))
  onSide(b, 'e', U.x0, () => curtain(b, rectOf('e', gU), [hole(main)], -0.15, { cols: 10, rows: 2 }))
  // North end wall, between the undercroft and the mess.
  skin(b, 's', U.z0 + WALL, { a: U.x0, c: U.x1 - WALL, y0: 0, y1: y(2) - 0.3, material: 'stone', color: CREAM })
  // Columns and the beams they carry.
  for (const z of COLUMNS) {
    const brick = z > BAND[1] + 1
    b.box(brick ? 'brick' : 'stone', [E - 0.4, (SOFFIT + BASE) / 2, z], [0.8, SOFFIT - BASE, 0.8], { color: brick ? undefined : CREAM, omit: 'yY', collide: true })
    b.box('plaster', [(U.x0 + E) / 2 - 0.4, deep - 0.12, z], [E - U.x0 - 0.8, 0.44, 0.5], { color: '#efe3cb', omit: 'xXY' })
  }
  b.box('stone', [E - 0.4, (SOFFIT - 0.25 + BASE) / 2, U.z0 + WALL + 0.4], [0.8, SOFFIT - 0.25 - BASE, 0.8], { color: CREAM, omit: 'yY', collide: true })
  for (const x of [E - 0.5, U.x0 + 0.5]) b.box('brick', [x, (SOFFIT + BASE) / 2, S - 0.5], [1, SOFFIT - BASE, 1], { omit: 'yY', collide: true })

  // Cream edge of the first floor, with the block's name over the main door.
  const edge = 0.12, [e0, e1] = [gU.y1 + 0.03, y(1)]
  b.box('stone', [U.x0 + edge / 2, (e0 + e1) / 2, (U.z0 + WALL + BAND[1]) / 2], [edge, e1 - e0, BAND[1] - U.z0 - WALL], { color: '#fffaf0', omit: 'x' })
  letters(b, 'BLOCK A', [U.x0 + edge, e0 + 0.08, main.p[2]], 0.46, Math.PI / 2, { color: '#c3c9cd' })
  // The mural's wall hangs from the ceiling across the undercroft, beside the bridge.
  const M = MURAL_WALL
  b.box('plaster', [(U.x0 + E) / 2 - 0.4, (M.y0 + SOFFIT) / 2, (M.z0 + M.z1) / 2], [E - U.x0 - 0.8, SOFFIT - M.y0, M.z1 - M.z0], { color: CREAM, omit: 'xXY', collide: true })
  for (const z of [104, 111.5, 119, 126.5, 134, 141, 148, 155]) {
    downlight(b, U.x1 - 1.9, deep, z - 0.2, BASE)
    if (z < 145) b.box('lampGlow', [U.x0 + 1.2, deep - 0.02, z], [0.3, 0.05, 1.2], { omit: 'Y' })
  }
  for (const z of [116.1, 121.9]) pot(b, [U.x0 + 0.65, BASE, z], 1.1, leaf)
  for (const z of [131.2, 143.4, 145.3]) pot(b, [U.x0 + 0.6, BASE, z], 0.95, leaf)
  for (const d of [main, mess, bridge, garden]) {
    threshold(b, d)
    doorTrim(b, d)
  }
  // Slate step in front of the mess door.
  b.box('paint', [E + 0.35, BASE / 2, (BAY.z0 + BAY.z1) / 2], [0.7, BASE, BAY.z1 - BAY.z0 + 0.3], { color: SLATE, omit: 'xy', collide: true })

  // ---- Roof
  slab(b, { x: [W + 0.1, E - 0.1], z: [WING + 0.1, S - 0.4], y: y(8) + 0.05, thickness: 0.3, material: 'concrete', color: '#dcd8cc' })
  coping(b, 'e', E, WING, S - 2.6, y(8), { over: 0.12, depth: 0.5, h: 0.22, color: '#c6c5bf' })
  coping(b, 'n', WING, W, E, y(8), { over: 0.12, depth: 0.5, h: 0.22, color: '#c6c5bf' })
  b.box('paint', [W + 0.15, y(8) + 0.5, (WING + S) / 2], [0.3, 1, S - WING], { color: '#8b9399', omit: 'y' })
  cabin(b, { x0: -53, x1: -45.5, z0: 136, z1: 150.4 }, y(8), 3.1, { doors: [{ side: 'e', t: 148.6 }, { side: 'e', t: 138.6 }], windows: [{ side: 'e', t: 143, w: 2.6 }] })
  cabin(b, { x0: -51.5, x1: -44, z0: 117.6, z1: 123.2 }, y(8), 3.3, {})
  cabin(b, { x0: -53, x1: -45, z0: 95.6, z1: 109.2 }, y(8), 2.7, { roof: false, doors: [{ side: 'e', t: 106.4 }, { side: 'e', t: 97 }] })
  acUnits(b, [-43, y(8), 153.4], 5, Math.PI / 2)
  acUnits(b, [-43, y(8), 129.6], 7, Math.PI / 2)
  acUnits(b, [-41.4, y(8), 129.6], 7, Math.PI / 2)
  acUnits(b, [-43.4, y(8), 113.4], 5, Math.PI / 2)
  acUnits(b, [-42, y(8), 113.4], 5, Math.PI / 2)
  acUnits(b, [-41, y(8), 93], 3, Math.PI / 2)
}

/** Steel dog-leg stair up the north face to the garden: four storeys, a railed landing at each. */
function outsideStair(b: Batch) {
  const { x, width: w, zS, zN, landing: L } = STAIR, F = A.storey, run = stairPlan(F / 2).run
  const xw = x - run, z0 = zN - w / 2, z1 = zS + w / 2, rail = { color: STEEL, height: 1.05, bars: 0.2 }
  const plate = (x0: number, x1: number, h: number) => b.box('paint', [(x0 + x1) / 2, h - 0.08, (z0 + z1) / 2], [x1 - x0, 0.16, z1 - z0], { color: '#737c83', collide: true })
  slab(b, { x: [xw - L - 0.3, x + L + 0.3], z: [z0 - 0.4, N], y: BASE, thickness: 0.3, material: 'concrete', color: '#b9b8b3' })
  for (let f = 0; f < 4; f++) {
    const at = BASE + f * F, mid = at + F / 2, o = { width: w, rise: F / 2, material: 'paint' as const, color: '#737c83', rail, solid: false }
    stairs(b, { ...o, p: [x, at, zN], ry: Math.PI / 2 })
    stairs(b, { ...o, p: [xw, mid, zS], ry: -Math.PI / 2 })
    plate(xw - L, xw, mid)
    railing(b, [[xw, mid, z0 + 0.05], [xw - L + 0.05, mid, z0 + 0.05], [xw - L + 0.05, mid, z1 - 0.05], [xw, mid, z1 - 0.05]], rail)
    plate(x, x + L, at + F)
    const up = at + F, end = f === 3
    railing(b, end ? [[x, up, z0 + 0.05], [x + L - 0.05, up, z0 + 0.05], [x + L - 0.05, up, N]] : [[x, up, z0 + 0.05], [x + L - 0.05, up, z0 + 0.05], [x + L - 0.05, up, z1 - 0.05], [x, up, z1 - 0.05]], rail)
    if (end) railing(b, [[x, up, z0 + 0.05], [x, up, z0 + w]], rail)
    if (end) b.box('paint', [x + L / 2, up - 0.08, (z1 + N) / 2], [L, 0.16, N - z1], { color: '#737c83', collide: true })
  }
  const top = y(4) + 1
  for (const px of [xw - L + 0.08, xw, x, x + L - 0.08]) for (const pz of [z0 + 0.03, z1 - 0.03]) b.box('paint', [px, (BASE + (px < x - 0.1 ? top - F / 2 : top)) / 2, pz], [0.12, px < x - 0.1 ? top - F / 2 : top, 0.12], { color: STEEL, omit: 'yY' })
}

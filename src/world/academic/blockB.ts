/**
 * Block B, front left: seven bays of screens to the east, a framed screen wall to the south with a jali crown on
 * the roof, and on the court side a covered passage. Above that passage the north end is a brick-faced landing where
 * the stone bridge arrives, and the rest is the open library terrace.
 */
import { FRAME, doorLeaf, putProp, railing, slab, type Batch } from '../../kit'
import { BASE, BLOCK_B as B, WALL, floorY, type Side } from '../buildings'
import {
  CREAM, DARK, ROOF_EDGE, SLATE, acUnits, cabin, coping, curtain, doorTrim, doorWin, downlight, graniteTable, guard, jaliGrid, letters, onSide, pot, roomCuts, roundColumn, screen, skin, splitAt, threshold, type Win,
} from './parts'

const { x0: W, x1: E, z0: N, z1: S } = B.rect
/** The wall between the building and the passage and terrace. */
const IN = B.voids[0].x1
/** Where the terrace starts; north of it is the library landing. */
const T0 = B.voids.find((v) => v.id === 'terrace')!.z0
const y = (level: number) => floorY(B, level)
const TOP = y(4)
/** Underside of the terrace. */
const UNDER = y(2) - 0.36
/** South to north: round columns that run from the passage up through the terrace. */
export const COLUMNS_B = [126.3, 133.6, 140.2, 146.8, 153.4]
/** Terrace furniture: tables, then pots, as [x, z]. */
export const TABLES: [number, number][] = [137.4, 141.7, 146, 150.3, 154.6].map((z) => [-14.4, z])
export const POTS: [number, number][] = [[-15.9, 136.4], [-15.9, 138.6], [-15.9, 141.9], [-15.9, 143.8], [-15.9, 148.4], [-15.9, 150.3], [-15.9, 155], [-15.9, 157.1], [-10.8, 136.4], [-10.8, 158.6]]

export function windowsB() {
  const at = (side: Side, level: number, spans: [number, number][], lo: number, hi: number): Win[] =>
    splitAt(spans.map(([a, c]) => ({ a, c, y0: y(level) + lo, y1: y(level) + hi })), roomCuts(B, level, side))
  return {
    north: [1, 2, 3].flatMap((l) => at('n', l, [[3, 5.4], [6.2, 8.6], [13, 15.4], [16.2, 18.6]], 0.8, 3.2)),
    court: [
      ...at('w', 2, [[135.4, 138]], 0.2, 3.2),
      ...at('w', 3, [[135.4, 138], [138.8, 141.4], [142.4, 145.4], [146.4, 149.8], [150.8, 154.2], [155.2, 158]], 0.7, 3.1),
    ],
  }
}

export function blockB(b: Batch) {
  const win = windowsB(), door = (id: string) => B.doors.find((d) => d.id === id)!
  const [hall, side, stage, bridge, way, terrace, link2, link3] = ['b-auditorium', 'b-passage', 'b-auditorium-passage', 'b-bridge', 'b-terrace-way', 'b-terrace', 'b-link-2', 'b-link-3'].map(door)
  const [gStacks, gLanding, gNorth, gLobby] = B.glazing

  // ---- East front. The wall thickness beyond the contract line stands outside it, never inside.
  const out = 0.25, D = WALL + out
  jaliGrid(b, 'e', E + out, { a: N + 2.2, c: S - 2.2, y0: y(1), rows: ['RBRTLTL', 'BLTRBRB', 'RBRBLTL'], endPier: 0.4, pier: 0.42, depth: D, head: 0 })
  for (const [a, c] of [[N, N + 1.7], [S - 1.7, S]]) skin(b, 'e', E + out, { a, c, y0: 0, y1: TOP, depth: D, collide: false })
  // Dark recessed joint between the end piers and the grid.
  for (const [a, c] of [[N + 1.7, N + 2.2], [S - 2.2, S - 1.7]]) skin(b, 'e', E, { a, c, y0: 0, y1: TOP, color: '#8a7a78', collide: false })
  b.box('brick', [E + out - D / 2, TOP + 0.3, (N + S) / 2], [D, 0.6, S - N], { omit: 'y', faces: { x: 'brick' } })
  skin(b, 'e', E + out, {
    a: N + 2.2, c: S - 2.2, y0: 0, y1: y(1), depth: D, collide: false,
    wins: [
      { a: 126.4, c: 133.4, y0: 0.6, y1: 3.75, cols: 5, rows: 2 },
      ...([[136, 138], [139.4, 140.8], [142, 143.4], [145.4, 147.6], [149, 151.2], [153.4, 155.6]] as const).map(([a, c]): Win => ({ a, c, y0: 2.75, y1: 3.75, cols: 2 })),
    ],
  })
  b.collider([E + out - D / 2, TOP / 2, (N + S) / 2], [D, TOP + 1, S - N])
  coping(b, 'e', E + out, N - 0.2, S + 0.2, TOP + 0.6, { over: 0.45, depth: 0.95 })

  // ---- South: a big brick frame around the screens
  const g = { a: -8.9, c: 16.3 }
  skin(b, 's', S, {
    a: IN, c: E, y0: 0, y1: TOP + 0.6, collide: false,
    wins: [
      { a: g.a, c: g.c, y0: y(1) + 0.02, y1: TOP, fill: 'none', walk: false },
      ...([[-7.6, -4.8], [-1.4, 1.4], [4.8, 7.6], [11, 13.8]] as const).map(([a, c]): Win => ({ a, c, y0: 1.9, y1: 3.2 })),
    ],
  })
  jaliGrid(b, 's', S + 0.4, { a: g.a, c: g.c, y0: y(1), rows: ['TRBTLT', 'BLTRTB', 'LTRBTR'], endPier: 0.5, pier: 0.34, depth: 0.7, head: 0.35, foot: 0.35 })
  b.collider([(IN + E) / 2, TOP / 2, S - WALL / 2], [E - IN, TOP + 1.2, WALL])
  coping(b, 's', S, W, E + 0.6, TOP + 0.6, { over: 0.45, depth: 0.95 })

  // ---- North, towards Block C
  skin(b, 'n', N, { a: IN, c: E, y0: 0, y1: TOP + 0.6, wins: [doorWin(hall), doorWin(link2), doorWin(link3), ...win.north,
    // The lobby's tall clear windows, then a barred one and a taller one over it by the passage, where the stair is.
    { a: gLobby.from, c: gLobby.to, y0: gLobby.y0, y1: gLobby.y1, fill: 'clear', cols: 8, rows: 2 },
    { a: -9.3, c: -7.9, y0: 0.9, y1: 3, cols: 1, rows: 1 }, { a: -9.3, c: -7.3, y0: y(1) + 0.4, y1: y(1) + 3.3, cols: 2, rows: 1 }, { a: 13, c: 18.6, y0: 0.75, y1: 3.2, cols: 4, rows: 2 }] })
  coping(b, 'n', N, W, E + 0.6, TOP + 0.6, { over: 0.45, depth: 0.95 })
  letters(b, 'BLOCK B', [hall.p[0] - 1.6, 3.25, N - 0.03], 0.62, Math.PI)
  for (let x = -9.15; x < -8; x += 0.19) b.box('paint', [x, 1.95, N - 0.03], [0.025, 2.1, 0.025], { color: DARK, omit: 'yY' })

  // ---- Court side: wall behind the passage and terrace
  const open = (g: typeof gStacks): Win => ({ a: g.from, c: g.to, y0: g.y0, y1: g.y1, fill: 'none', walk: false })
  skin(b, 'w', IN, {
    a: N, c: S, y0: 0, y1: TOP + 0.6,
    // The landing's inner wall is the library's own, so the shell stops short of it there.
    wins: [doorWin(side), doorWin(stage), { ...doorWin(terrace), walk: false }, open(gStacks), { a: N, c: T0 - WALL, y0: y(2) - 0.05, y1: y(3) - 0.4, fill: 'none' }, ...win.court],
  })
  onSide(b, 'w', IN, () => curtain(b, { x0: gStacks.from, x1: gStacks.to, y0: gStacks.y0, y1: gStacks.y1 }, [], -0.15, { cols: 8, rows: 2 }))
  // A glazed pair that stays shut.
  onSide(b, 'w', IN, () => { for (const s of [-1, 1]) doorLeaf(b, [terrace.p[2] + s * 0.47, terrace.p[1], -0.15], 0.92, terrace.height - 0.06, { color: FRAME, glazed: true, collide: false }) })
  // Brick piers standing out between the terrace windows.
  for (const z of [138.4, 145.9, 150.3, 154.7]) b.box('brick', [IN - 0.14, (y(2) + TOP) / 2 - 0.2, z], [0.28, TOP - y(2) - 0.4, 0.5], { omit: 'yYx', collide: true })

  // ---- Covered passage
  const cx = (W + IN) / 2, wide = IN - W
  slab(b, { x: [W - 0.12, IN], z: [N - 0.12, S - 0.05], y: BASE, thickness: 0.3, material: 'granite', color: '#e4e4e2' })
  const ceil = UNDER - 0.02
  for (const z of COLUMNS_B) {
    roundColumn(b, W + 0.55, z, BASE, UNDER)
    b.tube('stone', [W + 0.55, BASE, z], [W + 0.55, BASE + 0.16, z], 0.47, { seg: 20, caps: true, color: CREAM })
    b.box('plaster', [cx, ceil - 0.2, z], [wide, 0.42, 0.42], { color: CREAM, omit: 'xXY' })
  }
  for (const z of [129.9, 136.9, 143.5, 150.1, 156.4]) downlight(b, cx + 0.4, ceil, z, BASE)
  skin(b, 's', S, { a: W, c: IN, y0: 0, y1: y(2), inner: 'brick' })
  // The north end is framed in grey steel, with a brick pier on the court corner and a first floor landing inside.
  b.box('brick', [W + 0.45, (BASE + UNDER) / 2, N + 0.45], [0.9, UNDER - BASE, 0.9], { omit: 'yY', collide: true })
  for (const x of [W + 0.98, IN - 0.08]) b.box('paint', [x, (BASE + UNDER) / 2, N + 0.12], [0.16, UNDER - BASE, 0.24], { color: SLATE, omit: 'yY' })
  b.box('paint', [cx + 0.45, UNDER - 0.1, N + 0.12], [wide - 1, 0.2, 0.24], { color: SLATE, omit: 'xX' })
  const lx = IN - 2.2, lz: [number, number] = [N + 0.3, 131.3], ly = y(1)
  b.box('plaster', [(lx + IN) / 2, ly - 0.17, (lz[0] + lz[1]) / 2], [IN - lx, 0.34, lz[1] - lz[0]], { color: '#f4f1ea', collide: true })
  railing(b, [[IN - 0.05, ly, lz[0] + 0.05], [lx + 0.05, ly, lz[0] + 0.05], [lx + 0.05, ly, lz[1] - 0.05], [IN - 0.05, ly, lz[1] - 0.05]], { color: '#7c858b', bars: 0.18 })
  onSide(b, 'w', IN, () => doorLeaf(b, [128.4, ly, 0.03], 1.1, 2.2, { color: '#6d767c', collide: false }))
  // Tall wood doors of the auditorium, standing open flat against the wall, with long steel pulls.
  onSide(b, 'w', IN, () => {
    for (const s of [-1, 1]) {
      const x = stage.p[2] + s * (stage.width * 0.75 + 0.06), h = stage.height - 0.04, w = stage.width / 2 - 0.02
      b.box('timber', [x, BASE + h / 2 + 0.02, 0.04], [w, h, 0.05], { color: '#d3a56c', omit: 'z' })
      b.box('paint', [x, BASE + 0.14, 0.068], [w - 0.04, 0.2, 0.006], { color: '#9aa1a5', omit: 'z' })
      b.tube('chrome', [x + s * 0.32, BASE + 0.75, 0.13], [x + s * 0.32, BASE + 1.75, 0.13], 0.018, { seg: 8, caps: true })
      for (const up of [0.85, 1.65]) b.tube('chrome', [x + s * 0.32, BASE + up, 0.065], [x + s * 0.32, BASE + up, 0.13], 0.014)
    }
  })
  const planter = (x: number, z: number, w: number, d: number) => {
    b.box('paint', [x, BASE + 0.25, z], [w, 0.5, d], { color: '#ecebe6', omit: 'y', collide: true })
    b.box('earth', [x, BASE + 0.505, z], [w - 0.12, 0.01, d - 0.12], { omit: 'xXyzZ' })
    for (let t = -d / 2 + 0.5; t < d / 2; t += 0.9) putProp(b, 'bush', [x, BASE + 0.35, z + t], t * 5, { collide: false })
  }
  planter(IN - 0.45, 131.8, 0.7, 2)
  planter(IN - 0.45, 140.4, 0.7, 2.6)

  // ---- Library landing: brick on the court side, with the bridge door and one large window beside it
  const ty = y(2), base = TOP - 0.02, up = y(3)
  const teal = (a: number, c: number): Win => ({ a, c, y0: up + 0.6, y1: up + 3, cols: 3, rows: 1 })
  const clear = (g: typeof gStacks, cols: number): Win => ({ ...open(g), fill: 'clear', cols, rows: 1 })
  skin(b, 'w', W, { a: N, c: T0, y0: ty, y1: TOP - 0.56, wins: [doorWin(bridge), clear(gLanding, 3), teal(124.7, 128), teal(128.7, 131.4)] })
  skin(b, 'n', N, { a: W, c: IN, y0: ty, y1: TOP + 0.6, wins: [clear(gNorth, 4), { ...teal(-15.2, -11.4), cols: 4 }] })
  skin(b, 's', T0, { a: W + WALL, c: IN, y0: ty, y1: TOP - 0.1, wins: [doorWin(way), { a: -15.6, c: -14.2, y0: up + 0.7, y1: up + 3.1, cols: 1, rows: 2 }, { a: -13, c: -10.8, y0: up + 0.7, y1: up + 3.1, cols: 2, rows: 2 }] })
  // The room's builder lays the finished floor, so the shell stays a little under it. Its ceiling hangs below this slab.
  slab(b, { x: [W + 0.02, IN], z: [N + 0.02, T0 - 0.02], y: ty - 0.05, thickness: ty - 0.05 - UNDER, material: 'concrete', under: 'plaster', underColor: CREAM, edge: 'plaster' })
  slab(b, { x: [W + 0.1, IN], z: [N + 0.1, T0 - 0.1], y: up, thickness: 0.4, material: 'concrete', under: 'plaster', underColor: '#f3f1ec' })
  b.box('lampGlow', [W - 0.06, ty + bridge.height + 0.42, bridge.p[2]], [0.12, 0.26, 0.16], { omit: 'X' })
  // Brick runs along the edge of the floor, over the passage and round both ends.
  const edge = { y0: ty - 0.72, y1: ty, depth: 0.16, collide: false } as const
  skin(b, 'w', W, { a: N, c: S, ...edge })
  skin(b, 'n', N, { a: W, c: IN, ...edge })

  // ---- Open library terrace, two storeys high under concrete fins
  slab(b, { x: [W + 0.02, IN], z: [T0 - 0.02, S - 0.05], y: ty, thickness: ty - UNDER, material: 'granite', color: '#eceae4', under: 'plaster', underColor: CREAM, edge: 'plaster' })
  // Dark bands run across the pale slabs on the slant.
  const wideT = IN - W - 0.3, slant = 3.6
  for (let z = T0 + 0.6; z < S - slant - 0.8; z += 3.35) b.quad('line', [[W + 0.3, ty + 0.004, z + 0.42], [IN, ty + 0.004, z + 0.42 + slant], [IN, ty + 0.004, z + slant], [W + 0.3, ty + 0.004, z]], { color: '#34373b', uv: [[0, 0], [wideT, 0], [wideT, 0.4], [0, 0.4]] })
  // One unbroken parapet: brick to the court, grey to the terrace, under a dark flat stone.
  const pz = (T0 + S - 0.3) / 2, pl = S - 0.3 - T0
  b.box('brick', [W + 0.09, ty + 0.5, pz], [0.18, 1, pl], { omit: 'yYzZ' })
  b.box('concrete', [W + 0.23, ty + 0.5, pz], [0.1, 1, pl], { color: '#9a9c9c', omit: 'yYzZ' })
  b.box('paint', [W + 0.14, ty + 1.05, pz], [0.44, 0.1, pl], { color: SLATE, omit: 'zZ' })
  guard(b, W, W + 0.28, T0, S - 0.3, ty, TOP - ty)
  b.box('paint', [cx, ty + 0.36, S - 0.15], [wide, 0.72, 0.3], { color: DARK, omit: 'y' })
  railing(b, [[W + 0.2, ty + 0.72, S - 0.15], [IN, ty + 0.72, S - 0.15]], { height: 0.42, style: 'cable', color: '#8b9196', collide: false })
  guard(b, W, IN, S - 0.3, S, ty, TOP - ty)
  for (const z of COLUMNS_B) if (z > T0) roundColumn(b, W + 0.75, z, ty, TOP - 0.55)
  // South-west corner pier, edge beam, then the fins; only the landing at the north end is roofed.
  b.box('brick', [W + 0.45, (ty + TOP) / 2, S - 0.45], [0.9, TOP - ty, 0.9], { omit: 'yY', collide: true })
  b.box('brick', [W + 0.45, (BASE + UNDER) / 2, S - 0.75], [0.9, UNDER - BASE, 0.9], { omit: 'yY', collide: true })
  b.box('brick', [W + 0.3, TOP + 0.02, (N + S) / 2 + 0.01], [0.6, 1.16, S - N - 0.02], {})
  coping(b, 'w', W, N - 0.2, S + 0.2, TOP + 0.6, { over: 0.35, depth: 0.95 })
  b.box('brick', [cx, TOP + 0.02, S - 0.15], [wide, 1.16, 0.3], {})
  slab(b, { x: [W + 0.5, IN + 0.02], z: [N + 0.1, T0], y: TOP, thickness: 0.35, material: 'concrete', color: '#d9d5c9', under: 'plaster', underColor: '#efe7d8' })
  for (let z = T0 + 0.4; z < S - 0.5; z += 0.78) b.box('concrete', [(W + IN) / 2 + 0.3, base - 0.27, z], [wide - 0.6, 0.62, 0.13], { color: '#e2dccf', omit: 'xX' })
  for (const [x, z] of TABLES) graniteTable(b, [x, ty, z])
  POTS.forEach(([x, z], i) => pot(b, [x, ty, z], 1.05, (k) => putProp(k, i % 2 ? 'bush' : 'shrubPalm', [0, 0, 0], i, { collide: false })))
  // Small lights on the brick piers.
  for (const z of [138.4, 145.9, 150.3, 154.7]) b.box('lampGlow', [IN - 0.33, ty + 2.5, z], [0.1, 0.26, 0.16], { omit: 'X' })

  // ---- Doors
  for (const d of [hall, side, stage, bridge, way, terrace, link2, link3]) {
    threshold(b, d)
    doorTrim(b, d)
  }

  // ---- Roof
  slab(b, { x: [IN - 0.02, E - 0.1], z: [N + 0.1, S - 0.1], y: TOP, thickness: 0.3, material: 'concrete', color: '#d3cfc4' })
  // Screen crown along the south edge, on thin posts under a grey beam.
  const ry = TOP + 0.76, x0 = -16.2, x1 = 15.6, n = 9, pitch = (x1 - x0) / n
  onSide(b, 's', S - 0.35, () => {
    for (let i = 0; i <= n; i++) b.box('paint', [x0 + i * pitch, ry + 1.05, -0.06], [0.16, 2.1, 0.16], { color: ROOF_EDGE, omit: 'yY' })
    for (let i = 0; i < n; i++) screen(b, [x0 + (i + 0.5) * pitch, ry + 1.05, 0], pitch - 0.4, 1.9, '#d8cfba')
    b.box('paint', [(x0 + x1) / 2, ry + 2.22, -0.2], [x1 - x0 + 0.5, 0.24, 1], { color: ROOF_EDGE })
  })
  cabin(b, { x0: -13.8, x1: 4, z0: 127.9, z1: 131.9 }, TOP, 2.6, { doors: [{ side: 's', t: -2 }] })
  // Grey plant box over the terrace, and the duct that leaves it.
  b.box('paint', [-13.2, TOP + 1.1, 143.8], [4.6, 1.9, 6], { color: '#6f7980', omit: 'Y' })
  b.box('concrete', [-13.2, TOP + 2.12, 143.8], [5, 0.16, 6.4], { color: '#ded8cb' })
  const duct = (a: [number, number], c: [number, number]) => {
    const len = Math.hypot(c[0] - a[0], c[1] - a[1])
    b.box('paint', [(a[0] + c[0]) / 2, TOP + 0.85, (a[1] + c[1]) / 2], [len, 0.75, 0.9], { rot: [0, Math.atan2(a[1] - c[1], c[0] - a[0]), 0], color: '#7d878e' })
  }
  duct([-11, 141], [-7.6, 136.6])
  duct([-11, 146.4], [-4.2, 153.6])
  duct([-4.2, 153.9], [-2.6, 153.9])
  acUnits(b, [14.4, TOP, 155.8], 4, Math.PI / 2)
  acUnits(b, [15.8, TOP, 155.8], 4, Math.PI / 2)
  for (const z of [130, 137, 144, 151]) b.box('concrete', [18.6, TOP + 0.25, z], [0.6, 0.5, 0.6], { color: '#bdbab1', omit: 'y' })
}

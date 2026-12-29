/** Block C, front right: six bays of screens to the east, a ribbon window towards the walkway, a stepped parapet at the back. */
import { putProp, slab, type Batch } from '../../kit'
import { BASE, BLOCK_C as C, WALL, floorY, type Side } from '../buildings'
import { ROOF_EDGE, SLATE, acUnits, cabin, coping, doorTrim, doorWin, jaliGrid, letters, onSide, roomCuts, screen, skin, splitAt, threshold, along, pot, type Win } from './parts'

const { x0: W, x1: E, z0: N, z1: S } = C.rect
const y = (level: number) => floorY(C, level)
const TOP = y(4)
/** Stack of three screens on the court face. */
const STACK: [number, number] = [93.9, 96.4]

export function windowsC() {
  const at = (side: Side, level: number, spans: [number, number][], lo: number, hi: number): Win[] =>
    splitAt(spans.map(([a, c]) => ({ a, c, y0: y(level) + lo, y1: y(level) + hi })), roomCuts(C, level, side))
  return {
    south: [
      ...at('s', 3, [[4.2, 18.4]], 0.7, 3.2),
      ...at('s', 2, [[4.2, 7], [8.2, 11], [13, 18.4]], 0.7, 3.1),
      ...at('s', 1, [[-4.6, -2], [4.2, 7], [8.2, 11], [13, 18.4]], 0.7, 3.1),
      ...at('s', 0, [[-4.6, -1.4], [8, 11.4], [12.8, 18.6]], 0.45, 3.1),
    ],
    west: [0, 1, 2, 3].flatMap((l) => at('w', l, [[82.6, 85.6], [87.4, 90.4], [98.2, 101.2], [103, 106]], 0.8, 3.2)),
    north: [0, 1, 2, 3].flatMap((l) => at('n', l, [[-4, -1], [1.2, 4.2], [6.4, 9.4], [11.6, 14.6], [15.8, 18.4]], 0.8, 3.2)),
  }
}

export function blockC(b: Batch) {
  const win = windowsC(), door = (id: string) => C.doors.find((d) => d.id === id)!
  const doors = ['c-main', 'c-link-2', 'c-link-3'].map(door)

  // ---- East front
  const out = 0.25, D = WALL + out
  jaliGrid(b, 'e', E + out, { a: N, c: S, y0: y(1), rows: ['LTLRTR', 'TLBTRT', 'LBLRBR'], endPier: 0.85, pier: 0.42, depth: D, head: 0.6 })
  const bay = (S - N - 1.7 - 5 * 0.42) / 6
  skin(b, 'e', E + out, {
    a: N, c: S, y0: 0, y1: y(1), depth: D, collide: false,
    wins: Array.from({ length: 6 }, (_, i): Win => ({ a: N + 0.85 + i * (bay + 0.42), c: N + 0.85 + i * (bay + 0.42) + bay, y0: 0.55, y1: 3.8, cols: 3, rows: 2 })),
  })
  b.collider([E + out - D / 2, TOP / 2, (N + S) / 2], [D, TOP + 1, S - N])
  coping(b, 'e', E + out, N - 0.2, S + 0.2, TOP + 0.6, { over: 0.45, depth: 0.95 })

  // ---- South, along the walkway
  skin(b, 's', S, { a: W, c: E, y0: 0, y1: TOP + 0.6, wins: [...doors.map(doorWin), ...win.south] })
  coping(b, 's', S, W + 5, E + 0.6, TOP + 0.6, { over: 0.4, depth: 0.9 })
  const main = doors[0]
  letters(b, 'BLOCK C', [main.p[0], 3.13, S + 1.3], 0.66, 0)
  // Slim porch over the main door.
  b.box('paint', [main.p[0], 3.05, S + 0.75], [4.4, 0.16, 1.5], { color: ROOF_EDGE })
  b.box('lampGlow', [main.p[0], 2.96, S + 0.8], [1.6, 0.04, 0.16], { omit: 'Y' })
  b.box('paint', [main.p[0], BASE / 2, S + 0.6], [4, BASE, 1.2], { color: SLATE, omit: 'yz', collide: true })
  b.quad('lampPool', [[main.p[0] - 2.6, 0.17, S + 3], [main.p[0] + 2.6, 0.17, S + 3], [main.p[0] + 2.6, 0.17, S + 0.02], [main.p[0] - 2.6, 0.17, S + 0.02]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
  for (const x of [-5, 12.1]) pot(b, [x, 0, S + 0.65], 1.1, (k) => putProp(k, 'shrubPalm', [0, 0, 0], x, { collide: false }))

  // ---- Court face: windows, the stack of three screens, and a parapet that steps up to an open square frame
  const stack = [1, 2, 3].map((l): Win => ({ a: STACK[0], c: STACK[1], y0: y(l) + 0.3, y1: y(l) + 3.5, cols: 2 }))
  skin(b, 'w', W, { a: N, c: S, y0: 0, y1: TOP + 0.6, wins: [...win.west, ...stack] })
  onSide(b, 'w', W, () => {
    for (const s of stack) screen(b, [along('w', (s.a + s.c) / 2), (s.y0 + s.y1) / 2, 0.08], s.c - s.a + 0.2, s.y1 - s.y0 + 0.2)
  })
  coping(b, 'w', W, 91, 100, TOP + 0.6, { over: 0.3, depth: 0.8 })
  for (const [a, c] of [[N, 91], [100, S]]) {
    skin(b, 'w', W, { a, c, y0: TOP + 0.6, y1: TOP + 2.7, inner: 'brick', collide: false })
    coping(b, 'w', W, a, c, TOP + 2.7, { over: 0.1, depth: 0.5, h: 0.14 })
  }
  skin(b, 's', S, { a: W, c: W + 5, y0: TOP + 0.6, y1: TOP + 2.7, inner: 'brick', collide: false })
  coping(b, 's', S, W, W + 5, TOP + 2.7, { over: 0.1, depth: 0.5, h: 0.14 })
  // Open square frame at the north-west corner.
  const f = { x0: W, x1: W + 4.6, z: N }
  for (const x of [f.x0 + 0.25, f.x1 - 0.25]) b.box('brick', [x, TOP + 1.65, f.z + 0.25], [0.5, 2.1, 0.5], { omit: 'yY' })
  b.box('brick', [(f.x0 + f.x1) / 2, TOP + 2.95, f.z + 0.25], [4.6, 0.5, 0.5])

  // ---- North
  skin(b, 'n', N, { a: W, c: E, y0: 0, y1: TOP + 0.6, wins: win.north })
  coping(b, 'n', N, W + 4.6, E + 0.6, TOP + 0.6, { over: 0.4, depth: 0.9 })

  for (const d of doors) {
    threshold(b, d)
    doorTrim(b, d)
  }

  // ---- Roof
  slab(b, { x: [W + 0.1, E - 0.1], z: [N + 0.1, S - 0.1], y: TOP, thickness: 0.3, material: 'concrete', color: '#d8d4c9' })
  cabin(b, { x0: -4.6, x1: 2.6, z0: 83.6, z1: 90.4 }, TOP, 2.7, { doors: [{ side: 'e', t: 88.8 }, { side: 'e', t: 85 }] })
  b.box('paint', [-2.9, TOP + 0.95, 104.6], [4.4, 1.9, 7.4], { color: '#6f7980', omit: 'yY' })
  b.box('concrete', [-2.9, TOP + 2, 104.6], [4.7, 0.16, 7.7], { color: '#e6e1d6' })
  b.box('paint', [-0.2, TOP + 0.5, 99.4], [5.4, 0.7, 0.8], { color: '#7d878e' })
  b.box('paint', [2.1, TOP + 0.5, 97.2], [0.8, 0.7, 3.6], { color: '#7d878e' })
  acUnits(b, [-3.4, TOP, 95.6], 4, 0)
  acUnits(b, [-3.4, TOP, 93.6], 4, 0)
  for (const z of [84, 95, 107]) b.box('concrete', [18.2, TOP + 0.25, z], [0.6, 0.5, 0.6], { color: '#bdbab1', omit: 'y' })
}

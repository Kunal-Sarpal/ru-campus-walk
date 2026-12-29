/** Geometry helpers and colours shared by the auditorium, the library and Block C. All write into a kit Batch. */
import type { ColorRepresentation } from 'three'
import { FRAME, doorLeaf, wall, type Batch, type MatKey, type WallOpts } from '../../kit'
import { BLOCK_B, floorY } from '../../world/buildings'
import type { P2, P3 } from '../../types'

/** Floor heights, the same in Blocks B and C. */
export const Y = [0, 1, 2, 3, 4].map((level) => floorY(BLOCK_B, level))
export const STOREY = BLOCK_B.storey
export const SLAB = 0.35

export const C = {
  white: '#f3f1ec', cream: '#e9dfca', red: '#b8202e', maroon: '#8c1c2c', dark: '#24272b', black: '#17181a',
  lime: '#a9b53a', limeFrame: '#61ad4a', green: '#3f8a4c', greenDark: '#22513a', grey: '#8f9493', orange: '#e2822f',
  steel: '#8b9196', brass: '#c9a24b', wood: '#a9713d', stair: '#4b2119', tan: '#c2a272',
} as const

/** Flat ceiling or soffit facing down. */
export const soffit = (b: Batch, mat: MatKey, x: [number, number], z: [number, number], y: number, color?: ColorRepresentation) =>
  b.quad(mat, [[x[0], y, z[0]], [x[1], y, z[0]], [x[1], y, z[1]], [x[0], y, z[1]]], { color, uv: [[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]] })

/** Flat patch lying on a floor. */
export const patch = (b: Batch, mat: MatKey, x: [number, number], z: [number, number], y: number, color?: ColorRepresentation) =>
  b.quad(mat, [[x[0], y, z[1]], [x[1], y, z[1]], [x[1], y, z[0]], [x[0], y, z[0]]], { color, uv: [[x[0], -z[1]], [x[1], -z[1]], [x[1], -z[0]], [x[0], -z[0]]] })

/** Runs `build` in a frame on a wall: x along from -> to, z out of the face on your right as you walk, y up from `y`. */
export function onWall(b: Batch, from: P2, to: P2, y: number, build: (length: number) => void): void {
  const dx = to[0] - from[0], dz = to[1] - from[1]
  b.at([from[0], y, from[1]], Math.atan2(-dz, dx), () => build(Math.hypot(dx, dz)))
}

/** Upright wooden slats over a darker backing, in a wall frame. */
export function slats(b: Batch, x0: number, x1: number, y0: number, y1: number, o: { pitch?: number; depth?: number; color?: string; back?: string } = {}): void {
  const { pitch = 0.11, depth = 0.045, color = '#e3bd8c', back = '#8f6a48' } = o
  b.quad('timber', [[x0, y0, 0.006], [x1, y0, 0.006], [x1, y1, 0.006], [x0, y1, 0.006]], { color: back })
  const n = Math.max(1, Math.round((x1 - x0) / pitch)), step = (x1 - x0) / n
  for (let i = 0; i < n; i++) b.box('timber', [x0 + (i + 0.5) * step, (y0 + y1) / 2, depth / 2 + 0.006], [step * 0.62, y1 - y0, depth], { color, omit: 'zyY' })
}

/** Pale ribbed panelling: narrow boards, each a shade apart, over a dark groove, in a wall frame. */
export function ribbed(b: Batch, x0: number, x1: number, y0: number, y1: number, o: { pitch?: number } = {}): void {
  const { pitch = 0.16 } = o, tones = ['#d9c4a0', '#dfcba8', '#d3bd97', '#dcc7a3']
  b.quad('paint', [[x0, y0, 0.008], [x1, y0, 0.008], [x1, y1, 0.008], [x0, y1, 0.008]], { color: '#97815c' })
  const n = Math.max(1, Math.round((x1 - x0) / pitch)), step = (x1 - x0) / n
  for (let i = 0; i < n; i++) b.quad('paint', [
    [x0 + (i + 0.08) * step, y0, 0.02], [x0 + (i + 0.92) * step, y0, 0.02], [x0 + (i + 0.92) * step, y1, 0.02], [x0 + (i + 0.08) * step, y1, 0.02],
  ], { color: tones[(i * 7) % 4] })
}

/**
 * The auditorium's slanted panels, in a wall frame. Every cell is cut corner to corner, and the halves that meet at a
 * cell's side share a colour, so each row is a run of parallelograms: grey, charcoal and some orange.
 * `flip` leans them the other way.
 */
export function zigzag(b: Batch, x0: number, x1: number, y0: number, y1: number, o: { seed?: number; col?: number; row?: number; flip?: boolean } = {}): void {
  const { seed = 0, col = 1.2, row = 0.55, flip = false } = o
  const cols = Math.max(1, Math.round((x1 - x0) / col)), rows = Math.max(2, Math.round((y1 - y0) / row))
  const w = (x1 - x0) / cols, h = (y1 - y0) / rows, z = 0.06
  b.box('paint', [(x0 + x1) / 2, (y0 + y1) / 2, z / 2], [x1 - x0, y1 - y0, z - 0.004], { color: '#3a3b3f', omit: 'z' })
  // Every row starts its lozenges at the same place, so they stack as saw teeth and never run on as one stripe.
  const tone = (i: number, j: number) => {
    const k = i + seed + 9
    if (k % 2 === 0) return '#bdbcb8'
    return (k % 8 === 1 && j % 2 === 1) || (k % 8 === 3 && j === rows - 1) || (k % 8 === 7 && j === 0) ? C.orange : '#3f4146'
  }
  for (let i = 0; i < cols; i++) {
    // A groove between boards, every second column.
    const [xa, xb] = [x0 + i * w + (i % 2 ? 0 : 0.012), x0 + (i + 1) * w - (i % 2 ? 0.012 : 0)]
    for (let j = 0; j < rows; j++) {
      const [ya, yb] = [y0 + j * h, y0 + (j + 1) * h]
      const [A, B, D, E]: P3[] = [[xa, ya, z], [xb, ya, z], [xb, yb, z], [xa, yb, z]]
      b.quad('fabric', flip ? [A, D, E, E] : [A, B, E, E], { color: tone(i - 1, j) })
      b.quad('fabric', flip ? [A, B, D, D] : [B, D, E, E], { color: tone(i, j) })
    }
  }
}

/** Blinded window on a wall face, in a wall frame: `day` collects the panes that glow with daylight. */
export function blindWindow(b: Batch, day: Batch, x: number, y: number, w: number, h: number, o: { cols?: number; transom?: number; color?: string } = {}): void {
  const { cols = Math.max(1, Math.round(w / 1.15)), transom, color = FRAME } = o
  const f = 0.055, depth = 0.09
  day.quad('line', [[x - w / 2, y, 0.02], [x + w / 2, y, 0.02], [x + w / 2, y + h, 0.02], [x - w / 2, y + h, 0.02]], { uv: [[0, 0], [w / 3.4, 0], [w / 3.4, 1], [0, 1]] })
  for (let i = 0; i <= cols; i++) b.box('paint', [x - w / 2 + (w * i) / cols, y + h / 2, depth / 2], [f, h + f, depth], { color, omit: 'z' })
  for (const yy of [y, y + h, ...(transom ? [y + transom] : [])]) b.box('paint', [x, yy, depth / 2], [w, f, depth], { color, omit: 'zxX' })
}

/** Glass partition in a wall frame: panes, dark mullions, head and floor rail. Solid. Leave gaps for doors by calling it per stretch. */
export function glassScreen(b: Batch, x0: number, x1: number, h: number, o: { color?: string; pane?: number; rail?: number; collide?: boolean; f?: number } = {}): void {
  const { color = FRAME, pane = 1.2, rail, collide = true, f = 0.06 } = o
  const w = x1 - x0, n = Math.max(1, Math.round(w / pane))
  b.quad('clearGlass', [[x0, 0, 0], [x1, 0, 0], [x1, h, 0], [x0, h, 0]])
  for (let i = 0; i <= n; i++) b.box('paint', [Math.min(x1 - f / 2, Math.max(x0 + f / 2, x0 + (w * i) / n)), h / 2, 0], [f, h, 0.09], { color, omit: 'yY' })
  for (const y of [f / 2, h - f / 2, ...(rail ? [rail] : [])]) b.box('paint', [(x0 + x1) / 2, y, 0], [w, f, 0.08], { color, omit: 'xX' })
  if (collide) b.collider([(x0 + x1) / 2, h / 2, 0], [w, h, 0.09])
}

/** A glass door standing open: hinge point, heading of the open leaf, leaf width. Drawn into the batch, so it costs no call. */
export function openGlassLeaf(b: Batch, hinge: P3, heading: number, w = 0.95, h = 2.3, color: string = FRAME): void {
  b.at(hinge, heading, () => {
    b.quad('clearGlass', [[0, 0.05, 0], [w, 0.05, 0], [w, h, 0], [0, h, 0]])
    for (const x of [0.03, w - 0.03]) b.box('paint', [x, h / 2, 0], [0.06, h - 0.04, 0.045], { color })
    for (const y of [0.09, h - 0.05]) b.box('paint', [w / 2, y, 0], [w - 0.12, 0.08, 0.045], { color, omit: 'xX' })
    b.box('paint', [w - 0.12, 1.05, 0], [0.03, 0.4, 0.12], { color: '#c9ced2' })
    b.collider([w / 2, h / 2, 0], [w, h, 0.05])
  })
}

/** Closed door with frame, in a wall frame, standing just proud of the wall. */
export function shutDoor(b: Batch, x: number, y = 0, o: { w?: number; h?: number; color?: string; glazed?: boolean; pair?: boolean; frame?: string } = {}): void {
  const { w = 1, h = 2.1, color = '#6b5a4c', glazed = false, pair = false, frame = '#4a4038' } = o
  const W = pair ? w * 2 : w
  for (const s of [-1, 1]) b.box('paint', [x + s * (W / 2 + 0.035), y + (h + 0.07) / 2, 0.035], [0.07, h + 0.07, 0.07], { color: frame, omit: 'zy' })
  b.box('paint', [x, y + h + 0.035, 0.035], [W, 0.07, 0.07], { color: frame, omit: 'zxX' })
  for (const s of pair ? [-1, 1] : [0]) doorLeaf(b, [x + (s * w) / 2, y, 0.025], w - 0.01, h, { color, glazed, collide: false })
}

/** Thin plastered lining just inside the shell, so an interior stands on its own. Openings are cut right through. */
export function lining(b: Batch, o: Omit<WallOpts, 'thickness'>): void {
  wall(b, { thickness: 0.05, ...o, openings: o.openings?.map((h) => ({ fill: 'open' as const, ...h })) })
}

/** Skirting in a wall frame. */
export const skirting = (b: Batch, x0: number, x1: number, color = '#5b5e61') => b.box('paint', [(x0 + x1) / 2, 0.05, 0.012], [x1 - x0, 0.1, 0.024], { color, omit: 'zy' })

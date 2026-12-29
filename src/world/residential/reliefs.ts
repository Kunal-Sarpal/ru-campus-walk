import { Color } from 'three'
import type { Batch } from '../../kit'

/**
 * Athletes in raised brick, drawn for this project. Each figure is a handful of tapered limbs in a unit frame;
 * it is laid in whole courses, so its outline steps like corbelled brickwork.
 */
type Limb = [x0: number, y0: number, r0: number, x1: number, y1: number, r1: number]
export interface Figure { w: number; h: number; near: Limb[]; far?: Limb[] }

/** Sprinter in full stride, running right. */
export const RUNNER: Figure = {
  w: 0.95, h: 1,
  near: [
    [0.61, 0.935, 0.062, 0.615, 0.945, 0.06], [0.57, 0.84, 0.035, 0.585, 0.87, 0.035],
    [0.53, 0.76, 0.08, 0.45, 0.54, 0.062],
    [0.45, 0.5, 0.068, 0.7, 0.46, 0.052], [0.7, 0.46, 0.048, 0.68, 0.2, 0.03], [0.68, 0.17, 0.028, 0.78, 0.15, 0.022],
    [0.55, 0.78, 0.045, 0.4, 0.64, 0.036], [0.4, 0.64, 0.034, 0.52, 0.53, 0.026],
  ],
  far: [
    [0.43, 0.49, 0.06, 0.3, 0.27, 0.046], [0.3, 0.27, 0.042, 0.08, 0.3, 0.026], [0.07, 0.31, 0.024, 0.04, 0.4, 0.02],
    [0.56, 0.78, 0.042, 0.73, 0.68, 0.034], [0.73, 0.68, 0.032, 0.84, 0.84, 0.024],
  ],
}
/** Front crawl, swimming right over three waves. */
export const SWIMMER: Figure = {
  w: 2.5, h: 1,
  near: [
    [1.72, 0.55, 0.13, 1.76, 0.56, 0.125], [1.5, 0.5, 0.135, 0.98, 0.45, 0.1],
    [0.96, 0.44, 0.1, 0.55, 0.38, 0.062], [0.55, 0.38, 0.058, 0.2, 0.42, 0.035],
    [1.44, 0.56, 0.085, 1.68, 0.86, 0.062], [1.68, 0.86, 0.058, 2.06, 0.66, 0.036], [2.06, 0.66, 0.036, 2.16, 0.58, 0.03],
  ],
  far: [
    [0.92, 0.42, 0.08, 0.52, 0.27, 0.05], [0.52, 0.27, 0.046, 0.24, 0.24, 0.03],
    ...[0, 1, 2, 3, 4, 5].flatMap((i): Limb[] => [[0.06 + i * 0.4, 0.05, 0.026, 0.26 + i * 0.4, 0.14, 0.026], [0.26 + i * 0.4, 0.14, 0.026, 0.46 + i * 0.4, 0.05, 0.026]]),
  ],
}
/** Badminton smash at the top of the jump. */
export const SMASH: Figure = {
  w: 0.95, h: 1.18,
  near: [
    [0.475, 0.895, 0.06, 0.48, 0.905, 0.058], [0.475, 0.77, 0.026, 0.475, 0.84, 0.026], [0.47, 0.685, 0.074, 0.42, 0.5, 0.056],
    [0.42, 0.47, 0.062, 0.6, 0.33, 0.046], [0.6, 0.33, 0.042, 0.52, 0.12, 0.027], [0.52, 0.1, 0.026, 0.6, 0.06, 0.02],
    [0.53, 0.7, 0.04, 0.69, 0.8, 0.032], [0.69, 0.8, 0.03, 0.64, 0.98, 0.023], [0.64, 0.98, 0.016, 0.69, 1.03, 0.014],
  ],
  far: [
    [0.41, 0.47, 0.056, 0.24, 0.36, 0.042], [0.24, 0.36, 0.038, 0.06, 0.24, 0.024], [0.05, 0.24, 0.022, 0.03, 0.16, 0.018],
    [0.43, 0.7, 0.038, 0.28, 0.76, 0.03], [0.28, 0.76, 0.028, 0.18, 0.89, 0.022],
    // Racket head as a ring of short pieces, and the shuttle.
    ...Array.from({ length: 10 }, (_, i): Limb => {
      const a = (i / 10) * Math.PI * 2, c = ((i + 1) / 10) * Math.PI * 2
      return [0.745 + Math.cos(a) * 0.07, 1.09 + Math.sin(a) * 0.082, 0.015, 0.745 + Math.cos(c) * 0.07, 1.09 + Math.sin(c) * 0.082, 0.015]
    }),
    [0.88, 0.96, 0.024, 0.92, 0.92, 0.012],
  ],
}

const inside = (list: Limb[], x: number, y: number) => list.some(([x0, y0, r0, x1, y1, r1]) => {
  const dx = x1 - x0, dy = y1 - y0, t = Math.min(1, Math.max(0, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) < r0 + (r1 - r0) * t
})

/** A cleaner, paler brick than the wall, so figures read in shade too. */
const NEAR = new Color(1.42, 1.3, 1.2), FAR = new Color(1.2, 1.06, 0.98)
const COURSE = 0.085, HALF = 0.12
/** Builds a figure `size` metres per unit, with its lower left corner near (s, y), in the wall's own frame. */
export function relief(b: Batch, f: Figure, s: number, y: number, size: number): void {
  const first = Math.round(y / COURSE), rows = Math.ceil((f.h * size) / COURSE), n = Math.ceil((f.w * size) / HALF), s0 = Math.round(s / HALF) * HALF
  // Two courses at a time keeps the count down and still steps.
  for (const [list, depth, tint] of [[f.near, 0.2, NEAR], [f.far ?? [], 0.11, FAR]] as const) {
    for (let r = 0; r < rows; r += 2) {
      let from = -1
      for (let i = 0; i <= n; i++) {
        const on = i < n && inside(list as Limb[], ((i + 0.5) * HALF) / size, ((r + 1) * COURSE) / size)
        if (on && from < 0) from = i
        if (!on && from >= 0) {
          const a = s0 + from * HALF, c = s0 + i * HALF
          b.box('brick', [(a + c) / 2, (first + r + 1) * COURSE, depth / 2], [c - a, COURSE * 2, depth], { omit: 'z', color: tint })
          from = -1
        }
      }
    }
  }
}

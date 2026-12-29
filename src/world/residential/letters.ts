import type { Batch } from '../../kit'
import type { P3 } from '../../types'

/**
 * Raised sign letters drawn as folded metal strips: no font file, and no draw call of their own.
 * Each letter is a set of centre lines on a grid one cap height tall.
 */
type V = [x: number, y: number]
interface Glyph { w: number; lines: V[][]; closed?: boolean }

const H = 0.095, T = 1 - H // half the stroke, and the centre line of a top bar
const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, n = 7): V[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
  })
const bowl = (y0: number, y1: number, x: number, r: number): V[] => [[H, y1], ...arc(x, (y0 + y1) / 2, r, (y1 - y0) / 2, 90, -90), [H, y0]]

const GLYPHS: Record<string, Glyph> = {
  A: { w: 0.8, lines: [[[0.1, 0], [0.345, T], [0.455, T], [0.7, 0]], [[0.2, 0.3], [0.6, 0.3]]] },
  C: { w: 0.74, lines: [arc(0.4, 0.5, 0.305, 0.405, 48, 312, 14)] },
  D: { w: 0.74, lines: [[[H, H], [0.32, H], ...arc(0.33, 0.5, 0.315, 0.405, -80, 80, 9), [0.32, T], [H, T]]], closed: true },
  E: { w: 0.62, lines: [[[0.58, T], [H, T], [H, H], [0.58, H]], [[H, 0.5], [0.54, 0.5]]] },
  G: { w: 0.8, lines: [[...arc(0.41, 0.5, 0.315, 0.405, 48, 325, 14), [0.7, 0.46], [0.43, 0.46]]] },
  H: { w: 0.74, lines: [[[H, 0], [H, 1]], [[0.645, 0], [0.645, 1]], [[H, 0.5], [0.645, 0.5]]] },
  I: { w: 0.2, lines: [[[0.1, 0], [0.1, 1]]] },
  K: { w: 0.74, lines: [[[H, 0], [H, 1]], [[0.6, 1], [0.16, 0.45]], [[0.27, 0.6], [0.63, 0]]] },
  L: { w: 0.58, lines: [[[H, 1], [H, H], [0.55, H]]] },
  N: { w: 0.76, lines: [[[H, 0], [H, 1]], [[0.665, 0], [0.665, 1]], [[0.12, 1], [0.64, 0]]] },
  O: { w: 0.82, lines: [arc(0.41, 0.5, 0.315, 0.405, 0, 342, 19)], closed: true },
  P: { w: 0.68, lines: [[[H, 0], [H, 1]], bowl(0.45, T, 0.36, 0.225)] },
  R: { w: 0.72, lines: [[[H, 0], [H, 1]], bowl(0.47, T, 0.36, 0.215), [[0.36, 0.46], [0.61, 0]]] },
  S: { w: 0.68, lines: [[...arc(0.34, 0.7025, 0.235, 0.2025, 28, 270, 9), ...arc(0.34, 0.2975, 0.245, 0.2025, 90, -152, 9).slice(1)]] },
  T: { w: 0.66, lines: [[[0, T], [0.66, T]], [[0.33, 0], [0.33, T]]] },
  U: { w: 0.74, lines: [[[H, 1], ...arc(0.37, 0.36, 0.275, 0.265, 180, 360, 9), [0.645, 1]]] },
  V: { w: 0.76, lines: [[[0.1, 1], [0.34, H * 0.9], [0.42, H * 0.9], [0.66, 1]]] },
  W: { w: 1.04, lines: [[[0.09, 1], [0.27, H], [0.33, H], [0.49, 0.86], [0.55, 0.86], [0.71, H], [0.77, H], [0.95, 1]]] },
  Y: { w: 0.76, lines: [[[0.1, 1], [0.38, 0.47], [0.66, 1]], [[0.38, 0], [0.38, 0.5]]] },
  '1': { w: 0.44, lines: [[[0.05, 0.74], [0.3, T - 0.02]], [[0.3, 0], [0.3, 1]]] },
  '-': { w: 0.44, lines: [[[0.05, 0.45], [0.39, 0.45]]] },
  ' ': { w: 0.34, lines: [] },
}
const GAP = 0.13

/** Width of a word at a given cap height. */
export const lettersWidth = (text: string, cap: number) => [...text].reduce((t, k) => t + GLYPHS[k].w + GAP, -GAP) * cap

/** Offsets either side of a centre line, mitred at the corners and cut level where a slanted stroke meets the base or cap line. */
function edges(line: V[], closed: boolean): { l: V[]; r: V[] } {
  const n = line.length, l: V[] = [], r: V[] = []
  const dir = (a: V, c: V): V => {
    const d = Math.hypot(c[0] - a[0], c[1] - a[1])
    return [(c[0] - a[0]) / d, (c[1] - a[1]) / d]
  }
  for (let i = 0; i < n; i++) {
    const p = line[i], before = i ? line[i - 1] : closed ? line[n - 1] : null, after = i + 1 < n ? line[i + 1] : closed ? line[0] : null
    const a = before ? dir(before, p) : dir(p, after!), c = after ? dir(p, after) : a
    let o: V
    if (before && after) {
      const m: V = [-(a[1] + c[1]), a[0] + c[0]], k = H / Math.max(0.35, (m[0] * -a[1] + m[1] * a[0]) / Math.hypot(...m)) / Math.hypot(...m)
      o = [m[0] * k, m[1] * k]
    } else o = Math.abs(a[1]) > 0.5 && (p[1] === 0 || p[1] === 1) ? [-H / a[1], 0] : [-a[1] * H, a[0] * H]
    l.push([p[0] + o[0], p[1] + o[1]])
    r.push([p[0] - o[0], p[1] - o[1]])
  }
  return { l, r }
}

/**
 * Writes raised capitals, digits and dashes facing local +z. `p` is the middle of the base line, on the wall face.
 * `cap` is the letter height in metres; `side` colours the returns.
 */
export function letters(b: Batch, text: string, p: P3, cap: number, o: { color: string; side?: string; depth?: number }): void {
  const { color, side = '#8d9195', depth = 0.06 } = o
  let x = p[0] - lettersWidth(text, cap) / 2
  for (const k of text) {
    const g = GLYPHS[k]
    for (const line of g.lines) {
      const closed = !!g.closed, { l, r } = edges(line, closed), n = line.length
      const at = (v: V, z: number): P3 => [x + v[0] * cap, p[1] + v[1] * cap, p[2] + z]
      const strip = (a: V, c: V) => b.quad('paint', [at(a, 0), at(c, 0), at(c, depth), at(a, depth)], { color: side })
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const j = (i + 1) % n
        b.quad('paint', [at(r[i], depth), at(r[j], depth), at(l[j], depth), at(l[i], depth)], { color })
        strip(r[i], r[j])
        strip(l[j], l[i])
      }
      if (!closed) {
        strip(l[0], r[0])
        strip(r[n - 1], l[n - 1])
      }
    }
    x += (g.w + GAP) * cap
  }
}

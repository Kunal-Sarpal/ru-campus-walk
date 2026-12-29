/**
 * All words and pictures of one interior on a single texture, so signs, covers and patterns cost one draw call.
 * Layout is plain data (testable); the canvas is drawn the first time the texture is needed.
 */
import * as THREE from 'three'
import type { Batch } from '../../kit'
import type { P3 } from '../../types'

export type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void
export type Cells = Record<string, readonly [w: number, h: number, draw: Draw]>
interface Placed { x: number; y: number; w: number; h: number; draw: Draw }

const PAD = 6
export const FONT = '"Segoe UI", "Helvetica Neue", "Noto Sans Devanagari", "Kohinoor Devanagari", "Nirmala UI", Arial, sans-serif'

export class Atlas {
  readonly cells = new Map<string, Placed>()

  constructor(readonly width: number, readonly height: number, cells: Cells) {
    // Shelf packing, tallest first.
    let x = PAD, y = PAD, shelf = 0
    for (const [name, [w, h, draw]] of Object.entries(cells).sort((a, b) => b[1][1] - a[1][1])) {
      if (x + w + PAD > width) { x = PAD; y += shelf + PAD * 2; shelf = 0 }
      if (x + w + PAD > width || y + h + PAD > height) throw new Error(`Atlas is full at "${name}"`)
      this.cells.set(name, { x, y, w, h, draw })
      x += w + PAD * 2
      shelf = Math.max(shelf, h)
    }
  }

  /** Corners of a cell in quad order: bottom-left, bottom-right, top-right, top-left. */
  uv(name: string): [number, number][] {
    const c = this.cells.get(name)
    if (!c) throw new Error(`No atlas cell "${name}"`)
    const [u0, u1, v0, v1] = [c.x / this.width, (c.x + c.w) / this.width, 1 - (c.y + c.h) / this.height, 1 - c.y / this.height]
    return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
  }

  /** Draws everything. The caller disposes the texture. */
  texture(): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = this.width
    c.height = this.height
    const g = c.getContext('2d')!
    for (const { x, y, w, h, draw } of this.cells.values()) {
      g.save()
      g.translate(x, y)
      g.beginPath()
      g.rect(-PAD / 2, -PAD / 2, w + PAD, h + PAD)
      g.clip()
      draw(g, w, h)
      g.restore()
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
}

/** Puts a cell on a flat panel: centre, heading of its face (0 faces +z), size in metres. Collected in its own batch. */
export function decal(art: Batch, atlas: Atlas, name: string, p: P3, face: number, w: number, h: number): void {
  const uv = atlas.uv(name), [a, b] = [w / 2, h / 2]
  art.at(p, face, () => art.quad('line', [[-a, -b, 0], [a, -b, 0], [a, b, 0], [-a, b, 0]], { uv }))
}

export interface TextOpts {
  color: string
  background?: string
  weight?: number
  italic?: boolean
  align?: 'left' | 'center'
  /** Size of each line relative to the first. */
  sizes?: number[]
  shadow?: boolean
  pad?: number
}

/** Lines of text fitted to the cell. */
export const text = (lines: readonly string[], o: TextOpts): Draw => (g, w, h) => {
  const { color, background, weight = 700, italic, align = 'center', sizes = [], shadow, pad = 0.1 } = o
  if (background) {
    g.fillStyle = background
    g.fillRect(-PAD, -PAD, w + PAD * 2, h + PAD * 2)
  }
  const rel = lines.map((_, i) => sizes[i] ?? (i ? 0.6 : 1)), total = rel.reduce((a, k) => a + k * 1.25, 0)
  const m = Math.min(w, h) * pad, font = (px: number) => `${italic ? 'italic ' : ''}${weight} ${px}px ${FONT}`
  let px = (h - m * 2) / total
  lines.forEach((t, i) => {
    g.font = font(100 * rel[i])
    px = Math.min(px, ((w - m * 2) / Math.max(1, g.measureText(t).width)) * 100)
  })
  g.textBaseline = 'middle'
  g.textAlign = align
  if (shadow) { g.shadowColor = 'rgba(40,20,20,.45)'; g.shadowOffsetX = g.shadowOffsetY = Math.max(1, px * 0.05); g.shadowBlur = px * 0.05 }
  g.fillStyle = color
  let y = h / 2 - (px * total) / 2
  lines.forEach((t, i) => {
    g.font = font(px * rel[i])
    g.fillText(t, align === 'left' ? m : w / 2, y + px * rel[i] * 0.66)
    y += px * rel[i] * 1.25
  })
}

/** Red lines of interlocked eight-point stars, as on the reception panels. */
export const starLines = (line: string, ground: string, tile: number): Draw => (g, w, h) => {
  g.fillStyle = ground
  g.fillRect(-PAD, -PAD, w + PAD * 2, h + PAD * 2)
  g.strokeStyle = line
  g.lineWidth = tile * 0.035
  for (let y = 0; y <= h + tile; y += tile) for (let x = 0; x <= w + tile; x += tile) {
    for (const turn of [0, Math.PI / 4]) {
      g.beginPath()
      for (let i = 0; i < 4; i++) g[i ? 'lineTo' : 'moveTo'](x + Math.cos(turn + (i * Math.PI) / 2) * tile * 0.5, y + Math.sin(turn + (i * Math.PI) / 2) * tile * 0.5)
      g.closePath()
      g.stroke()
    }
    g.beginPath()
    g.arc(x + tile / 2, y + tile / 2, tile * 0.16, 0, 7)
    g.stroke()
  }
}

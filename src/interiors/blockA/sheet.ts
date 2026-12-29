/**
 * Signs, posters, pictures and screens for one part of the building, drawn into a single texture so that all of
 * them together cost one draw call. Layout is pure; the canvas is only touched when the texture is first needed.
 */
import * as THREE from 'three'
import type { P3 } from '../../types'

export type Ctx = CanvasRenderingContext2D
/** Paints one cell. The origin is the cell's top-left corner; `w` and `h` are its size in pixels. */
export type Draw = (g: Ctx, w: number, h: number) => void

export interface Cell { w: number; h: number; draw: Draw; x: number; y: number }
interface Panel { cell: Cell; corners: readonly [P3, P3, P3, P3] }

const GUTTER = 4

export class Sheet {
  readonly size: number
  private readonly cells: Cell[] = []
  private readonly panels: Panel[] = []
  private packed = false

  constructor(size = 2048) {
    this.size = size
  }

  get empty(): boolean {
    return this.panels.length === 0
  }

  /** Reserves a picture of w x h metres at `ppm` pixels per metre. Show it as often as you like with `hang`. */
  cell(w: number, h: number, draw: Draw, ppm = 220): Cell {
    const c = { w: Math.max(8, Math.round(w * ppm)), h: Math.max(8, Math.round(h * ppm)), draw, x: 0, y: 0 }
    this.cells.push(c)
    this.packed = false
    return c
  }

  /** Hangs a cell flat: centre, heading of its face (0 looks south, PI / 2 east) and size in metres. */
  hang(cell: Cell, p: P3, ry: number, w: number, h: number): this {
    const dx = (Math.cos(ry) * w) / 2, dz = (-Math.sin(ry) * w) / 2, y0 = p[1] - h / 2, y1 = p[1] + h / 2
    return this.panel(cell, [[p[0] - dx, y0, p[2] - dz], [p[0] + dx, y0, p[2] + dz], [p[0] + dx, y1, p[2] + dz], [p[0] - dx, y1, p[2] - dz]])
  }

  /** Shows a cell on any four corners: bottom-left, bottom-right, top-right, top-left seen from the front. */
  panel(cell: Cell, corners: readonly [P3, P3, P3, P3]): this {
    this.panels.push({ cell, corners })
    return this
  }

  /** Draws and hangs in one go. */
  sign(p: P3, ry: number, w: number, h: number, draw: Draw, ppm?: number): this {
    return this.hang(this.cell(w, h, draw, ppm), p, ry, w, h)
  }

  /** Shelf packing, tallest first. Throws if the pictures do not fit, which the tests check. */
  pack(): readonly Cell[] {
    if (this.packed) return this.cells
    let x = GUTTER, y = GUTTER, row = 0
    for (const c of [...this.cells].sort((a, b) => b.h - a.h)) {
      if (x + c.w + GUTTER > this.size) {
        x = GUTTER
        y += row + GUTTER * 2
        row = 0
      }
      if (c.w + GUTTER * 2 > this.size || y + c.h + GUTTER > this.size) throw new Error(`Sheet of ${this.size} px is full`)
      c.x = x
      c.y = y
      x += c.w + GUTTER * 2
      row = Math.max(row, c.h)
    }
    this.packed = true
    return this.cells
  }

  geometry(): THREE.BufferGeometry {
    this.pack()
    const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [], s = this.size
    const a = new THREE.Vector3(), b = new THREE.Vector3()
    for (const { cell: c, corners } of this.panels) {
      const base = pos.length / 3
      a.set(...corners[1]).sub(b.set(...corners[0]))
      b.set(...corners[3]).sub(new THREE.Vector3(...corners[0]))
      a.cross(b).normalize()
      for (const p of corners) {
        pos.push(...p)
        nor.push(a.x, a.y, a.z)
      }
      const [u0, u1, v0, v1] = [c.x / s, (c.x + c.w) / s, 1 - (c.y + c.h) / s, 1 - c.y / s]
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1)
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    return g
  }

  /** Paints every cell. Needs a DOM. The caller disposes the texture. */
  texture(): THREE.CanvasTexture {
    const c = document.createElement('canvas')
    c.width = c.height = this.size
    const g = c.getContext('2d')!
    for (const cell of this.pack()) {
      g.save()
      g.translate(cell.x, cell.y)
      g.beginPath()
      g.rect(-GUTTER, -GUTTER, cell.w + GUTTER * 2, cell.h + GUTTER * 2)
      g.clip()
      cell.draw(g, cell.w, cell.h)
      g.restore()
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
}

// ---------------------------------------------------------------- drawing helpers

export const FONT = '"Helvetica Neue", "Segoe UI", Roboto, "Noto Sans Devanagari", "Kohinoor Devanagari", Arial, sans-serif'
export const BRAND = '#c3202f'

/** Fills the cell and its gutter, so no edge shows a neighbour's colour. */
export function fill(g: Ctx, w: number, h: number, color: string) {
  g.fillStyle = color
  g.fillRect(-GUTTER, -GUTTER, w + GUTTER * 2, h + GUTTER * 2)
}

/** One line, shrunk to fit `max` pixels. Returns the size used. */
export function line(g: Ctx, text: string, x: number, y: number, px: number, o: { max?: number; align?: CanvasTextAlign; weight?: number; color?: string } = {}): number {
  const { max = Infinity, align = 'center', weight = 600, color } = o
  if (color) g.fillStyle = color
  g.textAlign = align
  g.textBaseline = 'middle'
  g.font = `${weight} ${px}px ${FONT}`
  const w = g.measureText(text).width
  if (w > max) {
    px *= max / w
    g.font = `${weight} ${px}px ${FONT}`
  }
  g.fillText(text, x, y)
  return px
}

/** Text wrapped to a width. Returns the y below the last line. */
export function paragraph(g: Ctx, text: string, x: number, y: number, px: number, max: number, o: { lead?: number; weight?: number; color?: string } = {}): number {
  const { lead = 1.32, weight = 400, color } = o
  if (color) g.fillStyle = color
  g.textAlign = 'left'
  g.textBaseline = 'top'
  g.font = `${weight} ${px}px ${FONT}`
  let row = ''
  for (const word of text.split(' ')) {
    const next = row ? `${row} ${word}` : word
    if (row && g.measureText(next).width > max) {
      g.fillText(row, x, y)
      y += px * lead
      row = word
    } else row = next
  }
  g.fillText(row, x, y)
  return y + px * lead
}

/** A plain sign: centred lines on a flat colour, the first line largest. */
export const plate = (lines: readonly string[], o: { bg?: string; fg?: string; sub?: number; weight?: number; pad?: number; rim?: string } = {}): Draw => (g, w, h) => {
  const { bg = BRAND, fg = '#ffffff', sub = 0.62, weight = 700, pad = 0.1, rim } = o
  fill(g, w, h, bg)
  if (rim) {
    g.strokeStyle = rim
    g.lineWidth = Math.max(2, h * 0.02)
    g.strokeRect(g.lineWidth, g.lineWidth, w - g.lineWidth * 2, h - g.lineWidth * 2)
  }
  const total = 1 + (lines.length - 1) * sub, unit = (h * (1 - pad * 2)) / (total * 1.25)
  let y = h * pad
  lines.forEach((t, i) => {
    const px = unit * (i ? sub : 1)
    line(g, t, w / 2, y + px * 0.65, px, { max: w * (1 - pad * 1.2), weight: i ? 500 : weight, color: fg })
    y += px * 1.25
  })
}

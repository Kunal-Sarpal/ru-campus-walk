import * as THREE from 'three'
import { makeCanvasTexture } from '../../../kit'
import { ART } from './art'

/**
 * Every poster, sign, screen and printed thing in the hostels, dining hall and arena sits in one picture, so all of it
 * costs one draw call per batch. Cells are packed by size alone, without a DOM; painting waits for the first mount.
 */
export type Cell = keyof typeof ART
export const CELLS = Object.keys(ART) as Cell[]
export const SIZE = 2048
/** Edge pixels are smeared this far outwards so small mipmaps do not pick up the neighbour. */
const PAD = 6

export interface Placed { x: number; y: number; w: number; h: number }

function pack(): Record<Cell, Placed> {
  const out = {} as Record<Cell, Placed>
  let x = 0, y = 0, row = 0
  for (const k of [...CELLS].sort((a, b) => ART[b].h - ART[a].h || ART[b].w - ART[a].w)) {
    const { w, h } = ART[k]
    if (x + w + PAD * 2 > SIZE) {
      x = 0
      y += row
      row = 0
    }
    out[k] = { x: x + PAD, y: y + PAD, w, h }
    row = Math.max(row, h + PAD * 2)
    x += w + PAD * 2
  }
  if (y + row > SIZE) throw new Error(`Picture atlas is full: ${y + row} of ${SIZE}`)
  return out
}
export const PLACED = pack()

/** [u0, v0, u1, v1] with v up. */
export function cellRect(cell: Cell): [number, number, number, number] {
  const { x, y, w, h } = PLACED[cell]
  return [x / SIZE, 1 - (y + h) / SIZE, (x + w) / SIZE, 1 - y / SIZE]
}

let texture: THREE.CanvasTexture | undefined
export function atlasTexture(): THREE.Texture {
  if (texture) return texture
  texture = makeCanvasTexture(SIZE, SIZE, (g, scale, c) => {
    for (const k of CELLS) {
      const { x, y, w, h } = PLACED[k]
      g.save()
      g.beginPath()
      g.rect(x, y, w, h)
      g.clip()
      g.translate(x, y)
      ART[k].draw(g, w, h)
      g.restore()
      // Smear the edges into the padding (source coords in physical canvas pixels, dest in scaled coords).
      const sx = x * scale, sy = y * scale, sw = Math.max(1, w * scale), sh = Math.max(1, h * scale), px = Math.max(1, scale)
      g.drawImage(c, sx, sy, px, sh, x - PAD, y, PAD, h)
      g.drawImage(c, sx + sw - px, sy, px, sh, x + w, y, PAD, h)
      g.drawImage(c, (x - PAD) * scale, sy, (w + PAD * 2) * scale, px, x - PAD, y - PAD, w + PAD * 2, PAD)
      g.drawImage(c, (x - PAD) * scale, sy + sh - px, (w + PAD * 2) * scale, px, x - PAD, y + h, w + PAD * 2, PAD)
    }
  })
  texture.name = 'living-atlas'
  return texture
}

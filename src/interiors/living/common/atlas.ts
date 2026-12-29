import * as THREE from 'three'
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
  const c = document.createElement('canvas')
  c.width = c.height = SIZE
  const g = c.getContext('2d')!
  for (const k of CELLS) {
    const { x, y, w, h } = PLACED[k]
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    g.translate(x, y)
    ART[k].draw(g, w, h)
    g.restore()
    // Smear the edges into the padding.
    g.drawImage(c, x, y, 1, h, x - PAD, y, PAD, h)
    g.drawImage(c, x + w - 1, y, 1, h, x + w, y, PAD, h)
    g.drawImage(c, x - PAD, y, w + PAD * 2, 1, x - PAD, y - PAD, w + PAD * 2, PAD)
    g.drawImage(c, x - PAD, y + h - 1, w + PAD * 2, 1, x - PAD, y + h, w + PAD * 2, PAD)
  }
  texture = new THREE.CanvasTexture(c)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.name = 'living-atlas'
  return texture
}

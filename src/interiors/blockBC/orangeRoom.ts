/**
 * The orange pinboard room off Block C's corridor: blue-grey carpet tiles, crimson chairs with writing tablets left as
 * the last class had them, ribbed wood under orange and charcoal felt, and a patchwork of felt behind the screen.
 * The look is from video and a photo; which wall holds the screen is a best guess.
 */
import { putProp, rng, type Batch } from '../../kit'
import type { InnerDoor } from '../../world/rooms'
import type { P2, P3 } from '../../types'
import { decal, type Atlas } from './atlas'
import { tabletChair, type Furniture } from './furniture'
import { C, Y, blindWindow, onWall, ribbed } from './shared'
import { CEILING } from './sizes'

const ORANGE = '#ee6b33', CHARCOAL = '#3b414b', FACE_W = -Math.PI / 2, DADO = 1.42

export interface OrangeRoom { x0: number; x1: number; z0: number; z1: number; door: InnerDoor }

/** Wide orange and narrow charcoal felt by turns, up to the ceiling, in a wall frame. */
function frieze(b: Batch, x0: number, x1: number, y0: number, y1: number, start = 0) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.98)), wide = 1.22, narrow = 0.74
  const sizes = Array.from({ length: n }, (_, i) => ((i + start) % 2 ? narrow : wide)), k = (x1 - x0) / sizes.reduce((a, s) => a + s, 0)
  let x = x0
  sizes.forEach((s, i) => {
    b.box('fabric', [x + (s * k) / 2, (y0 + y1) / 2, 0.025], [s * k - 0.012, y1 - y0, 0.04], { color: (i + start) % 2 ? CHARCOAL : ORANGE, omit: 'z' })
    x += s * k
  })
}

/** Felt blocks of many sizes, floor to ceiling, in a wall frame. No two neighbours in a column share a colour. */
function patchwork(b: Batch, x0: number, x1: number, y1: number) {
  const r = rng(23), bag = [CHARCOAL, '#767b80', ORANGE, CHARCOAL, '#c9c8c3', '#5b6067', '#7c2230', CHARCOAL, '#8f9396', ORANGE]
  b.box('paint', [(x0 + x1) / 2, y1 / 2, 0.01], [x1 - x0, y1, 0.02], { color: '#26282c', omit: 'z' })
  let x = x0, last = -1
  while (x < x1 - 0.05) {
    const left = x1 - x, w = left < 0.8 ? left : 0.32 + r() * 0.4
    for (let y = 0.1; y < y1 - 0.02;) {
      const rest = y1 - y, h = rest < 0.75 ? rest : Math.min(rest - 0.3, 0.4 + r() * 0.95)
      let k = Math.floor(r() * bag.length)
      if (bag[k] === bag[last]) k = (k + 3) % bag.length
      last = k
      b.box('fabric', [x + w / 2, y + h / 2, 0.035], [w - 0.012, h - 0.012, 0.035], { color: bag[k], omit: 'z' })
      y += h
    }
    x += w
  }
}

export function buildOrangeRoom(b: Batch, art: Batch, day: Batch, atlas: Atlas, f: Furniture, { x0, x1, z0, z1, door }: OrangeRoom) {
  const y = Y[0], top = CEILING[0], h = top - y, r = rng(8)

  // Carpet tiles, each a shade apart, over the building's stone floor.
  const nx = Math.round((x1 - x0) / 0.62), nz = Math.round((z1 - z0) / 0.62), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz, tones = ['#59626f', '#555e6b', '#5d6672', '#515a67']
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const [a, c] = [x0 + i * dx, z0 + j * dz]
    b.quad('fabric', [[a, y + 0.004, c + dz], [a + dx, y + 0.004, c + dz], [a + dx, y + 0.004, c], [a, y + 0.004, c]], { color: tones[(i + j) % 2 ? Math.floor(r() * 4) : (i * 3 + j) % 4] })
  }

  // East: the patchwork, the screen, a red lectern and a small table.
  onWall(b, [x1, z0], [x1, z1], y, (n) => {
    patchwork(b, 0, n, h)
    const at = (z: number) => z - z0
    b.box('paint', [at(87), 1.72, 0.09], [2.62, 1.52, 0.07], { color: '#121315', omit: 'z' })
  })
  decal(art, atlas, 'lesson', [x1 - 0.13, y + 1.72, 87], FACE_W, 2.5, 1.4)
  b.at([6.75, y, 84.7], Math.PI / 2 - 0.2, () => {
    b.box('paint', [0, 0.03, 0], [0.62, 0.06, 0.5], { color: '#8f1a26' })
    b.box('paint', [0, 0.52, 0], [0.5, 0.95, 0.36], { color: '#c2202f', collide: true })
    b.box('paint', [0, 1.06, 0.02], [0.66, 0.05, 0.5], { rot: [0.2, 0, 0], color: '#c2202f' })
    b.tube('paint', [0.15, 1.1, 0.12], [0.1, 1.36, -0.1], 0.008, { color: '#222428' })
  })
  b.box('timber', [6.9, y + 0.74, 89.3], [0.62, 0.04, 1.3], { color: '#b0764a' })
  for (const s of [-0.62, 0.62]) b.box('timber', [6.9, y + 0.36, 89.3 + s], [0.56, 0.72, 0.03], { color: '#9a643c', omit: 'y' })
  b.collider([6.9, y + 0.38, 89.3], [0.62, 0.76, 1.3])
  putProp(b, 'wheeledChair', [7.5, y, 89.3], Math.PI / 2, { color: '#2b2d31' })

  // South and west: ribbed wood, a thin rail, felt above.
  const panels = (from: P2, to: P2, start: number, gap?: readonly [number, number]) => onWall(b, from, to, y, (n) => {
    for (const [a, c] of gap ? [[0, gap[0]], [gap[1], n]] : [[0, n]]) {
      if (c - a < 0.1) continue
      ribbed(b, a, c, 0, DADO)
      b.box('timber', [(a + c) / 2, DADO + 0.03, 0.03], [c - a, 0.06, 0.06], { color: '#c99a62', omit: 'z' })
      frieze(b, a, c, DADO + 0.07, h, start)
    }
    if (gap) frieze(b, gap[0], gap[1], door.height + 0.14, h, 1)
  })
  const mid = x1 - door.p[0], half = door.width / 2 + 0.13
  panels([x1, z1], [x0, z1], 0, [mid - half, mid + half])
  // Timber trim round the doorway, over the end of the ribs.
  panels([x0 + 0.05, z1], [x0 + 0.05, z0 + 0.05], 1)
  for (const [i, z] of [83.4, 85.7, 89.9].entries()) decal(art, atlas, `sheet${i % 3}`, [x0 + 0.105, y + 2.3, z], Math.PI / 2, 0.5, 0.5)

  // North: windows behind roller blinds, wood and felt between them.
  onWall(b, [x0, z0 + 0.05], [x1, z0 + 0.05], y, (n) => {
    ribbed(b, 0, n, 0, 1.02)
    b.box('timber', [n / 2, 1.05, 0.03], [n, 0.06, 0.06], { color: '#c99a62', omit: 'z' })
    const wins = [[1.4, 4.4], [6.6, 9.6]] as const
    let from = 0
    for (const [a, c] of [...wins, [n, n]] as const) {
      frieze(b, from, a - (a < n ? 0.06 : 0), 1.08, h, 1)
      from = c + 0.06
    }
    day.at([x0, y, z0 + 0.05], 0, () => { for (const [a, c] of wins) blindWindow(b, day, (a + c) / 2, 1.12, c - a, 1.98) })
    for (const [a, c] of wins) {
      frieze(b, a - 0.06, c + 0.06, 3.17, h, 0)
      // Dark blind, half down.
      b.box('fabric', [(a + c) / 2, 2.76, 0.1], [c - a - 0.04, 0.72, 0.012], { color: '#6d6a66', omit: 'z' })
      b.tube('paint', [a, 3.12, 0.11], [c, 3.12, 0.11], 0.035, { seg: 8, color: '#d9d6cf' })
    }
  })

  // Loose chairs in rough rows facing the screen, a few turned to talk.
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) {
    const x = 3.9 - i * 1.42, z = 83 + j * 1.32 + (i % 2) * 0.3
    // A way in from the door and a gap down the middle stay clear.
    if (j === 3 || (i === 0 && j > 4) || r() < 0.12) continue
    const p: P3 = [x + (r() - 0.5) * 0.3, y, z + (r() - 0.5) * 0.24]
    tabletChair(b, f, p, FACE_W + (r() - 0.5) * 0.5 + (r() < 0.1 ? 1.1 : 0))
  }

  // White duct, lights, fans and a projector.
  b.tube('paint', [x0, top - 0.32, 92], [x1, top - 0.32, 92], 0.2, { seg: 14, color: '#efeeea' })
  for (const x of [-3, 0, 3, 6]) b.box('paint', [x, top - 0.3, 92], [0.06, 0.6, 0.44], { color: '#dfddd8', omit: 'Y' })
  for (const x of [-3.6, -0.4, 2.8, 5.8]) for (const z of [84.4, 89.8]) putProp(b, 'panelLight', [x, top, z])
  for (const x of [4.2, -1.2]) putProp(b, 'ceilingFan', [x, top, 87.1])
  b.box('paint', [x1 - 0.02, y + 0.05, (z0 + z1) / 2], [0.05, 0.1, z1 - z0], { color: C.dark, omit: 'xzZy' })
}

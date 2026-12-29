/**
 * The library landing over the passage, Block B level 2, and the gallery that runs on from it to the lift. The bridge
 * comes in from the west, the terrace opens in the south wall of planks, the library's glass doors are in the east and
 * the stair with the red bars arrives beside them. From video, a student's answers and the contract.
 */
import { column, doorFrame, putProp, rng, slab, wall, type Batch } from '../../kit'
import { BLOCK_B, WALL } from '../../world/buildings'
import { INNER_DOORS, ROOMS } from '../../world/rooms'
import type { P2 } from '../../types'
import { decal } from './atlas'
import { potted } from './furniture'
import { libraryAtlas as A } from './libraryArt'
import { wellRails } from './redStair'
import { C, SLAB, Y, lining, onWall, openGlassLeaf, patch, skirting } from './shared'

const room = ROOMS.find((r) => r.id === 'library-landing')!, y = Y[2]
export const LANDING = { x0: room.x0, x1: room.x1, z0: room.z0, z1: room.z1, y, top: Y[3] - 0.4 }
const way = (id: string) => INNER_DOORS.find((d) => d.id === id)!, outer = (id: string) => BLOCK_B.doors.find((d) => d.id === id)!
/** Polished grey stone, on the landing, the gallery and round the oval alike. */
export const STONE = '#a3a6a5'
const INK = '#232528'

/** Broken orange lines let into the floor, all running one way on a slight slant. */
function dashes(b: Batch, x: P2, z: P2, seed: number) {
  const r = rng(seed), slant = 0.16
  for (let v = z[0] + 0.5; v < z[1] + 1; v += 1.15) {
    for (let u = x[0] + r() * 0.8; u < x[1] - 0.5; u += 1.5 + r() * 0.5) {
      const len = 0.8 + r() * 0.5, at = (t: number) => v - (t - x[0]) * slant, u1 = u + len
      if (u1 > x[1] - 0.1 || at(u1) < z[0] + 0.1 || at(u) > z[1] - 0.15) continue
      b.quad('paint', [[u, y + 0.003, at(u) + 0.035], [u1, y + 0.003, at(u1) + 0.035], [u1, y + 0.003, at(u1) - 0.035], [u, y + 0.003, at(u) - 0.035]], { color: '#d98330' })
    }
  }
}

/** Orange-brown boards laid level, broken joints, in a wall frame. */
function planks(b: Batch, x0: number, x1: number, y0: number, y1: number, seed: number) {
  const r = rng(seed), n = Math.round((y1 - y0) / 0.29), h = (y1 - y0) / n, tones = ['#c98049', '#bd7540', '#d18a52', '#b56c39']
  b.quad('paint', [[x0, y0, 0.03], [x1, y0, 0.03], [x1, y1, 0.03], [x0, y1, 0.03]], { color: '#4a2a16' })
  for (let i = 0; i < n; i++) {
    const cut = x1 - x0 > 1.7 ? x0 + (x1 - x0) * (0.3 + r() * 0.4) : x1
    for (const [a, c] of cut < x1 ? [[x0, cut], [cut, x1]] : [[x0, x1]]) {
      const u = r() * 3, v = r() * 3, [p, q] = [y0 + i * h + 0.006, y0 + (i + 1) * h - 0.006], [e, f] = [a + 0.004, c - 0.004]
      // The grain runs along the board.
      b.quad('timber', [[e, p, 0.045], [f, p, 0.045], [f, q, 0.045], [e, q, 0.045]], { color: tones[Math.floor(r() * 4)], uv: [[v, u + f - e], [v, u], [v + h, u], [v + h, u + f - e]] })
    }
  }
}

export function buildLanding(b: Batch, art: Batch) {
  const { x0, x1, z0, z1, top } = LANDING, h = top - y
  const bridge = outer('b-bridge'), terrace = outer('b-terrace-way'), [, west, north] = BLOCK_B.glazing
  // Finished floor; the shell's slab lies just under it.
  slab(b, { x: [x0 - 0.28, x1 + 0.41], z: [z0 - 0.28, z1 + 0.18], y, thickness: 0.05, material: 'granite', color: STONE })
  dashes(b, [x0, x1], [z0, z1], 5)
  dashes(b, [x1 + 0.4, 11.7], [z0, 126], 8)
  for (const [x, z] of [[-14.6, 126], [-11.6, 128.6], [-13.4, 131.8], [-3, 124.6], [5.6, 125]] as const) patch(b, 'granite', [x, x + 0.9], [z, z + 0.9], y + 0.002, '#777c7d')

  // Outer walls, lined, open at the bridge and at the shell's own windows.
  const glazed = (g: typeof west, at: number) => ({ at, width: g.to - g.from, height: g.y1 - g.y0, sill: g.y0 - y })
  lining(b, { from: [x0 + 0.025, z0], to: [x0 + 0.025, z1], y, height: h, color: C.white, openings: [{ at: bridge.p[2] - z0, width: bridge.width, height: bridge.height }, glazed(west, (west.from + west.to) / 2 - z0)] })
  lining(b, { from: [x1, z0 + 0.025], to: [x0, z0 + 0.025], y, height: h, color: C.white, openings: [glazed(north, x1 - (north.from + north.to) / 2)] })
  onWall(b, [x0 + 0.05, z1], [x0 + 0.05, z0], y, (n) => {
    skirting(b, 0, z1 - bridge.p[2] - bridge.width / 2 - 0.06, INK)
    skirting(b, z1 - bridge.p[2] + bridge.width / 2 + 0.06, n, INK)
  })
  onWall(b, [x0, z0 + 0.05], [x1, z0 + 0.05], y, (n) => skirting(b, 0, n, INK))

  // South: planks, the library's board, and an opening with no doors to the terrace.
  // The shell's wall stands 0.1 inside the room's line here, so everything on it hangs from its own face.
  const [w0, w1] = [terrace.p[0] - terrace.width / 2, terrace.p[0] + terrace.width / 2], south = terrace.p[2] - WALL
  lining(b, { from: [x1, south - 0.025], to: [x0, south - 0.025], y, height: h, color: C.white, openings: [{ at: x1 - terrace.p[0], width: terrace.width, height: terrace.height }] })
  onWall(b, [x1, south - 0.05], [x0, south - 0.05], y, (n) => {
    const u = (x: number) => x1 - x
    planks(b, 0, u(w1) - 0.05, 0.1, h, 3)
    planks(b, u(w0) + 0.05, n, 0.1, h, 7)
    planks(b, u(w1) - 0.05, u(w0) + 0.05, terrace.height + 0.05, h, 9)
    // Pale grey metal round the opening, over the shell's dark frame.
    for (const s of [-1, 1]) b.box('paint', [u(terrace.p[0]) + s * (terrace.width / 2 - 0.01), terrace.height / 2, -0.12], [0.14, terrace.height, 0.42], { color: '#9ba0a3', omit: 'yY' })
    b.box('paint', [u(terrace.p[0]), terrace.height - 0.01, -0.12], [terrace.width + 0.12, 0.14, 0.42], { color: '#9ba0a3' })
    skirting(b, 0, u(w1) - 0.05, INK)
    skirting(b, u(w0) + 0.05, n, INK)
    b.box('paint', [u(-11.15), 1.72, 0.05], [1.94, 1.17, 0.03], { color: '#d9d4c8', omit: 'z' })
    b.box('paint', [u(-12.02), 1.02, 0.055], [0.2, 0.1, 0.02], { color: '#2a2320', omit: 'z' })
  })
  decal(art, A, 'sign', [-11.15, y + 1.72, south - 0.12], Math.PI, 1.9, 1.13)
  decal(art, A, 'reading', [w0 - 0.5, y + 2.2, south - 0.1], Math.PI, 0.56, 0.2)
  for (const [i, x] of [w1 + 0.45, w0 - 0.45].entries()) potted(b, [x, y, south - 0.4], i * 1.9 + 0.4, { pot: '#cf6a3a', ribs: true, tall: 1.1 })

  // Round columns either side of the bridge doorway.
  for (const z of [z1 - 0.7, 128.4]) {
    column(b, [x0 + 0.6, y, z], h, 0.6, { shape: 'round', material: 'plaster', color: '#a9adaf' })
    b.tube('paint', [x0 + 0.6, y, z], [x0 + 0.6, y + 0.1, z], 0.31, { seg: 20, color: INK })
  }

  // East: a wide opening to the gallery and the stair, then the library's two pairs of dark-framed glass doors.
  const gallery = way('landing-gallery'), doors = way('library-doors'), shut = way('library-doors-shut'), thick = 0.4, px = gallery.p[0]
  wall(b, {
    from: [px, z0], to: [px, z1 + 0.1], y, height: Y[3] - SLAB - y, thickness: thick, material: 'plaster', color: C.white,
    openings: [gallery, doors, shut].map((d) => ({ at: d.p[2] - z0, width: d.width, height: d.height, fill: 'open' as const })),
  })
  for (const d of [doors, shut]) b.at([px, y, d.p[2]], Math.PI / 2, () => doorFrame(b, [0, 0, 0], d.width, d.height, thick, INK))
  for (const [x, turn] of [[px - thick / 2, 1], [px + thick / 2, -1]] as const) {
    // Walking so that this side of the wall is on the right.
    onWall(b, turn > 0 ? [x, z0] : [x, z1], turn > 0 ? [x, z1] : [x, z0], y, () => {
      const u = (z: number) => (turn > 0 ? z - z0 : z1 - z), piece = (a: number, c: number) => skirting(b, Math.min(u(a), u(c)), Math.max(u(a), u(c)), INK)
      piece(gallery.p[2] + gallery.width / 2, doors.p[2] - doors.width / 2)
      piece(doors.p[2] + doors.width / 2, shut.p[2] - shut.width / 2)
    })
  }
  // One pair stands open onto the landing, the other is kept shut.
  const leaf = doors.width / 2 - 0.07, high = doors.height - 0.06
  openGlassLeaf(b, [px - thick / 2 - 0.02, y, doors.p[2] - doors.width / 2 + 0.07], Math.PI - 0.2, leaf, high, INK)
  openGlassLeaf(b, [px - thick / 2 - 0.02, y, doors.p[2] + doors.width / 2 - 0.07], Math.PI + 0.2, leaf, high, INK)
  const half = shut.width / 2 - 0.06
  openGlassLeaf(b, [px, y, shut.p[2] - half - 0.005], -Math.PI / 2, half, high, INK)
  openGlassLeaf(b, [px, y, shut.p[2] + half + 0.005], Math.PI / 2, half, high, INK)
  decal(art, A, 'kept', [px - 0.03, y + 1.5, shut.p[2] - 0.42], -Math.PI / 2, 0.3, 0.12)
  decal(art, A, 'rules', [px - thick / 2 - 0.012, y + 1.72, 129.7], -Math.PI / 2, 0.52, 0.76)

  wellRails(b)
  for (const [x, z] of [[-13.3, 126.2], [-13.3, 129.4], [-13.3, 132.4]] as const) putProp(b, 'tubeLight', [x, top, z])
  putProp(b, 'ceilingFan', [-12.4, top, 127.8])
}

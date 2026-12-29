/**
 * The painted view of the campus in Block C's lounge. Drawn by us from the outlines in `world/buildings.ts`, seen from
 * the south-east, in loose washes that fade into bare paper on the right.
 */
import { rng } from '../../kit'
import { ARENA, BLOCK_A, BLOCK_B, BLOCK_C, NEW_HOSTEL, OLD_HOSTEL, PUSHPA_DEVI, R1 } from '../../world/buildings'
import type { Draw } from './atlas'

const HOMES = [BLOCK_A, BLOCK_B, BLOCK_C, R1, PUSHPA_DEVI, OLD_HOSTEL, NEW_HOSTEL, ARENA]
type Dot = [number, number]

export const campusPainting: Draw = (g, w, h) => {
  const r = rng(41), k = w / 372, ox = w * 0.52, oy = h * 0.5
  const at = (x: number, y: number, z: number): Dot => [ox + (x - z) * 0.8 * k, oy + (x + z) * 0.33 * k - y * 1.15 * k]
  const shape = (points: readonly Dot[], color: string, alpha = 1) => {
    g.globalAlpha = alpha
    g.fillStyle = color
    g.beginPath()
    points.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y))
    g.closePath()
    g.fill()
    g.globalAlpha = 1
  }
  /** A blot of wet colour: a few pale rounds that overlap. */
  const blot = (x: number, y: number, s: number, color: string, alpha: number) => {
    g.fillStyle = color
    g.globalAlpha = alpha
    for (let i = 0; i < 5; i++) {
      g.beginPath()
      g.ellipse(x + (r() - 0.5) * s, y + (r() - 0.5) * s * 0.7, s * (0.3 + r() * 0.35), s * (0.22 + r() * 0.25), r() * 3, 0, 7)
      g.fill()
    }
    g.globalAlpha = 1
  }
  const flat = (x0: number, x1: number, z0: number, z1: number): Dot[] => [at(x0, 0, z0), at(x1, 0, z0), at(x1, 0, z1), at(x0, 0, z1)]
  const tree = (x: number, z: number, s: number) => {
    const [px, py] = at(x, 0, z)
    blot(px + s * 0.5, py + s * 0.2, s, '#5d7750', 0.12)
    blot(px, py - s * 0.6, s, ['#6f9a4a', '#4f7d3e', '#8bb055'][Math.floor(r() * 3)], 0.34)
  }

  g.fillStyle = '#f4f5f0'
  g.fillRect(-6, -6, w + 12, h + 12)
  // Woods behind, then the lawns, the paths and the courts.
  for (let i = 0; i < 90; i++) blot(r() * w * 0.8, h * (0.02 + r() * 0.2) + (i % 9), h * 0.13, ['#8aa95f', '#5f8650', '#a9bd72', '#4c6f45'][i % 4], 0.13)
  shape(flat(-78, 100, -90, 190), '#a8cf74', 0.75)
  for (let i = 0; i < 60; i++) { const [x, y] = at(-75 + r() * 170, 0, -85 + r() * 270); blot(x, y, h * 0.09, i % 3 ? '#8cc062' : '#c5dd92', 0.16) }
  for (const p of [flat(-64, -58, -88, 188), flat(36, 43, -88, 188), flat(-30, 36, 70, 78), flat(-30, 36, -30, -24), flat(-32, -17, 78, 160), flat(-30, 40, 165, 174)]) shape(p, '#ece6d8', 0.95)
  shape(flat(-22, 24, -10, 46), '#7fc457', 0.6)
  for (const [x0, x1, z0, z1] of [[46, 60, 2, 28], [64, 78, 2, 28]]) {
    shape(flat(x0, x1, z0, z1), '#cf6a52', 0.85)
    shape(flat(x0 + 2, x1 - 2, z0 + 3, z1 - 3), '#6aa0b4', 0.75)
  }

  // Buildings, far to near: a lit south face, a shaded east face, pale roofs and rows of windows.
  const line = (a: Dot, b: Dot) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke() }
  for (const b of [...HOMES].sort((p, q) => p.rect.x0 + p.rect.z0 - q.rect.x0 - q.rect.z0)) {
    const { x0, x1, z0, z1 } = b.rect, H = b.height, arena = b === ARENA
    shape([at(x0, 0, z1), at(x1, 0, z1), at(x1 + H * 0.5, 0, z1 + H * 0.2), at(x1 + H * 0.5, 0, z0), at(x1, 0, z0)], '#4d5b52', 0.22)
    shape([at(x0, 0, z1), at(x1, 0, z1), at(x1, H, z1), at(x0, H, z1)], arena ? '#e9dcc4' : '#e2925f')
    shape([at(x1, 0, z1), at(x1, 0, z0), at(x1, H, z0), at(x1, H, z1)], arena ? '#cdb898' : '#b9653f')
    shape([at(x0, H, z1), at(x1, H, z1), at(x1, H, z0), at(x0, H, z0)], '#f3e9dc')
    shape([at(x0 + 2, H, z1 - 2), at(x1 - 2, H, z1 - 2), at(x1 - 2, H, z0 + 2), at(x0 + 2, H, z0 + 2)], '#e2d3c3')
    const floors = Math.max(2, Math.round(H / 3.6))
    for (let f = 0; f < floors; f++) {
      const y0 = (H * (f + 0.3)) / floors, y1 = (H * (f + 0.78)) / floors
      for (let z = z0 + 2; z < z1 - 3; z += 5.4) if (r() > 0.12) shape([at(x1, y0, z), at(x1, y0, z + 3.2), at(x1, y1, z + 3.2), at(x1, y1, z)], r() > 0.35 ? '#6e8890' : '#e6cfb2', 0.85)
      for (let x = x0 + 2; x < x1 - 3; x += 5.4) if (r() > 0.12) shape([at(x, y0, z1), at(x + 3.2, y0, z1), at(x + 3.2, y1, z1), at(x, y1, z1)], r() > 0.35 ? '#7d959b' : '#f5e3c8', 0.85)
    }
    g.strokeStyle = 'rgba(84,48,34,.5)'
    g.lineWidth = 1.1
    line(at(x0, H, z1), at(x1, H, z1)); line(at(x1, H, z1), at(x1, H, z0)); line(at(x1, 0, z1), at(x1, H, z1)); line(at(x0, 0, z1), at(x0, H, z1))
  }
  // Trees along the paths, the nearest last.
  const rows: [number, number, number][] = []
  for (let z = -84; z < 186; z += 8) rows.push([46.5, z, 5.4], [-67, z, 5], [33, z, 4.4])
  for (let x = -24; x < 34; x += 7) rows.push([x, 82 - 14, 4.2], [x, -20, 4], [x, 178, 5.2])
  for (const [x, z, s] of rows.sort((a, b) => a[0] + a[1] - b[0] - b[1])) tree(x, z, s * k * 1.15)

  // The paper shows through at the edges, most of all on the right.
  g.save()
  for (let i = 0; i < 46; i++) blot(w * (0.8 + r() * 0.22), h * r(), h * 0.3, '#f4f5f0', 0.3)
  for (let i = 0; i < 26; i++) blot(w * r(), h * (0.97 + r() * 0.05), h * 0.14, '#f4f5f0', 0.4)
  for (let i = 0; i < 24; i++) blot(w * (0.72 + r() * 0.12), h * r() * 0.7, h * 0.1, '#7d9a5c', 0.14)
  g.restore()
}

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { P3 } from '../../../types'
import { DECK, HALL_GLASS, LOBBY, POOL_GLASS, SALON_DOOR, UPPER, WELL_DOORS, WARD_DOOR, WARD_Z, Y0, Y1 } from './plan'

/** Name plates, notice boards and wall art of the arena: one drawn sheet, one draw call per storey. All of it is our own drawing. */
const W = 1024, H = 512
type Ctx = CanvasRenderingContext2D
const FONT = '"Helvetica Neue", "Segoe UI", Arial, sans-serif'
const plate = (lines: [string, number, number, number?][]) => (g: Ctx, w: number, h: number) => {
  g.fillStyle = '#c3202c'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#fff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const [t, y, px, weight = 700] of lines) { g.font = `${weight} ${px}px ${FONT}`; g.fillText(t, w / 2, h * y, w - 14) }
}
const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

/** Cork-black board with small prints pinned all over: flat colour fields only, nobody on them. */
function photos(g: Ctx, w: number, h: number) {
  g.fillStyle = '#23262a'
  g.fillRect(0, 0, w, h)
  const r = random(41), c = ['#b84a3e', '#e0a93c', '#4d7f8f', '#6f9a58', '#c9794b', '#7a5d86', '#d8d2c4']
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
    if (i > 4 && j < 1) continue
    const x = 14 + i * 34 + r() * 5, y = 12 + j * 42 + r() * 5
    g.save()
    g.translate(x + 15, y + 17)
    g.rotate((r() - 0.5) * 0.12)
    g.fillStyle = '#f4f1ea'
    g.fillRect(-15, -17, 30, 35)
    g.fillStyle = c[Math.floor(r() * 7)]
    g.fillRect(-12.5, -14.5, 25, 24)
    g.fillStyle = 'rgba(20,30,40,0.35)'
    g.fillRect(-12.5, 0 + r() * 4, 25, 9)
    g.restore()
  }
}
/** Rows of rounded pills on red. */
function artRed(g: Ctx, w: number, h: number) {
  g.fillStyle = '#a93a2c'
  g.fillRect(0, 0, w, h)
  const c = ['#ecd9bb', '#d77a45', '#3a2a28', '#e7b55b', '#6f9a94']
  for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) {
    g.fillStyle = c[(i * 3 + j * 2) % 5]
    g.beginPath()
    g.ellipse(14 + i * 23 + (j % 2) * 4, 13 + j * 19, 9, 6, (i + j) * 0.5, 0, 7)
    g.fill()
  }
}
/** Upright bars of many lengths on teal. */
function artTeal(g: Ctx, w: number, h: number) {
  g.fillStyle = '#1f5450'
  g.fillRect(0, 0, w, h)
  const c = ['#e2a33d', '#d8602f', '#f1e4c8', '#4fa39a', '#23282a'], r = random(12)
  for (let i = 0; i < 9; i++) for (let y = 8; y < h - 12;) {
    const l = 10 + r() * 34
    g.fillStyle = c[Math.floor(r() * 5)]
    g.fillRect(8 + i * 14, y, 9, Math.min(l, h - 10 - y))
    y += l + 5
  }
}
function board(g: Ctx, w: number, h: number) {
  g.fillStyle = '#f2f1ed'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#c3202c'
  g.fillRect(0, 0, w, 10)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#23262a'
  g.font = `800 23px ${FONT}`
  g.fillText('LEARNERS ARENA', w / 2, 66, w - 18)
  g.fillStyle = '#6d7175'
  ;[0.62, 0.8, 0.5, 0.7, 0.44].forEach((k, i) => g.fillRect(w / 2 - (w * k) / 2, 100 + i * 20, w * k, 6))
}
const CELLS = {
  pool: [0, 0, 256, 150, plate([['LA 003', 0.17, 24, 500], ['SWIMMING', 0.45, 46], ['POOL', 0.77, 46]])],
  hall: [260, 0, 360, 210, plate([['LA 101', 0.14, 26], ['MULTI PURPOSE HALL', 0.35, 28], ['INDOOR BADMINTON COURT', 0.6, 24], ['INDOOR BASKETBALL COURT', 0.84, 24]])],
  photos: [0, 214, 256, 180, photos],
  red: [260, 214, 100, 180, artRed],
  teal: [364, 214, 140, 200, artTeal],
  board: [508, 214, 180, 210, board],
  wellness: [0, 440, 200, 60, plate([['WELLNESS', 0.33, 21], ['CENTRE', 0.72, 18, 500]])],
  ward: [204, 440, 130, 50, plate([['WARD', 0.53, 24]])],
  consult: [338, 440, 170, 50, plate([['CONSULTATION', 0.53, 19]])],
  talk: [512, 440, 170, 50, plate([['COUNSELLING', 0.53, 19]])],
  salon: [690, 440, 120, 50, plate([['SALON', 0.53, 24]])],
  way: [816, 440, 200, 60, plate([['GYMNASIUM', 0.33, 20], ['FIRST FLOOR', 0.72, 16, 500]])],
} as const satisfies Record<string, readonly [number, number, number, number, (g: Ctx, w: number, h: number) => void]>
type SignCell = keyof typeof CELLS
/** By centre on the wall; the readable side looks along local -z, as everywhere in these rooms. */
interface Sign { cell: SignCell; p: P3; r: number; w: number; h: number }
const E = -Math.PI / 2, Q = Math.PI / 2, south = LOBBY.z1 - 0.02
export const GROUND_SIGNS: Sign[] = [
  { cell: 'pool', p: [POOL_GLASS.x - 0.1, Y0 + 2.62, POOL_GLASS.door - 1.05], r: Q, w: 1.15, h: 0.68 },
  { cell: 'pool', p: [84.36, DECK + 2.35, -31.6 + 1.2], r: E, w: 0.9, h: 0.53 },
  { cell: 'photos', p: [66.35, Y0 + 1.65, south], r: 0, w: 1.45, h: 1.02 },
  { cell: 'board', p: [65.15, Y0 + 1.7, south], r: 0, w: 0.78, h: 0.91 },
  { cell: 'wellness', p: [WELL_DOORS[0] + 0.95, Y0 + 2.05, south], r: 0, w: 0.5, h: 0.15 },
  { cell: 'wellness', p: [WELL_DOORS[1] - 0.95, Y0 + 2.05, south], r: 0, w: 0.5, h: 0.15 },
  { cell: 'red', p: [71.1, Y0 + 1.75, south - 0.03], r: 0, w: 0.5, h: 0.9 },
  { cell: 'teal', p: [72.5, Y0 + 1.8, south - 0.03], r: 0, w: 0.77, h: 1.1 },
  { cell: 'salon', p: [SALON_DOOR.x - 2.25, Y0 + 2.3, LOBBY.z0 + 0.02], r: Math.PI, w: 0.42, h: 0.175 },
  { cell: 'way', p: [83.68, Y0 + 2.5, -30.6], r: Q, w: 0.6, h: 0.18 },
  { cell: 'ward', p: [WARD_DOOR - 0.85, Y0 + 2.4, WARD_Z - 0.07], r: 0, w: 0.4, h: 0.155 },
  { cell: 'consult', p: [74.05, Y0 + 2.4, WARD_Z - 0.07], r: 0, w: 0.5, h: 0.147 },
  { cell: 'talk', p: [74.95, Y0 + 2.4, WARD_Z - 0.07], r: 0, w: 0.5, h: 0.147 },
]
export const UPPER_SIGNS: Sign[] = [
  { cell: 'hall', p: [UPPER.x1 - 0.03, Y1 + 1.95, (HALL_GLASS.pier[0] + HALL_GLASS.pier[1]) / 2], r: Q, w: 1.1, h: 0.64 },
  { cell: 'hall', p: [83.32, Y1 + 1.95, (HALL_GLASS.pier[0] + HALL_GLASS.pier[1]) / 2], r: E, w: 1.1, h: 0.64 },
]

let shared: THREE.MeshStandardMaterial | undefined
function material() {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  for (const [x, y, w, h, draw] of Object.values(CELLS)) {
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    g.translate(x, y)
    draw(g, w, h)
    g.restore()
  }
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return new THREE.MeshStandardMaterial({ map, roughness: 0.55, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.14 })
}
const m4 = new THREE.Matrix4(), v = new THREE.Vector3()

export function Signs({ list }: { list: readonly Sign[] }) {
  const mesh = useMemo(() => {
    const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = []
    for (const { cell, p, r, w, h } of list) {
      const [x, y, cw, ch] = CELLS[cell], base = pos.length / 3
      m4.makeRotationY(r).setPosition(...p)
      // Seen from local -z, so the picture's left is local +x. A plate two centimetres thick by its edges alone.
      for (const [a, b] of [[1, -1], [-1, -1], [-1, 1], [1, 1]]) {
        v.set((a * w) / 2, (b * h) / 2, -0.012).applyMatrix4(m4)
        pos.push(v.x, v.y, v.z)
        nor.push(-Math.sin(r), 0, -Math.cos(r))
        uv.push((x + ((1 - a) / 2) * cw) / W, 1 - (y + ((1 - b) / 2) * ch) / H)
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    const m = new THREE.Mesh(g, (shared ??= material()))
    m.matrixAutoUpdate = false
    m.name = 'arena:signs'
    return m
  }, [list])
  useEffect(() => () => mesh.geometry.dispose(), [mesh])
  return <primitive object={mesh} dispose={null} />
}

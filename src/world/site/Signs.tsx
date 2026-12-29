import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { kitUniforms, type Batch } from '../../kit'
import { makeCanvas } from '../../kit/textures'
import type { P3 } from '../../types'

type Way = 'left' | 'right' | 'up'
type Line = readonly [string, Way]
interface Totem { p: P3; ry: number; front: readonly Line[]; back: readonly Line[] }

const RED = '#b51f2c'
export const TOTEM = { w: 1.25, h: 2.5 }
/** Red direction signs. `front` faces heading `ry` (0 is south). The one outside the gate is seen in photos; the rest are inferred. */
export const TOTEMS: Totem[] = [
  { p: [52.7, 0, 193.5], ry: -Math.PI / 2, front: [['Gate 2', 'left'], ['Car Park', 'right'], ['East Lane', 'up']], back: [['Gate 2', 'right'], ['Car Park', 'left'], ['Highway', 'up']] },
  // Inside Gate 2. The way out names what the real sign does; which way each lies is inferred.
  { p: [41.2, 0, 158.8], ry: 0, front: [['Blocks A, B, C', 'left'], ['Dining Hall', 'up'], ['Main Auditorium', 'left']], back: [['Parking', 'up'], ['Fruit Forest', 'left'], ['Exit', 'up']] },
  { p: [45.4, 0, 69.2], ry: 0, front: [['Dining Hall', 'left'], ['Courts', 'right'], ['Learners Arena', 'up']], back: [['Dining Hall', 'right'], ['Courts', 'left'], ['Gate 2', 'up']] },
  { p: [47.6, 0, -15], ry: 0, front: [['New Hostel', 'left'], ['Learners Arena', 'right'], ['Football', 'up']], back: [['New Hostel', 'right'], ['Learners Arena', 'left'], ['Gate 2', 'up']] },
]
/** Miyawaki Forest board, facing the drive's south end. */
export const BOARD: { p: P3; ry: number; w: number; h: number } = { p: [41, 0, 125.2], ry: 0.75, w: 2.1, h: 1.15 }

/** Posts and panels behind the printed faces. */
export function buildSignFrames(b: Batch): void {
  for (const { p, ry } of TOTEMS) b.at(p, ry, () => {
    b.box('concrete', [0, 0.06, 0], [TOTEM.w + 0.3, 0.12, 0.5], { color: '#b9b4aa', omit: 'y' })
    b.box('paint', [0, 0.12 + TOTEM.h / 2, 0], [TOTEM.w + 0.06, TOTEM.h, 0.16], { color: '#8c1822', omit: 'y' })
    b.collider([0, 1.3, 0], [TOTEM.w + 0.06, 2.6, 0.2])
  })
  const { p, ry, w, h } = BOARD
  b.at(p, ry, () => {
    for (const s of [-1, 1]) b.box('paint', [s * (w / 2 - 0.2), 0.95, -0.06], [0.07, 1.9, 0.07], { color: '#8a9096', omit: 'y' })
    b.box('paint', [0, 0.75 + h / 2, 0], [w + 0.06, h + 0.06, 0.05], { color: '#8a9096' })
    b.collider([0, 1, 0], [w, 2, 0.16])
  })
}

const CELL = 512 // width of a totem face; faces are twice as tall as wide
function arrow(g: CanvasRenderingContext2D, x: number, y: number, s: number, way: Way) {
  g.save()
  g.translate(x, y)
  g.rotate({ up: 0, right: Math.PI / 2, left: -Math.PI / 2 }[way])
  g.lineWidth = s * 0.2
  g.beginPath()
  g.moveTo(0, s * 0.5)
  g.lineTo(0, -s * 0.42)
  g.moveTo(-s * 0.36, -s * 0.08)
  g.lineTo(0, -s * 0.46)
  g.lineTo(s * 0.36, -s * 0.08)
  g.stroke()
  g.restore()
}
/** Sets the largest font that fits. */
function fit(g: CanvasRenderingContext2D, text: string, size: number, width: number, weight = 700) {
  g.font = `${weight} ${size}px "Helvetica Neue", Arial, sans-serif`
  const w = g.measureText(text).width
  if (w > width) g.font = `${weight} ${(size * width) / w}px "Helvetica Neue", Arial, sans-serif`
}

/** All printed faces on one sheet: eight totem faces, then the garden board. */
function paintAtlas(): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(CELL * 4, CELL * 5)
  g.textBaseline = 'middle'
  TOTEMS.flatMap((t) => [t.front, t.back]).forEach((lines, i) => {
    const x = (i % 4) * CELL, y = Math.floor(i / 4) * CELL * 2, H = CELL * 2
    g.fillStyle = RED
    g.fillRect(x, y, CELL, H)
    g.fillStyle = '#f4f2ee'
    g.fillRect(x, y, CELL, H * 0.24)
    g.fillStyle = '#23272b'
    g.textAlign = 'center'
    fit(g, 'rishihood', 92, CELL * 0.8)
    g.fillText('rishihood', x + CELL / 2, y + H * 0.1)
    fit(g, 'university', 58, CELL * 0.7, 400)
    g.fillText('university', x + CELL / 2, y + H * 0.175)
    g.fillStyle = g.strokeStyle = '#ffffff'
    g.lineCap = g.lineJoin = 'round'
    lines.forEach(([text, way], k) => {
      const cy = y + H * (0.36 + k * 0.17)
      const right = way === 'right'
      arrow(g, x + (right ? CELL - 62 : 62), cy, 66, way)
      g.textAlign = right ? 'right' : 'left'
      fit(g, text, 62, CELL - 146)
      g.fillText(text, x + (right ? CELL - 116 : 116), cy + 3)
      if (k < 2) {
        g.globalAlpha = 0.35
        g.fillRect(x + 28, cy + H * 0.083, CELL - 56, 3)
        g.globalAlpha = 1
      }
    })
  })
  const y = CELL * 4
  g.fillStyle = RED
  g.fillRect(0, y, CELL * 2, CELL)
  g.strokeStyle = '#ffffff'
  g.lineWidth = 6
  g.strokeRect(26, y + 26, CELL * 2 - 52, CELL - 52)
  g.fillStyle = '#ffffff'
  g.textAlign = 'center'
  fit(g, 'MIYAWAKI FOREST', 104, CELL * 1.72)
  g.fillText('MIYAWAKI FOREST', CELL, y + CELL * 0.36)
  fit(g, 'Planted by Rishihood Community', 54, CELL * 1.6, 500)
  g.fillText('Planted by Rishihood Community', CELL, y + CELL * 0.6)
  fit(g, '2021', 54, 300, 500)
  g.fillText('2021', CELL, y + CELL * 0.76)
  return canvas
}

function makeFaces(): THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = []
  const face = (p: P3, ry: number, w: number, y0: number, y1: number, out: number, [u0, v0, u1, v1]: readonly [number, number, number, number]) => {
    const c = Math.cos(ry), s = Math.sin(ry), base = pos.length / 3
    for (const [x, y, u, v] of [[-w / 2, y0, u0, v0], [w / 2, y0, u1, v0], [w / 2, y1, u1, v1], [-w / 2, y1, u0, v1]]) {
      pos.push(p[0] + x * c + out * s, p[1] + y, p[2] - x * s + out * c)
      nor.push(s, 0, c)
      uv.push(u, v)
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  TOTEMS.forEach((t, i) => [0, 1].forEach((k) => {
    const n = i * 2 + k, u = (n % 4) / 4, top = 1 - (Math.floor(n / 4) * 2) / 5
    face(t.p, t.ry + k * Math.PI, TOTEM.w, 0.16, 0.08 + TOTEM.h, 0.084, [u, top - 0.4, u + 0.25, top])
  }))
  face(BOARD.p, BOARD.ry, BOARD.w, 0.75, 0.75 + BOARD.h, 0.03, [0, 0, 0.5, 0.2])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  const map = new THREE.CanvasTexture(paintAtlas())
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.55 })
  // Reflective film: readable after dark without a lamp of its own.
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = kitUniforms.uNight
    s.fragmentShader = `uniform float uNight;\n${s.fragmentShader}`.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uNight * 0.22;')
  }
  m.customProgramCacheKey = () => 'site-signs'
  const mesh = new THREE.Mesh(g, m)
  mesh.name = 'signs'
  mesh.receiveShadow = true
  mesh.matrixAutoUpdate = false
  return mesh
}

export function Signs() {
  const mesh = useMemo(makeFaces, [])
  useEffect(() => () => {
    mesh.geometry.dispose()
    mesh.material.map?.dispose()
    mesh.material.dispose()
  }, [mesh])
  return <primitive object={mesh} dispose={null} />
}

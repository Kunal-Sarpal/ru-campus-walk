import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Batch, BatchMesh, beam, kitUniforms, useKitClock } from '../../kit'
import { makeCanvas } from '../../kit/textures'
import type { P2, P3 } from '../../types'
import { COURT_Y, FLAG_COURT } from './data'
import { word } from './letters'

/**
 * Dress for Damru Fest: an umbrella arch, bunting and bulbs over the court, a striped canopy with red and white stalls
 * on the lawn, and the big stage north of the arena road, black screens round it, with room for a crowd to the south. Drawn after public videos of the fest; exact spots are approximate. Mount it on top of <Site> for the event.
 */
const UMBRELLAS = ['#e23b3b', '#f2a01e', '#f4d02c', '#3fa45b', '#2f7fc4', '#8b4db0', '#e8589a', '#17a7a2']
const PENNANTS = ['#e23b3b', '#f4b41e', '#3fa45b', '#2f7fc4', '#e8589a', '#f3f1ea']

function umbrella(b: Batch, p: P3, tilt: P3, r: number, color: string): void {
  b.at(p, tilt, () => {
    b.geometry('fabric', new THREE.ConeGeometry(r, r * 0.42, 8, 1, true), [0, 0, 0], { color })
    // The underside, seen by everyone who walks beneath.
    const under = new THREE.ConeGeometry(r * 0.98, r * 0.4, 8, 1, true)
    under.index!.array.reverse()
    const n = under.getAttribute('normal')
    for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i))
    b.geometry('fabric', under, [0, -0.01, 0], { color: new THREE.Color(color).multiplyScalar(0.72) })
    b.tube('paint', [0, -r * 0.75, 0], [0, r * 0.3, 0], 0.015, { seg: 5, color: '#3a3d40' })
  })
}

/** Frame of cloth and umbrellas over the walk into the court from the south. */
function arch(b: Batch): void {
  const z = 155.6, x = -25, W = 5.4, H = 4.4, y = COURT_Y
  for (const s of [-1, 1]) {
    b.box('fabric', [x + (s * W) / 2, y + H / 2, z], [0.7, H, 0.7], { color: '#c3262f', omit: 'y', collide: true })
    for (let k = 0; k < 5; k++) b.box('fabric', [x + (s * W) / 2, y + 0.5 + k * 0.9, z], [0.74, 0.2, 0.74], { color: '#f2c230' })
    for (let k = 0; k < 5; k++) umbrella(b, [x + s * (W / 2 + 0.45), y + 1 + k * 0.85, z + 0.3], [0.5, 0, s * -0.8], 0.52, UMBRELLAS[(k * 3 + (s > 0 ? 1 : 0)) % 8])
  }
  b.box('fabric', [x, y + H + 0.25, z], [W + 0.7, 0.9, 0.6], { color: '#c3262f' })
  for (const [ry, dz] of [[0, 0.32], [Math.PI, -0.32]]) b.at([x, y + H, z + dz], ry, () => word(b, 'WELCOME', [0, 0, 0], 0.52, { color: '#ffe9a8', depth: 0.05 }))
  for (let k = 0; k < 9; k++) {
    const a = Math.PI * (0.06 + (0.88 * k) / 8)
    umbrella(b, [x + Math.cos(a) * (W / 2 + 0.3), y + H + 0.75 + Math.sin(a) * 1.15, z], [0.35, 0, (Math.PI / 2 - a) * -0.6], 0.62, UMBRELLAS[(k * 5) % 8])
  }
}

/** A sagging string with pennants by day and bulbs by night. */
function string(b: Batch, p: P3, q: P3, sag: number, seed: number): void {
  const len = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.round(len / 0.75)
  const at = (t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t]
  for (let i = 0; i < n; i++) {
    const a = at(i / n), c = at((i + 1) / n), m = at((i + 0.5) / n), k = 0.62
    if (i % 2 === 0) b.tube('paint', a, at(Math.min(1, (i + 2) / n)), 0.008, { seg: 3, color: '#33363a' })
    const mix = (t: number): P3 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]
    const [l, r] = [mix((1 - k) / 2), mix((1 + k) / 2)], tip: P3 = [m[0], m[1] - 0.42, m[2]], color = PENNANTS[(i + seed) % PENNANTS.length]
    b.quad('fabric', [tip, tip, r, l], { color })
    b.quad('fabric', [tip, tip, l, r], { color })
    b.box('lampGlow', [a[0], a[1] - 0.05, a[2]], [0.07, 0.09, 0.07], { color: '#ffd9a0' })
  }
}

/** White-roofed stall, open to local +z. */
function stall(b: Batch, [x, z]: P2, ry: number, i: number): void {
  const cloth = '#c8202c', W = 3, D = 2.6
  b.at([x, 0, z], ry, () => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.tube('paint', [(sx * W) / 2, 0, (sz * D) / 2], [(sx * W) / 2, 2.3, (sz * D) / 2], 0.03, { seg: 6, color: '#dfe2e3' })
      b.collider([(sx * W) / 2, 1.15, (sz * D) / 2], [0.08, 2.3, 0.08])
    }
    const roof = new THREE.ConeGeometry((W / 2 + 0.15) * Math.SQRT2, 1, 4, 1, true).rotateY(Math.PI / 4)
    b.geometry('fabric', roof, [0, 2.8, 0], { color: '#f6f5f1', scale: [1, 1, D / W] })
    // Red stripes from ridge to eave, a finger above the white cloth.
    for (let q = 0; q < 4; q++) b.at([0, 0, 0], (q * Math.PI) / 2, () => {
      const half = (q % 2 ? D : W) / 2 + 0.15, out = (q % 2 ? W : D) / 2 + 0.16 * (q % 2 ? 1 : D / W), n = 6
      for (let k = 0; k < n; k += 2) {
        const a = -half + (2 * half * k) / n, c = a + (2 * half) / n
        b.quad('fabric', [[a, 2.315, out], [c, 2.315, out], [0, 3.32, 0], [0, 3.32, 0]], { color: cloth })
      }
    })
    b.box('fabric', [0, 2.29, 0], [W + 0.1, 0.01, D + 0.1], { color: '#d8d6d0', omit: 'YxXzZ' })
    for (const s of [-1, 1]) {
      b.box('fabric', [0, 2.2, s * (D / 2 + 0.1)], [W + 0.24, 0.26, 0.02], { color: cloth })
      b.box('fabric', [s * (W / 2 + 0.1), 2.2, 0], [0.02, 0.26, D + 0.2], { color: cloth })
    }
    b.box('fabric', [0, 1.1, -D / 2], [W, 2.2, 0.03], { color: '#efece4' })
    // Counter with cloth, and what is on sale.
    b.box('fabric', [0, 0.45, D / 2 - 0.35], [W - 0.2, 0.9, 0.7], { color: cloth, omit: 'y', collide: true })
    b.box('timber', [0, 0.92, D / 2 - 0.35], [W - 0.1, 0.04, 0.76])
    for (let k = 0; k < 5; k++) {
      const px = -1.1 + k * 0.52, c = UMBRELLAS[(k + i * 3) % 8]
      if ((k + i) % 2) b.tube('plastic', [px, 0.94, D / 2 - 0.35], [px, 1.16, D / 2 - 0.35], 0.1, { r2: 0.13, seg: 10, caps: true, color: c })
      else b.box('plastic', [px, 1.02, D / 2 - 0.36], [0.34, 0.16, 0.28], { color: c, omit: 'y' })
    }
    b.box('light', [0, 2.2, 0], [1, 0.05, 0.08])
  })
}

/** The fest's picture: gold sun, a damru (the two-headed hand drum it is named after) and stripes of cloth. */
function paintBanner(): THREE.CanvasTexture {
  const W = 1536, H = 768, [canvas, g] = makeCanvas(W, H)
  g.fillStyle = '#7a1730'
  g.fillRect(0, 0, W, H)
  UMBRELLAS.forEach((c, i) => {
    g.fillStyle = c
    g.fillRect((i * W) / 8, 0, W / 8, 62)
    g.fillRect(((7 - i) * W) / 8, H - 62, W / 8, 62)
  })
  g.translate(W * 0.27, H / 2)
  g.fillStyle = g.strokeStyle = '#f0b429'
  g.beginPath()
  g.arc(0, 0, 190, 0, 7)
  g.fill()
  g.lineWidth = 14
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10
    g.beginPath()
    g.moveTo(Math.cos(a) * 214, Math.sin(a) * 214)
    g.lineTo(Math.cos(a) * 258, Math.sin(a) * 258)
    g.stroke()
  }
  g.rotate(0.5)
  g.fillStyle = '#7a1730'
  for (const s of [-1, 1]) {
    g.beginPath()
    g.moveTo(-26, 0)
    g.lineTo(-92, s * 116)
    g.lineTo(92, s * 116)
    g.lineTo(26, 0)
    g.fill()
  }
  g.fillStyle = '#f6ead0'
  for (const s of [-1, 1]) g.fillRect(-100, s * 116 - 9, 200, 18)
  g.fillRect(-34, -10, 68, 20)
  g.rotate(-0.5)
  g.fillStyle = '#ffe9a8'
  g.textBaseline = 'middle'
  g.font = '800 190px "Helvetica Neue", Arial, sans-serif'
  g.fillText('DAMRU', 300, -90, 740)
  g.font = '300 190px "Helvetica Neue", Arial, sans-serif'
  g.fillText('FEST', 300, 100, 740)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
/** Backdrop and both side screens: one picture, one draw call, glowing after dark. */
function makeBanner(): THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  // Stage frame: middle x, bottom, z, width, height.
  for (const [x, y, z, w, h] of [[0, 1.12, -3.08, 10.4, 4.1], [-7.6, 2.04, 2.93, 2.84, 1.72], [7.6, 2.04, 2.93, 2.84, 1.72]]) {
    const base = pos.length / 3
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      pos.push(x + (u - 0.5) * w, y + v * h, z)
      uv.push(u, v)
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = new THREE.MeshStandardMaterial({ map: paintBanner(), roughness: 0.7 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = kitUniforms.uNight
    s.fragmentShader = `uniform float uNight;\n${s.fragmentShader}`.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * ( 0.12 + 0.75 * uNight );')
  }
  m.customProgramCacheKey = () => 'site-banner'
  const mesh = new THREE.Mesh(g, m)
  mesh.name = 'fest banner'
  mesh.position.set(...STAGE.p)
  mesh.rotation.y = STAGE.ry
  return mesh
}

/** Raised stage with a truss, side screens and speakers, open to local +z. */
function stage(b: Batch, p: P3, ry: number): void {
  const W = 11, D = 6.5, H = 1, T = 5.6
  b.at(p, ry, () => {
    b.box('timber', [0, H - 0.05, 0], [W, 0.1, D], { color: '#5a4a42' })
    b.box('fabric', [0, H / 2 - 0.05, 0], [W - 0.1, H - 0.1, D - 0.1], { color: '#1f2226', omit: 'yY' })
    b.collider([0, H / 2, 0], [W, H, D])
    // Steps at one side.
    for (let i = 0; i < 5; i++) b.box('timber', [W / 2 + 0.2 + i * 0.32, ((5 - i) * H) / 12, 1.8], [0.32, ((5 - i) * H) / 6, 1.4], { color: '#6b5a50', omit: 'y', collide: true })
    for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) {
      for (const [dx, dz] of [[-0.12, -0.12], [0.12, -0.12], [0.12, 0.12], [-0.12, 0.12]]) b.tube('steel', [x + dx, 0, z + dz], [x + dx, T, z + dz], 0.025, { seg: 5 })
      for (let y = 0.3; y < T - 0.4; y += 0.55) beam(b, 'steel', [x - 0.12, y, z + 0.12], [x + 0.12, y + 0.5, z + 0.12], 0.02, 0.02)
      b.collider([x, T / 2, z], [0.3, T, 0.3])
    }
    for (const z of [-D / 2, D / 2]) {
      for (const y of [T - 0.25, T]) b.box('steel', [0, y, z], [W, 0.05, 0.05])
      for (let i = 0; i < 20; i++) beam(b, 'steel', [-W / 2 + (i * W) / 20, i % 2 ? T : T - 0.25, z], [-W / 2 + ((i + 1) * W) / 20, i % 2 ? T - 0.25 : T, z], 0.02, 0.02)
    }
    for (const x of [-W / 2, W / 2]) b.box('steel', [x, T, 0], [0.05, 0.05, D])
    b.box('fabric', [0, T + 0.1, 0], [W + 0.6, 0.06, D + 0.6], { color: '#23262b' })
    b.box('fabric', [0, 3.15, -D / 2 + 0.12], [W - 0.4, 4.2, 0.06], { color: '#7a1730' })
    // Screens and speakers.
    for (const s of [-1, 1]) {
      b.box('paint', [s * 7.6, 2.9, D / 2 - 0.4], [3, 1.9, 0.14], { color: '#16181b' })
      for (const dx of [-1.2, 1.2]) b.box('steel', [s * 7.6 + dx, 0.98, D / 2 - 0.4], [0.08, 1.96, 0.08], { omit: 'y' })
      b.collider([s * 7.6, 1.9, D / 2 - 0.4], [3, 3.8, 0.3])
      b.box('paint', [s * 5, H + 0.75, D / 2 - 0.6], [0.7, 1.5, 0.6], { color: '#1b1d20', omit: 'y', collide: true })
      for (const y of [0.4, 1.05]) b.tube('plastic', [s * 5, H + y, D / 2 - 0.31], [s * 5, H + y, D / 2 - 0.28], 0.24, { seg: 14, caps: true, color: '#3a3e43' })
    }
    b.box('light', [0, H - 0.12, D / 2 - 0.03], [W - 0.2, 0.04, 0.03], { color: '#7a4a10' })
    b.quad('lampPool', [[-W / 2, H + 0.02, D / 2], [W / 2, H + 0.02, D / 2], [W / 2, H + 0.02, -D / 2], [-W / 2, H + 0.02, -D / 2]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
    b.quad('lampPool', [[-9, 0.03, D / 2 + 9], [9, 0.03, D / 2 + 9], [9, 0.03, D / 2 - 1], [-9, 0.03, D / 2 - 1]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], color: '#ffc98a' })
    // Stage lamps on the front truss.
    for (let i = 0; i < 8; i++) {
      const x = -4.4 + i * 1.257
      b.box('paint', [x, T - 0.5, D / 2], [0.22, 0.3, 0.26], { rot: [0.5, 0, 0], color: '#202327' })
      b.box('lampGlow', [x, T - 0.63, D / 2 - 0.09], [0.16, 0.03, 0.16], { rot: [0.5, 0, 0], color: UMBRELLAS[i] })
    }
    b.tube('chrome', [0, H, 1.6], [0, H + 1.45, 1.6], 0.015, { seg: 6 })
    b.box('plastic', [0, H + 1.5, 1.62], [0.06, 0.14, 0.06], { color: '#1c1e21' })
  })
}

/** Crimson canopy tent. */
function tent(b: Batch, [x, z]: P2): void {
  const W = 4.2
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.tube('paint', [x + (sx * W) / 2, 0, z + (sz * W) / 2], [x + (sx * W) / 2, 2.6, z + (sz * W) / 2], 0.04, { seg: 6, color: '#e6e2d8' })
    b.collider([x + (sx * W) / 2, 1.3, z + (sz * W) / 2], [0.1, 2.6, 0.1])
  }
  const roof = (k: number, y: number, color: string) => b.geometry('fabric', new THREE.ConeGeometry((W / 2 + 0.2) * Math.SQRT2, 1.3, 4, 1, true).rotateY(Math.PI / 4).scale(1, k, 1), [x, y, z], { color })
  roof(1, 3.2, '#a81e36')
  b.box('fabric', [x, 2.54, z], [W + 0.3, 0.01, W + 0.3], { color: '#7c1527', omit: 'YxXzZ' })
  for (const s of [-1, 1]) {
    b.box('fabric', [x, 2.42, z + s * (W / 2 + 0.16)], [W + 0.34, 0.3, 0.02], { color: '#f0c34a' })
    b.box('fabric', [x + s * (W / 2 + 0.16), 2.42, z], [0.02, 0.3, W + 0.3], { color: '#f0c34a' })
  }
  b.box('timber', [x, 0.72, z], [1.8, 0.06, 0.8], { collide: true })
  for (const s of [-1, 1]) b.box('timber', [x + s * 0.8, 0.35, z], [0.06, 0.7, 0.7], { omit: 'yY' })
}

/** The striped canopy's pole, and the stalls either side of it, facing it. */
export const UMBRELLA: P2 = [15, 55]
export const STALLS: { at: P2; ry: number }[] = [
  ...[50.4, 54.6, 58.8].map((z) => ({ at: [4.6, z] as P2, ry: Math.PI / 2 })), ...[50.4, 54.6, 58.8].map((z) => ({ at: [25.4, z] as P2, ry: -Math.PI / 2 })),
]
/** East of New Hostel's north end, facing south. */
export const STAGE: { p: P3; ry: number } = { p: [-12, 0, -88], ry: 0 }

/** One great parasol of coloured stripes spreading from a pole to a ring of posts. */
function striped(b: Batch, [x, z]: P2): void {
  const n = 16, R = 6.2, top = 5.6, eave = 2.9, stripes = ['#c8202c', '#f6f5f1', '#f2a01e', '#f6f5f1', '#2f7fc4', '#f6f5f1', '#3fa45b', '#f6f5f1']
  b.tube('paint', [x, 0, z], [x, top + 0.5, z], 0.09, { seg: 10, caps: true, color: '#d9dcdd' })
  b.collider([x, 1.5, z], [0.22, 3, 0.22])
  const at = (i: number, k: number): P3 => { const a = (i / n) * Math.PI * 2; return [x + Math.cos(a) * R * k, top + (eave - top) * (k * 1.25 - 0.25 * k * k), z + Math.sin(a) * R * k] }
  for (let i = 0; i < n; i++) {
    const color = stripes[i % 8], drop = (p: P3): P3 => [p[0], p[1] - 0.32, p[2]]
    // The cloth is seen from both sides; `fabric` draws both.
    b.quad('fabric', [at(i + 1, 0.55), at(i, 0.55), at(i, 0.02), at(i + 1, 0.02)], { color })
    b.quad('fabric', [at(i + 1, 1), at(i, 1), at(i, 0.55), at(i + 1, 0.55)], { color })
    b.quad('fabric', [drop(at(i + 1, 1)), drop(at(i, 1)), at(i, 1), at(i + 1, 1)], { color })
    b.box('lampGlow', at(i, 0.97), [0.09, 0.09, 0.09], { color: '#ffd9a0' })
    if (i % 2) continue
    const p = at(i, 1)
    b.tube('paint', [p[0], 0, p[2]], p, 0.04, { seg: 6, color: '#dfe2e3' })
    b.collider([p[0], 1.3, p[2]], [0.1, 2.6, 0.1])
  }
  b.quad('lampPool', [[x - 7, 0.03, z + 7], [x + 7, 0.03, z + 7], [x + 7, 0.03, z - 7], [x - 7, 0.03, z - 7]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], color: '#ffd9a0' })
}

/** Black cloth on frames round the back and sides of the stage. */
function screens(b: Batch, [sx, , sz]: P3): void {
  const H = 3.4, x = 11.4, back = -5.6, front = 1.6
  for (const [px, pz, w, d] of [[0, back, 2 * x, 0.06], [-x, (back + front) / 2, 0.06, front - back], [x, (back + front) / 2, 0.06, front - back]]) {
    b.box('fabric', [sx + px, H / 2 + 0.05, sz + pz], [w, H - 0.1, d], { color: '#15171a', omit: 'y' })
    b.box('steel', [sx + px, H, sz + pz], [w + 0.05, 0.05, d + 0.02])
    b.collider([sx + px, H / 2, sz + pz], [Math.max(w, 0.16), H, Math.max(d, 0.16)])
  }
  for (const s of [-1, 1]) for (const z of [back, -2, front]) b.box('steel', [sx + s * x, H / 2, sz + z], [0.07, H, 0.07], { omit: 'y' })
}

export function buildFest(b: Batch): void {
  arch(b)
  const [fx, fz] = FLAG_COURT, top: P3 = [fx, COURT_Y + 9.5, fz]
  // From the court's flagpole to poles round the paving.
  const ends: P2[] = [[-31.7, 80.6], [-19, 78.4], [-7.4, 81], [-6.8, 100], [-6.8, 110.8], [-17, 123.2], [-31.4, 125], [-31, 109], [-30.8, 91.6]]
  ends.forEach(([x, z], i) => {
    b.tube('paint', [x, COURT_Y, z], [x, COURT_Y + 4.6, z], 0.045, { seg: 7, caps: true, color: '#d8dadb' })
    b.collider([x, COURT_Y + 2, z], [0.12, 4, 0.12])
    string(b, top, [x, COURT_Y + 4.5, z], 1.1, i)
  })
  ends.forEach(([x, z], i) => {
    const [u, w] = ends[(i + 1) % ends.length]
    string(b, [x, COURT_Y + 4.5, z], [u, COURT_Y + 4.5, w], 0.7, i + 3)
  })
  striped(b, UMBRELLA)
  STALLS.forEach(({ at, ry }, i) => {
    stall(b, at, ry, i)
    // A string from each stall to the top of the canopy.
    string(b, [at[0] + Math.sign(UMBRELLA[0] - at[0]) * 1.5, 2.9, at[1]], [UMBRELLA[0], 5.9, UMBRELLA[1]], 0.5, i)
  })
  screens(b, STAGE.p)
  stage(b, STAGE.p, STAGE.ry)
  // Stage light spilling over the front rows.
  const [px, , pz] = STAGE.p
  b.quad('lampPool', [[px - 15, 0.03, pz + 21], [px + 15, 0.03, pz + 21], [px + 15, 0.03, pz + 1], [px - 15, 0.03, pz + 1]], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], color: '#8a6a6c' })
  for (const p of [[25.4, 85.5], [25.4, 91]] as P2[]) tent(b, p)
}

export default function DamruFest() {
  useKitClock()
  const batch = useMemo(() => {
    const b = new Batch()
    buildFest(b)
    return b
  }, [])
  const banner = useMemo(makeBanner, [])
  useEffect(() => () => {
    banner.geometry.dispose()
    banner.material.map?.dispose()
    banner.material.dispose()
  }, [banner])
  return (
    <group name="damru-fest">
      <BatchMesh batch={batch} />
      <primitive object={banner} dispose={null} />
    </group>
  )
}

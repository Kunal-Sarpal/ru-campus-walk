import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { P3 } from '../../../types'

/** One-piece plastic chair with a pierced back and seat, 0.46 m wide. Front faces -z, like the kit's seats. */
export interface ChairItem { p: P3; r: number; color: string }

const SOLID: [number, number] = [0.2, 0.5]
type Surface = (u: number, v: number) => P3
/** A curved sheet over u, v in 0..1. `pierced` sheets show the hole pattern. */
function sheet(f: Surface, nu: number, nv: number, pierced: boolean): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    pos.push(...f(i / nu, j / nv))
    uv.push(...(pierced ? [0.5 + (i / nu) * 0.5, j / nv] : SOLID))
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i
    idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
const part = (f: Surface, [u0, u1, v0, v1]: [number, number, number, number]): Surface => (u, v) => f(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v)
/** Square bar along a path. */
function bar(path: readonly P3[], r: number, r2 = r): THREE.BufferGeometry {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))), path.length > 2 ? 14 : 1, r, 4, false)
  if (r2 !== r) {
    // Taper towards the end of the path.
    const at = g.getAttribute('position'), end = new THREE.Vector3(...path.at(-1)!), v = new THREE.Vector3()
    for (let i = at.count / 2; i < at.count; i++) {
      v.fromBufferAttribute(at, i).sub(end).multiplyScalar(r2 / r).add(end)
      at.setXYZ(i, v.x, v.y, v.z)
    }
  }
  const uv = g.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ...SOLID)
  return g
}

const back: Surface = (u, v) => {
  const s = u * 2 - 1, half = 0.196 + 0.026 * Math.sin(Math.PI * Math.min(1, v * 0.8 + 0.1)) - 0.018 * v ** 8
  return [s * half, 0.47 + 0.35 * v - 0.028 * s * s * v, 0.19 + 0.075 * v - 0.055 * s * s]
}
const seat: Surface = (u, v) => {
  const s = u * 2 - 1, t = v * 2 - 1
  return [s * (0.225 - 0.012 * v), 0.458 - 0.014 * (1 - s * s) * (1 - t * t) - (v < 0.02 ? 0.012 : 0), -0.21 + 0.41 * v]
}
const RIM = 0.17
const frame = (f: Surface, nu: number, nv: number) => [
  sheet(part(f, [0, 1, 0, RIM]), nu, 1, false), sheet(part(f, [0, 1, 1 - RIM, 1]), nu, 1, false),
  sheet(part(f, [0, RIM, RIM, 1 - RIM]), 1, nv, false), sheet(part(f, [1 - RIM, 1, RIM, 1 - RIM]), 1, nv, false),
  sheet(part(f, [RIM, 1 - RIM, RIM, 1 - RIM]), nu, nv, true),
]
const legs = (seg: 'near' | 'far') => [-1, 1].flatMap((x) => [-1, 1].map((z) => {
  const top: P3 = [x * 0.2, 0.455, z * 0.185], foot: P3 = [x * 0.225, 0, z * 0.235]
  return seg === 'near' ? bar([top, foot], 0.021, 0.013) : bar([top, foot], 0.02)
}))
const join = (list: THREE.BufferGeometry[]) => mergeGeometries(list.map((g) => g.index ? g.toNonIndexed() : g))!

const near = () => join([
  ...frame(back, 6, 3), ...frame(seat, 4, 3), ...legs('near'),
  bar([back(0.02, 0), back(0, 0.5), back(0.03, 0.93), back(0.14, 1), back(0.5, 1), back(0.86, 1), back(0.97, 0.93), back(1, 0.5), back(0.98, 0)], 0.012),
  bar([[-0.2, 0.445, 0.2], [-0.222, 0.445, -0.1], [-0.19, 0.44, -0.21], [0.19, 0.44, -0.21], [0.222, 0.445, -0.1], [0.2, 0.445, 0.2]], 0.014),
])
const far = () => join([sheet(back, 4, 1, false), sheet(seat, 1, 1, false), ...legs('far')])

/** White, tinted per chair: left half solid, right half a grid of small holes. */
function skin(): THREE.Material {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 256, 128)
  g.globalCompositeOperation = 'destination-out'
  for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) {
    g.beginPath()
    g.roundRect(131 + x * 10.5, 4 + y * 15.6, 5.4, 7.6, 2)
    g.fill()
  }
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, roughness: 0.42, side: THREE.DoubleSide })
}
let made: { near: THREE.BufferGeometry; far: THREE.BufferGeometry; skin: THREE.Material } | undefined
/** Shared for the life of the page, like the kit's props. */
const parts = () => (made ??= { near: near(), far: far(), skin: skin() })
export const chairTriangles = () => [near(), far()].map((g) => g.getAttribute('position').count / 3)

const DETAIL = 8
const eye = new THREE.Vector3(), one = new THREE.Matrix4(), hue = new THREE.Color()

/** Every chair in two draw calls: full ones near the camera, plain ones beyond. `items` must stay the same array. */
export function Chairs({ items }: { items: readonly ChairItem[] }) {
  const { close, plain, matrices, colors } = useMemo(() => {
    const p = parts(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), unit = new THREE.Vector3(1, 1, 1)
    const matrices = new Float32Array(items.length * 16), colors = new Float32Array(items.length * 3)
    items.forEach((it, i) => {
      one.compose(new THREE.Vector3(...it.p), q.setFromAxisAngle(up, it.r), unit).toArray(matrices, i * 16)
      hue.set(it.color).toArray(colors, i * 3)
    })
    const mesh = (g: THREE.BufferGeometry) => {
      const m = new THREE.InstancedMesh(g, p.skin, items.length)
      m.setColorAt(0, hue)
      m.receiveShadow = true
      m.matrixAutoUpdate = false
      items.forEach((_, i) => m.setMatrixAt(i, one.fromArray(matrices, i * 16)))
      m.computeBoundingSphere()
      m.count = 0
      return m
    }
    return { close: mesh(p.near), plain: mesh(p.far), matrices, colors }
  }, [items])
  const last = useRef({ x: Infinity, z: 0 }).current
  useEffect(() => {
    last.x = Infinity
    return () => { close.dispose(); plain.dispose() }
  }, [close, plain, last])
  useFrame(({ camera }) => {
    eye.setFromMatrixPosition(camera.matrixWorld)
    // Again only after a few steps.
    if (Math.hypot(eye.x - last.x, eye.z - last.z) < 1) return
    last.x = eye.x
    last.z = eye.z
    let a = 0, b = 0
    for (let i = 0; i < items.length; i++) {
      const [x, , z] = items[i].p, detailed = Math.hypot(x - eye.x, z - eye.z) < DETAIL, m = detailed ? close : plain, k = detailed ? a++ : b++
      m.setMatrixAt(k, one.fromArray(matrices, i * 16))
      m.setColorAt(k, hue.fromArray(colors, i * 3))
    }
    close.count = a
    plain.count = b
    for (const m of [close, plain]) {
      m.visible = m.count > 0
      m.instanceMatrix.needsUpdate = true
      m.instanceColor!.needsUpdate = true
    }
  })
  return <group dispose={null}><primitive object={close} /><primitive object={plain} /></group>
}

import * as THREE from 'three'
import { Batch } from '../../../kit'
import type { P3 } from '../../../types'
import { cellRect, type Cell } from './atlas'

type Color = THREE.ColorRepresentation
type Corners = readonly [P3, P3, P3, P3]

/** Drawn with our own materials, beside the kit ones: one draw call each. */
export type Layer = 'art' | 'shade' | 'mirror'
interface Buf { pos: number[]; nor: number[]; uv: number[]; a: number[]; b: number[]; idx: number[] }

export interface ArtOpts {
  rot?: P3
  /** Multiplies the picture. */
  tint?: Color
  /** Self-lit share, for screens, bulbs and signs. Below zero it only shines at night, `DAYLIT + n` only by day. */
  glow?: number
  /** Part of the cell to show, as fractions [u0, v0, u1, v1] with v up. */
  part?: readonly [number, number, number, number]
}
export interface ShadeOpts {
  rot?: P3
  /** Width of the soft edge, metres. */
  soft?: number
  /** 0 leaves the surface alone, 1 turns it black. */
  k?: number
}
export interface GlowOpts {
  rot?: P3
  soft?: number
  color?: Color
  /** Extra brightness at the middle; 1 doubles the surface. */
  k?: number
  when?: 'always' | 'day' | 'night'
}

export const DAYLIT = 10
const FLAT: P3 = [-Math.PI / 2, 0, 0]
const WHEN = { always: 0, day: 1, night: 2 } as const
const tint = new THREE.Color()
const v = new THREE.Vector3()
const n = new THREE.Vector3()
const quat = (r: number | P3) => new THREE.Quaternion().setFromEuler(typeof r === 'number' ? new THREE.Euler(0, r, 0) : new THREE.Euler(...r))
const ONE = new THREE.Vector3(1, 1, 1)

/** A kit batch that can also carry pictures, soft contact shadows, light and mirrors. */
export class Scenery extends Batch {
  private readonly extra = new Map<Layer, Buf>()
  private readonly xf = new THREE.Matrix4()

  override at(p: P3, rot: number | P3, build: () => void): this {
    const before = this.xf.clone()
    this.xf.multiply(new THREE.Matrix4().compose(v.set(...p), quat(rot), ONE))
    super.at(p, rot, build)
    this.xf.copy(before)
    return this
  }

  /** A picture facing local +z, by centre. */
  art(cell: Cell, p: P3, w: number, h: number, o: ArtOpts = {}): this {
    return this.turned(p, o.rot, () => this.artQuad(cell, [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], o))
  }

  /** A picture lying flat, its top edge towards local -z. */
  artFlat(cell: Cell, p: P3, w: number, d: number, ry = 0, o: Omit<ArtOpts, 'rot'> = {}): this {
    return this.at(p, ry, () => this.art(cell, [0, 0, 0], w, d, { ...o, rot: FLAT }))
  }

  artQuad(cell: Cell, corners: Corners, o: Omit<ArtOpts, 'rot'> = {}): this {
    const [u0, v0, u1, v1] = cellRect(cell), [a0, b0, a1, b1] = o.part ?? [0, 0, 1, 1]
    const U = [u0 + (u1 - u0) * a0, u0 + (u1 - u0) * a1], V = [v0 + (v1 - v0) * b0, v0 + (v1 - v0) * b1]
    tint.set(o.tint ?? '#ffffff')
    const c = [tint.r, tint.g, tint.b, o.glow ?? 0]
    return this.put('art', corners, [[U[0], V[0]], [U[1], V[0]], [U[1], V[1]], [U[0], V[1]]], c)
  }

  /** A box wrapped in one picture on every face, for bulbs, packets and folded cloth. */
  artBox(cell: Cell, p: P3, size: P3, o: ArtOpts = {}): this {
    const [x, y, z] = [size[0] / 2, size[1] / 2, size[2] / 2]
    return this.turned(p, o.rot, () => {
      this.artQuad(cell, [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]], o)
      this.artQuad(cell, [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]], o)
      this.artQuad(cell, [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]], o)
      this.artQuad(cell, [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]], o)
      this.artQuad(cell, [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]], o)
    })
  }

  /** Soft shadow on the floor (or, with `rot`, on a wall): `w` x `d` is the thing that casts it. */
  shade(p: P3, w: number, d: number, o: ShadeOpts = {}): this {
    const { soft = 0.22, k = 0.5 } = o, f = 1 - k
    return this.patch(p, w, d, soft, soft, 0, [f, f, f, 0], o.rot ?? FLAT)
  }

  /** Darkens a whole floor, wall or ceiling towards its edges, where light rarely reaches. */
  corners(p: P3, w: number, d: number, o: ShadeOpts = {}): this {
    const { soft = 0.7, k = 0.32 } = o, f = 1 - k
    return this.patch(p, w, d, 0, soft, 1, [f, f, f, 0], o.rot ?? FLAT)
  }

  /** Light falling on a surface that already exists. */
  glow(p: P3, w: number, d: number, o: GlowOpts = {}): this {
    const { soft = 0.8, k = 0.4, when = 'always' } = o
    tint.set(o.color ?? '#fff0d8')
    return this.patch(p, w, d, soft, soft, 0, [1 + tint.r * k, 1 + tint.g * k, 1 + tint.b * k, WHEN[when]], o.rot ?? FLAT)
  }

  /** A mirror facing local +z, by centre. */
  mirror(p: P3, w: number, h: number, rot?: P3): this {
    return this.turned(p, rot, () => this.rect('mirror', w, h))
  }

  get layers(): Layer[] {
    return [...this.extra.keys()]
  }
  /** Kit and own triangles together. */
  get allTriangles(): number {
    let t = this.triangles
    for (const b of this.extra.values()) t += b.idx.length / 3
    return t
  }

  layerGeometry(layer: Layer): THREE.BufferGeometry {
    const b = this.extra.get(layer)!
    const g = new THREE.BufferGeometry()
    const set = (name: string, data: number[], size: number) => data.length && g.setAttribute(name, new THREE.Float32BufferAttribute(data, size))
    set('position', b.pos, 3)
    set('normal', b.nor, 3)
    set('uv', b.uv, 2)
    set('tone', b.a, 4)
    set('box', b.b, 4)
    g.setIndex(b.idx)
    g.computeBoundingSphere()
    return g
  }

  private turned(p: P3, rot: P3 | undefined, build: () => void): this {
    return this.at(p, rot ?? 0, build)
  }
  private rect(layer: Layer, w: number, h: number) {
    this.put(layer, [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1, 0])
  }
  private patch(p: P3, w: number, d: number, grow: number, soft: number, mode: 0 | 1, tone: number[], rot: P3): this {
    const x = w / 2 + grow, y = d / 2 + grow
    return this.at(p, rot, () => this.put('shade', [[-x, -y, 0], [x, -y, 0], [x, y, 0], [-x, y, 0]], [[-x, -y], [x, -y], [x, y], [-x, y]], tone, [w / 2, d / 2, soft, mode]))
  }
  private put(layer: Layer, corners: Corners, uv: readonly (readonly [number, number])[], tone: number[], box?: number[]): this {
    let b = this.extra.get(layer)
    if (!b) this.extra.set(layer, (b = { pos: [], nor: [], uv: [], a: [], b: [], idx: [] }))
    const [A, B, C, D] = corners
    n.set(C[0] - A[0], C[1] - A[1], C[2] - A[2]).cross(v.set(D[0] - B[0], D[1] - B[1], D[2] - B[2])).transformDirection(this.xf)
    const base = b.pos.length / 3
    corners.forEach((c, i) => {
      v.set(...c).applyMatrix4(this.xf)
      b.pos.push(v.x, v.y, v.z)
      b.nor.push(n.x, n.y, n.z)
      b.uv.push(uv[i][0], uv[i][1])
      b.a.push(...tone)
      if (box) b.b.push(...box)
    })
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    return this
  }
}

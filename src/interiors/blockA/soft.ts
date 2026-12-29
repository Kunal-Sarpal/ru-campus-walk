/**
 * Soft shade and light on floors, walls and ceilings. Rooms are lit evenly, so the darkening where surfaces meet
 * and under furniture, and the brighter floor below a window, are laid on as quads that multiply what is
 * already drawn. Everything in one part of the building is a single draw call and needs no real lights.
 */
import * as THREE from 'three'
import { kitUniforms } from '../../kit'
import type { P2, P3 } from '../../types'

export type Tone = number | readonly [r: number, g: number, b: number]
type When = 'always' | 'day' | 'night'

export class Soft {
  private readonly pos: number[] = []
  private readonly at: number[] = []
  private readonly ext: number[] = []
  private readonly tone: number[] = []

  get empty(): boolean {
    return this.pos.length === 0
  }

  /**
   * `at` gives each corner's place in metres; full strength where it is further than `ext[2]` inside
   * the half extents `ext[0]`, `ext[1]`, fading to nothing at their edge.
   */
  quad(corners: readonly [P3, P3, P3, P3], at: readonly [P2, P2, P2, P2], ext: P3, tone: Tone, when: When = 'always'): this {
    const c = typeof tone === 'number' ? [tone, tone, tone] : tone
    for (const i of [0, 1, 2, 0, 2, 3]) {
      this.pos.push(...corners[i])
      this.at.push(...at[i])
      this.ext.push(...ext)
      this.tone.push(c[0], c[1], c[2], when === 'always' ? 0 : when === 'day' ? 1 : 2)
    }
    return this
  }

  /** A soft-edged patch on a floor or ceiling: centre, size, fade width. Tone 1 changes nothing, 0 is black, 2 doubles. */
  patch(x: number, y: number, z: number, w: number, d: number, tone: Tone = 0.55, fade = Math.min(w, d) / 2, when: When = 'always'): this {
    const [a, b] = [w / 2, d / 2]
    return this.quad([[x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b]], [[-a, b], [a, b], [a, -b], [-a, -b]], [a, b, fade], tone, when)
  }

  /** Shade that is strongest along the edge a-b and gone at the edge d-c. */
  strip(a: P3, b: P3, c: P3, d: P3, width: number, tone: Tone): this {
    return this.quad([a, b, c, d], [[0, 0], [0, 0], [width, 0], [width, 0]], [width, 1e3, width], tone)
  }

  /** Soft pool of light on a wall. `n` is the wall's outward normal along x or z; `p` lies on its face. */
  glow(p: P3, n: readonly [number, number], w: number, h: number, tone: Tone, fade = Math.min(w, h) / 2): this {
    const a = w / 2, b = h / 2, o = 0.014, [rx, rz] = [n[1], -n[0]]
    const at = (u: number, v: number): P3 => [p[0] + n[0] * o + rx * u, p[1] + v, p[2] + n[1] * o + rz * u]
    return this.quad([at(-a, -b), at(a, -b), at(a, b), at(-a, b)], [[-a, -b], [a, -b], [a, b], [-a, b]], [a, b, fade], tone)
  }

  /** Corners of a rectangular room: along the floor and ceiling, and down from the top of the walls. Sides in `open` have no wall. */
  room(x0: number, x1: number, z0: number, z1: number, floor: number, top: number, o: { width?: number; floor?: Tone; ceiling?: Tone; walls?: Tone; open?: string } = {}): this {
    const { width: w = 0.9, floor: f = 0.72, ceiling: c = 0.8, walls = 0.84, open = '' } = o, e = 0.012, has = (side: string) => !open.includes(side)
    for (const [y, tone] of [[floor + e, f], [top - e, c]] as const) {
      if (has('w')) this.strip([x0, y, z0], [x0, y, z1], [x0 + w, y, z1], [x0 + w, y, z0], w, tone)
      if (has('e')) this.strip([x1, y, z0], [x1, y, z1], [x1 - w, y, z1], [x1 - w, y, z0], w, tone)
      if (has('n')) this.strip([x0, y, z0], [x1, y, z0], [x1, y, z0 + w], [x0, y, z0 + w], w, tone)
      if (has('s')) this.strip([x0, y, z1], [x1, y, z1], [x1, y, z1 - w], [x0, y, z1 - w], w, tone)
    }
    const h = 0.6, lo = top - h
    if (has('w')) this.strip([x0 + e, top, z0], [x0 + e, top, z1], [x0 + e, lo, z1], [x0 + e, lo, z0], h, walls)
    if (has('e')) this.strip([x1 - e, top, z0], [x1 - e, top, z1], [x1 - e, lo, z1], [x1 - e, lo, z0], h, walls)
    if (has('n')) this.strip([x0, top, z0 + e], [x1, top, z0 + e], [x1, lo, z0 + e], [x0, lo, z0 + e], h, walls)
    if (has('s')) this.strip([x0, top, z1 - e], [x1, top, z1 - e], [x1, lo, z1 - e], [x0, lo, z1 - e], h, walls)
    return this
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('aAt', new THREE.Float32BufferAttribute(this.at, 2))
    g.setAttribute('aExt', new THREE.Float32BufferAttribute(this.ext, 3))
    g.setAttribute('aTone', new THREE.Float32BufferAttribute(this.tone, 4))
    return g
  }
}

let shared: THREE.ShaderMaterial | undefined
/** One material for the whole block; it lives as long as the page. */
export const softMaterial = () => (shared ??= new THREE.ShaderMaterial({
  name: 'blockA:soft',
  uniforms: { uNight: kitUniforms.uNight },
  vertexShader: `
  attribute vec2 aAt; attribute vec3 aExt; attribute vec4 aTone;
  varying vec2 vAt; varying vec3 vExt; varying vec4 vTone;
  void main() {
    vAt = aAt; vExt = aExt; vTone = aTone;
    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
  }`,
  fragmentShader: `
  uniform float uNight;
  varying vec2 vAt; varying vec3 vExt; varying vec4 vTone;
  void main() {
    vec2 d = smoothstep( vec2( 0.0 ), vec2( max( vExt.z, 0.001 ) ), vExt.xy - abs( vAt ) );
    float when = vTone.a < 0.5 ? 1.0 : vTone.a < 1.5 ? 1.0 - uNight : uNight;
    gl_FragColor = vec4( mix( vec3( 1.0 ), vTone.rgb, d.x * d.y * when ) * 0.5, 1.0 );
  }`,
  // Result = 2 * source * destination, so 0.5 leaves the picture alone.
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor,
  blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  // No slope factor: it would pull quads seen edge-on through the wall in front of them. Quads stand 12 mm off instead.
  transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4,
}))

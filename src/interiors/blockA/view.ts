/**
 * What the upper windows look out on. The shell has no real openings up there, so each pane traces the
 * surroundings instead: Blocks B and C across the court, the ground, a line of trees and the kit's sky.
 * It follows the eye with true parallax, the time of day and the weather, for one draw call per floor.
 */
import * as THREE from 'three'
import { kitUniforms } from '../../kit'
import type { P3 } from '../../types'
import { BLOCK_B, BLOCK_C, R1 } from '../../world/buildings'

export class View {
  private readonly pos: number[] = []

  get empty(): boolean {
    return this.pos.length === 0
  }

  pane(a: P3, b: P3, c: P3, d: P3): this {
    for (const p of [a, b, c, a, c, d]) this.pos.push(...p)
    return this
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    return g
  }
}

const BOXES = [BLOCK_B, BLOCK_C, R1]
const vec = (v: THREE.Vector3) => `vec3( ${v.toArray().map((n) => n.toFixed(2)).join(', ')} )`

let shared: THREE.ShaderMaterial | undefined
export const viewMaterial = () => (shared ??= new THREE.ShaderMaterial({
  name: 'blockA:view',
  uniforms: { uNight: kitUniforms.uNight, uSkyTop: kitUniforms.uSkyTop, uSkyLow: kitUniforms.uSkyLow },
  vertexShader: `
  varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4( position, 1.0 );
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`,
  fragmentShader: `
  uniform float uNight; uniform vec3 uSkyTop, uSkyLow;
  varying vec3 vW;
  float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float noise( float x ) { float i = floor( x ), f = fract( x ); return mix( hash( vec2( i, 3.0 ) ), hash( vec2( i + 1.0, 3.0 ) ), f * f * ( 3.0 - 2.0 * f ) ); }
  // Nearest hit on a box, or 1e5. n is the axis hit.
  float hit( vec3 o, vec3 d, vec3 lo, vec3 hi, out vec3 n ) {
    vec3 a = ( lo - o ) / d, b = ( hi - o ) / d, s = min( a, b ), e = max( a, b );
    float t = max( s.x, max( s.y, s.z ) );
    n = step( vec3( t ), s );
    return t > 0.0 && t < min( e.x, min( e.y, e.z ) ) ? t : 1e5;
  }
  void main() {
    vec3 o = cameraPosition, d = normalize( vW - cameraPosition );
    float light = dot( uSkyLow, vec3( 0.3, 0.5, 0.2 ) );
    vec3 col = mix( uSkyLow, uSkyTop, smoothstep( 0.0, 0.55, d.y ) );
    float az = atan( d.z, d.x );
    float trees = 0.012 + 0.018 * noise( az * 40.0 ) + 0.01 * noise( az * 170.0 );
    if ( d.y < trees ) col = mix( vec3( 0.12, 0.17, 0.07 ) * light, uSkyLow, 0.45 );
    float best = 1e5;
    if ( d.y < -0.002 ) {
      best = -o.y / d.y;
      vec3 p = o + d * best;
      bool court = p.x > -39.0 && p.x < -5.0 && p.z > 78.0 && p.z < 162.0;
      vec2 slab = floor( p.xz / vec2( 1.2, 2.4 ) );
      vec3 g = court ? mix( vec3( 0.56, 0.54, 0.5 ), vec3( 0.16, 0.18, 0.2 ), step( 0.86, hash( slab ) ) ) : vec3( 0.3, 0.33, 0.12 ) * ( 0.8 + 0.4 * hash( floor( p.xz / 9.0 ) ) );
      col = mix( g * light, uSkyLow, smoothstep( 60.0, 900.0, best ) * 0.8 );
    }
    vec3 n, bn = vec3( 0.0 ); float t; int which = -1;
    ${BOXES.map(({ rect: r, height }, i) => `t = hit( o, d, ${vec(new THREE.Vector3(r.x0, 0, r.z0))}, ${vec(new THREE.Vector3(r.x1, height, r.z1))}, n );
    if ( t < best ) { best = t; bn = n; which = ${i}; }`).join('\n    ')}
    if ( which >= 0 ) {
      vec3 p = o + d * best;
      float storey = which == 2 ? 3.3 : 3.9;
      vec2 f = vec2( bn.x > 0.5 ? p.z : p.x, p.y - 0.15 );
      vec2 cell = vec2( floor( f.x / 3.0 ), floor( f.y / storey ) ), q = vec2( fract( f.x / 3.0 ), fract( f.y / storey ) );
      // Seen through blinds and dusty glass: soft edges, and never brighter than the room.
      float dim = 0.3 * ( bn.x > 0.5 ? 1.0 : 0.74 ), soft = 0.035;
      vec3 wall = vec3( 0.3, 0.13, 0.095 ) * ( 0.94 + 0.12 * hash( floor( f * vec2( 1.1, 3.0 ) ) ) );
      wall = mix( wall, vec3( 0.42, 0.37, 0.29 ), smoothstep( 0.9, 0.95, q.y ) );
      col = bn.y > 0.5 ? vec3( 0.3, 0.29, 0.27 ) * light : wall * light * dim;
      if ( bn.y < 0.5 ) {
        vec2 e = smoothstep( vec2( 0.16, 0.22 ), vec2( 0.16, 0.22 ) + soft, q ) * ( 1.0 - smoothstep( vec2( 0.84, 0.84 ) - soft, vec2( 0.84, 0.84 ), q ) );
        float pick = hash( cell + float( which ) * 17.0 ), lit = step( pick, 0.55 );
        vec3 glass = mix( vec3( 0.022, 0.04, 0.043 ) * light, vec3( 1.0, 0.66, 0.34 ) * ( 0.35 + 0.35 * hash( cell + 5.0 ) ), uNight * lit );
        glass *= 1.0 - 0.6 * ( 1.0 - smoothstep( 0.012, 0.035, abs( q.x - 0.5 ) ) );
        // Some bays of the academic blocks carry a stone screen over half the glass.
        vec3 screen = vec3( 0.4, 0.35, 0.27 ) * light * dim;
        if ( which < 2 && pick > 0.5 ) glass = mix( glass, screen, smoothstep( 0.48, 0.52, pick > 0.75 ? q.x : 1.0 - q.x ) );
        col = mix( col, glass, e.x * e.y );
      }
      col = mix( col, uSkyLow, smoothstep( 10.0, 300.0, best ) * 0.4 );
    }
    gl_FragColor = vec4( col, 1.0 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
  side: THREE.DoubleSide, fog: false,
}))

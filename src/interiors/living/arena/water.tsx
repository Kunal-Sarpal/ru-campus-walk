import { useMemo } from 'react'
import * as THREE from 'three'
import { kitUniforms } from '../../../kit'
import { NOISE } from '../common/materials'
import { screenBays } from './pool'
import { BASIN, BOTTOM, DECK, FOLDS, LANE, PICTURES, POOL, POOL_CEILING, SCREEN_ROWS, SCREEN_WIDTH, SHUT, WATER } from './plan'

const v3 = (x: number, y: number, z: number) => `vec3( ${x.toFixed(3)}, ${y.toFixed(3)}, ${z.toFixed(3)} )`
const f1 = (n: number) => n.toFixed(3)
/** 1 inside the pierced bays of one wall; they repeat every four metres. */
const bays = (side: 'n' | 's' | 'e', u: string) => {
  const at = screenBays(side)
  return `step( abs( mod( ${u} - ${f1(at[0] - 2)}, 4.0 ) - 2.0 ), ${f1(SCREEN_WIDTH / 2)} ) * step( ${f1(at[0] - 2)}, ${u} ) * step( ${u}, ${f1(at[at.length - 1] + 2)} )`
}

/**
 * Still, dark pool water. Looking down, each pixel follows the bent ray to a tiled floor with lane lines and faint
 * moving light; at a shallow angle it is a mirror of the white walls, the lit ceiling folds and the pierced screens.
 */
const make = () => new THREE.ShaderMaterial({
  uniforms: { uTime: kitUniforms.uTime, uNight: kitUniforms.uNight, uSkyLow: kitUniforms.uSkyLow },
  transparent: true,
  side: THREE.DoubleSide,
  vertexShader: `
  varying vec3 vW;
  void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
  uniform float uTime, uNight; uniform vec3 uSkyLow;
  varying vec3 vW;
  ${NOISE}
  const vec3 LO = ${v3(BASIN.x0, BOTTOM, BASIN.z0)}, HI = ${v3(BASIN.x1, WATER, BASIN.z1)};
  const vec3 ROOM0 = ${v3(POOL.x0, 0, POOL.z0)}, ROOM1 = ${v3(POOL.x1, POOL_CEILING - 0.3, POOL.z1)};
  float swell( vec2 p ) {
    float t = uTime;
    return 0.5 * lNoise( p * 1.1 + vec2( t * 0.32, t * 0.21 ) ) + 0.3 * lNoise( p * 2.6 - vec2( t * 0.5, -t * 0.34 ) ) + 0.12 * lNoise( p * 6.5 + vec2( -t * 0.8, t * 0.9 ) );
  }
  float net( vec2 p ) {
    float t = uTime * 0.55;
    p += 0.45 * vec2( lNoise( p * 1.3 + t ), lNoise( p * 1.3 - t + 7.0 ) );
    float a = abs( lNoise( p * 2.1 + t ) - 0.5 ), b = abs( lNoise( p * 2.4 - t + 3.0 ) - 0.5 );
    return pow( clamp( 1.0 - min( a, b ) * 7.0, 0.0, 1.0 ), 3.0 );
  }
  // The room as the water sees it, at a point on its walls or ceiling.
  vec3 room( vec3 p, vec3 r, float u, vec3 hit ) {
    if ( u == hit.y ) {
      float f = fract( ( p.z - ROOM0.z ) / ${f1((POOL.z1 - POOL.z0) / FOLDS)} );
      vec3 slope = mix( vec3( 0.1, 0.17, 0.21 ), vec3( 0.06, 0.1, 0.125 ), smoothstep( 0.0, 0.6, f ) );
      return mix( slope, vec3( 0.17, 0.18, 0.18 ), smoothstep( 0.95, 0.97, f ) );
    }
    bool side = u == hit.x;
    float y = p.y, a = side ? p.z : p.x;
    vec3 c = vec3( 0.15, 0.156, 0.16 ) * ( 0.72 + 0.28 * smoothstep( 0.0, 3.8, y ) );
    if ( y < 0.06 ) return vec3( 0.022, 0.025, 0.027 );
    if ( side && r.x < 0.0 ) {
      // Pictures and dark doors on the inner wall.
${PICTURES.map((z) => `      if ( abs( a - ${f1(z)} ) < 1.0 && abs( y - ${f1(DECK + 2.4)} ) < 0.59 ) c = vec3( 0.03, 0.16, 0.34 );`).join('\n')}
${SHUT.map((z) => `      if ( abs( a - ${f1(z)} ) < 0.5 && y < ${f1(DECK + 2.15)} ) c = vec3( 0.03 );`).join('\n')}
      return c;
    }
    float bay = side ? ${bays('e', 'a')} : r.z < 0.0 ? ${bays('n', 'a')} : ${bays('s', 'a')};
    float row = step( ${f1(SCREEN_ROWS[0][0])}, y ) * step( y, ${f1(SCREEN_ROWS[0][1])} ) + step( ${f1(SCREEN_ROWS[1][0])}, y ) * step( y, ${f1(SCREEN_ROWS[1][1])} );
    if ( bay * row > 0.5 ) {
      vec2 q = abs( fract( vec2( a / 0.344, y / 0.373 ) ) - 0.5 );
      float hole = smoothstep( 0.1, 0.17, abs( q.x + q.y - 0.5 ) ) * smoothstep( 0.03, 0.08, min( q.x, q.y ) );
      // Too small to draw from afar: the average instead of a sparkle.
      hole = mix( hole, 0.55, smoothstep( 0.05, 0.25, fwidth( a ) + fwidth( y ) ) );
      c = mix( vec3( 0.12, 0.1, 0.075 ), mix( uSkyLow * 0.5 + 0.12, vec3( 0.02, 0.03, 0.035 ), uNight ), hole );
    }
    return c;
  }
  void main() {
    vec3 toEye = cameraPosition - vW;
    float dist = length( toEye );
    vec3 v = toEye / dist;
    if ( v.y < 0.0 ) {
      gl_FragColor = vec4( vec3( 0.35, 0.72, 0.8 ) * ( 0.7 + 0.5 * net( vW.xz ) ), 0.55 );
    } else {
      vec2 e = vec2( 0.07, 0.0 );
      float h = swell( vW.xz ), calm = 1.0 / ( 1.0 + dist * 0.05 );
      vec3 n = normalize( vec3( ( h - swell( vW.xz + e.xy ) ) * 0.1 * calm, 1.0, ( h - swell( vW.xz + e.yx ) ) * 0.1 * calm ) );

      vec3 d = refract( -v, n, 0.75 );
      vec3 far = ( mix( LO, HI, step( 0.0, d ) ) - vW ) / d;
      float s = min( far.y, min( far.x, far.z ) );
      vec3 q = vW + d * s;
      vec3 tile = vec3( 0.018, 0.115, 0.17 );
      vec2 g = s == far.y ? q.xz : ( s == far.x ? q.zy : q.xy );
      vec2 joint = abs( fract( g / 0.25 ) - 0.5 );
      tile *= 1.0 - 0.13 * smoothstep( 0.44, 0.48, max( joint.x, joint.y ) ) / ( 1.0 + dist * 0.12 );
      if ( s == far.y ) {
        float lane = abs( mod( q.x - LO.x, ${LANE.toFixed(3)} ) - ${(LANE / 2).toFixed(3)} ), end = min( q.z - LO.z, HI.z - q.z );
        float line = step( lane, 0.125 ) * step( 2.0, end ) + step( lane, 0.5 ) * step( 2.0, end ) * step( end, 2.25 );
        tile = mix( tile, vec3( 0.05, 0.02, 0.09 ), min( line, 1.0 ) * 0.85 );
      }
      tile *= 0.9 + 0.22 * net( q.xz + q.y );
      vec3 below = mix( tile, vec3( 0.003, 0.045, 0.075 ), 1.0 - exp( -s * 0.34 ) );

      vec3 r = reflect( -v, n );
      r.y = max( r.y, 0.02 );
      vec3 out3 = ( mix( ROOM0, ROOM1, step( 0.0, r ) ) - vW ) / r;
      float u = min( out3.y, min( out3.x, out3.z ) );
      vec3 above = room( vW + r * u, r, u, out3 );
      float fres = 0.05 + 0.85 * pow( 1.0 - clamp( dot( v, n ), 0.0, 1.0 ), 3.0 );
      gl_FragColor = vec4( mix( below, above, fres ), 0.96 );
    }
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
})
let shared: THREE.ShaderMaterial | undefined

export function PoolWater() {
  const mesh = useMemo(() => {
    const { x0, x1, z0, z1 } = BASIN
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), (shared ??= make()))
    m.position.set((x0 + x1) / 2, WATER, (z0 + z1) / 2)
    m.name = 'arena:water'
    return m
  }, [])
  return <primitive object={mesh} dispose={null} />
}

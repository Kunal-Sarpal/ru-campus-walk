import * as THREE from 'three'
import { kitUniforms } from '../../../kit'
import { atlasTexture } from './atlas'
import type { Layer } from './scenery'

/** Pictures from the shared atlas; `tone` carries tint and self-lit share. */
function art(): THREE.Material {
  const m = new THREE.MeshStandardMaterial({ map: atlasTexture(), roughness: 0.72, alphaTest: 0.4, side: THREE.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = kitUniforms.uNight
    s.vertexShader = `attribute vec4 tone;\nvarying vec4 vTone;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTone = tone;')
    s.fragmentShader = `varying vec4 vTone;\nuniform float uNight;\n${s.fragmentShader}`
      .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= vTone.rgb;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * ( vTone.a < 0.0 ? -vTone.a * uNight : vTone.a > 9.5 ? ( vTone.a - 10.0 ) * ( 1.0 - uNight ) : vTone.a );')
  }
  m.customProgramCacheKey = () => 'living-art'
  return m
}

/**
 * Multiplies what is already drawn: below 1 it is a soft shadow, above 1 a pool of light. No real lights, no shadow maps.
 * dst * ( rgb + a ) lets one material do both.
 */
function shade(): THREE.Material {
  return new THREE.ShaderMaterial({
    uniforms: { uNight: kitUniforms.uNight },
    vertexShader: `
    attribute vec4 tone, box;
    varying vec2 vAt; varying vec4 vTone, vBox;
    void main() {
      vAt = uv; vTone = tone; vBox = box;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    }`,
    fragmentShader: `
    uniform float uNight;
    varying vec2 vAt; varying vec4 vTone, vBox;
    void main() {
      vec2 q = abs( vAt ) - vBox.xy;
      float f;
      if ( vBox.w > 0.5 ) {
        vec2 e = clamp( 1.0 + q / vBox.z, 0.0, 1.0 );
        e *= e;
        f = 1.0 - ( 1.0 - e.x ) * ( 1.0 - e.y );
      } else {
        // Starts a little inside the edge, as a real penumbra does.
        vec2 o = max( q + vBox.z * 0.5, 0.0 );
        f = 1.0 - smoothstep( 0.0, 1.5 * vBox.z, length( o ) );
      }
      if ( vTone.a > 1.5 ) f *= uNight;
      else if ( vTone.a > 0.5 ) f *= 1.0 - uNight;
      vec3 k = mix( vec3( 1.0 ), vTone.rgb, f );
      #ifdef TONE_MAPPING
        k = pow( k, vec3( 0.4545 ) );
      #endif
      gl_FragColor = vec4( max( k - 1.0, 0.0 ), min( 1.0, min( k.r, min( k.g, k.b ) ) ) );
    }`,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6,
  })
}

export const NOISE = `
  float lHash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
  float lNoise( vec2 p ) {
    vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
    return mix( mix( lHash( i ), lHash( i + vec2( 1, 0 ) ), f.x ), mix( lHash( i + vec2( 0, 1 ) ), lHash( i + vec2( 1, 1 ) ), f.x ), f.y );
  }`

/** A gym mirror: follows the reflected ray to the room's own walls, floor and ceiling lights. */
function mirror(): THREE.Material {
  return new THREE.ShaderMaterial({
    uniforms: { uNight: kitUniforms.uNight, uSkyLow: kitUniforms.uSkyLow },
    vertexShader: `
    varying vec3 vW, vN;
    void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vN = mat3( modelMatrix ) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
    uniform float uNight; uniform vec3 uSkyLow;
    varying vec3 vW, vN;
    ${NOISE}
    // Gymnasium, src/world/rooms.ts.
    const vec3 LO = vec3( 64.6, 5.15, -54.7 ), HI = vec3( 83.0, 9.2, -41.0 );
    void main() {
      vec3 rd = reflect( normalize( vW - cameraPosition ), normalize( vN ) );
      vec3 a = ( LO - vW ) / rd, b = ( HI - vW ) / rd, hi = max( a, b );
      float t = min( hi.x, min( hi.y, hi.z ) );
      vec3 p = vW + rd * t, c;
      if ( t == hi.y ) {
        vec2 f = fract( p.xz / vec2( 3.0, 2.4 ) );
        c = rd.y < 0.0 ? vec3( 0.2, 0.28, 0.27 ) * ( 0.8 + 0.25 * lNoise( p.xz * 3.0 ) ) : mix( vec3( 0.5, 0.5, 0.48 ), vec3( 1.5, 1.45, 1.3 ), step( 0.3, f.x ) * step( f.x, 0.7 ) * step( 0.45, f.y ) * step( f.y, 0.55 ) );
      } else {
        float s = t == hi.x ? p.z : p.x, y = p.y - LO.y;
        c = vec3( 0.55, 0.53, 0.49 );
        if ( y > 2.5 && y < 3.3 ) c = mix( vec3( 0.42, 0.02, 0.05 ), mix( vec3( 0.55, 0.38, 0.22 ), vec3( 0.16, 0.02, 0.05 ), step( 0.6, fract( s * 0.31 ) ) ), step( 0.35, fract( s * 0.31 ) ) );
        float win = step( 0.3, fract( s / 3.4 ) ) * step( fract( s / 3.4 ), 0.62 ) * step( 0.5, y ) * step( y, 2.4 );
        c = mix( c, uSkyLow * 0.8 + 0.02, win * step( t, 1e3 ) );
        // Uprights, bars and seats of the machines across the room, softened by distance.
        float cell = floor( s * 0.62 ), u = fract( s * 0.62 ), tall = 0.9 + 1.2 * lHash( vec2( cell, 3.0 ) );
        float post = step( abs( abs( u - 0.5 ) - 0.27 ), 0.025 ) * step( y, tall ) + step( abs( y - tall ), 0.03 ) * step( abs( u - 0.5 ), 0.29 );
        float seat = step( abs( u - 0.5 ), 0.2 ) * step( abs( y - 0.45 ), 0.06 );
        c = mix( c, vec3( 0.03 ), min( post, 1.0 ) * 0.75 );
        c = mix( c, vec3( 0.28, 0.01, 0.03 ), seat * 0.75 );
      }
      gl_FragColor = vec4( c * 0.86 + vec3( 0.0, 0.004, 0.004 ), 1.0 );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
}

const MAKE: Record<Layer, () => THREE.Material> = { art, shade, mirror }
const made = new Map<Layer, THREE.Material>()
/** Shared by every interior here; never disposed, like the kit's own. */
export function layerMaterial(layer: Layer): THREE.Material {
  let m = made.get(layer)
  if (!m) made.set(layer, (m = MAKE[layer]()))
  return m
}

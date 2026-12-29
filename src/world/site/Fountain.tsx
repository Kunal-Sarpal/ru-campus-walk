import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { kitUniforms, rng, useKitClock } from '../../kit'
import { FOUNTAIN } from './structures'

const DROPS = 190
const HEIGHT = 1.35
const GRAVITY = 9.8

/** Foam thrown up by the five nozzles. Every drop is a small card that faces the camera and flies on the GPU. */
function makeJets(): THREE.Mesh {
  const pos: number[] = [], seed: number[] = [], corner: number[] = [], nor: number[] = [], idx: number[] = [], r = rng(5)
  const speed = Math.sqrt(2 * GRAVITY * HEIGHT)
  for (const x of FOUNTAIN.jets) for (let i = 0; i < DROPS; i++) {
    const a = r() * Math.PI * 2, out = 0.04 + r() ** 2 * 0.3, up = speed * (0.62 + r() * 0.4), base = pos.length / 3, phase = r()
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      pos.push(x, 0.44, -1.15)
      nor.push(0, 1, 0)
      corner.push(cx, cy, 0.035 + r() * 0.03)
      seed.push(Math.cos(a) * out, up, Math.sin(a) * out, phase)
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('aCorner', new THREE.Float32BufferAttribute(corner, 3))
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 4))
  g.setIndex(idx)
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, -1.1), 6)

  const m = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, depthWrite: false })
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = kitUniforms.uTime
    s.uniforms.uNight = kitUniforms.uNight
    s.vertexShader = `attribute vec3 aCorner; attribute vec4 aSeed; uniform float uTime; varying vec3 vDrop;\n${s.vertexShader}`.replace('#include <project_vertex>', `
      float flight = 2.0 * aSeed.y / ${GRAVITY.toFixed(1)};
      float t = fract( uTime / flight + aSeed.w );
      float s = t * flight;
      transformed += vec3( aSeed.x * s * 1.5, aSeed.y * s - ${(GRAVITY / 2).toFixed(2)} * s * s, aSeed.z * s * 1.5 );
      vDrop = vec3( aCorner.xy, t );
      vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );
      mvPosition.xy += aCorner.xy * aCorner.z * ( 0.8 + 1.7 * t );
      gl_Position = projectionMatrix * mvPosition;`)
    s.fragmentShader = `uniform float uNight; varying vec3 vDrop;\n${s.fragmentShader}`.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3( 0.75, 0.85, 1.0 ) * uNight * 0.4;').replace('#include <map_fragment>', `
      diffuseColor.a = smoothstep( 1.0, 0.25, length( vDrop.xy ) ) * mix( 0.75, 0.3, vDrop.z );`)
  }
  m.customProgramCacheKey = () => 'site-jets'
  const mesh = new THREE.Mesh(g, m)
  mesh.name = 'fountain jets'
  mesh.renderOrder = 3
  return mesh
}

export function Fountain() {
  useKitClock()
  const jets = useMemo(makeJets, [])
  useEffect(() => () => {
    jets.geometry.dispose()
    ;(jets.material as THREE.Material).dispose()
  }, [jets])
  return <primitive object={jets} position={FOUNTAIN.at} rotation={[0, FOUNTAIN.ry, 0]} dispose={null} />
}

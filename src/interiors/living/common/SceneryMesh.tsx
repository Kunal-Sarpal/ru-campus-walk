import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { BatchMesh, useKitClock } from '../../../kit'
import { layerMaterial } from './materials'
import { Scenery } from './scenery'

/** Shows a Scenery: the kit's meshes and colliders, then one mesh per extra layer. The shell outside casts the shadows. */
export function SceneryMesh({ scenery }: { scenery: Scenery }) {
  useKitClock()
  const meshes = useMemo(() => scenery.layers.map((layer) => {
    const m = new THREE.Mesh(scenery.layerGeometry(layer), layerMaterial(layer))
    m.name = `living:${layer}`
    m.matrixAutoUpdate = false
    m.receiveShadow = layer === 'art'
    // Soft shadows go straight on the opaque things they darken, before glass and water.
    if (layer === 'shade') m.renderOrder = -1
    return m
  }), [scenery])
  useEffect(() => () => meshes.forEach((m) => m.geometry.dispose()), [meshes])
  return (
    <>
      <BatchMesh batch={scenery} castShadow={false} />
      <group dispose={null}>{meshes.map((m) => <primitive key={m.uuid} object={m} />)}</group>
    </>
  )
}

/** Drawn only while the camera's height is in range; what is inside stays solid either way. */
export function Storey({ from = -Infinity, to = Infinity, children }: { from?: number; to?: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    if (g.current) g.current.visible = camera.position.y > from && camera.position.y < to
  })
  return <group ref={g}>{children}</group>
}

export function useScenery(build: (s: Scenery) => void): Scenery {
  return useMemo(() => {
    const s = new Scenery()
    build(s)
    return s
  }, [build])
}

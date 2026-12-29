import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { kitUniforms } from '../../kit'
import { ATLAS, paintAtlas, panelGeometry } from './murals'

/** The murals, directory boards and door signs: one mesh, softly lit after dark. */
export function Art() {
  const mesh = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = ATLAS
    const g = canvas.getContext('2d')
    if (g) paintAtlas(g)
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    const material = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffe2bd', emissiveIntensity: 0, roughness: 0.75 })
    const m = new THREE.Mesh(panelGeometry(), material)
    m.name = 'academic-art'
    m.receiveShadow = true
    m.matrixAutoUpdate = false
    return m
  }, [])
  useEffect(() => () => {
    mesh.geometry.dispose()
    mesh.material.map?.dispose()
    mesh.material.dispose()
  }, [mesh])
  useFrame(() => {
    mesh.material.emissiveIntensity = 0.32 * kitUniforms.uNight.value
  })
  return <primitive object={mesh} dispose={null} />
}

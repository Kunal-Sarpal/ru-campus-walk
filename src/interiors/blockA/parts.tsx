import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BatchMesh } from '../../kit'
import { registerInteractable, sitAt, useInteractable } from '../../player'
import type { P3 } from '../../types'
import { BLOCK_A } from '../../world/buildings'
import { inView } from '../../world/inView'
import { useLift } from '../../world/lift'
import type { InView } from '../../world/nearInteriors'
import { Shade } from '../Shade'
import { LIFT, LIFT_STOPS } from './core'
import { softMaterial, type Soft } from './soft'
import { Y, type Space } from './space'
import type { Sheet } from './sheet'
import { viewMaterial } from './view'

function SheetMesh({ sheet, lit = false }: { sheet: Sheet; lit?: boolean }) {
  const { geometry, material } = useMemo(() => {
    const map = sheet.texture()
    return {
      geometry: sheet.geometry(),
      material: lit ? new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.15, 1.15, 1.15) }) : new THREE.MeshStandardMaterial({ map, roughness: 0.7, alphaTest: 0.5 }),
    }
  }, [sheet, lit])
  useEffect(() => () => {
    geometry.dispose()
    material.map?.dispose()
    material.dispose()
  }, [geometry, material])
  return <mesh geometry={geometry} material={material} receiveShadow={!lit} matrixAutoUpdate={false} />
}

function Flat({ make, material, order = 0 }: { make: () => THREE.BufferGeometry; material: THREE.Material; order?: number }) {
  const geometry = useMemo(make, [make])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} material={material} matrixAutoUpdate={false} renderOrder={order} dispose={null} />
}

let front: THREE.Material | undefined
/** Only the panes that face the eye, so nothing is lifted twice. */
const frontMaterial = () => {
  if (!front) {
    front = softMaterial().clone()
    ;(front as THREE.ShaderMaterial).uniforms = softMaterial().uniforms
    front.side = THREE.FrontSide
  }
  return front
}
/** Lit panes on their own, outside a Space. */
export function SoftMesh({ soft }: { soft: Soft }) {
  const make = useMemo(() => () => soft.geometry(), [soft])
  return <Flat make={make} material={frontMaterial()} order={-1} />
}

/** Everything a Space holds: kit meshes and colliders, signs, screens, shade and window views. */
export function SpaceMesh({ space, castShadow = false }: { space: Space; castShadow?: boolean }) {
  const make = useMemo(() => ({ soft: () => space.soft.geometry(), view: () => space.view.geometry() }), [space])
  return (
    <>
      <BatchMesh batch={space.b} castShadow={castShadow} />
      {!space.signs.empty && <SheetMesh sheet={space.signs} />}
      {!space.lit.empty && <SheetMesh sheet={space.lit} lit />}
      {!space.view.empty && <Flat make={make.view} material={viewMaterial()} />}
      {space.shade.points.length > 0 && <Shade points={space.shade.points} />}
      {/* Before glass and other see-through things, which would otherwise be shaded twice. */}
      {!space.soft.empty && <Flat make={make.soft} material={softMaterial()} order={-1} />}
    </>
  )
}

const { rect } = BLOCK_A
export type Seen = (x: number, y: number, z: number, inside: boolean, view: InView) => boolean
/** Skips drawing whole floors that solid slabs hide from the eye. Colliders stay. */
export function Shown({ when, children }: { when: Seen; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    const { x, y, z } = camera.position
    if (ref.current) ref.current.visible = when(x, y, z, x > rect.x0 && x < rect.x1 && z > rect.z0 && z < rect.z1, inView(camera))
  })
  return <group ref={ref}>{children}</group>
}

/** The lift at one level. Every part registers the full list, so the menu works whichever loads first. */
export function LiftCall({ level }: { level: number }) {
  useEffect(() => useLift.getState().register(BLOCK_A.id, LIFT_STOPS), [])
  useInteractable({
    id: `block-a-lift-${level}`, position: [LIFT.x + 0.5, Y(level) + 0.9, LIFT.z], radius: 1.7, label: 'Call the lift',
    onInteract: () => useLift.getState().show(BLOCK_A.id),
  })
  return null
}

export interface SeatSpot { p: P3; r: number; label?: string }
/** Seats the player can use. `p` is the centre of the seat surface, `r` the way the sitter faces. Keep `seats` stable. */
export function Seats({ id, seats, radius = 0.75 }: { id: string; seats: readonly SeatSpot[]; radius?: number }) {
  useEffect(() => {
    const undo = seats.map(({ p, r, label }, i) => registerInteractable({ id: `${id}-${i}`, position: [p[0], p[1] + 0.4, p[2]], radius, label: label ?? 'Sit down', onInteract: () => sitAt(p, r) }))
    return () => undo.forEach((f) => f())
  }, [id, seats, radius])
  return null
}

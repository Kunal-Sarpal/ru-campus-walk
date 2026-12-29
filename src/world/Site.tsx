import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { BatchMesh, Flagpole, Props } from '../kit'
import { Bicycle, sitAt, useInteractable } from '../player'
import { Later } from './Later'
import { buildSite } from './site/build'
import { COURT_Y, FLAG_COURT } from './site/data'
import { Fountain } from './site/Fountain'
import { Ground } from './site/Ground'
import { Horizon } from './site/Horizon'
import { netMaterial, type Nets } from './site/nets'
import { cars } from './site/parking'
import { BICYCLES, farTrees, lamps, plants } from './site/planting'
import { Plants } from './site/Plants'
import { Signs } from './site/Signs'
import { SEATS, type Seat } from './site/structures'

function SeatSpot({ seat }: { seat: Seat }) {
  useInteractable({ id: `site:${seat.id}`, position: seat.p, radius: 1.5, label: 'Sit on the bench', onInteract: () => sitAt(seat.p, seat.heading) })
  return null
}

function NetMesh({ nets }: { nets: Nets }) {
  const mesh = useMemo(() => {
    const m = new THREE.Mesh(nets.toGeometry(), netMaterial() as THREE.MeshLambertMaterial)
    m.name = 'nets'
    m.renderOrder = 2
    m.matrixAutoUpdate = false
    return m
  }, [nets])
  useEffect(() => () => {
    mesh.geometry.dispose()
    mesh.material.map?.dispose()
    mesh.material.dispose()
  }, [mesh])
  return <primitive object={mesh} dispose={null} />
}

/** Draws what stands behind walls and hedges, or is only a few pixels tall from afar, while the camera is near enough. */
function Near({ x, z, within, children }: { x: number; z: number; within: number; children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ camera }) => { if (group.current) group.current.visible = Math.hypot(camera.position.x - x, camera.position.z - z) < within })
  return <group ref={group}>{children}</group>
}

/**
 * The campus grounds: everything outdoors that is not one of the main buildings, and the country around it.
 * World coordinates throughout; the ground is y = 0, the paved court between the academic blocks 0.14 m higher.
 */
function Grounds() {
  const { campus, beyond, nets } = useMemo(buildSite, [])
  return (
    <>
      <Later><BatchMesh batch={campus} /></Later>
      <Later><BatchMesh batch={beyond} castShadow={false} /></Later>
      <Later><NetMesh nets={nets} /></Later>
    </>
  )
}
export default function Site() {
  const items = useMemo(() => ({ plants: plants(), far: farTrees(), lamps: lamps(), cars: cars() }), [])
  return (
    <group name="site">
      <Later><Ground /></Later>
      <Later><Grounds /></Later>
      <Later><Horizon /></Later>
      <Later><Signs /></Later>
      <Later><Near x={37.8} z={150.3} within={170}><Fountain /></Near></Later>
      <Later><Plants items={items.plants} /></Later>
      <Later><Plants items={items.far} cell={[700, 900]} shadows={false} collide={false} distant /></Later>
      <Later>
        <Props kind="lampPost" items={items.lamps} />
        <Near x={71} z={227} within={210}><Props kind="car" items={items.cars} castShadow={false} /></Near>
        <Flagpole position={[FLAG_COURT[0], COURT_Y, FLAG_COURT[1]]} height={20} />
        {SEATS.map((s) => <SeatSpot key={s.id} seat={s} />)}
        {BICYCLES.map((b) => <Bicycle key={b.id} id={`site:${b.id}`} position={b.p} heading={b.heading} color={b.color} />)}
      </Later>
    </group>
  )
}

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Props } from '../../kit'
import { env } from '../../env'
import { BLOCK_A } from '../../world/buildings'
import { useZone } from '../../stage'
import { messSeen, receptionSeen } from '../../world/nearInteriors'
import { Y } from './space'
import { CLOCKS, buildGround, eveningGlow } from './buildGround'
import { LiftCall, Seats, Shown, SoftMesh, SpaceMesh } from './parts'

const RECESS = BLOCK_A.voids.find((v) => v.id === 'mess-recess')!
const hand = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.42, 0)
const black = new THREE.MeshBasicMaterial({ color: '#1b1e21' })
const wall = new THREE.Quaternion(), turn = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3(), m = new THREE.Matrix4()
const UP = new THREE.Vector3(0, 1, 0), OUT = new THREE.Vector3(0, 0, 1)

/** Hour and minute hands of the wall clocks, which keep the game's time. */
function ClockHands() {
  const ref = useRef<THREE.InstancedMesh>(null), shown = useRef(-1)
  useFrame(() => {
    const minute = Math.floor(env.hour * 60)
    if (!ref.current || minute === shown.current) return
    shown.current = minute
    for (let i = 0; i < CLOCKS.length; i++) {
      const c = CLOCKS[i]
      wall.setFromAxisAngle(UP, c.ry)
      for (let k = 0; k < 2; k++) {
        turn.setFromAxisAngle(OUT, (-minute / (k ? 60 : 720)) * Math.PI * 2).premultiply(wall)
        size.set(c.r * (k ? 0.07 : 0.11), c.r * (k ? 0.8 : 0.52), 0.006)
        ref.current.setMatrixAt(i * 2 + k, m.compose(at.set(...c.p), turn, size))
      }
    }
    ref.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[hand, black, CLOCKS.length * 2]} frustumCulled={false} dispose={null} />
}

/** Rooms south of the mess end below level 1's floor; the mess itself rises through both storeys. */
const below = (y: number, z: number) => y < (z > 100 ? Y(1) + 0.6 : 8.2)

/** Block A, level 0: reception, the way to the mess, the mess with its mezzanine, and the stair foot. */
export default function Ground() {
  const plan = useMemo(buildGround, []), glow = useMemo(eveningGlow, [])
  useZone({ min: [-59.7, 0, 78.3], max: [-32.8, 7.8, 100], surface: 'stone' })
  useZone({ min: [-59.7, 0, 100], max: [-38.8, Y(1) - 0.15, 134.8], surface: 'stone' })
  // The mess door's bay is set back into the building but lies in the open air.
  useZone({ min: [RECESS.x0, 0, RECESS.z0], max: [RECESS.x1, 7.8, RECESS.z1], surface: 'stone', indoor: false })
  const { chairs, tables, fans, seats } = plan.furniture
  return (
    <>
      <Shown when={(x, y, z, inside, view) => (inside ? below(y, z) : messSeen(x, y, z, view))}>
        <SpaceMesh space={plan.mess} castShadow />
        <Props kind="messChair" items={chairs} />
        <Props kind="messTable" items={tables} />
        <Props kind="ceilingFan" items={fans} castShadow={false} />
      </Shown>
      <Shown when={(x, y, z, inside, view) => (inside ? below(y, z) : receptionSeen(x, y, z, view) || Math.hypot(x + 34, z - 96) < 16)}>
        <SpaceMesh space={plan.rooms} />
        <ClockHands />
      </Shown>
      <Shown when={(_x, y, z, inside) => inside && z > 98 && y < Y(2) + 4}>
        <SpaceMesh space={plan.coreSpace} />
      </Shown>
      <Shown when={(_x, _y, _z, inside) => !inside}>
        <SoftMesh soft={glow} />
      </Shown>
      <Seats id="mess-seat" seats={seats} />
      <Seats id="lobby-seat" seats={plan.seats} radius={0.95} />
      <LiftCall level={0} />
    </>
  )
}

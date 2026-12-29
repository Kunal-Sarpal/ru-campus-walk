import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Batch, BatchMesh, Door, doorFrame, type DoorProps } from '../../kit'
import { WALL, type Building, type DoorSpec } from '../buildings'
import { wallHeading } from './build'

/** Middle of the doorway inside the wall's thickness, and the heading that faces out. */
function place(d: DoorSpec): Pick<DoorProps, 'p' | 'ry'> {
  const ry = wallHeading(d.side), k = WALL / 2
  return { p: [d.p[0] - Math.sin(ry) * k, d.p[1], d.p[2] - Math.cos(ry) * k], ry }
}

/** Adds the frame and, for a wide door, nothing else: the leaves are live. */
export function frameDoors(b: Batch, h: Building): void {
  for (const d of h.doors) {
    const { p, ry } = place(d)
    b.at(p, ry!, () => doorFrame(b, [0, 0, 0], d.width, d.height, WALL, '#30353a'))
  }
}

/** Double metal doors with small panes, on hinges, instead of sliding glass. */
const METAL: ReadonlySet<string> = new Set(['podium-west']), IRON = '#2d3238'
const NEAR = 40
const eye = new THREE.Vector3()

/** A sliding glass door up close, or a pair of metal ones. From afar, where nobody could tell, one pane in a single draw call. */
export function Entrance({ door }: { door: DoorSpec }) {
  const { p, ry } = place(door), metal = METAL.has(door.id), [near, setNear] = useState(false), wait = useRef(0)
  const [far] = useState(() => {
    const b = new Batch()
    if (metal) b.pane('paint', [0, door.height / 2, -0.05], door.width - 0.1, door.height - 0.05, { color: IRON })
    else b.pane('glass', [0, door.height / 2, -0.05], door.width - 0.1, door.height - 0.05, { color: '#8fa2a4' })
    return b
  })
  useFrame(({ camera }, dt) => {
    if ((wait.current -= dt) > 0) return
    wait.current = 0.4
    const d = camera.position.distanceTo(eye.set(p[0], p[1], p[2]))
    // A few metres of slack, so standing on the line does not flicker.
    if (near ? d > NEAR + 6 : d < NEAR) setNear(!near)
  })
  return near
    ? <Door p={p} ry={ry} width={door.width - 0.1} height={door.height - 0.05} color={metal ? IRON : '#30353a'} look={metal ? 'steel' : 'glass'} motion={metal ? 'swing' : 'slide'} />
    : <group position={p} rotation={[0, ry!, 0]}><BatchMesh batch={far} collide={false} keep /></group>
}

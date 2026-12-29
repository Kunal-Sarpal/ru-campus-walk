import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import type { Camera, Group } from 'three'
import { registerInteractable, sitAt } from '../../player'
import { useZone } from '../../stage'
import { SceneryMesh, useScenery } from './common/SceneryMesh'
import { Chairs, type ChairItem } from './dining/Chairs'
import { buildHall } from './dining/hall'
import { buildNorth } from './dining/north'
import { BENCH, BENCHES, CHAIRS, HALL, NORTH, NORTH_CEILING, SOFFIT, STACKS, WAY, Y } from './dining/plan'

const YELLOW = '#f0c418', RED = '#cb2036', ORANGE = '#f07a1e'
const SEAT = 0.45

const drawn = (cam: Camera, north: boolean) => (north ? cam.position.z < 12 : cam.position.z > 5 || cam.position.x > HALL.x1)
/** Only one of the two halls can be seen from most places; a solid wall and a closed stretch lie between them. */
function Part({ north = false, children }: { north?: boolean; children: ReactNode }) {
  const g = useRef<Group>(null)
  useFrame(({ camera }) => { if (g.current) g.current.visible = drawn(camera, north) })
  return <group ref={g}>{children}</group>
}

/** The podium's inside: the dining hall with its coloured ceiling, and the bare hall that leads to the west road. */
export default function PushpaDevi() {
  const hall = useScenery(buildHall), north = useScenery(buildNorth)
  const chairs = useMemo<ChairItem[]>(() => [
    // Yellow and red mixed, one in ten orange; booths have red ones.
    ...CHAIRS.map(({ p, r }, i) => {
      const k = (i * 7919) % 101, turn = (((i * 7) % 5) - 2) * 0.035
      return { p: [p[0], p[1], p[2] + (((i * 13) % 7) - 3) * 0.012] as ChairItem['p'], r: r + turn, color: Math.abs(r) === Math.PI / 2 ? RED : k % 10 === 4 ? ORANGE : k % 2 ? YELLOW : RED }
    }),
    ...STACKS.flatMap(([x, y, z], k) => Array.from({ length: 6 }, (_, i): ChairItem => ({ p: [x, y + i * 0.075, z - i * 0.012], r: 0, color: k === 1 ? RED : YELLOW }))),
  ], [])
  useZone({ min: [HALL.x0, 0, HALL.z0], max: [HALL.x1, SOFFIT, HALL.z1] })
  useZone({ min: [NORTH.x0, 0, NORTH.z0], max: [NORTH.x1, NORTH_CEILING, NORTH.z1] })
  useZone({ min: [WAY.x0, 0, WAY.z0], max: [WAY.x1, Y + 2.7, WAY.z1] })
  useEffect(() => {
    const sit = (id: string, { p, r }: { p: ChairItem['p']; r: number }, label: string, h: number) => registerInteractable({
      id, position: p, radius: 1.1, label, onInteract: () => sitAt([p[0], p[1] + h, p[2]], r),
    })
    const off = [
      ...CHAIRS.map((c, i) => sit(`pushpa-devi-seat-${i}`, c, 'Sit and eat', SEAT)),
      ...BENCHES.map((c, i) => sit(`pushpa-devi-booth-${i}`, c, 'Sit in the booth', BENCH.seat)),
    ]
    return () => off.forEach((f) => f())
  }, [])
  return (
    <>
      <Part>
        <SceneryMesh scenery={hall} />
        <Chairs items={chairs} />
      </Part>
      <Part north><SceneryMesh scenery={north} /></Part>
    </>
  )
}

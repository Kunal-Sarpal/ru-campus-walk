import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { Batch, BatchMesh, skipFine, useKitClock } from '../kit'
import { useZone } from '../stage'
import { useGame } from '../state/store'
import { Art } from './academic/Art'
import { Doors } from './academic/Doors'
import { panelBacks } from './academic/murals'
import { blockA } from './academic/blockA'
import { blockB } from './academic/blockB'
import { blockC } from './academic/blockC'
import { bridges } from './academic/bridges'
import { BLOCK_A, BLOCK_B, BLOCK_C, floorY, type Box2, type Building } from './buildings'
import { away } from './nearInteriors'

const ALL: Box2 = { x0: BLOCK_A.rect.x0, x1: BLOCK_B.rect.x1, z0: BLOCK_A.rect.z0, z1: BLOCK_B.rect.z1 }
/** Sliding glass doors. The rest are an open way, the auditorium's wood doors and a pair that stays shut, all part of the shell. */
const FIXED = new Set(['b-terrace-way', 'b-auditorium-passage'])
const DOORS = [...BLOCK_A.doors, ...BLOCK_B.doors, ...BLOCK_C.doors].filter((d) => !d.shut && !FIXED.has(d.id))

/** Under these roofs it is dry when it rains. In fair weather they keep the open air, so nothing changes at their edge. */
function Shelter({ b, id }: { b: Building; id: string }) {
  const v = b.voids.find((x) => x.id === id)!
  const rain = useGame((s) => s.weather === 'rain')
  useZone({ min: [v.x0, floorY(b, v.levels[0]) - 0.1, v.z0], max: [v.x1, floorY(b, v.levels[v.levels.length - 1] + 1) - 0.4, v.z1], indoor: rain })
  return null
}

/** Door handles, planter soil, bay lines and pools of lamplight: a few pixels at most once the shell counts as far. */
const SMALL = new Set(['chrome', 'timber', 'lampPool', 'earth', 'line', 'door-chrome', 'door-clearGlass'])

/** Shells of Blocks A, B and C with every bridge, the undercroft, the covered passage, the open library terrace and the terrace garden. */
export default function Academic() {
  useKitClock()
  const batch = useMemo(() => {
    const b = new Batch()
    blockA(b)
    blockB(b)
    blockC(b)
    bridges(b)
    panelBacks(b)
    return b
  }, [])
  const shell = useRef<Group>(null)
  useFrame(({ camera }) => {
    const g = shell.current, far = away(ALL, camera.position.x, camera.position.z) > 105
    if (!g || g.userData.far === far) return
    g.userData.far = far
    skipFine(g, far)
    g.traverse((o) => { if (SMALL.has(o.name)) o.visible = !far })
  })
  return (
    <>
      <group ref={shell}>
        <BatchMesh batch={batch} />
        <Doors doors={DOORS} />
      </group>
      <Art />
      <Shelter b={BLOCK_A} id="undercroft" />
      <Shelter b={BLOCK_B} id="passage" />
    </>
  )
}

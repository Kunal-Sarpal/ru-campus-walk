import { useMemo } from 'react'
import { useZone } from '../../stage'
import { PASSAGES, roomById } from '../../world/rooms'
import { buildFirst } from './firstBuild'
import { LiftCall, Seats, Shown, SpaceMesh, type Seen } from './parts'
import { Y } from './space'

const LO = Y(1) - 0.1, HI = Y(2) - 0.25
const G = roomById('a1-gallery'), W = roomById('a-corridor'), T = roomById('red-classroom')
const HALL = PASSAGES.find((p) => p.id === 'a1-corridor')!
/** Everything west of the balustrade; the undercroft in front of it is outdoors. */
const OPEN = G.x1 + 0.2
/** On this level, or on the stairs within sight of it. */
const here = (x: number, y: number, z: number, inside: boolean) => inside && x < OPEN && z > 99.9 && y > LO - 0.8 && y < HI + 0.3

const onFloor: Seen = (x, y, z, inside) => !inside || x >= OPEN || here(x, y, z, inside)

/** Block A, level 1: the open gallery, the Wall of Failures, the lift lobby and A 103. */
export default function First() {
  const plan = useMemo(buildFirst, [])
  // One zone for everything the gallery opens onto: a zone's light stops at its edge, so the corridors would look dark from it.
  useZone({ min: [-59.7, LO, W.z0], max: [G.x1, HI, HALL.z1], surface: 'stone' })
  useZone({ min: [T.x0, LO, T.z0], max: [T.x1, HI, T.z1], surface: 'stone' })
  return (
    <>
      <Shown when={onFloor}>
        <SpaceMesh space={plan.floor} />
      </Shown>
      <Shown when={here}>
        <SpaceMesh space={plan.theatre} />
      </Shown>
      <Shown when={(x, y, z, inside) => inside && x < OPEN && z > 99.9 && y > 0 && y < Y(2) + 4}>
        <SpaceMesh space={plan.coreSpace} />
      </Shown>
      <Seats id="gallery-seat" seats={plan.seats} />
      <Seats id="a103-seat" seats={plan.deskSeats} radius={0.7} />
      <LiftCall level={1} />
    </>
  )
}

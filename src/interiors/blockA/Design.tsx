import { useMemo } from 'react'
import { Props } from '../../kit'
import { useZone } from '../../stage'
import { SUNK, roomById } from '../../world/rooms'
import { LiftCall, Seats, Shown, SpaceMesh, type Seen } from './parts'
import { Y } from './space'
import { NORTH, SOUTH, buildDesign } from './studios'

const hall = roomById(SUNK.room), DEEP = Y(3) - SUNK.depth - SUNK.slab
/** Down among the front rows of the lecture theatre, whose floor sinks into this storey. */
const inHall = (x: number, y: number, z: number) => x > hall.x0 && z > hall.z0 && z < SUNK.top && y > DEEP
/** On the floor itself, or close enough outside to look in through the bridge door. */
const near: Seen = (x, y, z, inside) => (inside ? z > 98 && y > 7.6 && y < 11.8 && !inHall(x, y, z) : y > 5 && y < 14 && Math.hypot(x + 32.5, z - 130) < 40)

/** Block A, level 2: the design floor in the order you meet it from the bridge, with its open studios. */
export default function Design() {
  const plan = useMemo(buildDesign, [])
  // One zone for the whole floor: the front of the lecture theatre above lies inside the media lab's height.
  useZone({ min: [-59.7, Y(2) - 0.1, NORTH], max: [-32.8, Y(3) - 0.2, SOUTH], surface: 'stone' })
  return (
    <>
      <Shown when={near}>
        <SpaceMesh space={plan.space} />
        <Props kind="wheeledChair" items={plan.chairs} castShadow={false} />
        <Props kind="shellChair" items={plan.stools} castShadow={false} />
      </Shown>
      <Shown when={(_x, y, z, inside) => inside && z > 98 && y > Y(2) - 5 && y < Y(2) + 8}>
        <SpaceMesh space={plan.coreSpace} />
      </Shown>
      <Seats id="design-seat" seats={plan.seats} />
      <LiftCall level={2} />
    </>
  )
}

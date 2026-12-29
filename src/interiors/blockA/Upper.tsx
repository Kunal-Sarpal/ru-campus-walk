import { useMemo } from 'react'
import { Props } from '../../kit'
import { useZone } from '../../stage'
import { SUNK, roomById, type Room } from '../../world/rooms'
import { LiftCall, Seats, Shown, SpaceMesh, type Seen } from './parts'
import { Y } from './space'
import { N3, N4, N5, S, buildUpper } from './buildUpper'

const hall = roomById(SUNK.room)
/** On a level itself. Slabs hide it from everywhere else. */
const on = (level: number, below = 0.3, above = 3.8): Seen => (_x, y, z, inside) => inside && z > 98 && y > Y(level) - below && y < Y(level) + above
/** Level 4 also shows through the garden door, from the terrace and from its own north corridor. */
const four: Seen = (_x, y, _z, inside) => inside && y > Y(4) - 0.3 && y < Y(4) + 3.8
/** The stairs join the levels, so each core is seen from the one above and the one below. */
const nearCore = (level: number) => on(level, 5, 8)
/** The floor of A 314 lies up to 1.2 below its level. */
const three = on(3, SUNK.depth + 0.3)

const Carpet = ({ room, drop = 0.1 }: { room: Room; drop?: number }) => {
  useZone({ min: [room.x0, Y(room.level) - drop, room.z0], max: [room.x1, Y(room.level) + 3.6, room.z1], surface: 'carpet' })
  return null
}
const CARPETS = ['student-lounge', 'data-classroom', 'a-507'].map(roomById)

/** Block A, levels 3 to 5: A 314 and the psychology lab, the Data Science floor, and the classrooms above it. */
export default function Upper() {
  const plan = useMemo(buildUpper, [])
  useZone({ min: [-59.7, Y(3) - 0.1, N3], max: [-32.8, Y(4) - 0.2, S], surface: 'stone' })
  useZone({ min: [-59.7, Y(4) - 0.1, N4 - 0.4], max: [-32.8, Y(5) - 0.2, S], surface: 'stone' })
  useZone({ min: [-59.7, Y(5) - 0.1, N5], max: [-32.8, Y(5) + 3.7, S], surface: 'stone' })
  return (
    <>
      <Carpet room={hall} drop={SUNK.depth + 0.1} />
      {CARPETS.map((r) => <Carpet key={r.id} room={r} />)}
      <Shown when={three}>
        <SpaceMesh space={plan.l3} />
        <Props kind="wheeledChair" items={plan.chairs3} castShadow={false} />
      </Shown>
      <Shown when={four}><SpaceMesh space={plan.l4} /></Shown>
      <Shown when={on(5)}><SpaceMesh space={plan.l5} /></Shown>
      <Shown when={nearCore(3)}><SpaceMesh space={plan.core3} /></Shown>
      <Shown when={nearCore(4)}><SpaceMesh space={plan.core4} /></Shown>
      <Shown when={nearCore(5)}><SpaceMesh space={plan.core5} /></Shown>
      <Seats id="upper-seat" seats={plan.seats} />
      <LiftCall level={3} />
      <LiftCall level={4} />
      <LiftCall level={5} />
    </>
  )
}

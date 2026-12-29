import { useMemo } from 'react'
import { BatchMesh } from '../../kit'
import { useZone } from '../../stage'
import { BLOCK_C } from '../../world/buildings'
import { BLOCK_C_ROOMS as R, blockCAtlas, buildBlockC } from './buildBlockC'
import { LiftDoors } from './CoreB'
import { liftStops } from './core'
import { ArtMesh, DayMesh, Seats } from './pieces'
import { Y } from './shared'
import { CEILING } from './sizes'

const STOPS = liftStops(BLOCK_C, [[0, 'Reception'], [2, 'Bridge to Block B, level 2'], [3, 'Bridge to Block B, level 3']])

/** Block C: reception, lounge, corridor, orange pinboard room, and the galleries that join the bridges to the stairs. */
export default function BlockC() {
  const { batch, art, day, seats } = useMemo(buildBlockC, [])
  useZone({ min: [R.x0, Y[0], R.z0], max: [R.x1, CEILING[3], R.z1] })
  useZone({ min: [R.x0, Y[0], R.z0], max: [R.FRONT, CEILING[0], R.HALL - 0.2], surface: 'carpet' })
  return (
    <>
      <BatchMesh batch={batch} castShadow={false} />
      <DayMesh batch={day} />
      <ArtMesh batch={art} atlas={blockCAtlas} />
      <Seats id="block-c-seat" seats={seats} />
      <LiftDoors building={BLOCK_C} stops={STOPS} />
    </>
  )
}

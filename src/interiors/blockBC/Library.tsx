import { useMemo } from 'react'
import { BatchMesh, Props } from '../../kit'
import { useZone } from '../../stage'
import { CoreB } from './CoreB'
import { LANDING } from './buildLanding'
import { LIBRARY, buildLibrary } from './buildLibrary'
import { libraryAtlas } from './libraryArt'
import { ArtMesh, DayMesh, Seats } from './pieces'
import { Y } from './shared'
import { CEILING } from './sizes'

const { X0, X1, Z0, Z1, EAST, FRONT, NORTH, BESIDE, GLASS } = LIBRARY
const [L2, L3] = [Y[2], Y[3]]

/** Ashok Goel Library, Block B levels 2 and 3, round its oval atrium and hung stair, with the landing it is entered from. */
export default function Library() {
  const { batch, art, day, chairs, shelves, seats } = useMemo(buildLibrary, [])
  useZone({ min: [LANDING.x0, L2, LANDING.z0], max: [LANDING.x1, LANDING.top, LANDING.z1] })
  // The gallery: the part with the stair well, then the strip that goes on to the lift.
  useZone({ min: [X0 - 0.4, L2, Z0], max: [BESIDE - 0.1, L3 - 0.35, NORTH - 0.1] })
  useZone({ min: [BESIDE - 0.1, L2, Z0], max: [EAST + 0.1, L3 - 0.35, FRONT] })
  useZone({ min: [X0, L2, FRONT], max: [EAST + 0.1, L3 - 0.4, GLASS] })
  useZone({ min: [X0, L2, GLASS], max: [X1, CEILING[2], Z1], surface: 'carpet' })
  useZone({ min: [X0, L3 - 0.4, Z0], max: [EAST + 0.1, CEILING[3], 132.3], surface: 'carpet' })
  useZone({ min: [X0, L3 - 0.4, 132.3], max: [X1, CEILING[3], Z1], surface: 'carpet' })
  return (
    <>
      <BatchMesh batch={batch} castShadow={false} />
      <DayMesh batch={day} />
      <ArtMesh batch={art} atlas={libraryAtlas} />
      <Props kind="libraryChair" items={chairs} castShadow={false} />
      <Props kind="libraryShelf" items={shelves} castShadow={false} />
      <Seats id="library-seat" seats={seats} />
      <CoreB />
    </>
  )
}

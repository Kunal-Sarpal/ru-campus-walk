import { useMemo } from 'react'
import { BatchMesh, Props } from '../../kit'
import { useZone } from '../../stage'
import { Shade } from '../Shade'
import { CoreB } from './CoreB'
import { auditoriumAtlas, buildAuditorium } from './buildAuditorium'
import { LOBBY, LOBBY_SEATS } from './buildLobby'
import { CZ, ROOM, STAGE, V, seatSpots } from './auditoriumPlan'
import { ArtMesh, HallCarpet, Seats } from './pieces'
import { WELL } from './redStair'
import { Y } from './shared'
import { CEILING } from './sizes'

const TOP = Y[0] + 7.2
/** The seats face the stage, east. */
const EAST = -Math.PI / 2
const spots = seatSpots(Y[0])
const CHAIRS = spots.map(({ p }) => ({ p, r: EAST }))
const SIT = [...spots.map(({ p }) => ({ p, h: EAST })), ...LOBBY_SEATS]

/** Lobby with the red-barred stair, and the 350-seat auditorium: Block B levels 0 and 1. */
export default function Auditorium() {
  const { batch, carpet, art, shade } = useMemo(buildAuditorium, [])
  useZone({ min: [LOBBY.x0, Y[0], LOBBY.z0], max: [LOBBY.x1 + 0.1, LOBBY.top, LOBBY.z1 + 0.1] })
  useZone({ min: [WELL.x0 - 0.1, Y[1] - 0.35, WELL.z0], max: [WELL.turn, CEILING[1], WELL.z1] })
  useZone({ min: [ROOM.x0, Y[0], ROOM.z0 - 0.1], max: [ROOM.x1, TOP, ROOM.z1], surface: 'carpet' })
  useZone({ min: [V.stage, Y[0] + STAGE - 0.05, CZ - 9.6], max: [ROOM.x1, TOP, CZ + 9.6], surface: 'wood' })
  return (
    <>
      <BatchMesh batch={batch} castShadow={false} />
      <HallCarpet batch={carpet} />
      <ArtMesh batch={art} atlas={auditoriumAtlas} />
      <Props kind="auditoriumSeat" items={CHAIRS} castShadow={false} />
      <Seats id="auditorium-seat" seats={SIT} reach={0.8} />
      <Shade points={shade.points} />
      <CoreB />
    </>
  )
}

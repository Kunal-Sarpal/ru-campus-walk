import { Suspense, lazy } from 'react'
import Game from '../game/Game'
import { setFloorCheck } from '../player'
import type { P3 } from '../types'
import Academic from './Academic'
import { Interiors } from './Interiors'
import { floorReady } from './nearInteriors'
import Residential from './Residential'
import { PLACES } from './rooms'
import Site from './Site'

export { Overlay } from '../game/Overlay'

const gate = PLACES.find((p) => p.id === 'main-gate')!
export const START: { position: P3; heading: number } = { position: gate.spawn, heading: gate.heading }

// Before the first physics step: a visit may resume in a room that has yet to load.
setFloorCheck(floorReady)

/** `window.ru` for poking at the scene. Development only. */
const Probe = import.meta.env.DEV ? lazy(() => import('../dev/probe').then((m) => ({ default: m.DevProbe }))) : null

/** The campus: grounds and shells at once, rooms as the player comes near. */
export default function World() {
  return (
    <>
      <Site />
      <group name="academic"><Academic /></group>
      <group name="residential"><Residential /></group>
      <Interiors />
      <group name="game"><Game /></group>
      {Probe && <Suspense fallback={null}><Probe /></Suspense>}
    </>
  )
}

import { Later } from '../world/Later'
import { Cameras } from './scene/Cameras'
import { Crowd } from './crowd/Crowd'
import { Fest } from './scene/Fest'
import { Finds } from './scene/Finds'
import { Gigs } from './scene/Gigs'
import { Runtime } from './scene/Runtime'
import { SetPieces } from './scene/SetPieces'
import { Throws } from './scene/Throws'

/** Everything the game adds inside the canvas. Pair it with `Overlay` from './Overlay'. */
export default function Game() {
  return (
    <>
      <Runtime />
      <Cameras />
      <Later><Crowd /></Later>
      <Fest />
      <Later><Finds /></Later>
      <Later><SetPieces /></Later>
      <Later><Gigs /></Later>
      <Throws />
    </>
  )
}

import { Cameras } from './scene/Cameras'
import { Crowd } from './crowd/Crowd'
import { Fest } from './scene/Fest'
import { Finds } from './scene/Finds'
import { Runtime } from './scene/Runtime'
import { SetPieces } from './scene/SetPieces'
import { Throws } from './scene/Throws'

/** Everything the game adds inside the canvas. Pair it with `Overlay` from './Overlay'. */
export default function Game() {
  return (
    <>
      <Runtime />
      <Cameras />
      <Crowd />
      <Fest />
      <Finds />
      <SetPieces />
      <Throws />
    </>
  )
}

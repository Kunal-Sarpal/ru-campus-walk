import { useEffect } from 'react'
import { playerPose, teleport } from '../../player'
import DamruFest, { STAGE } from '../../world/site/DamruFest'

/** The fest itself. Someone standing where the stage goes up would be shut inside it, so they step out in front. */
export default function FestGround() {
  useEffect(() => {
    const { x, y, z } = playerPose.position, [sx, , sz] = STAGE.p
    if (playerPose.ready && y < 0.9 && Math.abs(x - sx) < 11.6 && Math.abs(z - sz) < 6) teleport([sx, 0, sz + 8], STAGE.ry)
  }, [])
  return <DamruFest />
}

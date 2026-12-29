import { ARENA, type Side } from '../../../world/buildings'
import { arenaOpenings } from '../../../world/residential/arena'
import { worldAt } from '../../../world/residential/layout'

export interface Pane { a: number; b: number; y0: number; y1: number }
/** The shell's windows in one arena wall, from low to high world coordinate along it. */
export const panesOf = (side: Side): Pane[] => arenaOpenings(side).map((o) => {
  const [p, q] = [worldAt(ARENA, side, o.s0), worldAt(ARENA, side, o.s1)]
  return { a: Math.min(p, q), b: Math.max(p, q), y0: o.y0, y1: o.y1 }
}).sort((p, q) => p.a - q.a)

import { buildRamps } from './ramps'
import { Batch } from '../../kit'
import { buildCourts, buildEdges, siteGround } from './surface'
import { buildGate1, buildGate2 } from './gates'
import { Nets } from './nets'
import { buildHedges } from './planting'
import { buildShells, buildSurroundings } from './shells'
import { buildSignFrames } from './Signs'
import { buildStructures } from './structures'
import { buildTower } from './tower'
import { buildWalls } from './walls'

/** Everything fixed on the grounds: what is inside the wall, what is beyond it, and all netting. */
export function buildSite(): { campus: Batch; beyond: Batch; nets: Nets } {
  const campus = new Batch(), beyond = new Batch(), nets = new Nets()
  buildEdges(campus, siteGround().borders)
  buildCourts(campus)
  buildWalls(campus)
  buildGate2(campus, nets)
  buildTower(campus, nets)
  buildStructures(campus, nets)
  buildRamps(campus)
  buildSignFrames(campus)
  buildHedges(campus)
  buildShells(campus)
  buildSurroundings(beyond)
  buildGate1(beyond)
  return { campus, beyond, nets }
}

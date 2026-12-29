import { PLACES } from '../../world/rooms'
import { TRAVEL } from '../data/places'
import { toMap } from './mapArt'

/** Where a pin sits when its arrival point would crowd a neighbour: on the thing itself. World x and z. */
const PIN: Record<string, readonly [number, number]> = { arena: [92, -34], 'chai-adda': [64, -52], courts: [78, 14] }
export const PINS = PLACES.map((p) => ({ id: p.id, name: p.name, at: toMap(...(PIN[p.id] ?? [p.spawn[0], p.spawn[2]])), stop: TRAVEL.find((t) => t.id === p.id)! }))
/** How far from a pin a tap still means that pin, CSS pixels. */
const REACH = 40
/** The pin nearest to a point, so where pins crowd together each keeps the ground around its own centre. */
export function nearestPin(x: number, y: number, width: number, height: number): string | null {
  let best: string | null = null, least = REACH
  for (const { id, at } of PINS) {
    const d = Math.hypot(at[0] * width - x, at[1] * height - y)
    if (d < least) { least = d; best = id }
  }
  return best
}

import { rng, type PropItem } from '../../kit'
import { PARKING } from './data'

/** Bays: rows of cars nose to nose across the planted strips. `r` turns the car's nose. */
export const PARKING_ROWS: { z: number; r: number }[] = [{ z: 206.2, r: 0 }, { z: 216.6, r: Math.PI }, { z: 223.2, r: 0 }, { z: 233, r: Math.PI }, { z: 240, r: 0 }]
export const BAY = 2.75
export const BAYS = 17
export const bayX = (i: number) => PARKING.x0 + 4.4 + i * BAY

const PAINT = ['#f1f2f2', '#f1f2f2', '#c9ccce', '#8d9296', '#2b2e33', '#7f1d1f', '#22406b', '#d8d2c2']
export function cars(): PropItem[] {
  const r = rng(77), out: PropItem[] = []
  for (const { z, r: ry } of PARKING_ROWS) for (let i = 0; i < BAYS; i++) {
    if (r() > 0.36) continue
    out.push({ p: [bayX(i), 0, z], r: ry + (r() - 0.5) * 0.04, color: PAINT[Math.floor(r() * PAINT.length)] })
  }
  return out
}

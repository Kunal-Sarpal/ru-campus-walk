import { BLOCK_B, floorY } from '../../world/buildings'

/** Underside of the ceiling on each level: slab above on 0 to 2, a hung ceiling under the shell's roof on 3. */
export const CEILING = [0, 1, 2, 3].map((level) => floorY(BLOCK_B, level) + (level === 3 ? 3.5 : BLOCK_B.storey - 0.35))

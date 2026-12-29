import type { P3 } from '../../types'
import { NEEM } from '../../world/site/data'
import { roomById } from '../../world/rooms'

/** The three words are the university's own. The places they hide are the game's. */
export type TokenId = 'jigyasa' | 'chikeersha' | 'ananda'
export interface Token { id: TokenId; name: string; hindi: string; meaning: string; color: string; p: P3; clue: string }
const lib = roomById('library').spawn, design = roomById('design-lobby').spawn
export const TOKENS: readonly Token[] = [
  { id: 'jigyasa', name: 'Jigyasa', hindi: 'जिज्ञासा', meaning: 'Curiosity', color: '#8fae2a', p: [-3.2, lib[1], 131.4], clue: 'Among books, near the hung stair in the library' },
  { id: 'chikeersha', name: 'Chikeersha', hindi: 'चिकीर्षा', meaning: 'The will to do', color: '#e2662a', p: [design[0] - 4.6, design[1], design[2] + 0.4], clue: 'Where things get made, on the design floor in Block A' },
  { id: 'ananda', name: 'Ananda', hindi: 'आनंद', meaning: 'Joy', color: '#e8b93a', p: [NEEM[0] - 1.6, 0, NEEM[1] + 2.6], clue: 'In the shade of the big neem' },
]

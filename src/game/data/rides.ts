import type { P2, P3 } from '../../types'

/** Scooters, ramps and the lap. All invented for the game: none of this stands on the real campus. */
export interface Stand { id: string; p: P3; heading: number; color: string }
export const STANDS: readonly Stand[] = [
  { id: 'scooter:gate', p: [43.6, 0, 172.4], heading: 0, color: '#1f6470' },
  { id: 'scooter:forecourt', p: [44.4, 0, 136], heading: 0, color: '#c3202f' },
  { id: 'scooter:r1', p: [-64.9, 0, 53.6], heading: 0, color: '#e8b93a' },
  { id: 'scooter:arena', p: [58.4, 0, -30], heading: 0, color: '#5a4a7a' },
]
/** `p` is the middle of the ramp and `heading` the way to ride up it. Metres. */
export interface Ramp { id: string; p: P3; heading: number; w: number; len: number; h: number }
const SIZE = { w: 3.2, len: 3.6, h: 0.9 }
export const RAMPS: readonly Ramp[] = [
  { id: 'west', p: [-69.8, 0, 10], heading: Math.PI, ...SIZE },
  { id: 'foot-a', p: [-12, 0, -146], heading: -Math.PI / 2, ...SIZE },
  { id: 'foot-b', p: [22, 0, -120], heading: Math.PI / 2, ...SIZE },
]

export interface Gate { p: P2; r: number }
const line: P2[] = [
  [46.5, 150], [46.5, 95], [48, 80], [53, 62], [53, 0], [53, -14], [50, -19], [-25, -19], [-33, -24.6], [-64.5, -24.6], [-66.6, -10], [-66.6, 20], [-66.6, 60], [-58, 72], [-28, 72], [15, 73], [34, 73],
]
export const LAP = {
  title: 'Samosa Lap',
  hour: 17,
  start: { p: [46.5, 0.1, 150] as P3, heading: 0, scooter: 'scooter:gate' },
  line,
  gates: [
    { p: [46.5, 95], r: 4 }, { p: [53, 62], r: 4 }, { p: [53, 0], r: 4 }, { p: [50, -19], r: 5 }, { p: [10, -19], r: 4 }, { p: [-33, -24.6], r: 4 },
    { p: [-64.5, -24.6], r: 5 }, { p: [-67.5, 22], r: 5 }, { p: [-60, 70], r: 5 }, { p: [-28, 72], r: 4 }, { p: [15, 73], r: 4 }, { p: [34, 73], r: 4 },
  ] as Gate[],
  /** Three hang in the air past the west ramp. */
  samosas: [
    [46.5, 0.9, 125], [46.5, 0.9, 110], [50, 0.9, 74], [53, 0.9, 42], [53, 0.9, 20], [30, 0.9, -19], [-10, 0.9, -19], [-48, 0.9, -24.6], [-66.6, 0.9, -8],
    [-69.8, 1.8, 14], [-69.8, 1.9, 17], [-69.8, 1.7, 20], [-66.6, 0.9, 45], [-44, 0.9, 72], [24, 0.9, 73],
  ] as P3[],
  /** Seconds for gold, silver and bronze, and what each pays. */
  medals: [45, 55, 75] as [number, number, number],
  pay: [60, 40, 25] as [number, number, number],
  consolation: 10,
}

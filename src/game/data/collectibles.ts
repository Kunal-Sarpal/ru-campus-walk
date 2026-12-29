import type { P3 } from '../../types'
import { BASE } from '../../world/buildings'
import { roomById } from '../../world/rooms'
import { groundY } from './places'

/** Clay chai cups outdoors and stone jali tiles indoors: forty in all. */
export interface Collectible { id: string; kind: 'kulhad' | 'tile'; p: P3; where: string }
const cup = (id: string, x: number, z: number, where: string, y = groundY(x, z)): Collectible => ({ id: `kulhad-${id}`, kind: 'kulhad', p: [x, y, z], where })
/** Tiles float just inside each room, a short step from where visitors arrive. */
const tile = (room: string, dx = 0, dz = 0): Collectible => {
  const r = roomById(room)
  return { id: `tile-${room}`, kind: 'tile', p: [r.spawn[0] + dx, r.spawn[1], r.spawn[2] + dz], where: r.name }
}
export const COLLECTIBLES: readonly Collectible[] = [
  cup('gate', 43.6, 171.6, 'Outside Gate 2'), cup('fountain', 37.2, 142.8, 'Behind the fountain hedge line'), cup('flag', -18, 104.4, 'Foot of the court flagpole'), cup('plaza', -62.4, 20, 'West road, behind R1'),
  cup('forest', 41.2, 102.6, 'North tip of the Miyawaki Forest'), cup('canopy', 22, 113.6, 'Beside the steel canopy'), cup('letters', -13.4, 123.8, 'Behind the red letters'), cup('plinth', -29, 120.2, 'Cream stone plinth in the court'),
  cup('bridge', -24.8, 130, 'Under the stone bridge'), cup('south', -26, 156, 'South entry'), cup('gazebo', 24.5, 96.6, 'Thatched gazebo', 0.05), cup('path', 2, 73, 'North path'),
  cup('neem', 26.8, 38.2, 'Neem tree'), cup('benches', 12, 44, 'Stone benches on the lawn'), cup('lawn', -14, 22, 'Volleyball sand on the lawn'), cup('podium', -31.4, 8, 'Walk beside Pushpa Devi'),
  cup('tennis', 77.7, 38.4, 'Between the tennis courts'), cup('hoops', 78, 4.2, 'Between the basketball courts'), cup('volley', 88, 147, 'Volleyball courts'), cup('sand', 81, 76, 'Sandy patch'),
  cup('chai', 65.6, -51.4, 'Chai Adda', BASE), cup('football', 5, -133, 'Football centre spot'), cup('goal', -33.4, -127, 'By the west goal'), cup('newfront', -40, -78, 'Outside New Hostel'),
  tile('a-lobby', 0, -2), tile('a-corridor', 0, -3), tile('mess', -2, -2.4), tile('design-lobby', -2, 0), tile('student-lounge', 0, 0.6), tile('mini-auditorium', 0.4, 0), tile('robotics', 0, 0.6), tile('auditorium', -1.6, 0),
  tile('library', -1.8, 1.4), tile('c-reception', -2, 0), tile('pushpa-devi', -3.6, 0), tile('old-common', 0.5, 0), tile('r1-lobby', 1.6, 0.4), tile('new-lobby', 0, 1.6), tile('pool', 0, 1.6), tile('sports-hall', 0.4, 0),
]

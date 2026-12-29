import { mountBicycle } from '../player'
import { useGame } from '../state/store'
import type { P3, Weather } from '../types'
import { COLLECTIBLES } from './data/collectibles'
import type { NpcId } from './data/npcs'
import { TRAVEL, type Travel } from './data/places'
import { startLap } from './gigs/run'
import { award, gainXp, skipTo, talkTo, travel } from './director'
import { useSave } from './save'
import { show, useSession } from './session'

/** One thing worth doing on campus, one press away: a place, its best light, and what to do there. */
export interface Outing {
  id: string
  name: string
  line: string
  /** Said on the way in: what to look at or press. */
  say: string
  /** A place on the fast travel list, or a spot of its own. */
  to: string | { p: P3; heading: number }
  /** The hour it looks best at. Left alone when `dark` is asked for and it is night already. */
  hour?: number
  dark?: boolean
  weather?: Weather
  /** Who starts talking on arrival. */
  talk?: NpcId
  bike?: string
  /** Starts the scooter lap, which has its own place and hour. */
  lap?: boolean
}
const N = 0, E = -Math.PI / 2
export const OUTINGS: readonly Outing[] = [
  { id: 'lap', name: 'Samosa Lap', line: 'Scooter, ramps, twelve rings', say: 'Hold Shift to boost, Space to drift.', to: { p: [46.5, 0.1, 150], heading: N }, hour: 17, lap: true },
  { id: 'fest', name: 'Damru Fest', line: 'Big stage, bulbs and bunting', say: 'The stage is lit. Food stalls are on the lawn by the neem tree.', to: { p: [-12, 0.1, -67], heading: N }, hour: 19.4, dark: true },
  { id: 'ride', name: 'Cycle the campus', line: 'You start on the saddle', say: 'Straight up the main drive, all the way to the hostels.', to: { p: [46.5, 0.1, 168], heading: N }, hour: 17, bike: 'site:gate-1' },
  { id: 'mess', name: 'Eat at the mess', line: 'Two storeys of glass, one hot plate', say: 'Dhaniya bhaiya is at the counter at the back.', to: 'room:mess', hour: 13 },
  { id: 'hoops', name: 'Shoot hoops', line: 'Eight shots against Chana', say: 'Take the ball. Loser buys the chai.', to: { p: [69.4, 0.1, -3.4], heading: E }, hour: 17.3, talk: 'chana' },
  { id: 'library', name: 'The library', line: 'A stair that hangs in the air', say: 'Walk to the oval, then climb the hung stair.', to: 'room:library' },
  { id: 'toss', name: 'Ring toss at night', line: 'Lanterns, drums, three bottles', say: 'Six rings. Batasha says the game is fair.', to: { p: [27.4, 0.1, 30.2], heading: N }, hour: 19.2, dark: true, talk: 'batasha' },
  { id: 'room', name: 'A hostel room', line: 'Two beds, one chair of clothes', say: 'This is home. The balcony is yours too.', to: 'room:r1-room', hour: 9 },
  { id: 'pool', name: 'The pool', line: 'Blue water, nobody else in it', say: 'Walk round the edge, or walk straight in.', to: 'room:pool', hour: 12 },
  { id: 'monsoon', name: 'Rain in the court', line: 'Puddles, thunder, wet stone', say: 'Stand in it for a minute. Nobody is watching.', to: 'court', hour: 17, weather: 'rain' },
  { id: 'stage', name: 'The big auditorium', line: 'Take the stage, all seats empty', say: 'Walk down to the front and give your speech.', to: 'room:auditorium' },
  { id: 'fog', name: 'Winter fog', line: 'The gate, before the sun wins', say: 'Find the building. It is there somewhere.', to: 'main-gate', hour: 7.3, weather: 'fog' },
  { id: 'hunt', name: 'Kulhad hunt', line: 'Forty small things are hidden', say: '', to: 'court' },
]
export const outingById = (id: string) => OUTINGS.find((o) => o.id === id)

const REACH = 32
/** Somewhere to stand near a kulhad nobody has picked up yet. */
function hunt(): { at: Travel; say: string } {
  const got = useGame.getState().collected, outside = TRAVEL.filter((t) => t.building === null)
  for (const c of COLLECTIBLES) {
    if (c.kind !== 'kulhad' || got.includes(c.id)) continue
    const at = outside.find((t) => Math.hypot(t.p[0] - c.p[0], t.p[2] - c.p[2]) < REACH)
    if (at) return { at, say: `One clay cup is close by. The clue: ${c.where.toLowerCase()}.` }
  }
  return { at: outside[2], say: 'You have found every cup near the paths. The rest are in the journal.' }
}

const isNight = (h: number) => h >= 18.8 || h < 4.5
function arrive(at: { p: P3; heading: number }, name: string, say: string, hour = useGame.getState().hour) {
  useSession.setState({ talk: null, mini: null, tour: null })
  show(null)
  skipTo(hour, name, say)
  travel(at.p, at.heading)
}

/** Goes on an outing: right there, in the right light, behind the card that says what it is. */
export function explore(id: string) {
  const o = outingById(id)
  if (!o) return
  const game = useGame.getState(), save = useSave.getState(), found = o.id === 'hunt' ? hunt() : null
  if (o.id === 'fest') save.put({ fest: true })
  // Rain and fog belong to the outing that asked for them.
  game.set({ weather: o.weather ?? 'clear' })
  arrive(found?.at ?? (typeof o.to === 'string' ? TRAVEL.find((t) => t.id === o.to)! : o.to), o.name, found?.say ?? o.say, o.dark && isNight(game.hour) ? undefined : o.hour)
  if (o.bike) mountBicycle(o.bike)
  if (o.lap) startLap()
  if (o.talk) talkTo(o.talk)
  if (save.outings.includes(o.id)) return
  const outings = [...save.outings, o.id]
  save.put({ outings })
  gainXp(15, 'New outing')
  if (OUTINGS.every((x) => outings.includes(x.id))) award('outings')
}

/** Anywhere on the map, and somewhere new for as long as there is any. */
export function surprise() {
  const { visited } = useGame.getState(), fresh = TRAVEL.filter((t) => !visited.includes(t.id)), from = fresh.length ? fresh : TRAVEL
  const t = from[Math.floor(Math.random() * from.length)]
  arrive(t, t.name, fresh.length ? 'You have not been here before.' : 'You have seen it all. Here it is again.')
}

/** The outing a shared link asks for: `?see=fest`. */
export const askedFor = (search: string) => outingById(new URLSearchParams(search).get('see') ?? '')
export function linkTo(id: string | null, here: string): string {
  const url = new URL(here)
  url.search = url.hash = ''
  if (id) url.searchParams.set('see', id)
  return url.href
}

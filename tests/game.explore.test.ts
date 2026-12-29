import { beforeEach, describe, expect, test, vi } from 'vitest'
import { commands } from '../src/player/state'
import { useGame } from '../src/state/store'
import { badgeById } from '../src/game/data/badges'
import { COLLECTIBLES } from '../src/game/data/collectibles'
import { TRAVEL } from '../src/game/data/places'
import { OUTINGS, askedFor, explore, linkTo, surprise } from '../src/game/explore'
import { endRun, useRun } from '../src/game/gigs/run'
import { useSave } from '../src/game/save'
import { useSession } from '../src/game/session'
import { BICYCLES } from '../src/world/site/planting'
import { STAGE } from '../src/world/site/DamruFest'

vi.useFakeTimers()
const PICTURES = import.meta.glob('../src/game/ui/explore/*.jpg'), SCREENS = import.meta.glob<string>('../src/game/ui/*.tsx', { query: '?raw', eager: true, import: 'default' })
const put = () => commands.teleport!
beforeEach(() => {
  endRun()
  useGame.getState().reset()
  useSave.getState().wipe()
  useSession.setState({ panel: 'explore', talk: null, mini: null, card: null, toasts: [], tour: null })
  commands.teleport = commands.mount = null
})

describe('Damru Fest', () => {
  test('setting it up takes the player to the stage, after dark, and says so', () => {
    useGame.getState().setHour(8)
    explore('fest')
    expect(useSave.getState().fest).toBe(true)
    expect(useSession.getState().panel).toBeNull()
    expect(useSession.getState().card?.title).toBe('Damru Fest')
    expect(useGame.getState().hour).toBeGreaterThan(18.5)
    const { position: [x, , z], heading } = put()
    // In front of the stage, near enough to see it, and looking at it.
    expect(Math.hypot(x - STAGE.p[0], z - STAGE.p[2])).toBeLessThan(32)
    expect(z).toBeGreaterThan(STAGE.p[2] + 8)
    expect(Math.abs(heading! - Math.atan2(x - STAGE.p[0], z - STAGE.p[2]))).toBeLessThan(0.3)
  })
  test('a night that has already come is left alone', () => {
    useGame.getState().setHour(21.5)
    explore('fest')
    expect(useGame.getState().hour).toBe(21.5)
  })
})

describe('Explore', () => {
  test('there are a dozen outings, each with a picture, and every one goes somewhere', () => {
    expect(OUTINGS.length).toBeGreaterThanOrEqual(12)
    expect(new Set(OUTINGS.map((o) => o.id)).size).toBe(OUTINGS.length)
    for (const o of OUTINGS) {
      commands.teleport = null
      useSession.setState({ panel: 'explore', talk: null, card: null })
      explore(o.id)
      expect(commands.teleport, o.id).not.toBeNull()
      expect(useSession.getState().panel, o.id).toBeNull()
      // A lap starts at once, with its own sign in place of the arrival card.
      if (o.lap) expect(useRun.getState().phase, o.id).toBe('on')
      else expect(useSession.getState().card?.text, o.id).toBeTruthy()
      expect(PICTURES, o.id).toHaveProperty([`../src/game/ui/explore/${o.id}.jpg`])
    }
    expect(useSave.getState().outings).toHaveLength(OUTINGS.length)
    expect(useGame.getState().badges).toContain('outings')
    expect(badgeById('outings')).toBeTruthy()
  })
  test('the cycle outing really hands over a bicycle that exists', () => {
    explore('ride')
    expect(BICYCLES.some((b) => `site:${b.id}` === commands.mount)).toBe(true)
  })
  test('the weather of one outing does not follow the player to the next', () => {
    explore('monsoon')
    expect(useGame.getState().weather).toBe('rain')
    explore('library')
    expect(useGame.getState().weather).toBe('clear')
  })
  test('the hunt starts near a kulhad that has not been found yet', () => {
    const near = () => { explore('hunt'); const [x, , z] = put().position; return COLLECTIBLES.filter((c) => c.kind === 'kulhad' && Math.hypot(c.p[0] - x, c.p[2] - z) < 32) }
    const first = near()
    expect(first.length).toBeGreaterThan(0)
    useGame.getState().set({ collected: first.map((c) => c.id) })
    expect(near().some((c) => !first.includes(c))).toBe(true)
    // Nothing left to find is still a walk, not a crash.
    useGame.getState().set({ collected: COLLECTIBLES.map((c) => c.id) })
    expect(() => explore('hunt')).not.toThrow()
  })
  test('a surprise is somewhere new until everywhere has been seen', () => {
    const left = TRAVEL[7]
    useGame.getState().set({ visited: TRAVEL.filter((t) => t !== left).map((t) => t.id) })
    surprise()
    expect(put().position).toEqual(left.p)
    useGame.getState().set({ visited: TRAVEL.map((t) => t.id) })
    expect(() => surprise()).not.toThrow()
  })
  test('a shared link opens the same outing, and nonsense opens nothing', () => {
    const url = linkTo('fest', 'https://example.test/campus/?old=1#x')
    expect(url).toBe('https://example.test/campus/?see=fest')
    expect(askedFor(new URL(url).search)?.id).toBe('fest')
    expect(askedFor('?see=constructor')).toBeUndefined()
    expect(askedFor('')).toBeUndefined()
  })
})

test('no timetable is left on the screen', () => {
  expect(Object.keys(SCREENS).length).toBeGreaterThan(8)
  for (const [f, code] of Object.entries(SCREENS)) expect(code, f).not.toMatch(/SCHEDULE|periodAt|clockText|deadline|Meal, class/)
})

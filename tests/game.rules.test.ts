import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useGame } from '../src/state/store'
import { playerPose } from '../src/player'
import { useLift } from '../src/world/lift'
import { PLACES, roomById } from '../src/world/rooms'
import { BADGES } from '../src/game/data/badges'
import { CLANS } from '../src/game/data/clans'
import { CHAI_MENU, ORDERS, orderText, sameOrder } from '../src/game/data/menu'
import { CROWD_NAMES, NPCS, npcById, type NpcId } from '../src/game/data/npcs'
import { QUESTS, SIDE_QUESTS, questById } from '../src/game/data/quests'
import { dialogueFor } from '../src/game/dialogue'
import { addMetres, checkLanding, checkLate, closeTalk, eat, emit, endMini, joinClan, openMini, replay, startQuest, takeToken, talkTo, targetOf, travel, use } from '../src/game/director'
import { UP, facing, joints, makePanel } from '../src/game/mini/jali'
import { QUESTIONS, makeQuiz } from '../src/game/mini/quiz'
import { LINE, LIVES, serve, stepRally, swing } from '../src/game/mini/rally'
import { FRESH, clockText, currentStep, distanceText, hoursOn, isDone, isLate, levelFor, nextMark, restoreGame, stepLength } from '../src/game/rules'
import { useSave } from '../src/game/save'
import { useSession } from '../src/game/session'
import { HOOP, SHOT, SPOTS, chargeAt, launchSpeed, shotReach, stepBall, type Ball } from '../src/game/scene/ballistics'

vi.useFakeTimers()
const steps = () => useGame.getState().questStep
const at = (id: string) => currentStep(questById(id)!, steps())?.id ?? 'end'
const talk = (id: NpcId) => { talkTo(id); closeTalk() }
const seeded = (s: number) => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff }
beforeEach(() => {
  useGame.getState().reset()
  useSave.getState().wipe()
  useSession.setState({ panel: null, talk: null, mini: null, card: null, toasts: [], cooling: null })
})

describe('levels, clock and distance', () => {
  test('levels climb and progress stays within 0 to 1', () => {
    expect(levelFor(0).number).toBe(1)
    expect(levelFor(1e6).to).toBeNull()
    for (let xp = 0; xp < 5000; xp += 37) { const l = levelFor(xp); expect(l.progress).toBeGreaterThanOrEqual(0); expect(l.progress).toBeLessThanOrEqual(1) }
  })
  test('the clock reads like a clock', () => {
    expect([0, 9, 12, 13.55, 23.99].map(clockText)).toEqual(['12:00 am', '9:00 am', '12:00 pm', '1:33 pm', '11:59 pm'])
    expect(hoursOn(22, 7)).toBe(9)
    expect(isLate(14, 13.9)).toBe(false)
    expect(isLate(14, 14.1)).toBe(true)
    expect(isLate(undefined, 20)).toBe(false)
  })
  test('only real steps count towards the walk', () => {
    expect(stepLength(0.05, 0, 0.016)).toBeCloseTo(0.05)
    expect(stepLength(40, 12, 0.016)).toBe(0)
    expect(nextMark(1500)).toBe(2500)
    expect(distanceText(12_345)).toBe('12.3 km')
  })
})

describe('quests', () => {
  test('there are at least eight side quests, each with its own badge and a real giver', () => {
    expect(SIDE_QUESTS.length).toBeGreaterThanOrEqual(8)
    expect(new Set(QUESTS.map((q) => q.badge)).size).toBe(QUESTS.length)
    for (const q of QUESTS) {
      expect(BADGES.some((b) => b.id === q.badge), q.badge).toBe(true)
      if (q.giver) expect(npcById(q.giver)).toBeTruthy()
      for (const s of q.steps) if (s.spot) expect(targetOf(s), `${q.id}/${s.id}`).toBeTruthy()
    }
  })
  test('every quest can be started from its giver', () => {
    for (const q of SIDE_QUESTS) {
      if (q.id === 'clan') continue
      useGame.getState().reset(); useSave.getState().wipe()
      const { options = [] } = dialogueFor(q.giver!)
      options.find((o) => o.strong)?.act?.()
      expect(steps()[q.id], q.id).toBeDefined()
    }
  })
  test('the whole first day can be finished, on time', () => {
    startQuest('story')
    expect(useGame.getState().hour).toBeCloseTo(10.25)
    emit('reach:fountain'); emit('reach:forest')
    expect(at('story')).toBe('guide')
    talk('mishti'); talk('kesar')
    expect(at('story')).toBe('room')
    use('room')
    expect(at('story')).toBe('lunch')
    expect(useGame.getState().hour).toBe(13)
    dialogueFor('dhaniya').options![0].act!()
    expect(at('story')).toBe('class')
    talk('jaiphal')
    expect(at('story')).toBe('library')
    talk('elaichi')
    expect(useGame.getState().hour).toBe(17.4)
    talk('kulfi')
    expect(isDone(questById('story')!, steps())).toBe(true)
    expect(useSession.getState().panel).toBe('finale')
    expect(useGame.getState().badges).toEqual(expect.arrayContaining(['first-day', 'on-time']))
  })
  test('being late never blocks the story', () => {
    startQuest('story')
    useGame.getState().set({ questStep: { story: 5 } })
    useGame.getState().setHour(14.4)
    checkLate(14.4)
    expect(useSave.getState().late).toEqual(['lunch'])
    const { options } = dialogueFor('dhaniya')
    options![0].act!()
    expect(at('story')).toBe('class')
    useGame.getState().setHour(15)
    checkLate(15)
    talk('jaiphal'); talk('elaichi'); talk('kulfi')
    expect(useGame.getState().badges).toContain('first-day')
    expect(useGame.getState().badges).not.toContain('on-time')
  })
  test('reaching one spot moves only the quest that asked for it', () => {
    startQuest('story'); startQuest('sutras', true)
    useGame.getState().set({ questStep: { story: 0, sutras: questById('sutras')!.steps.findIndex((s) => s.id === 'climb') } })
    emit('reach:fountain')
    expect(at('story')).toBe('forecourt')
    expect(at('sutras')).toBe('climb')
    for (const q of QUESTS) for (const s of q.steps) if (s.on.startsWith('reach')) expect(s.on, `${q.id}/${s.id}`).toBe(`reach:${s.spot!.slice(3)}`)
  })
  test('a late first lunch is served whenever no meal is on, and chai is not lunch', () => {
    for (const hour of [23.5, 10, 3, 16]) {
      useGame.getState().reset(); useSave.getState().wipe()
      startQuest('story')
      useGame.getState().set({ questStep: { story: 5 } })
      useGame.getState().setHour(hour)
      const chai = dialogueFor('adrak').options!.find((o) => o.label === 'Drink the chai')!
      chai.act!()
      expect(at('story'), `chai at ${hour}`).toBe('lunch')
      expect(useSave.getState().meals).toBe(0)
      dialogueFor('dhaniya').options![0].act!()
      expect(at('story'), `plate at ${hour}`).toBe('class')
    }
  })
  test('the first day can be played again to earn the on-time badge', () => {
    startQuest('story')
    useGame.getState().set({ questStep: { story: 5 } })
    checkLate(14.4)
    useGame.getState().set({ questStep: { story: 9 } })
    replay('story')
    emit('reach:fountain'); emit('reach:forest'); talk('mishti'); talk('kesar'); use('room')
    expect(useSave.getState().late).toEqual([])
    dialogueFor('dhaniya').options![0].act!()
    talk('jaiphal'); talk('elaichi'); talk('kulfi')
    expect(useGame.getState().badges).toContain('on-time')
  })
  test('laundry that was never handed in, or handed in later than now, starts its three hours again', () => {
    for (const laundryAt of [null, 90]) {
      useGame.getState().reset(); useSave.getState().wipe()
      startQuest('laundry'); use('laundry-bag'); use('laundry-drop')
      useSave.getState().put({ laundryAt, clock: 5 })
      emit('nothing')
      expect(useSave.getState().laundryAt).toBe(5)
      useSave.getState().put({ clock: 8.1 }); emit('nothing')
      expect(at('laundry')).toBe('collect')
    }
  })
  test('one meal pays once, whatever is drunk in between', () => {
    const chai = () => dialogueFor('adrak').options!.find((o) => o.label === 'Drink the chai')!.act!()
    eat('lunch', 'Rajma', '')
    const { xp } = useGame.getState()
    chai(); eat('lunch', 'Rajma', ''); chai(); eat('lunch', 'Rajma', '')
    expect(useGame.getState().xp).toBe(xp)
  })
  test('walking badges pay whole points', () => {
    addMetres(42_195)
    expect(Number.isInteger(useGame.getState().xp)).toBe(true)
  })
  test('joining a clan starts that quest, and good rounds finish it', () => {
    joinClan('vijaya')
    expect(at('clan')).toBe('points')
    for (let i = 0; i < 12 && at('clan') !== 'end'; i++) { openMini('hoops'); endMini(8, 8) }
    expect(useGame.getState().badges).toContain('clan')
  })
  test('laundry needs three hours', () => {
    startQuest('laundry')
    use('laundry-bag'); use('laundry-drop')
    expect(at('laundry')).toBe('wait')
    const s = useSave.getState()
    s.put({ clock: s.clock + 2.9 }); emit('nothing')
    expect(at('laundry')).toBe('wait')
    s.put({ clock: useSave.getState().clock + 0.2 }); emit('nothing')
    expect(at('laundry')).toBe('collect')
    use('laundry-collect')
    expect(useGame.getState().badges).toContain('laundry')
  })
  test('a sapling goes in the ground and stays there', () => {
    startQuest('sapling'); talk('amrud'); use('plant'); use('fill'); use('water')
    expect(useSave.getState().saplings).toHaveLength(1)
    expect(useGame.getState().badges).toContain('green')
  })
  test('tokens, quiz, jali, rally and chai all pay out', () => {
    for (const id of ['jigyasa', 'chikeersha', 'ananda']) takeToken(id, id, '')
    startQuest('failures'); openMini('quiz'); endMini(3, QUESTIONS)
    expect(at('failures')).toBe('quiz')
    openMini('quiz'); endMini(4, QUESTIONS)
    startQuest('jali'); openMini('jali'); endMini(1, 1)
    startQuest('rally'); openMini('rally'); endMini(12, 30)
    startQuest('chai'); talk('barfi')
    const { order } = useSave.getState()
    expect(ORDERS.some((o) => sameOrder(o, order!))).toBe(true)
    emit('order')
    expect(useSession.getState().cooling).toBeGreaterThan(60)
    talk('barfi')
    expect(useGame.getState().badges).toEqual(expect.arrayContaining(['three', 'failures', 'jali', 'rally', 'chai']))
  })
  test('saying yes to Barfi goes on to the order, which must be heard before it counts', () => {
    talkTo('barfi')
    const next = useSession.getState().talk!.options![0].act!()
    const { order } = useSave.getState()
    expect(order).not.toBeNull()
    expect(next && next.lines.join(' ')).toContain(orderText(order!))
    expect(at('chai')).toBe('hear')
    useSession.setState({ talk: next || null })
    closeTalk()
    expect(at('chai')).toBe('order')
  })
  test('a quest that starts by itself does not take over the guide', () => {
    startQuest('chai')
    takeToken('jigyasa', 'jigyasa', '')
    expect(useSave.getState().following).toBe('chai')
  })
  test('the coupon ring toss only counts after dark', () => {
    startQuest('damru')
    useGame.getState().setHour(12); openMini('ring'); endMini(6, 6)
    expect(at('damru')).toBe('toss')
    useGame.getState().setHour(19); openMini('ring'); endMini(3, 6)
    expect(useGame.getState().badges).toContain('damru')
  })
  test('breakfast only counts at breakfast, and one meal pays once', () => {
    startQuest('breakfast')
    eat('lunch', 'x', 'y')
    expect(at('breakfast')).toBe('eat')
    eat('breakfast', 'x', 'y')
    const { xp } = useGame.getState()
    eat('breakfast', 'x', 'y')
    expect(useGame.getState().xp).toBe(xp)
  })
  test('the 100 km walk adds up over visits', () => {
    startQuest('walk')
    for (let i = 0; i < 100; i++) addMetres(1000.5)
    emit('nothing')
    expect(useGame.getState().badges).toEqual(expect.arrayContaining(['walk-1', 'walk-10', 'walk-42', 'walk-100']))
  })
})

describe('people', () => {
  test('have clearly invented first names and always have something to say', () => {
    const names = [...NPCS.map((n) => n.name), ...CROWD_NAMES]
    expect(new Set(names).size).toBe(names.length)
    for (const hour of [8, 11, 13, 16, 20, 2]) for (const n of NPCS) {
      useGame.getState().setHour(hour)
      const { lines, options } = dialogueFor(n.id)
      expect(lines.length).toBeGreaterThan(0)
      expect(options!.length).toBeGreaterThan(0)
      for (const l of lines) expect(l.length).toBeLessThan(190)
    }
    for (const c of CLANS) expect(npcById(c.captain).role).toContain(c.name)
  })
  test('chai orders read naturally', () => {
    expect(orderText(ORDERS[0])).toBe('2 cutting chai, 1 veg momos and 1 bun maska')
    expect(new Set(CHAI_MENU.map((m) => m.id)).size).toBe(CHAI_MENU.length)
  })
})

describe('mini-games', () => {
  test('a jali panel starts broken and can always be mended', () => {
    for (let n = 1; n < 60; n++) {
      const stones = makePanel(seeded(n * 991))
      expect(joints(stones).broken).toBeGreaterThanOrEqual(4)
      expect(joints(stones.map((s) => ({ ...s, turns: 0 }))).broken).toBe(0)
      expect(stones.every((s) => s.base > 0)).toBe(true)
    }
    expect(facing({ base: UP, turns: 1 })).toBe(2)
    expect(facing({ base: UP, turns: 7 })).toBe(8)
  })
  test('quiz answers are right and options differ', () => {
    for (let n = 1; n < 40; n++) for (const q of makeQuiz(seeded(n * 77))) {
      expect(new Set(q.options).size).toBe(4)
      expect(q.answer).toBeGreaterThanOrEqual(0)
      const name = q.after.split(',')[0]
      if (q.prompt.startsWith('When')) expect(q.options[q.answer]).toMatch(/\d{4}/)
      else { expect(q.options[q.answer]).toBe(name); expect(q.prompt).not.toContain(name) }
    }
  })
  test('a well-timed rally runs on, and three misses end it', () => {
    const good = serve()
    for (let t = 0; t < 4000 && good.hits < 12; t++) { stepRally(good, 1 / 60, () => 0); if (good.dir < 0 && good.x <= LINE + 0.03) swing(good) }
    expect(good.hits).toBe(12)
    const lazy = serve()
    let lost = 0
    for (let t = 0; t < 4000; t++) if (stepRally(lazy, 1 / 60, () => 0) === 'lost') lost++
    expect(lost).toBe(LIVES)
    expect(lazy.over).toBe(true)
  })
  test('free throws: a straight shot near the mark drops, a weak or crooked one does not', () => {
    const shoot = (spot: readonly [number, number], power: number, off = 0) => {
      const dx = HOOP[0] - spot[0], dz = HOOP[2] - spot[1], d = Math.hypot(dx, dz), yaw = Math.atan2(dx, -dz) + off, v = launchSpeed(shotReach(d, power), HOOP[1] - SHOT.height, SHOT.angle), flat = v * Math.cos(SHOT.angle)
      const b: Ball = { p: [spot[0], SHOT.height, spot[1]], v: [Math.sin(yaw) * flat, v * Math.sin(SHOT.angle), -Math.cos(yaw) * flat], rim: false, board: false, scored: false, done: false, t: 0 }
      while (!b.done) stepBall(b, 1 / 240)
      return b.scored
    }
    for (const s of SPOTS) { expect(shoot(s, 0.5)).toBe(true); expect(shoot(s, 0.05)).toBe(false); expect(shoot(s, 0.5, 0.25)).toBe(false) }
    // The window is wide enough for a human: at least a tenth of a second.
    const hits = Array.from({ length: 200 }, (_, i) => i / 200).filter((p) => shoot(SPOTS[0], p)).length / 200
    expect(hits).toBeGreaterThan(0.09)
    expect(hits).toBeLessThan(0.6)
    expect(chargeAt(1.15)).toBeCloseTo(1)
    expect(chargeAt(2.3)).toBeCloseTo(0)
  })
})

describe('the save', () => {
  test('keeps good fields and drops damaged ones', () => {
    const s = restoreGame({ metres: 4200, clan: 'pandya', hostel: 'old', saplings: [{ slot: 1 }], pace: 99, tokens: ['jigyasa'], extra: 1 })
    expect(s).toMatchObject({ metres: 4200, clan: null, hostel: 'old', saplings: [], pace: FRESH.pace, tokens: ['jigyasa'] })
    expect(s).not.toHaveProperty('extra')
    for (const junk of [null, 5, 'x', [], undefined]) expect(restoreGame(junk)).toEqual(FRESH)
  })
  test('the lift store starts closed', () => expect(useLift.getState().open).toBeNull())
})

describe('arriving in a room that is still loading', () => {
  const stand = (p: readonly number[]) => { playerPose.position.set(p[0], p[1], p[2]); playerPose.ready = playerPose.grounded = true }
  const room = roomById('old-room').spawn, gate = PLACES[0].spawn, opening = () => useSession.getState().opening
  test('waits there, and says so', () => {
    stand(gate); travel(room, 0); stand(room)
    vi.advanceTimersByTime(20_000); checkLanding()
    expect(opening()).toBe('Old Hostel')
    vi.advanceTimersByTime(6000); checkLanding()
    expect(useSession.getState().toasts.at(-1)).toMatchObject({ title: 'That room did not load', reload: true })
  })
  test('is forgotten once the player has gone somewhere else', () => {
    stand(gate); travel(room, 0); stand(room); checkLanding()
    stand([-12, 0, 40]); checkLanding()
    expect(opening()).toBeNull()
    vi.advanceTimersByTime(30_000); checkLanding()
    expect(useSession.getState().toasts).toEqual([])
  })
})

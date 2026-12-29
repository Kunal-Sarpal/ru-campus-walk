import RAPIER from '@dimforge/rapier3d-compat'
import { beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { DRIVE, freshDrive, kindOf, stepDrive, type DriveInput } from '../src/player/drive'
import { CAPSULE, CENTRE, createMotor, RIDE, stepMotor, teleportMotor, type Motor } from '../src/player/motor'
import { commands, usePlayerState } from '../src/player/state'
import { useGame } from '../src/state/store'
import { dodge, LEAP } from '../src/game/crowd/dodge'
import { groundColliders } from '../src/world/site/surface'
import { STANDS, RAMPS, LAP } from '../src/game/data/rides'
import { freshCombo, hit, medalFor, pointsForAir, stepCombo, trick } from '../src/game/gigs/rules'
import { again, run, startLap, stepRun, useRun } from '../src/game/gigs/run'
import { FRESH, restoreGame } from '../src/game/rules'
import { useSave } from '../src/game/save'
import { pay } from '../src/game/money'
import { useSession } from '../src/game/session'
import type { P3 } from '../src/types'
import { buildingAt } from '../src/game/data/places'
import { blocked, index, reached } from './helpers/siteGrid'

vi.useFakeTimers()
const DT = 1 / 60
beforeAll(() => RAPIER.init())
const input = (o: Partial<DriveInput> = {}): DriveInput => ({ gas: 0, steer: 0, drift: false, nitro: false, ...o })
const speedOf = (s: { vx: number; vz: number }) => Math.hypot(s.vx, s.vz)

describe('driving', () => {
  const drive = (o: Partial<DriveInput>, seconds: number, dt = DT, s = freshDrive(0)) => {
    for (let t = 0; t < seconds; t += dt) stepDrive(s, input(o), true, dt)
    return s
  }
  test.each([1 / 60, 1 / 30])('tops out, boosts and reverses at the same speeds at any frame rate (%f)', (dt) => {
    expect(speedOf(drive({ gas: 1 }, 6, dt))).toBeCloseTo(DRIVE.top, 0)
    const s = drive({ gas: 1 }, 6, dt)
    s.nitro = 1
    expect(speedOf(drive({ gas: 1, nitro: true }, 1.6, dt, s))).toBeGreaterThan(DRIVE.top + 3)
    expect(speedOf(drive({ gas: -1 }, 4, dt))).toBeCloseTo(DRIVE.reverse, 0)
  })
  test('gas goes the way the front points, and left turns left', () => {
    expect(drive({ gas: 1 }, 1).vz).toBeLessThan(-4)
    expect(drive({ gas: 1, steer: -1 }, 0.5).heading).toBeGreaterThan(0.2)
  })
  test('a drift slides the back out, and lets go of it afterwards', () => {
    const s = drive({ gas: 1 }, 4)
    drive({ gas: 1, steer: 1, drift: true }, 0.6, DT, s)
    expect(Math.abs(s.slip)).toBeGreaterThan(0.26)
    drive({ gas: 1 }, 1.5, DT, s)
    expect(Math.abs(s.slip)).toBeLessThan(0.05)
  })
  test('boost stays between empty and full, drains in use and comes back', () => {
    const s = drive({ gas: 1, nitro: true }, 10)
    expect(s.nitro).toBeGreaterThanOrEqual(0)
    expect(s.nitro).toBeLessThan(0.1)
    drive({ gas: 1, steer: 1, drift: true }, 30, DT, s)
    expect(s.nitro).toBe(1)
  })
  test('someone facing a wall can still turn round', () => {
    const s = freshDrive(0)
    for (let i = 0; i < 120; i++) { stepDrive(s, input({ gas: 1, steer: 1 }), true, DT); s.vx = s.vz = 0 }
    expect(Math.abs(s.heading)).toBeGreaterThan(0.6)
  })
  test('nothing keeps the wheels turning in the air', () => {
    const s = drive({ gas: 1 }, 4), before = { ...s }
    for (let i = 0; i < 30; i++) stepDrive(s, input({ gas: -1 }), false, DT)
    expect(speedOf(s)).toBeCloseTo(speedOf(before), 1)
  })
  test('scooters and bicycles are told apart by id', () => {
    expect(kindOf('scooter:gate')).toBe('scooter')
    expect(kindOf('site:gate-1')).toBe('bicycle')
  })
})

describe('jumps', () => {
  const box = (world: RAPIER.World, centre: P3, half: P3, tilt = 0) => world.createCollider(
    RAPIER.ColliderDesc.cuboid(...half).setTranslation(...centre).setRotation({ x: Math.sin(tilt / 2), y: 0, z: 0, w: Math.cos(tilt / 2) }))
  function setup(z: number) {
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
    box(world, [0, -0.5, 0], [60, 0.5, 60])
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased())
    const collider = world.createCollider(RAPIER.ColliderDesc.capsule(CAPSULE.halfHeight, CAPSULE.radius), body)
    const motor = createMotor(RAPIER, world, body, collider)
    teleportMotor(motor, [0, 0, z])
    return { world, motor }
  }
  const go = (world: RAPIER.World, m: Motor, seconds: number, speed: number, watch?: () => void) => {
    for (let i = 0; i < seconds / DT; i++) { stepMotor(m, 0, -speed, false, 40, DT, RIDE); world.step(); watch?.() }
  }
  /** The ramp the site builds: rises towards -z over 3.6 m to 0.9 m. */
  const ramp = (world: RAPIER.World) => {
    const slope = Math.atan2(RAMPS[0].h, RAMPS[0].len)
    box(world, [0, RAMPS[0].h / 2 - 0.1 * Math.cos(slope), -(0.1 * Math.sin(slope))], [1.6, 0.1, Math.hypot(RAMPS[0].h, RAMPS[0].len) / 2], slope)
  }
  test.each([13, 18])('a ramp at %i m/s is a real jump, and it lands', (speed) => {
    const { world, motor } = setup(12)
    ramp(world)
    let top = 0, air = 0
    go(world, motor, 3, speed, () => { top = Math.max(top, motor.body.translation().y - CENTRE); air = Math.max(air, motor.airTime) })
    expect(air).toBeGreaterThan(0.4)
    expect(air).toBeLessThan(1.6)
    expect(top).toBeGreaterThan(1.2)
    expect(motor.grounded).toBe(true)
    expect(motor.lastAir).toBeCloseTo(air, 1)
  })
  test('a kerb is only a bump in the road', () => {
    const { world, motor } = setup(6)
    box(world, [0, 0.075, -4], [5, 0.075, 6])
    let air = 0
    go(world, motor, 2, 13, () => { air = Math.max(air, motor.airTime) })
    expect(air).toBeLessThan(0.3)
  })
  test('hitting a wall takes the speed away and says how hard it was', () => {
    const { world, motor } = setup(6)
    box(world, [0, 1.5, -3], [5, 1.5, 0.2])
    let worst = 0
    go(world, motor, 2, 13, () => { worst = Math.max(worst, motor.bumped) })
    expect(worst).toBeGreaterThan(6)
  })
})

describe('where things stand', () => {
  test('every scooter stand is clear ground people can reach', () => {
    for (const s of STANDS) for (const [dx, dz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) expect(reached[index(s.p[0] + dx, s.p[2] + dz)], `${s.id} ${dx},${dz}`).toBe(1)
    expect(STANDS.every((s) => kindOf(s.id) === 'scooter')).toBe(true)
  })
  test('ramps have a run-up and somewhere to land', () => {
    for (const r of RAMPS) for (let d = -14; d <= 18; d += 0.5) for (const side of [-0.9, 0, 0.9]) {
      if (Math.abs(d) < r.len / 2 + 0.6) continue
      const x = r.p[0] - Math.sin(r.heading) * d + Math.cos(r.heading) * side, z = r.p[2] - Math.cos(r.heading) * d - Math.sin(r.heading) * side
      expect(blocked[index(x, z)], `${r.id} at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(0)
    }
  })
  test('the whole lap can be ridden with a metre to spare', () => {
    for (let i = 1; i < LAP.line.length; i++) {
      const [ax, az] = LAP.line[i - 1], [bx, bz] = LAP.line[i], d = Math.hypot(bx - ax, bz - az)
      for (let s = 0; s <= d; s += 0.5) for (const [ox, oz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = ax + ((bx - ax) * s) / d + ox, z = az + ((bz - az) * s) / d + oz
        expect(blocked[index(x, z)], `leg ${i} at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(0)
      }
    }
  })
})

describe('people get out of the way', () => {
  test('someone in front jumps to the nearer side', () => {
    // Riding north at 12 m/s; the person is 6 m ahead and a little to the east.
    const side = dodge(0.3, -6, 0, -12)
    expect(side).not.toBeNull()
    expect(side![0]).toBeGreaterThan(0.9)
    expect(0.3 + side![0] * LEAP).toBeGreaterThan(1.2)
    expect(dodge(-0.3, -6, 0, -12)![0]).toBeLessThan(-0.9)
  })
  test('nobody jumps for a slow, distant, passing or departing rider', () => {
    expect(dodge(0, -6, 0, -2)).toBeNull()
    expect(dodge(0, -30, 0, -12)).toBeNull()
    expect(dodge(4, -6, 0, -12)).toBeNull()
    expect(dodge(0, 6, 0, -12)).toBeNull()
  })
})

test('the lap, the stands and the ramps are all outside, where a scooter may go', () => {
  LAP.line.forEach(([x, z], i) => {
    const [nx, nz] = LAP.line[Math.min(i + 1, LAP.line.length - 1)]
    for (let t = 0; t <= 1; t += 0.02) expect(buildingAt(x + (nx - x) * t, 0.2, z + (nz - z) * t)?.id ?? null, `${i} ${t.toFixed(2)}`).toBeNull()
  })
  for (const { p } of [...STANDS, ...RAMPS]) expect(buildingAt(p[0], 0.2, p[2])).toBeNull()
})

describe('Samosa Lap', () => {
  beforeEach(() => {
    useGame.getState().reset()
    useSave.getState().wipe()
    useSession.setState({ panel: 'start', card: null, toasts: [], talk: null })
    usePlayerState.setState({ riding: null })
    commands.teleport = commands.mount = null
    useRun.setState({ phase: 'off', gate: 0, result: null })
  })
  const ride = (seconds: number, upTo = LAP.gates.length) => {
    startLap()
    usePlayerState.setState({ riding: 'scooter:gate' })
    let [x, z] = [LAP.start.p[0], LAP.start.p[2]]
    stepRun(x, 0, z, true, false, DT)
    const each = seconds / upTo
    for (const g of LAP.gates.slice(0, upTo)) {
      const [ax, az] = [x, z], n = Math.max(1, Math.ceil(Math.hypot(g.p[0] - x, g.p[1] - z) / 0.9))
      for (let i = 1; i <= n; i++) stepRun(x = ax + ((g.p[0] - ax) * i) / n, 0, z = az + ((g.p[1] - az) * i) / n, true, false, each / n)
    }
  }
  test('starting puts the player on a scooter, moving no story along', () => {
    startLap()
    expect(commands.mount).toBe('scooter:gate')
    expect(commands.teleport!.position[2]).toBeCloseTo(LAP.start.p[2])
    expect(useSession.getState().panel).toBeNull()
    expect(useRun.getState().phase).toBe('on')
  })
  test('a fast lap pays gold and is remembered', () => {
    ride(LAP.medals[0] - 2)
    const { phase, result } = useRun.getState(), s = useSave.getState()
    expect(phase).toBe('won')
    expect(result!.medal).toBe(0)
    expect(s.rupees).toBeGreaterThanOrEqual(LAP.pay[0])
    // The clock waits for the first bit of road.
    expect(Math.abs(s.gigBest.lap - (LAP.medals[0] - 2))).toBeLessThan(1)
  })
  test('a slow lap still finishes and still pays', () => {
    ride(300)
    expect(useRun.getState().result!.medal).toBe(-1)
    expect(useSave.getState().rupees).toBeGreaterThan(0)
  })
  test('gates count in order, and none can be skipped by going fast', () => {
    startLap()
    stepRun(LAP.gates[2].p[0], 0, LAP.gates[2].p[1], true, false, DT)
    expect(useRun.getState().gate).toBe(0)
    // 18 m/s at 20 frames a second.
    expect(hit(0, 0.5, 0, -0.4, 0.2, 0, 0.3)).toBe(true)
    expect(hit(0, 10, 0, 9, 0, 0, 4)).toBe(false)
  })
  test('time stands still behind a panel, and going somewhere else ends it quietly', () => {
    ride(10, 2)
    const before = run.time
    stepRun(53, 0, 62, true, true, 5)
    expect(run.time).toBe(before)
    stepRun(53, 0, 20, true, false, DT)
    expect(useRun.getState().phase).toBe('off')
    again()
    expect(useRun.getState().phase).toBe('on')
  })
  test('getting off for good ends it', () => {
    ride(10, 2)
    for (let t = 0; t < 9; t += 0.05) stepRun(53, 0, 62, false, false, 0.05)
    expect(useRun.getState().phase).toBe('off')
  })
  test('medals', () => {
    expect([30, LAP.medals[0], LAP.medals[1], LAP.medals[2], 999].map((t) => medalFor(t, LAP.medals))).toEqual([0, 0, 1, 2, -1])
  })
})

describe('stunts', () => {
  test('tricks add up, bank after a quiet moment, and a crash loses them', () => {
    const c = freshCombo()
    trick(c, 'air', pointsForAir(1))
    trick(c, 'near', 50)
    expect(c.times).toBe(2)
    expect(stepCombo(c, 0.5, 0)).toBe(0)
    expect(stepCombo(c, 1.2, 0)).toBe((400 + 50) * 2)
    expect(c.points).toBe(0)
    trick(c, 'air', 400)
    expect(stepCombo(c, 0.1, 8)).toBe(-1)
    expect(c.points).toBe(0)
  })
  test('a hop is not a stunt', () => expect(pointsForAir(0.2)).toBe(0))
})

describe('rupees and saves', () => {
  test('money is whole, never negative and never endless', () => {
    useSave.getState().wipe()
    pay(12.7)
    expect(useSave.getState().rupees).toBe(12)
    pay(1e9)
    expect(useSave.getState().rupees).toBe(99_999)
  })
  test('an old save opens with an empty wallet, and a broken one is mended', () => {
    const old = restoreGame({ ...FRESH, rupees: undefined, gigBest: undefined, metres: 420 })
    expect([old.rupees, old.metres]).toEqual([0, 420])
    expect(restoreGame({ ...FRESH, rupees: -4, gigBest: { lap: 'fast' } })).toMatchObject({ rupees: 0, gigBest: {} })
  })
})

test('flat ground never knocks or lifts a scooter, whichever way it goes', () => {
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
  for (const { p, h } of groundColliders()) world.createCollider(RAPIER.ColliderDesc.cuboid(h[0], h[1], h[2]).setTranslation(p[0], p[1], p[2]))
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased())
  const m = createMotor(RAPIER as never, world, body, world.createCollider(RAPIER.ColliderDesc.capsule(CAPSULE.halfHeight, CAPSULE.radius), body))
  let knocks = 0, high = 0
  for (const speed of [6, 13, 18]) for (const [x, z, angle] of [[52.7, 56, 0], [52.7, -60, 3.14], [46.5, 150, 0.2], [-60, 20, 1.1], [-60, 20, -0.7], [20, 40, 2.3]]) {
    teleportMotor(m, [x, 0.1, z])
    for (let i = 0; i < 150; i++) {
      stepMotor(m, -Math.sin(angle) * speed, -Math.cos(angle) * speed, false, 60, 1 / 60, RIDE)
      if (m.bumped) knocks++
      world.step()
      if (i > 30) high = Math.max(high, body.translation().y - CENTRE)
    }
  }
  world.free()
  expect(knocks).toBe(0)
  expect(high).toBeLessThan(0.03)
})

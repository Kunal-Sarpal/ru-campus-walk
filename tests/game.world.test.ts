import { describe, expect, test } from 'vitest'
import { buildFirst } from '../src/interiors/blockA/firstBuild'
import { buildGround } from '../src/interiors/blockA/buildGround'
import { Space } from '../src/interiors/blockA/space'
import { buildDesign } from '../src/interiors/blockA/studios'
import { buildUpper } from '../src/interiors/blockA/buildUpper'
import { buildAuditorium } from '../src/interiors/blockBC/buildAuditorium'
import { buildBlockC } from '../src/interiors/blockBC/buildBlockC'
import { buildCoreB } from '../src/interiors/blockBC/CoreB'
import { buildLibrary } from '../src/interiors/blockBC/buildLibrary'
import { arenaScenes } from '../src/interiors/living/Arena'
import { Scenery } from '../src/interiors/living/common/scenery'
import { buildHall } from '../src/interiors/living/dining/hall'
import { buildNorth } from '../src/interiors/living/dining/north'
import { BENCHES, CHAIRS } from '../src/interiors/living/dining/plan'
import { hostelScenes } from '../src/interiors/living/hostel/Hostel'
import { PLANS } from '../src/interiors/living/hostel/plan'
import { Batch, propColliders, propDef, type BoxCollider, type PropItem, type PropKind } from '../src/kit'
import type { P3 } from '../src/types'
import { blockA } from '../src/world/academic/blockA'
import { blockB } from '../src/world/academic/blockB'
import { blockC } from '../src/world/academic/blockC'
import { ARENA, BLOCK_A, BLOCK_B, BLOCK_C, BUILDINGS, NEW_HOSTEL, OLD_HOSTEL, R1 } from '../src/world/buildings'
import { buildArena } from '../src/world/residential/arena'
import { buildChai } from '../src/world/residential/chai'
import { buildNewHostel, buildOldHostel } from '../src/world/residential/hostels'
import { buildR1 } from '../src/world/residential/r1'
import { ROOMS } from '../src/world/rooms'
import { buildFest } from '../src/world/site/DamruFest'
import { buildSite } from '../src/world/site/build'
import { lamps, plants } from '../src/world/site/planting'
import { sample, tracksOf } from '../src/game/crowd/route'
import { COLLECTIBLES } from '../src/game/data/collectibles'
import { CLASS_SEATS, DINING_SEATS, FEST_POSTS, LIBRARY_SEATS, MESS_SEATS, POSTS, ROUTES } from '../src/game/data/crowd'
import { NPCS } from '../src/game/data/npcs'
import { CUSTOM_IDS, HOSTELS, LIFTS, TRAVEL, leadTo, spotOf, type HostelId } from '../src/game/data/places'
import { LIFT_STOPS } from '../src/interiors/blockA/core'
import { liftStops } from '../src/interiors/blockBC/core'
import { LIFT_STOPS as ARENA_STOPS } from '../src/interiors/living/arena/plan'
import { liftSpot } from '../src/interiors/living/hostel/plan'
import { TOKENS } from '../src/game/data/tokens'
import { QUESTS } from '../src/game/data/quests'
import { placeLaundry, targetOf } from '../src/game/director'
import { useSave } from '../src/game/save'

const shells = [blockA, blockB, blockC, buildR1, buildOldHostel, buildNewHostel, buildArena, buildChai].map((f) => { const b = new Batch(); f(b); return b })
const hall = new Scenery(), north = new Scenery()
buildHall(hall)
buildNorth(north)
const ground = buildGround(), first = buildFirst(), library = buildLibrary()
/** Every space of Block A, all six open levels and the stairs between them. */
const blockASpaces = [ground, first, buildDesign(), buildUpper()].flatMap((plan) => Object.values(plan).filter((v): v is Space => v instanceof Space))
const inside = [
  ...blockASpaces.map((s) => s.b), hall, north,
  buildAuditorium().batch, library.batch, buildBlockC().batch, buildCoreB().batch, ...Object.values(arenaScenes()), ...Object.values(PLANS).flatMap((p) => Object.values(hostelScenes(p))),
]
const solid: BoxCollider[] = [
  ...buildSite().campus.colliders, ...shells.flatMap((b) => [...b.colliders]), ...inside.flatMap((b) => [...b.colliders]),
  ...(Object.entries(plants()) as [PropKind, PropItem[]][]).flatMap(([k, items]) => (propDef(k).solid ? propColliders(k, items) : [])), ...propColliders('lampPost', lamps()),
]
/** Solid things a person of radius `r` standing at a point would be inside of. Ramps are left out. */
const hits = ([x, y, z]: Readonly<P3>, r: number, among: readonly BoxCollider[] = solid) => among.filter(({ p, h, q }) => {
  if (q && (Math.abs(q[0]) > 0.01 || Math.abs(q[2]) > 0.01)) return false
  const a = q ? 2 * Math.atan2(q[1], q[3]) : 0, dx = x - p[0], dz = z - p[2], lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a)
  return Math.abs(lx) < h[0] + r && Math.abs(lz) < h[2] + r && p[1] - h[1] < y + 1.6 && p[1] + h[1] > y + 0.35
})
const say = (c: BoxCollider[]) => c.slice(0, 2).map((b) => `box ${b.p.map((v) => v.toFixed(2))} half ${b.h.map((v) => v.toFixed(2))}`).join('; ')
const clear = (name: string, p: Readonly<P3>, r: number, out: string[]) => { const h = hits(p, r); if (h.length) out.push(`${name} at ${p.map((v) => v.toFixed(2))}: ${say(h)}`) }

describe('the cast', () => {
  test('stands clear of walls and furniture', () => {
    const bad: string[] = []
    // Adrak bhaiya is inside his kiosk, which is solid to visitors.
    for (const n of NPCS) if (n.id !== 'adrak') clear(n.id, n.p, 0.2, bad)
    POSTS.forEach((p, i) => { if (!['eat', 'sit', 'read', 'type'].includes(p.clip)) clear(`post ${i} ${p.talk}`, p.p, 0.2, bad) })
    expect(bad).toEqual([])
  })
  test('nobody stands or walks inside the fest when it is set up', () => {
    const fest = new Batch(), bad: string[] = []
    buildFest(fest)
    const met = (name: string, p: P3) => { const h = hits(p, 0.2, fest.colliders); if (h.length) bad.push(`${name} at ${p.map((v) => v.toFixed(1))}: ${say(h)}`) }
    for (const n of NPCS) met(n.id, n.p)
    POSTS.forEach((p, i) => met(`post ${i}`, p.p))
    FEST_POSTS.forEach((p, i) => { met(`fest ${i}`, p.p); clear(`fest ${i}`, p.p, 0.2, bad) })
    for (const c of COLLECTIBLES) met(c.id, c.p)
    for (const t of TRAVEL) met(t.id, t.p)
    for (const [id, t] of tracksOf(ROUTES)) for (let s = 0; s < t.length; s += 0.5) {
      const q = sample(t, s, { x: 0, y: 0, z: 0, dx: 0, dz: 0, i: 0 })
      met(id, [q.x, q.y, q.z])
    }
    expect(bad.slice(0, 12)).toEqual([])
  })
  test('the laundry counter follows the chosen hostel', () => {
    const bad: string[] = [], reetha = NPCS.find((n) => n.id === 'reetha')!
    for (const hostel of Object.keys(HOSTELS) as HostelId[]) {
      useSave.getState().put({ hostel })
      placeLaundry()
      clear(`reetha ${hostel}`, reetha.p, 0.2, bad)
    }
    useSave.getState().put({ hostel: 'r1' })
    placeLaundry()
    expect(bad).toEqual([])
  })
  test('sits on real chairs, facing the way the chair does', () => {
    const chairs: Record<string, { p: Readonly<P3>; r?: number }[]> = { MESS: ground.furniture.chairs, DINING: [...CHAIRS, ...BENCHES], LIBRARY: library.chairs, CLASS: first.deskSeats }
    const bad: string[] = [], sat = { MESS: MESS_SEATS, DINING: DINING_SEATS, LIBRARY: LIBRARY_SEATS, CLASS: CLASS_SEATS }
    for (const [room, list] of Object.entries(sat)) for (const [x, y, z, heading] of list) {
      const near = chairs[room].map((c) => ({ c, d: Math.abs(c.p[1] - y) < 0.6 ? Math.hypot(c.p[0] - x, c.p[2] - z) : 99 })).sort((m, n) => m.d - n.d)[0]
      const turn = Math.abs(Math.atan2(Math.sin(heading - (near.c.r ?? 0)), Math.cos(heading - (near.c.r ?? 0))))
      if (near.d > 0.3 || turn > 0.5) bad.push(`${room} ${x},${y},${z}: chair ${near.d.toFixed(2)} m off, turned ${turn.toFixed(2)}`)
    }
    expect(bad).toEqual([])
  })
  test('walks round everything solid', () => {
    const bad: string[] = []
    for (const [id, t] of tracksOf(ROUTES)) for (let s = 0; s < t.length; s += 0.5) {
      const q = sample(t, s, { x: 0, y: 0, z: 0, dx: 0, dz: 0, i: 0 })
      // Walkers keep up to 0.55 m to one side.
      for (const o of [-0.55, 0, 0.55]) clear(id, [q.x + q.dz * o, q.y, q.z - q.dx * o], 0.2, bad)
    }
    expect(bad.slice(0, 12)).toEqual([])
  })
})
describe('things to find', () => {
  test('there are forty, each somewhere a visitor can stand', () => {
    expect(COLLECTIBLES).toHaveLength(40)
    expect(new Set(COLLECTIBLES.map((c) => c.id)).size).toBe(40)
    const bad: string[] = []
    for (const c of COLLECTIBLES) clear(c.id, c.p, 0.25, bad)
    for (const t of TOKENS) clear(t.id, t.p, 0.25, bad)
    expect(bad).toEqual([])
  })
})
describe('guidance', () => {
  test('quest spots are free floor', () => {
    const bad: string[] = []
    for (const q of QUESTS) for (const s of q.steps) { const t = s.spot && !s.spot.startsWith('hostel') ? targetOf(s) : null; if (t) clear(`${q.id}/${s.id}`, t.p, 0.15, bad) }
    for (const h of Object.keys(HOSTELS) as HostelId[]) for (const id of ['room', 'laundry', 'lobby']) clear(`${h} ${id}`, spotOf(`hostel:${id}`, h).p, 0.15, bad)
    for (const id of CUSTOM_IDS) clear(id, spotOf(`at:${id}`, 'r1').p, 0.15, bad)
    expect([...new Set(bad)]).toEqual([])
  })
  test('leads to the door from outside, the lift inside, then the room', () => {
    for (const r of ROOMS) {
      const spot = { p: r.spawn, name: r.name, room: r.id }, b = BUILDINGS.find((x) => x.id === r.building)!
      expect(leadTo(spot, 46, 0, 170).note).toMatch(/^Go in/)
      expect({ ...leadTo(spot, ...r.spawn) }.p).toEqual(r.spawn)
      if (r.level > 0) {
        const lead = { ...leadTo(spot, (b.core.x0 + b.core.x1) / 2, 0.15, (b.core.z0 + b.core.z1) / 2) }
        expect(lead.note).toMatch(/lift/)
        expect(hits(lead.p, 0.1), r.id).toEqual([])
      }
    }
  })
  test('under R1, the guide still leads round to its front door', () => {
    const { x0, x1, z0, z1 } = ROOMS.find((r) => r.id === 'pushpa-devi')!
    for (const ref of ['hostel:room', 'hostel:laundry', 'hostel:lobby']) for (let x = x0 + 0.5; x < x1; x += 2) for (let z = z0 + 0.5; z < z1; z += 5)
      expect(leadTo(spotOf(ref, 'r1'), x, 0.15, z).note, `${ref} from ${x} ${z}`).toMatch(/^Go in/)
    // The lobby itself, and the room upstairs, are inside as before.
    expect(leadTo(spotOf('hostel:room', 'r1'), -53, 0.15, 50).note).toMatch(/lift/)
    expect(leadTo(spotOf('hostel:room', 'r1'), -47, spotOf('hostel:room', 'r1').p[1], 42).note).toBe('')
  })
  test('knows where the lifts are before a building loads', () => {
    const real: Record<string, P3> = {
      [BLOCK_A.id]: LIFT_STOPS[0].spawn, [BLOCK_B.id]: liftStops(BLOCK_B, [[0, '']])[0].spawn, [BLOCK_C.id]: liftStops(BLOCK_C, [[0, '']])[0].spawn, [ARENA.id]: ARENA_STOPS[0].spawn,
      [R1.id]: liftSpot(R1, 0), [OLD_HOSTEL.id]: liftSpot(OLD_HOSTEL, 0), [NEW_HOSTEL.id]: liftSpot(NEW_HOSTEL, 0),
    }
    for (const [id, p] of Object.entries(real)) expect(Math.hypot(p[0] - LIFTS[id][0], p[2] - LIFTS[id][1]), id).toBeLessThan(0.3)
  })
  test('every stop on the map lands on free floor', () => {
    const bad: string[] = []
    for (const t of TRAVEL) clear(t.id, t.p, 0.2, bad)
    expect(bad).toEqual([])
  })
})

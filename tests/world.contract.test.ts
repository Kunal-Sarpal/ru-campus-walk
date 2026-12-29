import { describe, expect, test } from 'vitest'
import {
  ARENA, BASE, BLOCK_A, BLOCK_B, BLOCK_C, BRIDGES, BUILDINGS, DRIVE_STRIP, NEW_TOWER, PODIUM, POOL, PUSHPA_DEVI, R1, floorY, inner, type Box2, type Building, type DoorSpec, type Side,
} from '../src/world/buildings'
import { FLIGHTS, INNER_DOORS, PASSAGES, PLACES, ROOMS, SUNK, roomById, type Flight, type Room } from '../src/world/rooms'

const overlap = (a: Box2, b: Box2, e = 0.05) => a.x0 < b.x1 - e && b.x0 < a.x1 - e && a.z0 < b.z1 - e && b.z0 < a.z1 - e
const within = (x: number, z: number, b: Box2, e = 0) => x >= b.x0 - e && x <= b.x1 + e && z >= b.z0 - e && z <= b.z1 + e
const contains = (o: Box2, i: Box2) => i.x0 >= o.x0 - 0.01 && i.x1 <= o.x1 + 0.01 && i.z0 >= o.z0 - 0.01 && i.z1 <= o.z1 + 0.01
const building = (id: string): Building => BUILDINGS.find((b) => b.id === id)!
const cores = (b: Building) => [b.core, ...(b.core2 ? [b.core2] : [])].filter((c) => c.x1 > c.x0)
const OUT = { e: [1, 0], w: [-1, 0], s: [0, 1], n: [0, -1] } as const satisfies Record<Side, readonly [number, number]>
/** Inner faces a room may fill. The podium's rooms also reach under R1. */
const envelope = (b: Building): Box2 => (b === PUSHPA_DEVI ? { ...inner(b), x0: inner(R1).x0 } : inner(b))
/** The floor just inside a door, as wide as the door. */
const clearing = (d: Pick<DoorSpec, 'p' | 'side' | 'width'>, deep: number, dir = -1): Box2 => {
  const [ox, oz] = OUT[d.side], [x, , z] = d.p, h = d.width / 2 - 0.05, X = x + ox * deep * dir, Z = z + oz * deep * dir
  return ox ? { x0: Math.min(x, X), x1: Math.max(x, X), z0: z - h, z1: z + h } : { x0: x - h, x1: x + h, z0: Math.min(z, Z), z1: Math.max(z, Z) }
}
const levels = (r: Room) => Array.from({ length: r.tall }, (_, i) => r.level + i)

describe('building contract', () => {
  test('footprints do not overlap', () => {
    const all = [...BUILDINGS, NEW_TOWER]
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(overlap(a.rect, b.rect), `${a.id} ${b.id}`).toBe(false)))
  })
  test('ids are unique', () => {
    for (const list of [ROOMS, PLACES, PASSAGES, INNER_DOORS, FLIGHTS, BUILDINGS.flatMap((b) => b.doors), BUILDINGS.flatMap((b) => b.voids)]) expect(new Set(list.map((o) => o.id)).size).toBe(list.length)
    expect(ROOMS.some((r) => PASSAGES.some((p) => p.id === r.id))).toBe(false)
  })
  test.each(BUILDINGS)('$name doors sit on a wall, at an open floor', (b) => {
    for (const d of b.doors) {
      const [x, y, z] = d.p, [ox, oz] = OUT[d.side], h = d.width / 2, level = b.open.find((l) => Math.abs(floorY(b, l) - y) < 0.01)
      expect(level, d.id).toBeDefined()
      // The outer wall, or the inner edge of something open to the air on that floor. The whole width must fit.
      const on = (r: Box2, sign: 1 | -1) => (ox
        ? Math.abs((ox * sign > 0 ? r.x1 : r.x0) - x) < 0.01 && z - h > r.z0 && z + h < r.z1
        : Math.abs((oz * sign > 0 ? r.z1 : r.z0) - z) < 0.01 && x - h > r.x0 && x + h < r.x1)
      expect(on(b.rect, 1) || b.voids.some((v) => v.levels.includes(level!) && on(v, -1)), d.id).toBe(true)
      expect(d.width, d.id).toBeGreaterThanOrEqual(1.1)
      expect(d.height, d.id).toBeGreaterThanOrEqual(2.1)
      for (const c of cores(b)) expect(overlap(clearing(d, 1.2), c), `${d.id} opens clear of the core`).toBe(false)
    }
  })
  test.each(BUILDINGS)('$name windows sit on a wall and leave the doors on it alone', (b) => {
    for (const g of [...b.glazing, ...(b.airs ?? [])]) {
      const ew = g.side === 'e' || g.side === 'w', faces = [b.rect, ...b.voids].flatMap((r) => (ew ? [r.x0, r.x1] : [r.z0, r.z1]))
      expect(faces.some((v) => Math.abs(v - g.at) < 0.01), `${g.side} ${g.at}`).toBe(true)
      expect(g.to - g.from, `${g.side} ${g.at}`).toBeGreaterThan(1)
      expect(g.y1 - g.y0, `${g.side} ${g.at}`).toBeGreaterThan(1)
      for (const h of [...b.glazing, ...(b.airs ?? [])]) if (h !== g && h.side === g.side && h.at === g.at) expect(h.from >= g.to || h.to <= g.from || h.y0 >= g.y1 || h.y1 <= g.y0).toBe(true)
    }
  })
  test('bridges are level with their doors and meet them at both ends', () => {
    const doors = BUILDINGS.flatMap((b) => b.doors)
    for (const [bridge, ids] of [['stone-bridge', ['a-bridge', 'b-bridge']], ['link-2', ['b-link-2', 'c-link-2']], ['link-3', ['b-link-3', 'c-link-3']]] as const) {
      const r = BRIDGES.find((b) => b.id === bridge)!, ends: number[] = []
      for (const id of ids) {
        const d = doors.find((x) => x.id === id)!, ew = d.side === 'e' || d.side === 'w'
        expect(d.p[1]).toBeCloseTo(r.y)
        expect(within(d.p[0], d.p[2], r), id).toBe(true)
        expect(ew ? d.p[2] - d.width / 2 >= r.z0 && d.p[2] + d.width / 2 <= r.z1 : d.p[0] - d.width / 2 >= r.x0 && d.p[0] + d.width / 2 <= r.x1, id).toBe(true)
        ends.push(ew ? d.p[0] : d.p[2])
      }
      const [a, b] = ends.sort((p, q) => p - q)
      expect([a, b]).toEqual(bridge === 'stone-bridge' ? [r.x0, r.x1] : [r.z0, r.z1])
    }
  })
})

describe('rooms', () => {
  test('fit, and do not collide with each other, a core or open air', () => {
    for (const r of ROOMS) {
      const b = building(r.building)
      expect(contains(envelope(b), r), r.id).toBe(true)
      expect(r.x1 - r.x0 > 1.8 && r.z1 - r.z0 > 1.8, r.id).toBe(true)
      expect(b.open).toContain(r.level)
      // The library wraps round the lift it is entered from upstairs.
      if (r.id !== 'library') for (const c of cores(b)) expect(overlap(r, c), `${r.id} core`).toBe(false)
      for (const v of b.voids) {
        if (!levels(r).some((l) => v.levels.includes(l))) continue
        if (r.outdoor) expect(contains(v, r) || !overlap(v, r), `${r.id} ${v.id}`).toBe(true)
        // The mess door is a bite out of the mess's east side.
        else if (v.id !== 'mess-recess') expect(overlap(r, v), `${r.id} ${v.id}`).toBe(false)
      }
      for (const o of ROOMS) {
        if (o === r || o.building !== r.building || !levels(o).some((l) => levels(r).includes(l))) continue
        expect(overlap(r, o), `${r.id} ${o.id}`).toBe(false)
      }
    }
    for (const r of ROOMS.filter((o) => o.outdoor)) expect(building(r.building).voids.some((v) => v.levels.includes(r.level) && contains(v, r)), r.id).toBe(true)
  })
  test('under R1, the podium keeps clear of the hostel', () => {
    const under = [...ROOMS, ...PASSAGES].filter((r) => r.building === PUSHPA_DEVI.id)
    for (const r of under) for (const o of [R1.core, ...ROOMS.filter((x) => x.building === R1.id && x.level === 0)]) expect(overlap(r, o), r.id).toBe(false)
    expect(PODIUM.ceiling).toBeLessThan(PODIUM.glassTop)
    expect(PODIUM.deck).toBe(PUSHPA_DEVI.height)
    // The hostel's first open storey starts above the podium's roof.
    expect(floorY(R1, 3)).toBeGreaterThan(PODIUM.deck)
  })
  test('spawns stand on clear floor with room behind for the camera', () => {
    for (const r of ROOMS) {
      const [x, y, z] = r.spawn, b = building(r.building), dx = (r.x0 + r.x1) / 2 - x, dz = (r.z0 + r.z1) / 2 - z, d = Math.hypot(dx, dz)
      expect(y, r.id).toBeCloseTo(floorY(b, r.level))
      expect(within(x, z, r, -0.4), `${r.id} stands off the walls`).toBe(true)
      expect(d, `${r.id} looks somewhere`).toBeGreaterThan(0.9)
      for (const f of FLIGHTS) if (f.building === r.building && y > f.y0 - 0.5 && y < f.y1 - 0.01) expect(within(x, z, f, 0.3), `${r.id} on ${f.id}`).toBe(false)
      for (const v of b.voids) if (!r.outdoor && v.levels.includes(r.level)) expect(within(x, z, v, 0.4), `${r.id} in ${v.id}`).toBe(false)
    }
  })
  test('the sunken floor fits its room and leaves headroom below', () => {
    const r = roomById(SUNK.room), under = floorY(BLOCK_A, r.level) - SUNK.depth - SUNK.slab
    expect(SUNK.rows * SUNK.step).toBeCloseTo(SUNK.depth)
    expect(SUNK.front > r.z0 + 2 && SUNK.top < r.z1 - 1.8).toBe(true)
    expect((SUNK.top - SUNK.front) / SUNK.rows).toBeGreaterThanOrEqual(0.85)
    expect(under - floorY(BLOCK_A, r.level - 1)).toBeGreaterThanOrEqual(2.4)
    const d = INNER_DOORS.find((o) => o.id === 'a314')!
    expect(d.p[2] - d.width / 2).toBeGreaterThanOrEqual(SUNK.top - 0.01)
  })
  test('the student’s answers and the settled decisions hold', () => {
    expect([roomById('mini-auditorium').level, roomById('mini-auditorium').building]).toEqual([3, BLOCK_A.id])
    expect(roomById('auditorium').building).toBe(BLOCK_B.id)
    expect(roomById('orange-room').building).toBe(BLOCK_C.id)
    for (const [id, level] of [['a1-gallery', 1], ['a-corridor', 1], ['red-classroom', 1], ['a-507', 5]] as const) expect([roomById(id).building, roomById(id).level], id).toEqual([BLOCK_A.id, level])
    expect(R1.doors[0]).toMatchObject({ id: 'r1-main', side: 'w' })
    expect([roomById('pushpa-devi').look, roomById('terrace-garden').placement, NEW_TOWER.confidence]).toEqual(['inferred', 'inferred', 'inferred'])
    expect(BUILDINGS.some((b) => (b.id as string) === NEW_TOWER.id)).toBe(false)
  })
})

describe('corridors and inner doors', () => {
  test('corridors are wide enough and clear of rooms, cores and stairs', () => {
    for (const p of PASSAGES) {
      const b = building(p.building)
      expect(Math.min(p.x1 - p.x0, p.z1 - p.z0), p.id).toBeGreaterThanOrEqual(1.8)
      expect(contains(envelope(b), p), p.id).toBe(true)
      expect(b.open).toContain(p.level)
      for (const c of cores(b)) if (p.id !== 'arena-stair-head') expect(overlap(p, c), `${p.id} core`).toBe(false)
      for (const v of b.voids) if (v.levels.includes(p.level)) expect(overlap(p, v), `${p.id} ${v.id}`).toBe(false)
      for (const r of ROOMS) if (r.building === p.building && levels(r).includes(p.level) && !(r.id === 'library' && p.level === 3)) expect(overlap(p, r), `${p.id} ${r.id}`).toBe(false)
      for (const q of PASSAGES) if (q !== p && q.building === p.building && q.level === p.level) expect(overlap(p, q), `${p.id} ${q.id}`).toBe(false)
      const y = floorY(b, p.level)
      for (const f of FLIGHTS) if (f.building === p.building && y > f.y0 - 2.1 && y < f.y1 + 0.01) expect(overlap(p, f, 0), `${p.id} ${f.id}`).toBe(false)
    }
  })
  test('inner doors join the two spaces they name', () => {
    const find = (id: string): Box2 & { building: string; at: number[] } => {
      const [kind, of] = id.split(':')
      if (of) { const b = building(of); return { ...(kind === 'core' ? b.core : b.core2!), building: of, at: b.open } }
      const r = ROOMS.find((x) => x.id === id)
      if (r) return { ...r, at: levels(r) }
      const p = PASSAGES.find((x) => x.id === id)!
      return { ...p, at: [p.level] }
    }
    for (const d of INNER_DOORS) {
      expect(d.width, d.id).toBeGreaterThanOrEqual(1.1)
      expect(d.height, d.id).toBeGreaterThanOrEqual(2.1)
      const ew = d.side === 'e' || d.side === 'w', h = d.width / 2
      const [first, second] = d.joins.map(find)
      for (const s of [first, second]) {
        expect([s.building, s.at.includes(d.level)], `${d.id}`).toEqual([d.building, true])
        // On the edge of the space, give or take a wall, and as wide as the wall it stands in.
        const [lo, hi, from, to, at, along] = ew ? [s.x0, s.x1, s.z0, s.z1, d.p[0], d.p[2]] : [s.z0, s.z1, s.x0, s.x1, d.p[2], d.p[0]]
        expect(Math.min(Math.abs(at - lo), Math.abs(at - hi)), `${d.id} touches ${d.joins}`).toBeLessThan(0.35)
        if (d.id !== 'landing-gallery') expect(along - h >= from - 0.05 && along + h <= to + 0.05, `${d.id} fits ${d.joins}`).toBe(true)
      }
      // `side` points from the first space into the second.
      const [ox, oz] = OUT[d.side]
      expect(ox * ((second.x0 + second.x1) / 2 - d.p[0]) + oz * ((second.z0 + second.z1) / 2 - d.p[2]), d.id).toBeGreaterThan(0)
    }
  })
  test('every indoor room and corridor can be walked to from outside', () => {
    const reached = new Set<string>(), at = (b: string, x: number, z: number, l: number) => [
      ...ROOMS.filter((r) => r.building === b && levels(r)[0] === l && within(x, z, r, 0.35)), ...PASSAGES.filter((p) => p.building === b && p.level === l && within(x, z, p, 0.35)),
    ].map((o) => o.id)
    const all = BUILDINGS.flatMap((b) => b.doors.filter((d) => !d.shut).map((d) => ({ b, d })))
    for (const { b, d } of all) {
      const l = b.open.find((n) => Math.abs(floorY(b, n) - d.p[1]) < 0.01)!, [ox, oz] = OUT[d.side], x = d.p[0] - ox * 0.6, z = d.p[2] - oz * 0.6
      for (const id of [...at(b.id, x, z, l), ...(d.id === 'podium-west' ? at(PUSHPA_DEVI.id, x, z, 0) : [])]) reached.add(id)
    }
    // A stair reaches every open level, and whatever opens straight off it.
    for (let i = 0; i < 6; i++) for (const d of INNER_DOORS) if (d.kind !== 'shut') for (const [a, b] of [d.joins, [...d.joins].reverse()]) {
      if (!reached.has(a)) continue
      reached.add(b)
      if (b.startsWith('core')) INNER_DOORS.filter((o) => o.building === d.building && o.joins.some((j) => j.startsWith('core'))).forEach((o) => o.joins.forEach((j) => reached.add(j)))
    }
    for (const id of ['mess', 'a-mess-corridor', 'b-lobby', 'auditorium', 'library-landing', 'b-gallery', 'library', 'orange-room', 'pushpa-devi', 'podium-hall', 'podium-passage',
      'r1-lobby', 'r1-corridor', 'r1-room', 'r1-room-b', 'arena-lobby', 'salon', 'wellness', 'pool', 'arena-upper-lobby', 'lounge', 'gym', 'squash', 'sports-hall']) expect(reached.has(id), id).toBe(true)
    // Block A's floors open off its core, whose east side is open along the lift lobby.
    for (const id of ['a1-gallery', 'a-corridor', 'red-classroom']) expect(INNER_DOORS.some((d) => d.kind !== 'shut' && d.joins.includes(id)), id).toBe(true)
    expect(PASSAGES.find((p) => p.id === 'a1-lift-lobby')!.x0).toBe(BLOCK_A.core.x1)
  })
})

describe('stairs', () => {
  const along = (f: Flight) => (f.climbs === 'e' || f.climbs === 'w' ? f.x1 - f.x0 : f.z1 - f.z0)
  const wide = (f: Flight) => (f.climbs === 'e' || f.climbs === 'w' ? f.z1 - f.z0 : f.x1 - f.x0)
  /** Height of the walking line at a point of the flight's footprint. */
  const height = (f: Flight, x: number, z: number) => {
    const t = { e: x - f.x0, w: f.x1 - x, s: z - f.z0, n: f.z1 - z }[f.climbs] / along(f)
    return f.y0 + (f.y1 - f.y0) * Math.min(1, Math.max(0, t))
  }
  test('are gentle, wide and exactly as long as their steps', () => {
    for (const f of FLIGHTS) {
      const rise = (f.y1 - f.y0) / f.steps
      expect(rise, f.id).toBeLessThanOrEqual(0.18)
      expect(rise, f.id).toBeGreaterThan(0.12)
      expect(f.tread, f.id).toBeGreaterThanOrEqual(0.27)
      expect(along(f), f.id).toBeCloseTo(f.steps * f.tread, 2)
      expect(wide(f), f.id).toBeGreaterThanOrEqual(1.2)
    }
  })
  test('stay inside their building and their core', () => {
    for (const f of FLIGHTS) {
      const b = building(f.building)
      expect(contains(inner(b), f), f.id).toBe(true)
      if (/^(r1|arena)-/.test(f.id)) expect(cores(b).some((c) => contains(c, f)), f.id).toBe(true)
      else for (const c of cores(b)) expect(overlap(f, c), f.id).toBe(false)
    }
  })
  test('leave 2.1 m of headroom under each other and under the floors above', () => {
    for (const f of FLIGHTS) for (const g of FLIGHTS) {
      if (f === g || f.building !== g.building || !overlap(f, g, 0.01)) continue
      for (let x = Math.max(f.x0, g.x0); x <= Math.min(f.x1, g.x1); x += 0.1) for (let z = Math.max(f.z0, g.z0); z <= Math.min(f.z1, g.z1); z += 0.1) {
        const [lo, hi] = [height(f, x, z), height(g, x, z)].sort((a, b) => a - b)
        expect(hi - lo - 0.3, `${f.id} ${g.id}`).toBeGreaterThanOrEqual(2.1)
      }
    }
    // The red-barred stair rises beside, never under, the library: its slab starts south of the flights.
    for (const f of FLIGHTS.filter((o) => o.id.startsWith('b-red'))) expect(overlap(f, roomById('library'), 0)).toBe(false)
  })
  test('two flights of a pair meet on a landing at least as deep as they are wide', () => {
    const [a, b] = ['b-red-1', 'b-red-2'].map((id) => FLIGHTS.find((f) => f.id === id)!)
    expect([a.x0, a.x1, a.y1]).toEqual([b.x0, b.x1, b.y0])
    expect(b.y1).toBeCloseTo(floorY(BLOCK_B, 2))
    // Room to turn on floor 1 before the core, and to step off at both ends before the west wall.
    expect(a.x0 - inner(BLOCK_B).x0 - 6.8).toBeGreaterThanOrEqual(1.5)
    for (const [b2, prefix] of [[R1, 'r1-0'], [ARENA, 'arena-south-'], [ARENA, 'arena-north-']] as const) {
      const pair = FLIGHTS.filter((f) => f.id.startsWith(prefix)), core = cores(b2).find((c) => contains(c, pair[0]))!, up = pair[0]
      expect(pair, prefix).toHaveLength(2)
      expect(overlap(pair[0], pair[1], 0), prefix).toBe(false)
      expect(up.climbs === 'n' ? up.z0 - core.z0 : core.z1 - up.z1, `${prefix} half landing`).toBeGreaterThan(1.39)
    }
  })
  test('cores of open buildings have room for a lift and two flights a storey', () => {
    for (const b of BUILDINGS) for (const c of cores(b)) {
      const run = Math.ceil(b.storey / 2 / 0.18 - 1e-6) * 0.27, [short, long] = [c.x1 - c.x0, c.z1 - c.z0].sort((p, q) => p - q)
      expect(long, b.id).toBeGreaterThanOrEqual(run + 1.2)
      expect(short, b.id).toBeGreaterThanOrEqual(2.52)
    }
  })
  test('no door opens onto a step', () => {
    for (const b of BUILDINGS) for (const d of b.doors) for (const f of FLIGHTS) {
      if (d.id === 'b-auditorium-passage' || f.building !== b.id || Math.abs(d.p[1] - f.y0) > 1) continue
      expect(overlap(clearing(d, 1.2), f, 0), `${d.id} ${f.id}`).toBe(false)
    }
    for (const d of INNER_DOORS) for (const f of FLIGHTS) for (const dir of [1, -1]) {
      if (f.building !== d.building || Math.abs(d.p[1] - f.y0) > 1) continue
      if (/^arena-(lift|stair)|^r1-stair/.test(d.id)) continue
      expect(overlap(clearing(d, 1, dir), f, 0), `${d.id} ${f.id}`).toBe(false)
    }
  })
  test('the pool lies below its doors, and the ground is cut deeper than its basin', () => {
    const y = floorY(ARENA, 0)
    expect((y - POOL.deck) / POOL.risers).toBeCloseTo(0.15)
    expect(POOL.water).toBeLessThan(POOL.deck)
    expect(POOL.water - POOL.floor).toBeGreaterThan(1)
    expect(POOL.pit).toBeLessThanOrEqual(POOL.floor - 0.3)
    expect(POOL.steps.x0 - roomById('pool').x0).toBeGreaterThanOrEqual(1.5)
  })
})

describe('outdoors', () => {
  test('stops are outdoors', () => {
    for (const p of PLACES) for (const b of [...BUILDINGS, NEW_TOWER]) if (p.id !== 'chai-adda') expect(within(p.spawn[0], p.spawn[2], b.rect), `${p.id} ${b.id}`).toBe(false)
    for (const p of PLACES) expect(p.spawn[1], p.id).toBe(BASE)
  })
  test('the drive passes the new tower, its fence and the arrival spots', () => {
    const h = NEW_TOWER.hoarding
    expect(h.x).toBeLessThan(NEW_TOWER.rect.x0)
    expect(DRIVE_STRIP.x1).toBeLessThan(h.x)
    expect(DRIVE_STRIP.x1 - DRIVE_STRIP.x0).toBeGreaterThanOrEqual(6)
    for (const id of ['main-gate', 'forecourt']) expect(PLACES.find((p) => p.id === id)!.spawn[0], id).toBeLessThan(h.x - 1)
  })
})

import { describe, expect, it } from 'vitest'
import { INNER_DOORS, ROOMS } from '../src/world/rooms'
import { BLOCK_B, BLOCK_C, floorY, inner, type Building } from '../src/world/buildings'
import type { Batch } from '../src/kit'
import { buildCoreB } from '../src/interiors/blockBC/CoreB'
import { auditoriumAtlas, buildAuditorium } from '../src/interiors/blockBC/buildAuditorium'
import { AISLES, CROSS, CZ, FRONT_ROWS, HALF, NORTH_DOOR, ROOM, ROWS, SEAT, SLOT, STAGE, V, blocks, row, seatSpots } from '../src/interiors/blockBC/auditoriumPlan'
import { blockCAtlas, buildBlockC } from '../src/interiors/blockBC/buildBlockC'
import { corePlan, liftStops } from '../src/interiors/blockBC/core'
import { buildLibrary } from '../src/interiors/blockBC/buildLibrary'
import { libraryAtlas } from '../src/interiors/blockBC/libraryArt'
import { LENGTH, OVAL, STAIR, onStair, walkLine } from '../src/interiors/blockBC/stair'
import { SUTRAS } from '../src/interiors/blockBC/sutras'

const auditorium = buildAuditorium(), library = buildLibrary(), blockC = buildBlockC(), core = buildCoreB()

/** What a standing visitor with feet at a point would run into. Sloping colliders are floors and ramps, so they are left out. */
const blocked = (batches: Batch[], [x, y, z]: readonly [number, number, number], r = 0.25) => batches.flatMap((b) => b.colliders).filter(({ p, h, q }) => {
  if (q && (Math.abs(q[0]) > 0.01 || Math.abs(q[2]) > 0.01)) return false
  const a = q ? 2 * Math.atan2(q[1], q[3]) : 0, dx = x - p[0], dz = z - p[2]
  const lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a)
  return Math.abs(lx) < h[0] + r && Math.abs(lz) < h[2] + r && p[1] - h[1] < y + 1.7 && p[1] + h[1] > y + 0.3
})

describe('Maheshwara Sutras', () => {
  it('are the fourteen, in order, each closed by its marker', () => {
    expect(SUTRAS.map(([d]) => d).join(' ')).toBe('अइउण् ऋऌक् एओङ् ऐऔच् हयवरट् लण् ञमङणनम् झभञ् घढधष् जबगडदश् खफछठथचटतव् कपय् शषसर् हल्')
    for (const [d] of SUTRAS) expect(d.endsWith('\u094d')).toBe(true)
  })
  it('hold every consonant of the alphabet, h alone twice', () => {
    const sounds = SUTRAS.slice(4).map(([d]) => d.slice(0, -2)).join('')
    const all = 'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह'
    expect([...sounds].sort().join('')).toBe([...`${all}ह`].sort().join(''))
  })
  it('match their Latin spelling sound for sound', () => {
    const latin: Record<string, string> = {
      अ: 'a', इ: 'i', उ: 'u', ऋ: 'ṛ', ऌ: 'ḷ', ए: 'e', ओ: 'o', ऐ: 'ai', औ: 'au',
      क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ṅ', च: 'c', छ: 'ch', ज: 'j', झ: 'jh', ञ: 'ñ', ट: 'ṭ', ठ: 'ṭh', ड: 'ḍ', ढ: 'ḍh', ण: 'ṇ',
      त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 'ś', ष: 'ṣ', स: 's', ह: 'h',
    }
    for (const [d, l] of SUTRAS) {
      const letters = [...d]
      expect(letters.map((c, i) => (c === '\u094d' ? '' : latin[c] + (c >= 'क' && letters[i + 1] !== '\u094d' ? 'a' : ''))).join('')).toBe(l)
    }
  })
})

describe('auditorium', () => {
  const seats = seatSpots(floorY(BLOCK_B, 0))
  const u = (z: number) => CZ - z
  it('has its stage in the east and seats 350 inside the room, none on an aisle or over the way in from the passage', () => {
    expect(V.stage).toBeGreaterThan(V.floor)
    expect(seats).toHaveLength(350)
    for (const { p: [x, , z], row: r } of seats) {
      expect(x > ROOM.x0 && x < V.floor && z > ROOM.z0 + SEAT / 2 && z < ROOM.z1 - SEAT / 2).toBe(true)
      if (r < FRONT_ROWS) continue
      for (const [a, b] of AISLES) expect(u(z) + SEAT / 2 <= a + 0.001 || u(z) - SEAT / 2 >= b - 0.001, `row ${r} at ${u(z)}`).toBe(true)
      expect(u(z) + SEAT / 2 <= SLOT.u0 - SLOT.wall || u(z) - SEAT / 2 >= SLOT.u1 + SLOT.wall).toBe(true)
    }
    for (const [a, b] of AISLES) expect(b - a).toBeGreaterThan(1)
  })
  it('rises away from the stage in steps of at most 0.18 m where people walk', () => {
    for (let r = 1; r < ROWS; r++) {
      // Back rows climb two half steps in the aisles.
      const from = r === FRONT_ROWS ? CROSS : row(r - 1).y, up = row(r).y - from
      expect(up).toBeGreaterThan(0)
      expect(up / (r < FRONT_ROWS ? 1 : 2)).toBeLessThanOrEqual(0.18 + 1e-9)
      expect(row(r).v1).toBeLessThanOrEqual(row(r - 1).v0 + 1e-6)
    }
    // The last front row steps up onto the cross aisle, and the steps from the passage end level with it.
    expect(CROSS - row(FRONT_ROWS - 1).y).toBeLessThanOrEqual(0.18 + 1e-9)
    expect(CROSS / SLOT.steps).toBeLessThanOrEqual(0.18)
    for (let r = 0; r < ROWS; r++) for (const { u0, seats: n } of blocks(r)) expect(u0 >= -HALF && u0 + n * SEAT <= HALF).toBe(true)
  })
  it('gives every seat a clear view of the lectern over the heads two rows in front', () => {
    const eye = 1.15, head = 1.25, y0 = floorY(BLOCK_B, 0), target = y0 + STAGE + 0.6
    for (let r = 2; r < ROWS; r++) {
      const at = (k: number) => row(k).v0 + 0.42, from = y0 + row(r).y + eye, ahead = r - 2
      const line = from + ((target - from) * (at(ahead) - at(r))) / (V.stage + 2 - at(r))
      expect(line, `row ${r}`).toBeGreaterThan(y0 + row(ahead).y + head)
    }
  })
  it('keeps both ways in clear on foot', () => {
    const batches = [auditorium.batch, auditorium.carpet], y0 = floorY(BLOCK_B, 0)
    for (let z = ROOM.z0; z < ROOM.z0 + 1.6; z += 0.2) expect(blocked(batches, [NORTH_DOOR.p[0], y0, z]), `north ${z}`).toEqual([])
    for (let x = ROOM.x0 + 0.3; x < V.cross1 - 0.3; x += 0.2) {
      const step = Math.max(0, Math.min(SLOT.steps, Math.ceil((x - SLOT.v0) / SLOT.tread)))
      expect(blocked(batches, [x, y0 + (step * CROSS) / SLOT.steps, CZ - (SLOT.u0 + SLOT.u1) / 2]), `passage ${x}`).toEqual([])
    }
  })
})

describe('hung stair', () => {
  it('climbs one storey in even risers of at most 0.18 m', () => {
    expect(STAIR.riser * STAIR.risers).toBeCloseTo(BLOCK_B.storey, 6)
    expect(STAIR.riser).toBeLessThanOrEqual(0.18)
    expect(walkLine(-1)).toBe(0)
    expect(walkLine(LENGTH + 1)).toBeCloseTo(BLOCK_B.storey, 6)
    for (let s = -0.2; s < LENGTH + 0.2; s += 0.1) {
      const slope = (walkLine(s + 0.1) - walkLine(s)) / 0.1
      expect(slope).toBeGreaterThanOrEqual(-1e-9)
      expect(Math.atan(slope)).toBeLessThan((40 * Math.PI) / 180)
    }
  })
  it('stays inside the oval until it arrives on its rim', () => {
    const out = (s: number, side: number) => { const p = onStair(s, side); return Math.hypot((p.x - OVAL.x) / OVAL.rx, (p.z - OVAL.z) / OVAL.rz) }
    expect(out(LENGTH, 0)).toBeCloseTo(1, 2)
    for (let s = 0; s < LENGTH - 0.6; s += 0.2) for (const side of [-0.8, 0, 0.8]) expect(out(s, side)).toBeLessThan(1)
  })
})

describe('Blocks B and C together', () => {
  it('leave every contract spawn and doorway clear', () => {
    const own: Record<string, Batch[]> = { auditorium: [auditorium.batch, auditorium.carpet], library: [library.batch], 'b-lobby': [auditorium.batch], 'library-landing': [library.batch], 'c-reception': [blockC.batch], 'orange-room': [blockC.batch] }
    for (const [id, batches] of Object.entries(own)) expect(blocked(batches, ROOMS.find((r) => r.id === id)!.spawn), id).toEqual([])
    const doorway = (b: Building, batches: Batch[]) => {
      // A shut door has a solid lining behind it on purpose.
      for (const d of b.doors.filter((o) => !o.shut)) {
        const [ix, iz] = d.side === 'n' ? [0, 1] : d.side === 's' ? [0, -1] : d.side === 'w' ? [1, 0] : [-1, 0]
        for (const k of [0.1, 0.6, 1.1]) for (const s of [-0.3, 0, 0.3]) expect(blocked(batches, [d.p[0] + ix * k + iz * s, d.p[1], d.p[2] + iz * k + ix * s]), d.id).toEqual([])
      }
    }
    doorway(BLOCK_B, [auditorium.batch, auditorium.carpet, library.batch, core.batch])
    doorway(BLOCK_C, [blockC.batch])
  })
  it('leave every open inner doorway clear', () => {
    const all = { [BLOCK_B.id]: [auditorium.batch, auditorium.carpet, library.batch, core.batch], [BLOCK_C.id]: [blockC.batch] }
    for (const d of INNER_DOORS.filter((o) => all[o.building] && o.kind !== 'shut')) {
      const along = d.side === 'n' || d.side === 's'
      for (const k of [-0.6, 0, 0.6]) for (const s of [-0.3, 0, 0.3]) expect(blocked(all[d.building], [d.p[0] + (along ? s : k), d.p[1], d.p[2] + (along ? k : s)]), d.id).toEqual([])
    }
  })
  it('offer loose seats in the orange room and none in the lounge wall', () => {
    const r = ROOMS.find((o) => o.id === 'orange-room')!, inside = blockC.seats.filter(({ p: [x, , z] }) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1)
    expect(inside.length).toBeGreaterThan(24)
    for (const { p } of blockC.seats) expect(p[0] > BLOCK_C.rect.x0 && p[0] < BLOCK_C.rect.x1).toBe(true)
  })
  it('set the lift down on clear floor', () => {
    for (const [b, batches] of [[BLOCK_B, [auditorium.batch, library.batch, core.batch]], [BLOCK_C, [blockC.batch]]] as const) {
      for (const stop of liftStops(b, [[0, ''], [2, ''], [3, '']])) expect(blocked([...batches], stop.spawn), `${b.name} ${stop.level}`).toEqual([])
      expect(corePlan(b).lift).toBeGreaterThan(b.core.z0)
    }
  })
  it('stay inside their buildings', () => {
    for (const [b, batches] of [[BLOCK_B, [auditorium.batch, auditorium.carpet, library.batch, core.batch]], [BLOCK_C, [blockC.batch]]] as const) {
      const r = inner(b)
      for (const g of batches.flatMap((x) => x.materials.map((m) => x.toGeometry(m)!))) {
        g.computeBoundingBox()
        const { min, max } = g.boundingBox!
        expect(min.x).toBeGreaterThan(r.x0 - 0.31)
        expect(max.x).toBeLessThan(r.x1 + 0.31)
        expect(min.z).toBeGreaterThan(r.z0 - 0.31)
        expect(max.z).toBeLessThan(r.z1 + 0.31)
        expect(max.y).toBeLessThan(b.height)
      }
    }
  })
  it('keep to their share of the budget', () => {
    const triangles = [auditorium.batch, auditorium.carpet, library.batch, blockC.batch, core.batch].reduce((n, b) => n + b.triangles, 0)
    expect(triangles).toBeLessThan(150_000)
  })
  it('have a picture for every sign', () => {
    for (const atlas of [auditoriumAtlas, libraryAtlas, blockCAtlas]) expect(atlas.cells.size).toBeGreaterThan(5)
  })
})

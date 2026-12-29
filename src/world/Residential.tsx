import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { Batch, BatchMesh, KitClock, skipFine, type MatKey } from '../kit'
import { sitAt, useInteractable } from '../player'
import { useZone } from '../stage'
import { Later } from './Later'
import { ARENA, NEW_HOSTEL, OLD_HOSTEL, PUSHPA_DEVI, R1, type Box2, type Building } from './buildings'
import { away, outlook } from './nearInteriors'
import { Entrance, frameDoors } from './residential/Entrances'
import { Signs } from './residential/Signs'
import { buildArena } from './residential/arena'
import { CHAI, CHAIRS, SEAT, SOFFIT, buildChai, type Chair } from './residential/chai'
import { buildNewHostel, buildOldHostel } from './residential/hostels'
import { buildR1 } from './residential/r1'

const R1_DOORS = [...R1.doors, ...PUSHPA_DEVI.doors]

const make = (...steps: ((b: Batch) => void)[]) => {
  const b = new Batch()
  steps.forEach((f) => f(b))
  return b
}

/** Things too small to make out from afar: pots, beds, steps, handles, pools of lamplight. */
const SMALL: ReadonlySet<string> = new Set<MatKey>(['foliage', 'earth', 'hedge', 'granite', 'timber', 'fabric', 'chrome', 'light', 'clearGlass', 'lampPool', 'books', 'floorTile', 'marble', 'gloss', 'steel'])
const SMALL_FROM = 105
/** Gone a good way further off: cooling units, screens, lamps on walls. */
const MIDDLING: ReadonlySet<string> = new Set<MatKey>(['plastic', 'jali', 'lampGlow'])
const MIDDLING_FROM = 170

// One batch per place, so whatever is out of view costs nothing.
const R1_BOX = { ...R1.rect, x1: PUSHPA_DEVI.rect.x1 }
const r1 = () => make(buildR1, (b) => frameDoors(b, R1), (b) => frameDoors(b, PUSHPA_DEVI))
const old = () => make(buildOldHostel, (b) => frameDoors(b, OLD_HOSTEL))
const fresh = () => make(buildNewHostel, (b) => frameDoors(b, NEW_HOSTEL))
const arena = () => make(buildArena, buildChai, (b) => frameDoors(b, ARENA))

/** One building's shell. Left out when walls hide it, and without its small things from far off. Its colliders always stay. */
function Shell({ build, rect, doors }: { build: () => Batch; rect: Box2; doors: Building['doors'] }) {
  const root = useRef<Group>(null), batch = useMemo(build, [build])
  useFrame(({ camera }) => {
    const g = root.current
    if (!g) return
    const { x, y, z } = camera.position, d = away(rect, x, z), tier = d < SMALL_FROM ? 0 : d < MIDDLING_FROM ? 1 : 2
    g.visible = outlook(rect, x, y, z)
    if (g.userData.tier === tier) return
    g.userData.tier = tier
    skipFine(g.children[0], tier > 0)
    // The glass of the doors, a few pixels by now. Their frames belong to the shell.
    for (let i = 1; i < g.children.length; i++) g.children[i].visible = tier < 2
    g.children[0].traverse((o) => {
      if (SMALL.has(o.name)) o.visible = tier === 0
      else if (MIDDLING.has(o.name)) o.visible = tier < 2
    })
  })
  return (
    <group ref={root}>
      <BatchMesh batch={batch} />
      {doors.map((d) => <Entrance key={d.id} door={d} />)}
    </group>
  )
}

function Seat({ chair: { p, r }, id }: { chair: Chair; id: string }) {
  useInteractable({ id, position: p, radius: 1.1, label: 'Sit down', onInteract: () => sitAt([p[0], p[1] + SEAT, p[2]], r) })
  return null
}

/** Shells of the three hostels, Pushpa Devi Dining Hall and Learners Arena, with the covered Chai Adda corner. */
export default function Residential() {
  // Under the arena: no rain and a lit ceiling, though two sides are open.
  useZone({ min: [CHAI.x0, 0, CHAI.z0], max: [CHAI.x1, SOFFIT, CHAI.z1], surface: 'stone' })
  return (
    <group name="residential">
      <KitClock />
      <Later><Shell build={r1} rect={R1_BOX} doors={R1_DOORS} /></Later>
      <Later><Shell build={old} rect={OLD_HOSTEL.rect} doors={OLD_HOSTEL.doors} /></Later>
      <Later><Shell build={fresh} rect={NEW_HOSTEL.rect} doors={NEW_HOSTEL.doors} /></Later>
      <Later><Shell build={arena} rect={ARENA.rect} doors={ARENA.doors} /></Later>
      {CHAIRS.map((c, i) => <Seat key={i} id={`chai-seat-${i}`} chair={c} />)}
      <Later><Signs /></Later>
    </group>
  )
}

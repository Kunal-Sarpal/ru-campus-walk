/**
 * Stairs and lift of Blocks B and C: a landing on the west side, a dog-leg stair in the south-east, the lift
 * beside it. Pure geometry; `Core.tsx` shows it for Block B, and Block C bakes it into its own batch.
 */
import { doorFrame, putProp, slab, stairwell, wall, type Batch } from '../../kit'
import type { LiftStop } from '../../world/lift'
import type { Building } from '../../world/buildings'
import { decal, text, type Atlas, type Cells } from './atlas'
import { C, SLAB, STOREY, Y, onWall, shutDoor, skirting, soffit } from './shared'
import { CEILING } from './sizes'

const FLIGHT = 1.5, GAP = 0.12, DEPTH = 12 * 0.3 + 1.5

/** Where things are in a core. `front` is the edge between the landing and the stair. */
export function corePlan({ core }: Building) {
  const front = core.x1 - DEPTH, south = core.z1 - 0.06, north = south - (FLIGHT * 2 + GAP)
  return { ...core, front, south, north, lift: (core.z0 + north) / 2 }
}

export interface CoreDoor { level: number; z: number; width: number; height: number; open: boolean }

export const coreCells = (key: string, floors: readonly (readonly [string, string])[]): Cells => ({
  [`${key}-board`]: [420, 420, text(floors.map(([n, name]) => `${n}   ${name}`), { color: '#ffffff', background: '#a81f2d', align: 'left', sizes: floors.map(() => 1), weight: 600, pad: 0.09 })],
  ...Object.fromEntries(floors.map(([n]) => [`${key}-${n}`, [150, 170, text([n], { color: C.maroon, pad: 0.02 })] as const])),
  [`${key}-closed`]: [420, 90, text(['Level 1 is closed to visitors'], { color: '#ffffff', background: '#4b4f54', weight: 600 })],
  [`${key}-lift`]: [150, 64, text(['LIFT'], { color: '#ffffff', background: '#a81f2d' })],
})

export function buildCore(b: Batch, art: Batch, atlas: Atlas, key: string, building: Building, doors: readonly CoreDoor[]): void {
  const p = corePlan(building), top = CEILING[3]
  const mid = (p.x0 + p.front) / 2

  // Walls: west with the doorways, one storey at a time so slabs can meet it; the rest run full height.
  for (const [level, y] of Y.slice(0, 4).entries()) {
    const height = level === 3 ? top - y : STOREY, here = doors.filter((d) => d.level === level)
    wall(b, {
      from: [p.x0 - 0.1, p.z0], to: [p.x0 - 0.1, p.z1], y, height, material: 'plaster', color: C.white, collide: true,
      openings: here.filter((d) => d.open).map((d) => ({ at: d.z - p.z0, width: d.width, height: d.height, fill: 'open' as const })),
    })
    for (const d of here) {
      if (d.open) b.at([p.x0 - 0.1, y, d.z], Math.PI / 2, () => doorFrame(b, [0, 0, 0], d.width, d.height, 0.2, '#4a4038'))
      else onWall(b, [p.x0, p.z1], [p.x0, p.z0], y, () => shutDoor(b, p.z1 - d.z, 0, { w: d.width / 2, h: d.height, pair: true, glazed: true, color: '#7a5a43' }))
    }
    // The wall in front of the lift shaft, and the skirtings of the landing.
    wall(b, { from: [p.front + 0.1, p.z0], to: [p.front + 0.1, p.north], y, height, material: 'plaster', color: '#dcd6ca', openings: [] })
    onWall(b, [p.front, p.z0], [p.front, p.north], y, (n) => {
      const at = p.lift - p.z0
      skirting(b, 0, at - 0.75)
      skirting(b, at + 0.75, n)
      for (const s of [-1, 1]) {
        b.box('paint', [at + s * 0.29, 1.08, 0.018], [0.57, 2.16, 0.02], { color: '#b4babf', omit: 'z' })
        b.box('paint', [at + s * 0.66, 1.13, 0.03], [0.14, 2.26, 0.06], { color: '#9aa1a7', omit: 'z' })
      }
      b.box('paint', [at, 2.23, 0.03], [1.2, 0.14, 0.06], { color: '#9aa1a7', omit: 'z' })
      b.box('paint', [at + 0.95, 1.12, 0.02], [0.12, 0.24, 0.03], { color: '#3a3f45', omit: 'z' })
      b.box('light', [at + 0.95, 1.16, 0.037], [0.04, 0.04, 0.008])
    })
    const face = -Math.PI / 2
    decal(art, atlas, `${key}-lift`, [p.front - 0.02, y + 2.52, p.lift], face, 0.42, 0.18)
    decal(art, atlas, `${key}-${level}`, [p.front - 0.012, y + 1.75, p.z0 + 0.6], face, 0.62, 0.7)
    decal(art, atlas, `${key}-board`, [p.front - 0.02, y + 1.55, p.north - 0.72], face, 0.95, 0.95)
    if (level === 1) decal(art, atlas, `${key}-closed`, [p.x0 + 0.03, y + 2.45, here[0]?.z ?? mid], Math.PI / 2, 1.5, 0.32)
    // Floor and the ceiling above it.
    if (level === 0) slab(b, { x: [p.x0 - 0.1, p.x1], z: [p.z0, p.z1], y, thickness: 0.3, material: 'granite', under: 'plaster' })
    else slab(b, { x: [p.x0 - 0.1, p.front], z: [p.z0, p.z1], y, thickness: SLAB, material: 'granite', under: 'plaster', edge: 'plaster' })
    const under = level === 3 ? top : Y[level + 1] - SLAB
    for (const z of [p.z0 + 2.1, p.z1 - 2.1]) putProp(b, 'panelLight', [mid, under, z])
  }
  const height = top - Y[0]
  wall(b, { from: [p.front, p.north - 0.05], to: [p.x1, p.north - 0.05], y: Y[0], height, thickness: 0.1, material: 'plaster', color: C.white })
  wall(b, { from: [p.x0 - 0.2, p.z1 + (key === 'b' ? 0.15 : -0.02)], to: [p.x1, p.z1 + (key === 'b' ? 0.15 : -0.02)], y: Y[0], height, thickness: key === 'b' ? 0.3 : 0.04, material: 'plaster', color: C.white })
  // Block B's shell closes the north side; in Block C the rest of the floor does.
  wall(b, { from: [p.x0 - 0.2, p.z0 + (key === 'b' ? 0.02 : -0.1)], to: [p.x1, p.z0 + (key === 'b' ? 0.02 : -0.1)], y: Y[0], height, thickness: key === 'b' ? 0.04 : 0.2, material: 'plaster', color: C.white })
  wall(b, { from: [p.x1 - 0.02, p.north], to: [p.x1 - 0.02, p.south], y: Y[0], height, thickness: 0.04, material: 'plaster', color: C.white })
  soffit(b, 'plaster', [p.x0, p.x1], [p.z0, p.z1], top, C.white)

  const rail = { color: '#4b5157', handrail: '#9b2230', bars: 0.16 }
  stairwell(b, { p: [p.front, Y[0], (p.north + p.south) / 2], ry: -Math.PI / 2, width: FLIGHT, gap: GAP, floorHeight: STOREY, floors: 3, landing: 1.5, material: 'granite', color: '#d9d6cf', rail })
  // The low space under the first flight coming down is shut off.
  const half = (p.north + p.south) / 2 - GAP / 2
  wall(b, { from: [p.front + 0.3, p.north], to: [p.front + 0.3, half], y: Y[0], height: STOREY - 0.42, thickness: 0.08, material: 'plaster', color: '#dcd6ca' })
  // Lights over the half landings, where the shaft is darkest.
  for (const y of [Y[0], Y[1], Y[2]]) b.box('light', [p.x1 - 0.07, y + STOREY / 2 + 2.25, (p.north + p.south) / 2], [0.05, 0.08, 1.4], { omit: 'X' })
}

/** Lift menu for a core: you step out onto the landing, facing the doorway. */
export const liftStops = (building: Building, labels: readonly (readonly [level: number, label: string])[]): LiftStop[] => {
  const p = corePlan(building)
  return labels.map(([level, label]) => ({ level, label, spawn: [p.front - 1.1, Y[level], p.lift], heading: Math.PI / 2 }))
}

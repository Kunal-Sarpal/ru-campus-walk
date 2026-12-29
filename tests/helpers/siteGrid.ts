import * as THREE from 'three'
import { propColliders, propDef, type BoxCollider, type PropItem, type PropKind } from '../../src/kit'
import type { P2 } from '../../src/types'
import * as contract from '../../src/world/buildings'
import { buildSite } from '../../src/world/site/build'
import { cars } from '../../src/world/site/parking'
import { lamps, plants } from '../../src/world/site/planting'

export const BUILDINGS = [contract.BLOCK_A, contract.BLOCK_B, contract.BLOCK_C, contract.R1, contract.PUSHPA_DEVI, contract.OLD_HOSTEL, contract.NEW_HOSTEL, contract.ARENA]
export const { campus } = buildSite()
export const solid: BoxCollider[] = [
  ...campus.colliders,
  ...(Object.entries(plants()) as [PropKind, PropItem[]][]).flatMap(([k, items]) => (propDef(k).solid ? propColliders(k, items) : [])),
  ...propColliders('lampPost', lamps()), ...propColliders('car', cars()),
]
export const inside = (p: readonly P2[], x: number, z: number) => p.reduce((odd, [ax, az], i) => {
  const [bx, bz] = p[(i + 1) % p.length]
  return az > z !== bz > z && x < ax + ((bx - ax) * (z - az)) / (bz - az) ? !odd : odd
}, false)

/** Half-metre map of where a player (0.3 m round, 1.7 m tall) can stand on the level ground. */
export const X0 = -140, Z0 = -200, NX = 580, NZ = 960, STEP = 0.5
export const blocked = new Uint8Array(NX * NZ)
export const index = (x: number, z: number) => Math.round((z - Z0) / STEP) * NX + Math.round((x - X0) / STEP)
{
  const q = new THREE.Quaternion(), v = new THREE.Vector3()
  for (const c of solid) {
    q.set(...(c.q ?? [0, 0, 0, 1])).invert()
    const r = Math.hypot(...c.h) + 0.6
    // Heights a player's body passes through; anything under 0.26 m is a step.
    for (const y of [0.45, 1, 1.6]) for (let x = Math.ceil((c.p[0] - r) / STEP) * STEP; x <= c.p[0] + r; x += STEP) for (let z = Math.ceil((c.p[2] - r) / STEP) * STEP; z <= c.p[2] + r; z += STEP) {
      if (x < X0 || z < Z0 || x >= X0 + NX * STEP || z >= Z0 + NZ * STEP) continue
      v.set(x - c.p[0], y - c.p[1], z - c.p[2]).applyQuaternion(q)
      if (Math.abs(v.x) < c.h[0] + 0.3 && Math.abs(v.y) < c.h[1] && Math.abs(v.z) < c.h[2] + 0.3) blocked[index(x, z)] = 1
    }
  }
  for (const { rect: r, voids } of BUILDINGS) for (let x = Math.ceil(r.x0 / STEP) * STEP; x <= r.x1; x += STEP) for (let z = Math.ceil(r.z0 / STEP) * STEP; z <= r.z1; z += STEP) {
    if (!(voids ?? []).some((o) => x > o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1)) blocked[index(x, z)] = 1
  }
}
export const reached = new Uint8Array(NX * NZ)
{
  const queue = [index(46.5, 174)]
  reached[queue[0]] = 1
  for (let i = 0; i < queue.length; i++) for (const d of [1, -1, NX, -NX]) {
    const n = queue[i] + d
    if (n >= 0 && n < reached.length && !reached[n] && !blocked[n]) {
      reached[n] = 1
      queue.push(n)
    }
  }
}

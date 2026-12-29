import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { ConeGeometry, CylinderGeometry, type PointLight } from 'three'
import { nightFactor } from '../../env'
import { Batch, BatchMesh, Props } from '../../kit'
import { playerPose } from '../../player'
import { word } from '../../world/site/letters'
import type { P3 } from '../../types'
import { CLANS } from '../data/clans'
import { npcById } from '../data/npcs'
import { groundY } from '../data/places'
import { useGame } from '../../state/store'
import { useSave } from '../save'
import { NEEM } from '../../world/site/data'
import { BOTTLES, TABLE, TABLE_TOP } from './ballistics'

const MARIGOLD = '#f0a21c', RED = '#c3202f', CREAM = '#f5f0e8', WOOD = '#8a5a34'

const SHADES = ['#ffb04a', '#ff8a5a', '#ffd98a']
/** Paper lantern on a string. They light up after dark. */
const lantern = (b: Batch, [x, y, z]: P3, top: number, i: number) => {
  b.tube('paint', [x, top, z], [x, y + 0.13, z], 0.006, { color: '#33363a', seg: 3 })
  b.geometry('lampGlow', new CylinderGeometry(0.1, 0.07, 0.2, 8), [x, y, z], { color: SHADES[i % 3] })
}
const UV: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]]
/** Lantern light lying on the ground or a table top. */
const pool = (b: Batch, x: number, y: number, z: number, rx: number, rz: number) => b.quad('lampPool', [[x - rx, y, z + rz], [x + rx, y, z + rz], [x + rx, y, z - rz], [x - rx, y, z - rz]], { uv: UV })

/** Ring toss stall: a cloth-covered table of painted bottles, two bamboo poles, a banner and paper lanterns. */
function stall(b: Batch) {
  b.at([TABLE[0], groundY(TABLE[0], TABLE[1]), TABLE[1]], 0, () => {
    b.box('fabric', [0, TABLE_TOP / 2, 0], [3, TABLE_TOP, 1.9], { color: RED, omit: 'y', collide: true })
    b.box('fabric', [0, TABLE_TOP + 0.004, 0], [3.04, 0.012, 1.94], { color: '#e8d9b4' })
    for (let i = 0; i < 12; i++) b.box('fabric', [-1.375 + i * 0.25, TABLE_TOP - 0.09, 0.975], [0.23, 0.18, 0.012], { color: i % 2 ? MARIGOLD : CREAM })
    BOTTLES.forEach(([x, z], i) => {
      const color = ['#2f7f86', '#d2691e', '#6b7a1c', '#9c2f63'][i % 4], y = TABLE_TOP + 0.01
      b.geometry('gloss', new CylinderGeometry(0.052, 0.056, 0.17, 10), [x, y + 0.085, z], { color })
      b.geometry('gloss', new CylinderGeometry(0.02, 0.05, 0.06, 10), [x, y + 0.2, z], { color })
      b.geometry('gloss', new CylinderGeometry(0.018, 0.02, 0.07, 8), [x, y + 0.262, z], { color: CREAM })
    })
    for (const s of [-1, 1]) {
      b.tube('paint', [s * 1.75, 0, -1.05], [s * 1.75, 2.75, -1.05], 0.035, { color: WOOD, seg: 7 })
      b.collider([s * 1.75, 1.3, -1.05], [0.1, 2.6, 0.1])
    }
    b.tube('paint', [-1.9, 2.68, -1.05], [1.9, 2.68, -1.05], 0.028, { color: WOOD, seg: 7 })
    b.box('fabric', [0, 2.24, -1.05], [3.1, 0.66, 0.02], { color: MARIGOLD })
    word(b, 'ring toss', [0, 2.13, -1.035], 0.34, { color: '#8c2331', depth: 0.02 })
    for (let i = 0; i < 5; i++) lantern(b, [-1.5 + i * 0.75, 1.72 + Math.abs(i - 2) * 0.06, -0.95], 2.66, i)
    pool(b, 0, TABLE_TOP + 0.016, 0, 2.6, 1.7)
    pool(b, 0, 0.035, 1.6, 5.4, 5)
    b.quad('lampPool', [[-2.2, 1.3, -1.03], [2.2, 1.3, -1.03], [2.2, 2.9, -1.03], [-2.2, 2.9, -1.03]], { uv: UV })
    // Where to stand.
    b.box('paint', [0, 0.012, 3.75], [1.8, 0.012, 0.07], { color: CREAM, omit: 'y' })
  })
}
/** A pennant on a pole behind each clan captain. */
function clanFlags(b: Batch) {
  for (const c of CLANS) {
    const { p } = npcById(c.captain), x = p[0] + 0.35, z = p[2] - 0.55
    b.tube('paint', [x, 0, z], [x, 2.7, z], 0.022, { color: WOOD, seg: 6 })
    b.collider([x, 1.2, z], [0.08, 2.4, 0.08])
    b.box('fabric', [x + 0.34, 2.36, z], [0.66, 0.44, 0.016], { color: c.color })
    b.box('fabric', [x + 0.34, 2.36, z], [0.19, 0.19, 0.024], { color: CREAM, rot: [0, 0, Math.PI / 4] })
    b.geometry('paint', new ConeGeometry(0.04, 0.09, 6), [x, 2.74, z], { color: MARIGOLD })
  }
  // A line of lanterns from pole to pole, and a few more hung in the neem.
  const poles = CLANS.map((c) => npcById(c.captain).p).sort((a, z) => a[0] - z[0])
  for (let i = 0; i < poles.length - 1; i++) {
    const [a, c] = [poles[i], poles[i + 1]], ax = a[0] + 0.35, az = a[2] - 0.55, bx = c[0] + 0.35, bz = c[2] - 0.55
    b.tube('paint', [ax, 2.02, az], [bx, 2.02, bz], 0.008, { color: '#33363a', seg: 3 })
    for (const k of [0.3, 0.7]) lantern(b, [ax + (bx - ax) * k, 1.82, az + (bz - az) * k], 2.02, i + k * 10)
  }
  pool(b, 12.4, 0.035, 40, 5.6, 4.6)
  const [nx, nz] = NEEM
  for (const [i, [dx, dz, y]] of ([[1.7, 1.2, 3.1], [-1.5, 1.6, 2.9], [0.3, 2.7, 3.3], [-2.4, -0.6, 3.2], [2.3, -1.3, 3]] as const).entries()) lantern(b, [nx + dx, y, nz + dz], 6.2, i)
  pool(b, nx, 0.035, nz + 1, 7.5, 7)
}
/** Six marked places at the edge of the Miyawaki bed, and the tap down the drive. */
export const plot = (slot: number): P3 => [41.95, 0.06, 112.4 + (slot % 6) * 0.72]
function garden(b: Batch) {
  for (let i = 0; i < 6; i++) {
    const [x, , z] = plot(i)
    b.geometry('paint', new CylinderGeometry(0.16, 0.25, 0.08, 9), [x, 0.06, z], { color: '#5b3f2a' })
    b.box('paint', [x + 0.32, 0.17, z], [0.03, 0.3, 0.03], { color: WOOD })
    b.box('paint', [x + 0.32, 0.29, z], [0.02, 0.1, 0.17], { color: CREAM })
  }
  const [x, z] = [42.4, 129.6]
  b.box('paint', [x, 0.42, z], [0.16, 0.84, 0.16], { color: '#8f8a80', collide: true })
  b.tube('paint', [x + 0.05, 0.72, z], [x + 0.26, 0.72, z], 0.016, { color: '#b08d3c', seg: 6 })
  b.tube('paint', [x + 0.25, 0.725, z], [x + 0.25, 0.64, z], 0.016, { color: '#b08d3c', seg: 6 })
  b.geometry('paint', new CylinderGeometry(0.14, 0.11, 0.24, 10), [x + 0.27, 0.13, z], { color: '#4f86a8' })
}
/** The fallen model Kokum is putting back together: loose jali squares on a low easel. */
function kokumBench(b: Batch) {
  const [x, z] = [-8.5, 89.6], y = groundY(x, z)
  b.at([x, y, z], Math.PI / 2, () => {
    b.box('paint', [0, 0.4, 0], [1.3, 0.06, 0.6], { color: WOOD, collide: true })
    for (const s of [-1, 1]) b.box('paint', [s * 0.55, 0.19, 0], [0.06, 0.38, 0.5], { color: '#6d4527' })
    b.jali([-0.22, 0.81, -0.12], 0.72, 0.72, { rim: 0.05, depth: 0.05 })
    for (let i = 0; i < 3; i++) b.box('paint', [0.38 + (i % 2) * 0.05, 0.45 + i * 0.045, 0.06], [0.24, 0.04, 0.24], { rot: [0, i * 0.4, 0], color: '#eadfc6' })
  })
}

const LAWN = { at: [NEEM[0] - 3, 3.1, NEEM[1] - 1.5], color: '#ffcb8c', power: 28 } as const
const SHOW = { at: [-12, 5.2, -79.5], color: '#ffb7ae', power: 30 } as const
/** One light for the grounds after dark: over the lawn for the lanterns, or before the stage on fest nights. It stays mounted, so shaders never rebuild. */
function LanternLight() {
  const light = useRef<PointLight>(null), high = useGame((s) => s.quality !== 'low'), spot = useRef<typeof LAWN | typeof SHOW | null>(null)
  useFrame(() => {
    if (!light.current) { spot.current = null; return }
    const want = useSave.getState().fest && playerPose.position.z < -30 ? SHOW : LAWN
    if (want !== spot.current) {
      light.current.position.set(want.at[0], want.at[1], want.at[2])
      light.current.color.set(want.color)
      spot.current = want
    }
    light.current.intensity = nightFactor.current * want.power
  })
  return high ? <pointLight ref={light} intensity={0} distance={24} decay={1.35} /> : null
}

export function SetPieces() {
  const batch = useMemo(() => {
    const b = new Batch()
    stall(b)
    clanFlags(b)
    garden(b)
    kokumBench(b)
    return b
  }, [])
  const saplings = useSave((s) => s.saplings), hours = useSave((s) => Math.floor(s.clock))
  const plants = useMemo(() => saplings.map(({ slot, at }) => ({ p: plot(slot), r: slot * 1.7, s: 0.28 + 0.5 * Math.min(1, Math.max(0, hours - at) / 40) })), [saplings, hours])
  return (
    <>
      <BatchMesh batch={batch} />
      <LanternLight />
      {plants.length > 0 && <Props kind="sapling" items={plants} />}
    </>
  )
}

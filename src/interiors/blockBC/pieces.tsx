/** The few React pieces these interiors share. */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { nightFactor } from '../../env'
import { Colliders, rng, type Batch, type MatKey } from '../../kit'
import { SEAT_HEIGHT, playerPose, registerInteractable, sitAt, usePlayerState } from '../../player'
import type { Interactable, P3 } from '../../types'
import type { Atlas } from './atlas'

/** One material of a batch, shown with a material of our own. */
function useMesh(batch: Batch, key: MatKey, make: () => { material: THREE.Material; dispose: () => void }, order = 0, receive = false) {
  const mesh = useMemo(() => {
    const { material, dispose } = make()
    const m = new THREE.Mesh(batch.toGeometry(key), material)
    m.renderOrder = order
    m.matrixAutoUpdate = false
    m.receiveShadow = receive
    return { m, dispose }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batch])
  useEffect(() => () => {
    mesh.m.geometry.dispose()
    mesh.dispose()
  }, [mesh])
  return mesh.m
}

/** Every sign and picture of an interior: one mesh, one texture. */
export function ArtMesh({ batch, atlas }: { batch: Batch; atlas: Atlas }) {
  const mesh = useMesh(batch, 'line', () => {
    const map = atlas.texture()
    const material = new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.02, roughness: 0.62, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })
    return { material, dispose: () => { map.dispose(); material.dispose() } }
  }, -1, true)
  return <primitive object={mesh} dispose={null} />
}

/** Bright haze through a drawn blind: sky above, a soft line of trees below. */
function blindTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')!
  const sky = g.createLinearGradient(0, 0, 0, 512)
  for (const [at, col] of [[0, '#dfe9ee'], [0.45, '#f6f5ec'], [0.7, '#e3e4cf'], [0.86, '#a9b391'], [1, '#8f9a78']] as const) sky.addColorStop(at, col)
  g.fillStyle = sky
  g.fillRect(0, 0, 512, 512)
  for (let i = -1; i < 9; i++) {
    // Soft edges from a gradient: canvas blur does not work in Safari.
    const tree = `rgba(${96 + ((i * 37) % 30)},${116 + ((i * 53) % 24)},82,`, soft = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    soft.addColorStop(0.5, `${tree}.5)`)
    soft.addColorStop(0.75, `${tree}.26)`)
    soft.addColorStop(1, `${tree}0)`)
    g.save()
    g.translate(((i * 131) % 512 + 512) % 512, 440)
    g.scale(78, 62 + ((i * 29) % 40))
    g.fillStyle = soft
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  g.fillStyle = 'rgba(120,120,100,.06)'
  for (let y = 0; y < 512; y += 6) g.fillRect(0, y, 512, 2)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Window panes that carry daylight in and go dark after sunset. */
export function DayMesh({ batch }: { batch: Batch }) {
  const mesh = useMesh(batch, 'line', () => {
    const map = blindTexture()
    const material = new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, roughness: 0.5 })
    const stop = nightFactor.subscribe((night) => {
      material.emissiveIntensity = 0.02 + 0.95 * (1 - night) ** 1.5
      material.color.setScalar(0.12 + 0.3 * (1 - night))
    })
    return { material, dispose: () => { stop(); map.dispose(); material.dispose() } }
  })
  return <primitive object={mesh} dispose={null} />
}

/** Brown hall carpet with loose gold loops, 1.6 m to the repeat. */
function hallCarpet() {
  const c = document.createElement('canvas'), S = 512, r = rng(77)
  c.width = c.height = S
  const g = c.getContext('2d')!
  g.fillStyle = '#5a3126'
  g.fillRect(0, 0, S, S)
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(30,12,8,.16)' : 'rgba(190,120,80,.12)'
    g.fillRect(r() * S, r() * S, 2, 2)
  }
  g.lineWidth = 3
  for (let i = 0; i < 26; i++) {
    const x = r() * S, y = r() * S, R = 26 + r() * 50, a = r() * 7, col = r() < 0.6 ? 'rgba(196,146,84,.55)' : 'rgba(150,62,44,.8)'
    g.strokeStyle = col
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      g.beginPath()
      g.arc(x + dx, y + dy, R, a, a + 1.9)
      g.stroke()
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.setScalar(1 / 1.6)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** The auditorium's carpeted tiers: a batch that uses only 'fabric', with its colliders. */
export function HallCarpet({ batch }: { batch: Batch }) {
  const mesh = useMesh(batch, 'fabric', () => {
    const map = hallCarpet()
    const material = new THREE.MeshStandardMaterial({ map, roughness: 1, vertexColors: true })
    return { material, dispose: () => { map.dispose(); material.dispose() } }
  // It must take shadows, or the sun lights it straight through the roof.
  }, 0, true)
  return <><primitive object={mesh} dispose={null} /><Colliders list={batch.colliders} /></>
}

export interface Seat { p: P3; h: number }
const AWAY = -1e4

/** Offers "Sit down" at whichever seat is nearest. One interactable serves them all. `p` is the floor under the seat, `h` where the sitter faces. */
export function Seats({ id, seats, reach = 0.95 }: { id: string; seats: readonly Seat[]; reach?: number }) {
  const near = useRef<Seat | null>(null)
  const wait = useRef(0)
  const item = useMemo<Interactable>(() => ({
    id, position: [0, AWAY, 0], radius: reach, label: 'Sit down',
    onInteract: () => {
      const s = near.current
      if (s) sitAt([s.p[0], s.p[1] + SEAT_HEIGHT, s.p[2]], s.h)
    },
  }), [id, reach])
  useEffect(() => registerInteractable(item), [item])
  useFrame((_, dt) => {
    if ((wait.current -= dt) > 0) return
    wait.current = 0.15
    const { x, y, z } = playerPose.position
    let best: Seat | null = null, least = reach * reach
    if (!usePlayerState.getState().sitting) for (let i = 0; i < seats.length; i++) {
      const s = seats[i], dy = s.p[1] - y
      if (dy > 0.5 || dy < -0.5) continue
      const dx = s.p[0] - x, dz = s.p[2] - z, d = dx * dx + dz * dz
      if (d < least) { least = d; best = s }
    }
    near.current = best
    item.position[0] = best ? best.p[0] : 0
    item.position[1] = best ? best.p[1] + 0.5 : AWAY
    item.position[2] = best ? best.p[2] : 0
  })
  return null
}

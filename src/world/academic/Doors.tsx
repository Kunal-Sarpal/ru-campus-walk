import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Batch, FRAME, getMaterial, matInfo, windowUnit } from '../../kit'
import { playerPose } from '../../player'
import type { DoorSpec } from '../buildings'
import { HEADING } from './parts'

const NOMINAL = { w: 1.2, h: 2.6 }
const REACH = 2.1

/**
 * All sliding glass doors of the three blocks in three draw calls (the kit's Door costs six each).
 * Every pair parts as the player walks up; the leaves have no collider, so nobody can be shut in.
 */
export function Doors({ doors }: { doors: readonly DoorSpec[] }) {
  const { meshes, leaves } = useMemo(() => {
    const b = new Batch()
    windowUnit(b, [0, NOMINAL.h / 2, 0], NOMINAL.w - 0.02, NOMINAL.h - 0.03, { cols: 1, clear: true, frame: 0.08 })
    b.box('paint', [0, 0.14, 0], [NOMINAL.w - 0.18, 0.12, 0.07], { color: FRAME, omit: 'xX' })
    for (const s of [-1, 1]) b.box('chrome', [NOMINAL.w * 0.38, 1.05, s * 0.06], [0.035, 0.5, 0.04])
    const n = doors.length * 2
    const meshes = b.materials.map((key) => {
      const g = b.toGeometry(key)!, m = new THREE.InstancedMesh(g, getMaterial(key, g.hasAttribute('color')), n)
      m.name = `door-${key}`
      m.castShadow = false
      m.receiveShadow = matInfo(key).receive
      m.matrixAutoUpdate = false
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      return m
    })
    const leaves = doors.map((d) => {
      const ry = HEADING[d.side], x = d.side === 'e' ? -0.15 : d.side === 'w' ? 0.15 : 0, z = d.side === 's' ? -0.15 : d.side === 'n' ? 0.15 : 0
      return { p: new THREE.Vector3(d.p[0] + x, d.p[1], d.p[2] + z), u: new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry)), ry, w: d.width / 2, h: d.height, open: 0, drawn: -1 }
    })
    return { meshes, leaves }
  }, [doors])
  useEffect(() => () => meshes.forEach((m) => {
    m.geometry.dispose()
    m.dispose()
  }), [meshes])

  const tmp = useRef({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), p: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) })
  useFrame(({ camera }, dt) => {
    const { m, q, s, p, up } = tmp.current, at = playerPose.position, eye = camera.position
    const by = (d: (typeof leaves)[number], x: number, y: number, z: number) => {
      const dx = x - d.p.x, dz = z - d.p.z
      return Math.abs(dx * d.u.x + dz * d.u.z) < d.w + 0.6 && Math.abs(dx * d.u.z - dz * d.u.x) < REACH && Math.abs(y - d.p.y) < 1.4
    }
    let moved = false
    for (let i = 0; i < leaves.length; i++) {
      const d = leaves[i]
      // The view hangs back from the player, so a door waits until it is through as well.
      const goal = playerPose.ready && (by(d, at.x, at.y, at.z) || by(d, eye.x, eye.y - 1.6, eye.z)) ? 1 : 0
      const step = Math.min(dt, 0.1) * 2.8
      d.open = goal ? Math.min(1, d.open + step) : Math.max(0, d.open - step)
      if (d.open === d.drawn) continue
      d.drawn = d.open
      moved = true
      const k = d.open * d.open * (3 - 2 * d.open)
      for (let l = 0; l < 2; l++) {
        const sign = l ? 1 : -1
        p.copy(d.p).addScaledVector(d.u, sign * (d.w / 2 + k * (d.w - 0.08)))
        // Handles meet in the middle: the right leaf is turned round.
        q.setFromAxisAngle(up, d.ry + (l ? Math.PI : 0))
        m.compose(p, q, s.set(d.w / NOMINAL.w, d.h / NOMINAL.h, 1))
        for (let j = 0; j < meshes.length; j++) meshes[j].setMatrixAt(i * 2 + l, m)
      }
    }
    if (moved) for (let j = 0; j < meshes.length; j++) {
      meshes[j].instanceMatrix.needsUpdate = true
      if (!meshes[j].boundingSphere) meshes[j].computeBoundingSphere()
    }
  })
  return <group dispose={null}>{meshes.map((m) => <primitive key={m.name} object={m} />)}</group>
}

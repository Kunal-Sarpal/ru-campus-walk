import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Matrix4, Quaternion, Vector3, type PerspectiveCamera } from 'three'
import { envFocus } from '../../env'
import { playerPose, prefersReducedMotion, suspendPlayerCamera, teleport } from '../../player'
import { START_TALL, START_VIEW, TOUR } from '../data/tour'
import { useSession } from '../session'

const goal = new Vector3(), aimAt = new Vector3(), q = new Quaternion(), m = new Matrix4(), up = new Vector3(0, 1, 0)

/** Holds the camera for the start screen and the guided tour, and gives it back afterwards. */
export function Cameras() {
  const start = useSession((s) => s.panel === 'start'), tour = useSession((s) => s.tour)
  const on = start || tour !== null
  const l = useRef({ t: 0, key: -9, focus: new Vector3() }).current

  useEffect(() => (on ? suspendPlayerCamera() : undefined), [on])
  useEffect(() => {
    if (tour === null) return
    // Standing there makes the rooms around the camera load, and lets a visitor walk on from any stop.
    const { stand, heading } = TOUR[tour]
    teleport(stand, heading)
  }, [tour])
  useEffect(() => {
    if (!on) return
    envFocus.current = l.focus
    return () => { envFocus.current = playerPose.position }
  }, [on, l])

  useFrame(({ camera }, dt) => {
    if (!on) { l.key = -9; return }
    const tall = (camera as PerspectiveCamera).aspect < 0.8, stop = tour !== null ? TOUR[tour] : tall ? START_TALL : START_VIEW, key = tour ?? -1, calm = prefersReducedMotion()
    if (key !== l.key) l.t = 0
    l.t += dt
    aimAt.fromArray(stop.to)
    goal.fromArray(stop.from)
    l.focus.copy(aimAt).lerp(goal, 0.55).setY(0)
    // Portrait screens see less to the sides, so step back a little.
    const far = goal.distanceTo(aimAt), narrow = tall && far > 25 ? 0.14 : 0
    goal.lerp(aimAt, -narrow)
    if (!calm) goal.lerp(aimAt, Math.min(0.09, (l.t * 0.35) / far))
    m.lookAt(goal, aimAt, up)
    q.setFromRotationMatrix(m)
    const jump = l.key === -9 || calm || camera.position.distanceTo(goal) > 70
    const k = jump && key !== l.key ? 1 : 1 - Math.exp(-2.6 * dt)
    camera.position.lerp(goal, k)
    camera.quaternion.slerp(q, k)
    l.key = key
  })
  return null
}

import type {
  Capsule, Collider, KinematicCharacterController, Ray, RigidBody, World,
} from '@dimforge/rapier3d-compat'
import type { RapierContext } from '@react-three/rapier'
import type { P3 } from '../types'
import { damp } from './logic'
import { isFloorLoaded } from './state'

type Rapier = RapierContext['rapier']

/** 1.7 m tall, 0.3 m radius. */
export const CAPSULE = { halfHeight: 0.55, radius: 0.3 }
/** Gap the controller keeps from surfaces, needed for stable contact. */
const SKIN = 0.02
/** Body centre above the floor. */
export const CENTRE = CAPSULE.halfHeight + CAPSULE.radius + SKIN

const GRAVITY = 18
const JUMP_SPEED = 5.8
const MAX_FALL = 30
/** Jump still works this long after leaving an edge, and this long before landing. */
const GRACE = 0.12
/** Longest wait for a floor to load under a teleport target. */
const HOLD_SECONDS = 6

export interface Motor {
  body: RigidBody
  collider: Collider
  controller: KinematicCharacterController
  world: World
  ray: Ray
  flags: { solid: number; still: number }
  move: { x: number; y: number; z: number }
  vx: number
  vz: number
  vy: number
  grounded: boolean
  airTime: number
  jumpWait: number
  /** Measured horizontal speed, so walking into a wall reads as standing still. */
  speed: number
  /** Seconds left waiting for floor after a teleport; 0 when moving normally. */
  hold: number
  heldSteps: number
  /** Physics steps since the last teleport. */
  steps: number
}

export function createMotor(rapier: Rapier, world: World, body: RigidBody, collider: Collider): Motor {
  const controller = world.createCharacterController(SKIN)
  controller.setUp({ x: 0, y: 1, z: 0 })
  controller.enableAutostep(0.26, 0.12, false)
  controller.enableSnapToGround(0.26)
  controller.setMaxSlopeClimbAngle((46 * Math.PI) / 180)
  controller.setMinSlopeSlideAngle((50 * Math.PI) / 180)
  controller.setApplyImpulsesToDynamicBodies(true)
  controller.setCharacterMass(65)
  const { EXCLUDE_SENSORS, EXCLUDE_DYNAMIC } = rapier.QueryFilterFlags
  return {
    body, collider, controller, world,
    ray: new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 }),
    flags: { solid: EXCLUDE_SENSORS, still: EXCLUDE_SENSORS | EXCLUDE_DYNAMIC },
    move: { x: 0, y: 0, z: 0 },
    vx: 0, vz: 0, vy: 0, grounded: false, airTime: 0, jumpWait: 0, speed: 0, hold: 0, heldSteps: 0, steps: 0,
  }
}

function place(m: Motor, x: number, feetY: number, z: number) {
  m.move.x = x
  m.move.y = feetY + CENTRE
  m.move.z = z
  m.body.setTranslation(m.move, true)
  m.body.setNextKinematicTranslation(m.move)
  // Otherwise the controller would sweep from the old spot on the next step.
  m.world.propagateModifiedBodyPositionsToColliders()
}

/** Puts the player's feet at a point and waits there for floor. */
export function teleportMotor(m: Motor, [x, y, z]: P3) {
  place(m, x, y, z)
  m.vx = m.vz = m.vy = m.speed = m.airTime = m.jumpWait = m.heldSteps = m.steps = 0
  m.grounded = false
  m.hold = HOLD_SECONDS
}

const floorBelow = (m: Motor, x: number, feetY: number, z: number) => {
  m.ray.origin.x = x
  m.ray.origin.y = feetY + 0.5
  m.ray.origin.z = z
  return m.world.castRay(m.ray, 1.7, true, m.flags.still, undefined, m.collider) !== null
}

const UPRIGHT = { x: 0, y: 0, z: 0, w: 1 }
const probe = { x: 0, y: 0, z: 0 }
const isFree = (m: Motor, x: number, feetY: number, z: number) => {
  probe.x = x
  probe.y = feetY + CENTRE
  probe.z = z
  return m.world.intersectionWithShape(
    probe, UPRIGHT, m.collider.shape as Capsule, m.flags.still, undefined, m.collider,
  ) === null
}

/** Moves the player out of anything solid: a little up, then around, then further up. */
export function unstick(m: Motor) {
  const at = m.body.translation()
  const feet = at.y - CENTRE
  if (isFree(m, at.x, feet, at.z)) return true
  for (const up of [0.1, 0.25, 0.45]) if (isFree(m, at.x, feet + up, at.z)) return place(m, at.x, feet + up, at.z), true
  for (const r of [0.4, 0.8, 1.4, 2.2, 3]) {
    for (let i = 0; i < 12; i++) {
      const x = at.x + Math.sin((i * Math.PI) / 6) * r
      const z = at.z + Math.cos((i * Math.PI) / 6) * r
      for (const up of [0, 0.25]) {
        if (isFree(m, x, feet + up, z) && floorBelow(m, x, feet + up, z)) return place(m, x, feet + up, z), true
      }
    }
  }
  for (const up of [1, 2, 3, 4]) if (isFree(m, at.x, feet + up, at.z)) return place(m, at.x, feet + up, at.z), true
  return false
}

/** Keeps the body where it is for one step, for sitting. */
export function restMotor(m: Motor) {
  m.steps++
  m.vx = m.vz = m.speed = 0
  m.body.setNextKinematicTranslation(m.body.translation())
}

/** Advances one fixed physics step toward a wanted horizontal velocity in m/s. */
export function stepMotor(m: Motor, wantX: number, wantZ: number, jump: boolean, grip: number, dt: number) {
  if (m.hold > 0) {
    const at = m.body.translation()
    if (!isFloorLoaded(at.x, at.y, at.z)) {
      // Still loading: the wait for a floor only starts once there should be one.
      m.heldSteps = 0
      restMotor(m)
      return
    }
    m.hold -= dt
    m.heldSteps++
    // The first step registers colliders that were added together with the player.
    if (m.heldSteps > 2 && (m.hold <= 0 || floorBelow(m, at.x, at.y - CENTRE, at.z))) {
      m.hold = 0
      unstick(m)
    }
    restMotor(m)
    return
  }
  m.steps++
  m.jumpWait = jump ? GRACE : Math.max(0, m.jumpWait - dt)

  const rate = m.grounded ? grip : grip * 0.3
  m.vx = damp(m.vx, wantX, rate, dt)
  m.vz = damp(m.vz, wantZ, rate, dt)
  if (m.jumpWait > 0 && m.airTime < GRACE && m.vy <= 0) {
    m.vy = JUMP_SPEED
    m.jumpWait = 0
    m.airTime = GRACE
  } else if (m.grounded && m.vy <= 0) {
    m.vy = -1
  } else {
    m.vy = Math.max(m.vy - GRAVITY * dt, -MAX_FALL)
  }

  m.move.x = m.vx * dt
  m.move.y = m.vy * dt
  m.move.z = m.vz * dt
  const wantedY = m.move.y
  m.controller.computeColliderMovement(m.collider, m.move, m.flags.solid)
  const moved = m.controller.computedMovement()
  m.grounded = m.controller.computedGrounded() && m.vy <= 0
  m.airTime = m.grounded ? 0 : m.airTime + dt
  // A bumped ceiling ends the rise instead of leaving the player pinned to it.
  if (m.vy > 0 && moved.y < wantedY * 0.5) m.vy = 0
  m.speed = damp(m.speed, Math.hypot(moved.x, moved.z) / dt, 18, dt)

  const at = m.body.translation()
  m.move.x = at.x + moved.x
  m.move.y = at.y + moved.y
  m.move.z = at.z + moved.z
  if (!isFloorLoaded(m.move.x, m.move.y, m.move.z)) {
    if (!isFloorLoaded(at.x, at.y, at.z)) {
      // The floor went away underfoot. Wait here for it.
      m.hold = HOLD_SECONDS
      restMotor(m)
      return
    }
    m.move.x = at.x
    m.move.z = at.z
    m.vx = m.vz = m.speed = 0
  }
  m.body.setNextKinematicTranslation(m.move)
}

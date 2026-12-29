import type { Ball } from '@dimforge/rapier3d-compat'
import { useFrame, useThree } from '@react-three/fiber'
import {
  CapsuleCollider, RigidBody, useBeforePhysicsStep, useRapier, type RapierCollider, type RapierRigidBody,
} from '@react-three/rapier'
import { memo, useEffect, useMemo, useRef, type RefObject } from 'react'
import { Vector3, type Group } from 'three'
import { useGame } from '../state/store'
import type { P3 } from '../types'
import { useAvatarRig } from './Avatar'
import { RiddenBicycle } from './Bicycle'
import { aimCamera, CAMERA_RADIUS, createCameraRig, placeCamera, turnCamera } from './camera'
import { attachInput, input, takePress } from './input'
import { clearPrompt, interact, refreshPrompt } from './interaction'
import { approachAngle, cameraRelative, damp, dampAngle, headingOf, moveAxes, wrapAngle } from './logic'
import { CAPSULE, CENTRE, createMotor, restMotor, stepMotor, teleportMotor, type Motor } from './motor'
import { SEAT_HEIGHT, type AvatarPose } from './pose'
import { commands, isCameraSuspended, playerPose, usePlayerState, type Seat } from './state'

export const SPEED = { walk: 2.1, run: 5.2, bike: 6.8, bikeFast: 9.5 }
const EYE = { stand: 1.56, sit: 1.2, ground: 0.78, ride: 1.58 }
const KEY_TURN = 2.3
const FALL_LIMIT = -20
const SAVE_SECONDS = 4
const PROMPT_SECONDS = 0.1
/** A second fall this soon after a respawn means the saved spot is bad, so use the start instead. */
const REPEAT_FALL_SECONDS = 12

interface BodyRefs {
  body: RefObject<RapierRigidBody | null>
  collider: RefObject<RapierCollider | null>
  anchor: RefObject<Group | null>
}

/** Kept apart and memoised: re-rendering a RigidBody resets its position. */
const Capsule = memo(function Capsule({ body, collider, anchor }: BodyRefs) {
  const { rapier } = useRapier()
  const { DEFAULT, KINEMATIC_FIXED } = rapier.ActiveCollisionTypes
  return (
    <RigidBody ref={body} name="player" type="kinematicPosition" colliders={false} canSleep={false} enabledRotations={[false, false, false]}>
      {/* The extra collision type lets fixed sensors notice a kinematic player. */}
      <CapsuleCollider ref={collider} name="player" args={[CAPSULE.halfHeight, CAPSULE.radius]} activeCollisionTypes={DEFAULT | KINEMATIC_FIXED} />
      <group ref={anchor} />
    </RigidBody>
  )
})

const isPlace = (p: P3 | null): p is P3 => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite) && p[1] > FALL_LIMIT

export interface PlayerProps {
  /** Floor position to start from, and to return to after a bad fall. */
  spawn?: P3
  heading?: number
  /** Continue from the saved position when there is one, and keep saving it. Default true. */
  resume?: boolean
}

/** The player: physics, camera, avatar and input. Render once, inside `<Physics>`. */
export function Player({ spawn = [0, 0, 0], heading = 0, resume = true }: PlayerProps) {
  const { world, rapier, isPaused } = useRapier()
  const canvas = useThree((s) => s.gl.domElement)
  const colors = useGame((s) => s.avatar)
  const riding = usePlayerState((s) => s.riding !== null)
  const avatar = useAvatarRig('high', true)

  const body = useRef<RapierRigidBody>(null)
  const collider = useRef<RapierCollider>(null)
  const anchor = useRef<Group>(null)
  const figure = useRef<Group>(null)
  const phase = useRef(0)
  const roll = useRef(0)
  const motor = useRef<Motor | null>(null)
  const ball = useRef<Ball | null>(null)

  const live = useMemo(() => ({
    camera: createCameraRig(),
    axes: { x: 0, y: 0 },
    want: { x: 0, z: 0 },
    at: new Vector3(),
    target: new Vector3(),
    safe: new Vector3(),
    saved: new Vector3(Infinity, 0, 0),
    savedYaw: Infinity,
    savedBike: null as string | null,
    heading: 0,
    facing: 0,
    lean: 0,
    bikeSpeed: 0,
    seat: null as Seat | null,
    seatBlend: 0,
    seatAt: new Vector3(),
    onGround: false,
    released: false,
    eye: EYE.stand,
    sinceSave: 0,
    sincePrompt: 0,
    sinceSafe: 0,
    sinceFall: REPEAT_FALL_SECONDS,
  }), [])

  useEffect(() => attachInput(canvas), [canvas])
  useEffect(() => { avatar.setColors(colors) }, [avatar, colors])

  const move = (to: P3, facing: number) => {
    const m = motor.current
    if (!m) return
    teleportMotor(m, to)
    live.target.set(...to)
    live.at.copy(live.target)
    live.heading = live.facing = wrapAngle(facing)
    live.bikeSpeed = live.lean = 0
    aimCamera(live.camera, facing, useGame.getState().view)
    playerPose.position.copy(live.target)
    playerPose.heading = playerPose.cameraYaw = live.heading
    playerPose.speed = 0
    playerPose.ready = true
  }

  useEffect(() => {
    if (!body.current || !collider.current) return
    const own = createMotor(rapier, world, body.current, collider.current)
    motor.current = own
    ball.current = new rapier.Ball(CAMERA_RADIUS)
    const saved = resume ? useGame.getState().lastPosition : null
    const start = isPlace(saved) ? saved : spawn
    const { lastHeading, lastBicycle } = useGame.getState()
    live.savedBike = null
    live.safe.set(...spawn)
    move(start, start === saved ? lastHeading ?? heading : heading)
    // Back on the bicycle they left on.
    if (start === saved && lastBicycle) usePlayerState.setState({ riding: live.savedBike = lastBicycle })
    return () => {
      motor.current = null
      playerPose.ready = false
      clearPrompt()
      usePlayerState.setState({ sitting: false, riding: null })
      live.seat = null
      live.onGround = false
      world.removeCharacterController(own.controller)
    }
    // Start values are read once; use `teleport` to move the player later.
  }, [world, rapier])

  const setSeat = (seat: Seat | 'ground' | null) => {
    live.seat = seat === 'ground' ? null : seat
    live.onGround = seat === 'ground'
    live.released = false
    if (live.seat) {
      const [x, y, z] = live.seat.position
      live.seatAt.set(x, y - SEAT_HEIGHT, z)
      live.heading = live.camera.yaw = wrapAngle(live.seat.heading)
    }
    if (seat) clearPrompt()
    usePlayerState.setState({ sitting: seat !== null })
  }

  /** Leaves the bicycle on whichever side has room. */
  const dismount = () => {
    const { riding: id, parked } = usePlayerState.getState()
    const m = motor.current
    if (id === null || !m) return
    const { x, y, z } = playerPose.position
    const rightX = Math.cos(live.heading)
    const rightZ = -Math.sin(live.heading)
    let side = 0
    for (const s of [-1, 1]) {
      const ray = new rapier.Ray({ x, y: y + 0.5, z }, { x: rightX * s, y: 0, z: rightZ * s })
      if (!world.castRay(ray, 1, true, m.flags.still, undefined, m.collider)) { side = s * 0.6; break }
    }
    // Someone who gets off in mid-air must not leave the bicycle hanging there, or in the void beyond the ground.
    const bikeX = x + rightX * side, bikeZ = z + rightZ * side
    const drop = world.castRay(new rapier.Ray({ x: bikeX, y: y + 0.5, z: bikeZ }, { x: 0, y: -1, z: 0 }), 60, true, m.flags.still, undefined, m.collider)
    const position: P3 = drop ? [bikeX, y + 0.5 - drop.timeOfImpact, bikeZ] : [live.safe.x, live.safe.y, live.safe.z]
    const spot = { position, heading: live.heading }
    live.bikeSpeed = 0
    usePlayerState.setState({ riding: null, parked: { ...parked, [id]: spot } })
  }

  const runCommands = () => {
    if (commands.teleport) {
      const { position, heading: facing } = commands.teleport
      commands.teleport = null
      if (usePlayerState.getState().sitting) setSeat(null)
      // The bicycle stays behind; it does not come along into a building.
      dismount()
      live.seatBlend = 0
      move(position, facing)
    }
    if (commands.stand) {
      commands.stand = false
      if (usePlayerState.getState().sitting) setSeat(null)
    }
    if (commands.dismount) {
      commands.dismount = false
      dismount()
    }
    if (commands.sit) {
      dismount()
      setSeat(commands.sit)
      commands.sit = null
    }
    if (commands.mount !== null) {
      if (usePlayerState.getState().sitting) setSeat(null)
      dismount()
      usePlayerState.setState({ riding: commands.mount })
      commands.mount = null
      live.bikeSpeed = 0
      clearPrompt()
    }
  }

  const runPresses = () => {
    const ui = usePlayerState.getState()
    if (takePress('view')) {
      const view = useGame.getState().view === 'first' ? 'third' : 'first'
      live.camera.pitch = view === 'first' ? 0 : Math.min(live.camera.pitch, -0.12)
      useGame.getState().set({ view })
    }
    if (takePress('bike') && ui.riding !== null) dismount()
    if (takePress('sit') && ui.riding === null && (ui.sitting || motor.current?.grounded)) setSeat(ui.sitting ? null : 'ground')
    if (takePress('interact')) {
      if (usePlayerState.getState().sitting) setSeat(null)
      else if (!interact()) dismount()
    }
  }

  useBeforePhysicsStep(() => {
    const m = motor.current
    if (!m) return
    // `world.timestep` still holds the previous step here, which is the same fixed length.
    const dt = world.timestep
    const ui = usePlayerState.getState()
    if (ui.sitting) {
      restMotor(m)
      return
    }
    const axes = moveAxes(live.axes, input.held, input.stick)
    const want = cameraRelative(live.want, axes, live.camera.viewYaw)
    const push = Math.hypot(want.x, want.z)
    const fast = ui.runLocked || input.held.run > 0
    if (ui.riding !== null) {
      takePress('jump')
      let goal = 0
      if (push > 0.05) {
        const facing = headingOf(want.x, want.z)
        const before = live.heading
        live.heading = approachAngle(before, facing, (3.6 - live.bikeSpeed * 0.16) * dt)
        live.lean = damp(live.lean, (wrapAngle(live.heading - before) / dt) * live.bikeSpeed * 0.02, 6, dt)
        // Slow down for sharp turns instead of skidding sideways.
        const ahead = Math.max(0, Math.cos(wrapAngle(facing - live.heading)))
        goal = push * (fast ? SPEED.bikeFast : SPEED.bike) * (0.3 + 0.7 * ahead)
      } else {
        live.lean = damp(live.lean, 0, 6, dt)
      }
      live.bikeSpeed = Math.min(damp(live.bikeSpeed, goal, push > 0.05 ? 1.7 : 1.1, dt), m.speed + 2)
      stepMotor(m, -Math.sin(live.heading) * live.bikeSpeed, -Math.cos(live.heading) * live.bikeSpeed, false, 22, dt)
      return
    }
    const speed = fast ? SPEED.run : SPEED.walk
    stepMotor(m, want.x * speed, want.z * speed, takePress('jump'), 13, dt)
  })

  useFrame(({ camera }, delta) => {
    const m = motor.current
    if (!m || !anchor.current || !figure.current || !ball.current) return
    const dt = Math.min(delta, 0.1)
    runCommands()
    runPresses()
    const ui = usePlayerState.getState()
    const { view } = useGame.getState()
    const calm = ui.reducedMotion
    if (isPaused) m.speed = 0

    // Until a physics step has run, the interpolated transform still belongs to the place we left.
    if (m.steps > 1) anchor.current.getWorldPosition(live.at).y -= CENTRE
    else live.at.copy(live.target)
    live.sinceFall += dt
    if (live.at.y < FALL_LIMIT) {
      const again = live.sinceFall < REPEAT_FALL_SECONDS
      live.sinceFall = 0
      move(again ? spawn : [live.safe.x, live.safe.y, live.safe.z], again ? heading : live.heading)
    }

    const walking = Math.hypot(live.axes.x, live.axes.y)
    if (ui.sitting) {
      // Keys still held from walking up must be let go before they can stand the player up again.
      const wish = Math.hypot(moveAxes(live.axes, input.held, input.stick).x, live.axes.y) > 0.3 || input.presses.jump
      if (!wish) live.released = true
      else if (live.released) setSeat(null)
      input.presses.jump = false
    } else if (ui.riding === null) {
      if (view === 'first') live.heading = live.camera.viewYaw
      else if (walking > 0.05 && m.hold === 0) live.heading = headingOf(live.want.x, live.want.z)
    }

    // Camera direction.
    const turn = (input.held.turnLeft > 0 ? 1 : 0) - (input.held.turnRight > 0 ? 1 : 0)
    turnCamera(live.camera, input.lookX + turn * KEY_TURN * dt, input.lookY, input.zoom, view, dt)
    input.lookX = input.lookY = input.zoom = 0
    if (ui.riding !== null && !calm && live.camera.idle > 1.2 && live.axes.y > 0.2) {
      live.camera.yaw = dampAngle(live.camera.yaw, live.heading, 1.4, dt)
    }

    // Figure. The physics body stays put while seated, so standing up always returns to a clear spot.
    const { sitting } = usePlayerState.getState()
    live.seatBlend = damp(live.seatBlend, sitting && live.seat ? 1 : 0, 11, dt)
    if (live.seatBlend < 0.002) live.seatBlend = 0
    const shown = playerPose.position.copy(live.at)
    if (live.seatBlend > 0) shown.lerp(live.seatAt, live.seatBlend)
    live.facing = dampAngle(live.facing, live.heading, ui.riding !== null || view === 'first' ? 40 : 13, dt)
    figure.current.position.copy(shown)
    figure.current.rotation.set(0, live.facing, 0)

    let pose: AvatarPose = 'idle'
    if (sitting) pose = live.onGround ? 'sitGround' : 'sit'
    else if (ui.riding !== null) pose = 'ride'
    else if (!m.grounded && m.airTime > 0.16 && m.hold === 0) pose = 'jump'
    else if (m.speed > 3.4) pose = 'run'
    else if (m.speed > 0.15) pose = 'walk'
    const { phase: before } = avatar
    avatar.update(dt, pose, m.speed, calm)
    if (ui.riding !== null) {
      phase.current = avatar.phase
      roll.current = (roll.current + (m.speed / 0.33) * dt) % (Math.PI * 2)
      // Coasting: keep the feet still when nobody is pedalling.
      if (walking < 0.05) avatar.phase = phase.current = before
      figure.current.rotation.z = calm ? 0 : Math.max(-0.3, Math.min(0.3, live.lean))
    }

    // Camera position.
    const eye = sitting ? (live.onGround ? EYE.ground : EYE.sit) : ui.riding !== null ? EYE.ride : EYE.stand
    live.eye = damp(live.eye, eye, calm ? 100 : 9, dt)
    if (isCameraSuspended()) {
      live.camera.fresh = true
      avatar.mesh.visible = true
    } else {
      const { EXCLUDE_SENSORS, ONLY_FIXED } = rapier.QueryFilterFlags
      avatar.mesh.visible = placeCamera(
        live.camera, camera, shown, live.eye, view, world, ball.current, m.collider, EXCLUDE_SENSORS | ONLY_FIXED, calm, dt,
      )
    }

    playerPose.heading = live.heading
    playerPose.cameraYaw = live.camera.viewYaw
    playerPose.speed = sitting ? 0 : m.speed
    playerPose.grounded = m.grounded

    live.sincePrompt += dt
    if (live.sincePrompt > PROMPT_SECONDS) {
      live.sincePrompt = 0
      if (sitting) clearPrompt()
      else refreshPrompt(live.at.x, live.at.y, live.at.z)
    }

    // Remember solid ground only after standing on it for a while, so edges are not saved.
    live.sinceSafe = m.grounded && !sitting ? live.sinceSafe + dt : 0
    if (live.sinceSafe > 1) {
      live.sinceSafe = 0
      live.safe.copy(live.at)
    }
    live.sinceSave += dt
    const bike = usePlayerState.getState().riding, yaw = live.camera.viewYaw
    const moved = bike !== live.savedBike || (live.sinceSave > SAVE_SECONDS && (live.saved.distanceToSquared(live.at) > 1 || Math.abs(wrapAngle(yaw - live.savedYaw)) > 0.2))
    if (resume && moved && m.grounded) {
      live.sinceSave = 0
      live.saved.copy(live.at)
      live.savedYaw = yaw
      live.savedBike = bike
      const round = (n: number) => Math.round(n * 100) / 100
      useGame.getState().set({ lastPosition: [round(live.at.x), round(live.at.y), round(live.at.z)], lastHeading: round(yaw), lastBicycle: bike })
    }
  })

  return (
    <>
      <Capsule body={body} collider={collider} anchor={anchor} />
      <group ref={figure}>
        <primitive object={avatar.mesh} castShadow receiveShadow />
        {riding && <RiddenBicycle phase={phase} roll={roll} />}
      </group>
    </>
  )
}

import { Canvas, useThree } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { useEffect, useRef, type ReactNode } from 'react'
import { Environment, PostEffects, QUALITY } from '../env'
import { Player, TouchControls } from '../player'
import type { Group } from 'three'
import { useGame } from '../state/store'
import type { P3 } from '../types'
import { RoomLight } from './RoomLight'
import { Sync } from './Sync'

export interface StageProps {
  /** Where the player starts: floor level, between the feet. */
  spawn: P3
  /** 0 looks north (-z). */
  heading?: number
  /** Start from, and keep saving, the player's last position. Default true. */
  resume?: boolean
  /** World content, inside both the Canvas and Physics. */
  children: ReactNode
  /** Ordinary DOM drawn over the view: HUD, menus, dialogs. */
  overlay?: ReactNode
  /** Called when the browser takes the graphics context away. */
  onLost?: () => void
}

function WatchContext({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement)
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLost)
    return () => canvas.removeEventListener('webglcontextlost', onLost)
  }, [canvas, onLost])
  return null
}

const nothing = () => {}

/**
 * Canvas, sky, physics, player and touch controls around any world. Suspends while the physics engine loads,
 * so put it inside a <Suspense>. Lazy content inside `children` needs a <Suspense> of its own, or the whole
 * view is hidden while it loads.
 */
export function Stage({ spawn, heading = 0, resume = true, children, overlay, onLost = nothing }: StageProps) {
  const { maxDpr } = QUALITY[useGame((s) => s.quality)]
  const player = useRef<Group>(null)
  return (
    <div className="stage">
      <Canvas
        shadows="percentage"
        dpr={[1, maxDpr]}
        camera={{ fov: 60, near: 0.1, far: 1200, position: [spawn[0], spawn[1] + 2.4, spawn[2] + 4] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        role="application"
        aria-label="3D view of the campus. Walk with W A S D or the arrow keys, look with the mouse, use things with E."
      >
        <WatchContext onLost={onLost} />
        <Environment />
        <Sync />
        <Physics>
          <group ref={player}><Player spawn={spawn} heading={heading} resume={resume} /></group>
          <RoomLight player={player} />
          {children}
        </Physics>
        <PostEffects />
      </Canvas>
      <TouchControls />
      {overlay}
    </div>
  )
}

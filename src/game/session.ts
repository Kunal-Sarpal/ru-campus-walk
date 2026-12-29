import { create } from 'zustand'
import type { MiniId } from './rules'

/** What is on screen right now. Never saved. */
export interface Option { label: string; act?: () => Talk | void; strong?: boolean }
export interface Talk { actor: string; name: string; role: string; lines: string[]; options?: Option[]; onEnd?: () => void }
export interface Toast { id: number; kind: 'xp' | 'quest' | 'badge' | 'find' | 'note'; title: string; text?: string; xp?: number; /** Names something that is only a best guess. */ guess?: boolean; /** Offers to load the page again. */ reload?: boolean }
export type PanelId = 'start' | 'explore' | 'journal' | 'map' | 'options' | 'order' | 'rest' | 'finale'
export interface MiniState { id: MiniId; phase: 'ready' | 'play' | 'over'; score: number; left: number; night: boolean; message: string }

interface Session {
  panel: PanelId | null
  talk: Talk | null
  toasts: Toast[]
  /** A short full-screen card while the clock moves. */
  card: { title: string; text: string } | null
  /** Building whose room is still loading around the player, or null. */
  opening: string | null
  mini: MiniState | null
  /** Index of the tour stop, or null. */
  tour: number | null
  /** Seconds left to deliver a hot order; null when nothing is cooling. */
  cooling: number | null
  /** Where the marker is pointing. Set rarely; live distance is in `guide`. */
  leadNote: string
  /** A polite line for screen readers. */
  spoken: string
}
export const useSession = create<Session>()(() => ({
  panel: 'start', talk: null, toasts: [], card: null, opening: null, mini: null, tour: null, cooling: null, leadNote: '', spoken: '',
}))
export const show = (panel: PanelId | null) => useSession.setState({ panel })

let next = 1
export function toast(t: Omit<Toast, 'id'>) {
  const id = next++
  useSession.setState((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }], spoken: [t.title, t.guess && 'Best guess', t.text, t.xp ? `${t.xp} XP` : ''].filter(Boolean).join('. ') }))
  setTimeout(() => useSession.setState((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), t.reload ? 14_000 : t.kind === 'xp' ? 2600 : 5200)
}

/** Live guidance, written several times a second and read by the marker, the sign and the map. */
export const guide = { active: false, x: 0, y: 0, z: 0, distance: 0, /** Clockwise screen angle from straight ahead. */ turn: 0, final: false }
/** Pointer and keyboard input for the throwing games, shared between the DOM layer and the canvas. */
export const aim = { x: 0, y: 0, power: 0, charging: false, release: false }
export const resetAim = () => { aim.x = aim.y = aim.power = 0; aim.charging = aim.release = false }

import { useEffect } from 'react'
import { useBlockInput, usePlayerState } from '../player'
import { useLoading } from '../state/loading'
import { useLift } from '../world/lift'
import { show, useSession } from './session'
import { Explore } from './ui/Explore'
import { Hud, keepPlace } from './ui/Hud'
import { Journal } from './ui/Journal'
import { MapPanel } from './ui/MapPanel'
import { MiniLayer } from './ui/Minis'
import { Options } from './ui/Options'
import { Card, Finale, LiftMenu, Opening, OrderPanel, RestPanel, Toasts } from './ui/Small'
import { Ride } from './ui/Ride'
import { Start } from './ui/Start'
import { TalkBox } from './ui/Talk'
import { TourBar } from './ui/Tour'
import '../ui/game.css'

const PANELS = { start: Start, explore: Explore, journal: Journal, map: MapPanel, options: Options, order: OrderPanel, rest: RestPanel, finale: Finale } as const

const KEYS: Partial<Record<string, 'explore' | 'journal' | 'map' | 'options'>> = { KeyX: 'explore', KeyJ: 'journal', KeyM: 'map', KeyO: 'options' }
/** X, M, J and O open their panel, swap between panels, and close it again. */
function usePanelKeys() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const to = KEYS[e.code]
      if (!to || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const s = useSession.getState(), swap = s.panel === 'explore' || s.panel === 'journal' || s.panel === 'map' || s.panel === 'options'
      if (s.card || (!swap && usePlayerState.getState().inputBlocked)) return
      e.preventDefault()
      if (!swap) keepPlace()
      show(s.panel === to ? null : to)
    }
    addEventListener('keydown', down)
    return () => removeEventListener('keydown', down)
  }, [])
}

/** For someone quicker than their phone: the way in is chosen, the campus is still going up. */
function Arriving() {
  const part = useLoading((s) => (s.total ? s.done / s.total : 0))
  return <div className="ru-arriving" role="status"><strong>Opening the campus</strong><div className="ru-meter"><i style={{ transform: `scaleX(${Math.max(0.04, part)})` }} /></div></div>
}

/** Everything the game draws over the view. Pair it with the default export of './Game'. */
export function Overlay() {
  const panel = useSession((s) => s.panel), talk = useSession((s) => s.talk), mini = useSession((s) => s.mini), tour = useSession((s) => s.tour), card = useSession((s) => s.card), spoken = useSession((s) => s.spoken), opening = useSession((s) => s.opening)
  const lift = useLift((s) => s.open), busy = panel !== null || talk !== null || mini !== null || tour !== null || card !== null || lift !== null
  const ready = useLoading((s) => s.ready)
  useBlockInput(busy || !ready)
  usePanelKeys()
  // Time cards come first; anything they interrupted waits underneath.
  const Open = panel && !card ? PANELS[panel] : null
  return (
    <div className="ru-ui">
      {!busy && ready && <Hud />}
      {!busy && ready && <Ride />}
      {!ready && panel !== 'start' && <Arriving />}
      {tour !== null && <TourBar key="tour" stop={tour} />}
      {Open && <Open />}
      {talk && !card && <TalkBox key={talk.lines[0]} talk={talk} />}
      {mini && !card && <MiniLayer key={`${mini.id}-${mini.phase}`} mini={mini} />}
      {lift && <LiftMenu building={lift} />}
      {panel !== 'start' && <Toasts />}
      {opening && !card && panel === null && tour === null && <Opening name={opening} />}
      {card && <Card {...card} />}
      <p className="ru-sr" role="status">{spoken}</p>
    </div>
  )
}

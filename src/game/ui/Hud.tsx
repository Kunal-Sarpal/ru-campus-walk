import { useEffect, useRef, useState } from 'react'
import { env, periodAt } from '../../env'
import { playerPose, usePlayerState } from '../../player'
import { useGame } from '../../state/store'
import { questById } from '../data/quests'
import { clockText, currentStep, distanceText, isLate, levelFor } from '../rules'
import { useSave } from '../save'
import { guide, show, useSession } from '../session'
import { MiniMap } from './MiniMap'
import { whereAt } from './mapArt'
import { Guess, Icon } from './parts'

/** A campus direction sign: the arrow turns towards the next place to walk to. */
function Sign() {
  const following = useSave((s) => s.following), progress = useGame((s) => s.questStep), leadNote = useSession((s) => s.leadNote), cooling = useSession((s) => s.cooling)
  const arrow = useRef<HTMLSpanElement>(null), far = useRef<HTMLSpanElement>(null)
  const quest = following ? questById(following) : undefined, step = quest ? currentStep(quest, progress) : null
  const late = useSave((s) => step !== null && s.late.includes(step.id))
  const points = useSave((s) => (step?.on === 'have:clanPoints' ? `${Math.min(s.clanPoints, step.need!)} of ${step.need}` : step?.on === 'have:metres' ? `${distanceText(s.metres)} of 100 km`
    : step?.on === 'have:tokens' ? `${s.tokens.length} of 3` : step?.on === 'have:laundryHours' && s.laundryAt !== null ? `${Math.min(3, s.clock - s.laundryAt).toFixed(1)} of 3 hours` : ''))
  useEffect(() => {
    let raf = 0, shown = ''
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!arrow.current || !far.current) return
      const { x, z } = playerPose.position, bearing = Math.atan2(-(guide.x - x), -(guide.z - z))
      arrow.current.style.transform = guide.active ? `rotate(${playerPose.cameraYaw - bearing}rad)` : ''
      const text = !guide.active ? '' : guide.distance < 2.5 ? 'here' : `${Math.round(guide.distance)} m`
      if (text !== shown) far.current.textContent = shown = text
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const due = step?.before !== undefined ? (late || isLate(step.before, useGame.getState().hour) ? 'Late, but go anyway' : `By ${clockText(step.before)}`) : cooling !== null ? (cooling > 0 ? `Hot for ${cooling} s` : 'Gone cold. Deliver it anyway') : ''
  return (
    <button type="button" className="ru-sign" data-idle={!step || undefined} onClick={() => show('journal')} aria-label={step ? `Current goal: ${step.text}. ${leadNote} ${due} Open the journal.` : 'No goal picked. Open the journal.'}>
      <span className="ru-sign-arrow" data-off={!step?.spot || undefined}><span ref={arrow}><Icon name={step?.spot ? 'arrow' : 'walk'} /></span><span ref={far} className="ru-sign-far" /></span>
      <span className="ru-sign-text" key={step?.id ?? 'none'}>
        <small>{quest && step ? quest.title : 'Free roam'}</small>
        <strong>{step ? step.text : 'Wander, or pick something to do'}</strong>
        {(leadNote || due || points) && <em>{[leadNote, points, due].filter(Boolean).join(' · ')}</em>}
      </span>
    </button>
  )
}

/** Clock, campus period and the name of the spot, refreshed twice a second. */
function Place() {
  const [now, setNow] = useState({ time: '', period: '', where: '', guess: false })
  useEffect(() => {
    const read = () => {
      const { x, y, z } = playerPose.position, time = clockText(Math.floor(env.hour * 12) / 12), period = periodAt(env.hour).label, { name: where, guess } = whereAt(x, y, z)
      setNow((n) => (n.time === time && n.period === period && n.where === where ? n : { time, period, where, guess }))
    }
    read()
    const id = setInterval(read, 500)
    return () => clearInterval(id)
  }, [])
  return (
    <button type="button" className="ru-place" onClick={() => show('options')} aria-label={`${now.time}, ${now.period}, ${now.where}${now.guess ? ', best guess' : ''}. Change time and settings.`}>
      <b>{now.time}</b> <span>{now.period}</span><i>{now.where}</i>{now.guess && <Guess />}
    </button>
  )
}

function Prompt() {
  const prompt = usePlayerState((s) => s.prompt), touch = usePlayerState((s) => s.touch), sitting = usePlayerState((s) => s.sitting), riding = usePlayerState((s) => s.riding !== null)
  const text = prompt?.label ?? (sitting ? (touch ? 'Sitting' : 'Move to stand up') : riding && !touch ? 'Get off the bicycle' : null)
  if (!text) return null
  return <p className="ru-prompt" data-touch={touch || undefined}>{!touch && (prompt || riding) && <kbd>{prompt ? 'E' : 'B'}</kbd>}{text}</p>
}

let left = -1
/** Notes which button the keyboard was on. A panel replaces the HUD, so the browser cannot give focus back by itself. */
export function keepPlace() {
  left = [...document.querySelectorAll('.ru-hud button')].findIndex((b) => b === document.activeElement && b.matches(':focus-visible'))
}

export function Hud() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (left >= 0) root.current?.querySelectorAll('button')[left]?.focus({ preventScroll: true })
    left = -1
  }, [])
  const xp = useGame((s) => s.xp), level = levelFor(xp), touch = usePlayerState((s) => s.touch), short = useShort()
  const size = short ? 92 : 108
  return (
    <div ref={root} className="ru-hud" onClickCapture={keepPlace}>
      <div className="ru-left"><Sign /><Place /></div>
      <div className="ru-right">
        <button type="button" className="ru-mini" onClick={() => show('map')} aria-label="Open the map"><MiniMap size={size} />{!touch && <kbd>M</kbd>}</button>
        <div className="ru-keys">
          <button type="button" className="ru-key" onClick={() => show('journal')} aria-label={`Journal. Level ${level.number}, ${level.name}`} style={{ '--p': level.progress } as React.CSSProperties}><Icon name="journal" /><b>{level.number}</b></button>
          <button type="button" className="ru-key" onClick={() => show('options')} aria-label="Options"><Icon name="options" /></button>
        </div>
      </div>
      <Prompt />
    </div>
  )
}
export function useShort() {
  const [short, setShort] = useState(() => matchMedia('(max-height: 480px)').matches)
  useEffect(() => {
    const q = matchMedia('(max-height: 480px)'), on = () => setShort(q.matches)
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])
  return short
}

import { useEffect, useRef, useState } from 'react'
import { kindOf, ride, usePlayerState } from '../../player'
import { LAP } from '../data/rides'
import { shouts, stunt, useStunt } from '../gigs/live'
import { lapTime } from '../gigs/rules'
import { again, endRun, run, useRun } from '../gigs/run'
import { useSave } from '../save'

const MEDALS = ['Gold', 'Silver', 'Bronze']
const RESULT_SECONDS = 14, HINT_SECONDS = 12

/** Runs every frame, outside React, for numbers that never stop changing. */
function useTick(tick: () => void) {
  const now = useRef(tick)
  now.current = tick
  useEffect(() => {
    let raf = 0
    const go = () => { raf = requestAnimationFrame(go); now.current() }
    raf = requestAnimationFrame(go)
    return () => cancelAnimationFrame(raf)
  }, [])
}

function Dash() {
  const speed = useRef<HTMLElement>(null), bar = useRef<HTMLElement>(null), line = useRef<HTMLParagraphElement>(null), last = useRef('')
  useTick(() => {
    const kmh = String(Math.round(ride.speed * 3.6))
    if (speed.current && speed.current.textContent !== kmh) speed.current.textContent = kmh
    if (bar.current) {
      bar.current.style.transform = `scaleX(${ride.nitro})`
      bar.current.toggleAttribute('data-hot', ride.boosting)
    }
    const { points, times } = stunt.combo, text = points ? `${stunt.label}  ${Math.round(points)}${times > 1 ? ` x${times}` : ''}` : ''
    if (line.current && text !== last.current) {
      line.current.textContent = last.current = text
      line.current.hidden = !text
    }
  })
  return (
    <>
      <p ref={line} className="ru-stunt" hidden />
      <div className="ru-dash" aria-hidden="true">
        <p><b ref={speed}>0</b> km/h</p>
        <div className="ru-boost"><i ref={bar} /></div>
        <small>Boost</small>
      </div>
    </>
  )
}

function Lap() {
  const gate = useRun((s) => s.gate), clock = useRef<HTMLElement>(null), snacks = useRef<HTMLElement>(null)
  useTick(() => {
    const t = lapTime(run.time), n = String(run.picked.size)
    if (clock.current && clock.current.textContent !== t) clock.current.textContent = t
    if (snacks.current && snacks.current.textContent !== n) snacks.current.textContent = n
  })
  return (
    <div className="ru-lap">
      <b ref={clock}>0:00.0</b>
      <span>Ring {gate + 1} of {LAP.gates.length}</span>
      <span><i ref={snacks} /> of {LAP.samosas.length} samosas</span>
    </div>
  )
}

function Result() {
  const result = useRun((s) => s.result), touch = usePlayerState((s) => s.touch)
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.code === 'Enter' && !e.repeat && !(e.target as HTMLElement).closest?.('button')) { e.preventDefault(); again() } }
    addEventListener('keydown', key)
    const id = setTimeout(endRun, RESULT_SECONDS * 1000)
    return () => { removeEventListener('keydown', key); clearTimeout(id) }
  }, [])
  if (!result) return null
  const { medal, time, rupees, samosas, best } = result, next = medal < 0 ? LAP.medals.length - 1 : medal - 1
  return (
    <section className="ru-won" role="status" data-medal={medal}>
      <h2>{medal < 0 ? 'Arre yaar!' : 'Kaam ho gaya!'}</h2>
      <p><b>{lapTime(time)}</b> {medal < 0 ? 'No medal this time' : `${MEDALS[medal]} medal`}{best && ', your best yet'}</p>
      <p>₹{rupees} earned, {samosas} samosas. {next >= 0 && `Beat ${LAP.medals[next]} s for ${MEDALS[next].toLowerCase()}.`}</p>
      <div>
        <button type="button" className="ru-btn ru-strong" onClick={again}>Ride again{!touch && <kbd>Enter</kbd>}</button>
        <button type="button" className="ru-btn" onClick={endRun}>Keep roaming</button>
      </div>
    </section>
  )
}

function Hint() {
  const touch = usePlayerState((s) => s.touch), [on, setOn] = useState(true)
  useEffect(() => { const id = setTimeout(() => setOn(false), HINT_SECONDS * 1000); return () => clearTimeout(id) }, [])
  if (!on || touch) return null
  return <p className="ru-ridehint"><span><kbd>W</kbd> Go</span><span><kbd>Shift</kbd> Boost</span><span><kbd>Space</kbd> Drift</span><span><kbd>H</kbd> Horn</span><span><kbd>B</kbd> Get off</span></p>
}

/** The last stunt line, for as long as it takes to read. */
function Banked() {
  const { id, score, rupees } = useStunt(), [shown, setShown] = useState(0)
  useEffect(() => {
    if (!id) return
    setShown(id)
    const t = setTimeout(() => setShown(0), 1700)
    return () => clearTimeout(t)
  }, [id])
  if (!shown || shown !== id) return null
  return <p key={id} className="ru-banked" data-lost={score < 0 || undefined}>{score < 0 ? 'Dhadaam! Stunt lost' : `${score} points, ₹${rupees}`}</p>
}

function Shouts() {
  const nodes = useRef<(HTMLSpanElement | null)[]>([])
  useTick(() => shouts.forEach((s, i) => {
    const n = nodes.current[i]
    if (!n) return
    n.hidden = !s.on
    if (!s.on) return
    if (n.textContent !== s.text) n.textContent = s.text
    n.style.transform = `translate(${s.sx.toFixed(1)}px, ${s.sy.toFixed(1)}px) translate(-50%, -100%)`
  }))
  return <div aria-hidden="true">{shouts.map((_, i) => <span key={i} ref={(n) => { nodes.current[i] = n }} className="ru-shout" hidden />)}</div>
}

/** Everything on screen that belongs to scooters. */
export function Ride() {
  const scooter = usePlayerState((s) => s.riding !== null && kindOf(s.riding) === 'scooter'), phase = useRun((s) => s.phase)
  return (
    <div className="ru-ride">
      <Shouts />
      {scooter && <Dash />}
      {scooter && phase !== 'won' && <Hint />}
      {phase === 'on' && <Lap />}
      <Banked />
      {phase === 'won' && <Result />}
    </div>
  )
}
/** Pocket money, once there is any. */
export function Purse() {
  const rupees = useSave((s) => s.rupees)
  return rupees ? <p className="ru-purse" aria-label={`${rupees} rupees`}>₹{rupees}</p> : null
}

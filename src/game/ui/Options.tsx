import { useState } from 'react'
import { SCHEDULE, SCHEDULE_NOTE, periodAt } from '../../env'
import { useGame } from '../../state/store'
import { eraseAll } from '../director'
import { SEASONS, clockText } from '../rules'
import { useSave } from '../save'
import { show } from '../session'
import { Choice, Panel } from './parts'
import { Controls, Look } from './Start'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
export function Options() {
  const g = useGame(), s = useSave(), [erase, setErase] = useState(false)
  return (
    <Panel title="Options" onClose={() => show(null)} className="ru-options">
      <section>
        <h3>Time and weather</h3>
        <label className="ru-time" htmlFor="ru-hour"><b>{clockText(g.hour)}</b><span>{periodAt(g.hour).label}</span></label>
        <input id="ru-hour" type="range" min={0} max={23.75} step={0.25} value={Math.floor(g.hour * 4) / 4} onChange={(e) => g.setHour(Number(e.target.value))} aria-valuetext={`${clockText(g.hour)}, ${periodAt(g.hour).label}`} data-first />
        <div className="ru-day" aria-hidden="true">{SCHEDULE.filter((p) => p.start < p.end).map((p) => <button key={p.id} type="button" tabIndex={-1} onClick={() => g.setHour(p.start + 0.05)} style={{ left: `${(p.start / 24) * 100}%`, width: `${((p.end - p.start) / 24) * 100}%` }}>{p.label.split(' ')[0]}</button>)}</div>
        <p className="ru-lead">{SCHEDULE_NOTE}</p>
        <Choice label="Speed of time" value={s.pace} options={[[0, 'Stopped'], [0.25, 'Slow'], [0.5, 'Normal'], [1, 'Quick'], [4, 'Fast']]} onChange={(pace) => s.put({ pace })} note="The clock waits while a panel is open, and slows down when a quest has a deadline." />
        <Choice label="Weather" value={g.weather} options={[['clear', 'Clear'], ['fog', 'Winter fog'], ['rain', 'Rain']]} onChange={(weather) => g.set({ weather })} />
        <Choice label="Season" value={s.season} options={SEASONS.map((x) => [x, cap(x)] as const)} onChange={(season) => s.put({ season })} />
        <Choice label="Damru Fest" value={s.fest ? 'on' : 'off'} options={[['off', 'Packed away'], ['on', 'Set up']]} onChange={(v) => s.put({ fest: v === 'on' })} note="Stage, stalls and lights on the grounds, placed from videos of the fest. Best after sunset." />
      </section>
      <section>
        <h3>View and sound</h3>
        <Choice label="Camera" value={g.view} options={[['third', 'Behind you'], ['first', 'Through your eyes']]} onChange={(view) => g.set({ view })} />
        <Choice label="Graphics" value={g.quality} options={[['low', 'Light'], ['medium', 'Balanced'], ['high', 'Best']]} onChange={(quality) => g.set({ quality })} note="Pick Light if the picture stutters or the phone gets warm." />
        <Choice label="Sound" value={g.muted ? 'off' : 'on'} options={[['on', 'On'], ['off', 'Off']]} onChange={(v) => g.set({ muted: v === 'off' })} />
        <Choice label="Motion" value={s.calm === null ? 'auto' : s.calm ? 'less' : 'full'} options={[['auto', 'Same as device'], ['less', 'Less'], ['full', 'Full']]} onChange={(v) => s.put({ calm: v === 'auto' ? null : v === 'less' })} />
      </section>
      <section><h3>Your look</h3><Look /></section>
      <section><h3>Controls</h3><Controls /></section>
      <section className="ru-credits">
        <h3>About and credits</h3>
        <p>An unofficial student project. It is not run, checked or approved by Rishihood University.</p>
        <p>Building outlines and roads: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>, available under the Open Database Licence.</p>
        <p>Most building outlines traced with reference to Esri World Imagery (Esri, Vantor, Earthstar Geographics, and the GIS User Community). Contains modified Copernicus Sentinel data 2025-2026.</p>
        <p><a href={`${import.meta.env.BASE_URL}campus-outlines.json`} download>Download the outline data</a>. You can reuse it under the same licence.</p>
        <p>Built with free software. <a href={`${import.meta.env.BASE_URL}licences.txt`} target="_blank" rel="noreferrer">Read the licences</a>.</p>
        <p>Rooms follow public videos filmed between 2023 and 2026, and some will have changed. Anything marked "Best guess" is not confirmed.</p>
        <p>Meal, class and sports times are approximate and made up for the game.</p>
        <p>Every person you meet is invented and named after food. Any likeness to a real student or member of staff is accidental.</p>
      </section>
      <section>
        <h3>Start again</h3>
        {erase ? (
          <div className="ru-erase" role="alert" ref={(e) => e?.scrollIntoView({ block: 'end' })}>
            <p>This erases your XP, quests, badges, finds and walking distance on this device. It cannot be undone.</p>
            <button type="button" className="ru-btn ru-danger" onClick={eraseAll}>Erase everything</button> <button type="button" className="ru-btn" onClick={() => setErase(false)}>Keep my progress</button>
          </div>
        ) : <button type="button" className="ru-btn" onClick={() => setErase(true)}>Erase progress</button>}
        <button type="button" className="ru-btn" onClick={() => show('start')}>Back to the start screen</button>
      </section>
    </Panel>
  )
}

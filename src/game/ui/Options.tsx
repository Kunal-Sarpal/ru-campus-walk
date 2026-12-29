import { useState } from 'react'
import { useGame } from '../../state/store'
import { eraseAll } from '../director'
import { explore } from '../explore'
import { SEASONS, lightAt } from '../rules'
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
        <h3>Light and weather</h3>
        <label className="ru-time" htmlFor="ru-hour"><b>{lightAt(g.hour)}</b></label>
        <input id="ru-hour" type="range" min={0} max={23.75} step={0.25} value={Math.floor(g.hour * 4) / 4} onChange={(e) => g.setHour(Number(e.target.value))} aria-label="Move the sun" aria-valuetext={lightAt(g.hour)} data-first />
        <Choice label="Speed of time" value={s.pace} options={[[0, 'Stopped'], [0.25, 'Slow'], [0.5, 'Normal'], [1, 'Quick'], [4, 'Fast']]} onChange={(pace) => s.put({ pace })} note="How fast the sun moves. It waits while a panel is open." />
        <Choice label="Weather" value={g.weather} options={[['clear', 'Clear'], ['fog', 'Winter fog'], ['rain', 'Rain']]} onChange={(weather) => g.set({ weather })} />
        <Choice label="Season" value={s.season} options={SEASONS.map((x) => [x, cap(x)] as const)} onChange={(season) => s.put({ season })} />
        <div className="ru-fest">
          <h4>Damru Fest</h4>
          <p>{s.fest ? 'The stage, stalls and lights are up on the grounds.' : 'Puts up the stage, stalls and lights, and takes you there after dark.'}</p>
          <button type="button" className="ru-btn ru-strong" onClick={() => explore('fest')}>{s.fest ? 'Go to the fest' : 'Set it up and go'}</button>
          {s.fest && <button type="button" className="ru-btn" onClick={() => s.put({ fest: false })}>Pack it away</button>}
        </div>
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

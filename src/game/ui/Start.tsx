import { useState } from 'react'
import { usePlayerState } from '../../player'
import { useGame, type Avatar } from '../../state/store'
import { HAIRS, SKINS } from '../data/npcs'
import { questById } from '../data/quests'
import { begin, eraseAll } from '../director'
import { OUTINGS, askedFor, explore } from '../explore'
import { LAP } from '../data/rides'
import { lapTime } from '../gigs/rules'
import { endRun, startLap } from '../gigs/run'
import { currentStep, isDone, levelFor } from '../rules'
import { useSave } from '../save'
import { show } from '../session'
import { Icon } from './parts'

const TOPS = [['#b3262e', 'Red'], ['#1f6470', 'Teal'], ['#e8b93a', 'Marigold'], ['#f1ece0', 'Cream'], ['#3c7a5a', 'Green'], ['#5a4a7a', 'Purple']] as const
const BOTTOMS = [['#2b3550', 'Navy'], ['#34363c', 'Charcoal'], ['#6b5a48', 'Khaki'], ['#7a3040', 'Maroon'], ['#8a8f94', 'Grey']] as const
const NAMES = { skin: ['Tone 1', 'Tone 2', 'Tone 3', 'Tone 4', 'Tone 5', 'Tone 6'], hair: ['Black', 'Dark brown', 'Jet black', 'Brown', 'Grey'] }

export function Look() {
  const avatar = useGame((s) => s.avatar), set = useGame((s) => s.set)
  const rows: [keyof Avatar, string, (readonly [string, string])[]][] = [
    ['skin', 'Skin', SKINS.map((c, i) => [c, NAMES.skin[i]] as const)], ['hair', 'Hair', HAIRS.map((c, i) => [c, NAMES.hair[i]] as const)], ['top', 'Top', [...TOPS]], ['bottom', 'Trousers', [...BOTTOMS]],
  ]
  return (
    <div className="ru-look">
      <svg viewBox="0 0 60 120" aria-hidden="true">
        <path d="M20 62h20l-1 48h-8l-1-34-1 34h-8Z" fill={avatar.bottom} /><path d="M17 34q13-7 26 0l5 28-6 2-3-12v14H21V52l-3 12-6-2Z" fill={avatar.top} />
        <circle cx="30" cy="19" r="11" fill={avatar.skin} /><path d="M18.5 20q-1-13 11.5-13t11.5 13q-3-7-11.5-7t-11.5 7Z" fill={avatar.hair} /><path d="M20 110h10v5H18ZM31 110h9l2 5H31Z" fill="#1c1a1b" />
      </svg>
      <div>
        {rows.map(([key, label, colors]) => (
          <fieldset key={key} className="ru-swatches">
            <legend>{label}</legend>
            {colors.map(([color, name]) => (
              <label key={color} title={name}>
                <input type="radio" name={`look-${key}`} aria-label={`${label}: ${name}`} checked={avatar[key].toLowerCase() === color} onChange={() => set({ avatar: { ...avatar, [key]: color } })} />
                <span style={{ background: color }} />
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </div>
  )
}

export function Controls() {
  const touch = usePlayerState((s) => s.touch)
  const rows = touch
    ? [['Left thumb', 'Walk'], ['Drag the view', 'Look around'], ['Red button', 'Talk or use'], ['Double arrow', 'Run'], ['Arrow off a line', 'Jump'], ['Eye', 'Change the camera'], ['On a scooter', 'Hold Boost or Drift']]
    : [['W A S D', 'Walk'], ['Mouse', 'Look around'], ['E', 'Talk or use'], ['Shift', 'Run'], ['Space', 'Jump'], ['V', 'Change the camera'], ['C', 'Sit down'], ['B', 'Get off'], ['On a scooter', 'Shift boost, Space drift, H horn'], ['X', 'Explore'], ['M', 'Map'], ['J', 'Journal'], ['O', 'Options']]
  return <dl className="ru-controls">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
}

/** Brings a section the visitor just opened fully into view on small screens. */
const reveal = (e: { currentTarget: HTMLDetailsElement }) => { if (e.currentTarget.open) e.currentTarget.scrollIntoView({ block: 'nearest' }) }

/** A piece of the front facade: brick frames around cream stone, jali and teal glass, with the ways in as its bays. */
export function Start() {
  const started = useSave((s) => s.started), progress = useGame((s) => s.questStep), xp = useGame((s) => s.xp), [erase, setErase] = useState(false)
  const story = questById('story')!, step = currentStep(story, progress), done = isDone(story, progress), level = levelFor(xp), asked = askedFor(location.search), best = useSave((s) => s.gigBest.lap)
  return (
    <main className="ru-start">
      <div className="ru-facade">
        <header className="ru-title">
          <h1>First day at Rishihood</h1>
          <p>A campus you can walk around, in your browser.</p>
        </header>
        <div className="ru-jali" aria-hidden="true" />
        {asked && (
          <button type="button" className="ru-way ru-way-main" onClick={() => { begin('roam', !started); explore(asked.id) }}>
            <strong>{asked.name}</strong><span>{asked.line}</span><Icon name="next" />
          </button>
        )}
        <button type="button" className="ru-way ru-way-main" onClick={() => { begin('roam', !started); startLap() }}>
          <strong>Ride</strong><span>{best ? `${LAP.title}. Your best is ${lapTime(best)}` : 'Grab a scooter. Rings, ramps, samosas'}</span><Icon name="next" />
        </button>
        {started && (
          <button type="button" className="ru-way" onClick={() => begin(step ? 'story' : 'roam', false)}>
            <strong>Continue</strong><span>{step ? step.text : `Level ${level.number}, ${level.name}`}</span><Icon name="next" />
          </button>
        )}
        <button type="button" className="ru-way" onClick={() => begin('story', !started)} disabled={done}>
          <strong>Story</strong><span>{done ? 'Finished. Side quests are in the journal' : 'Your first day, gate to neem tree'}</span><Icon name="next" />
        </button>
        <button type="button" className="ru-way" onClick={() => { begin('roam', !started); show('explore') }}><strong>Explore</strong><span>{OUTINGS.length} things to try, one press away</span><Icon name="next" /></button>
        <button type="button" className="ru-way" onClick={() => begin('roam', !started)}><strong>Free roam</strong><span>No goals. Just walk around</span><Icon name="next" /></button>
        <button type="button" className="ru-way" onClick={() => begin('tour', !started)}><strong>Guided tour</strong><span>Thirteen stops, about two minutes</span><Icon name="next" /></button>
        <details className="ru-fold" onToggle={reveal}><summary>Your look</summary><Look /></details>
        <details className="ru-fold" open={!started && innerHeight > 860 && innerWidth > 700} onToggle={reveal}><summary>Controls</summary><Controls /></details>
        <footer className="ru-foot">
          <p>Unofficial student project, not run or approved by Rishihood University. Progress stays on this device.</p>
          <p>Made by <a href="https://github.com/sshivanshg" target="_blank" rel="noreferrer">sshivanshg on GitHub</a></p>
          {started && (erase
            ? <p className="ru-erase" role="alert">Erase all progress on this device? <button type="button" onClick={() => { eraseAll(); endRun(); setErase(false) }}>Yes, start new</button> <button type="button" onClick={() => setErase(false)}>Keep it</button></p>
            : <button type="button" className="ru-link" onClick={() => setErase(true)}>New game</button>)}
        </footer>
      </div>
    </main>
  )
}

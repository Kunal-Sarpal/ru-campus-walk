import { useState, type ReactNode } from 'react'
import { useGame } from '../../state/store'
import { BADGES, type Glyph } from '../data/badges'
import { CLAN_GOAL, clanById } from '../data/clans'
import { COLLECTIBLES } from '../data/collectibles'
import { npcById } from '../data/npcs'
import { QUESTS, type Quest } from '../data/quests'
import { TOKENS } from '../data/tokens'
import { follow, replay, startQuest } from '../director'
import { currentStep, distanceText, isActive, isDone, levelFor, markFor, nextMark } from '../rules'
import { useSave } from '../save'
import { show } from '../session'
import { Meter, Panel } from './parts'

const G: Record<Glyph, ReactNode> = {
  gate: <path d="M4 20V8h3v12M17 20V8h3v12M7 10h10M7 13h10" />, clan: <path d="M7 21V4M7 5h11l-3 4 3 4H7" />, shoe: <path d="M4 16v-6l4 1 3 3 7 1.5q2 .5 2 3H4Z" />,
  sun: <path d="M7 16a5 5 0 0 1 10 0M3 16h18M12 5v3M5 9l2 2M19 9l-2 2M6 20h12" />, shirt: <path d="M8 4 3 8l2.5 3L7 10v10h10V10l1.5 1L21 8l-5-4q-4 4-8 0Z" />, leaf: <path d="M5 19C4 9 11 5 20 4c0 9-4 15-13 13M5 20q2-7 9-10" />,
  token: <><circle cx="12" cy="12" r="8" /><path d="M12 7l2 5-2 5-2-5Z" /></>, fall: <path d="M4 5l6 6 3-3 7 9M20 11v6h-6" />, cup: <path d="M6 7h11l-2 13H8ZM9 3q2 1 0 3M13 3q2 1 0 3" />,
  damru: <path d="M5 5l14 14V5L5 19ZM12 12l4 5" />, jali: <path d="M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" />, ball: <><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4v16M6.5 6q4 6 0 12M17.5 6q-4 6 0 12" /></>,
  bat: <><circle cx="10" cy="10" r="6.5" /><path d="M14.5 14.5 20 20" /></>, book: <path d="M12 6q-4-3-9-1v14q5-2 9 1 4-3 9-1V5q-5-2-9 1v14" />, map: <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14" />,
  moon: <path d="M19 14A8 8 0 1 1 10 5a6.5 6.5 0 0 0 9 9Z" />, clock: <><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3.5 2" /></>, star: <path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3-5.6 3 1.2-6.2L3 9.5l6.3-.8Z" />,
}
const TABS = ['Quests', 'Finds', 'Badges', 'You'] as const

function QuestCard({ q }: { q: Quest }) {
  const progress = useGame((s) => s.questStep), following = useSave((s) => s.following)
  const active = isActive(q, progress), done = isDone(q, progress), step = currentStep(q, progress), mine = following === q.id && active
  const giver = q.giver ? npcById(q.giver) : null
  const go = () => { if (done) replay(q.id); else if (active) follow(q.id); else startQuest(q.id); show(null) }
  return (
    <li className="ru-quest" data-state={mine ? 'on' : done ? 'done' : active ? 'open' : 'new'}>
      <h3>{q.title}</h3>
      {active && step ? <><p>{step.text}.</p><p className="ru-hint">{step.hint}</p></> : <p>{done ? q.end : q.blurb}</p>}
      <div>
        <small>{active ? `Step ${progress[q.id] + 1} of ${q.steps.length}` : done ? 'Finished' : giver ? `From ${giver.name}` : 'Story'}</small>
        {mine ? <b className="ru-on">On your sign</b> : done && (q.id === 'walk' || q.id === 'tokens' || q.id === 'clan') ? null
          : <button type="button" className="ru-btn" onClick={go}>{done ? 'Play again' : active ? 'Show the way' : 'Start'}</button>}
      </div>
    </li>
  )
}
function Quests() {
  const progress = useGame((s) => s.questStep), following = useSave((s) => s.following)
  const rank = (q: Quest) => (isDone(q, progress) ? 3 : q.id === following ? 0 : isActive(q, progress) ? 1 : 2)
  return <ul className="ru-quests">{[...QUESTS].sort((a, b) => rank(a) - rank(b)).map((q) => <QuestCard key={q.id} q={q} />)}</ul>
}
function Finds() {
  const got = useGame((s) => s.collected), tokens = useSave((s) => s.tokens)
  const list = (kind: 'kulhad' | 'tile') => COLLECTIBLES.filter((c) => c.kind === kind)
  return (
    <>
      <h3>Three tokens</h3>
      <ul className="ru-tokens">{TOKENS.map((t) => { const have = tokens.includes(t.id); return <li key={t.id} data-have={have || undefined}><i style={{ background: have ? t.color : undefined }} /><strong>{have ? t.name : 'Not found yet'}</strong><small>{have ? `${t.hindi}. ${t.meaning}` : t.clue}</small></li> })}</ul>
      {([['kulhad', 'Kulhads, outdoors'], ['tile', 'Jali tiles, indoors']] as const).map(([kind, name]) => {
        const all = list(kind), n = all.filter((c) => got.includes(c.id)).length
        return (
          <section key={kind}>
            <h3>{name} <small>{n} of {all.length}</small></h3>
            <ul className="ru-finds">{all.map((c) => <li key={c.id} data-have={got.includes(c.id) || undefined}><i data-kind={kind} />{c.where}<span className="ru-sr">{got.includes(c.id) ? ', found' : ', not found'}</span></li>)}</ul>
          </section>
        )
      })}
    </>
  )
}
const Badges = () => {
  const have = useGame((s) => s.badges)
  return <ul className="ru-badges">{BADGES.map((b) => <li key={b.id} data-have={have.includes(b.id) || undefined}><svg viewBox="0 0 24 24" aria-hidden="true">{G[b.glyph]}</svg><strong>{b.name}</strong><small>{b.how}</small><span className="ru-sr">{have.includes(b.id) ? 'Earned' : 'Not earned yet'}</span></li>)}</ul>
}
function You() {
  const xp = useGame((s) => s.xp), visited = useGame((s) => s.visited), s = useSave(), level = levelFor(xp), next = nextMark(s.metres), from = markFor(s.metres)
  const clan = s.clan ? clanById(s.clan) : null
  const stats: [string, string][] = [
    ['Places seen', String(visited.length)], ['Meals eaten', String(s.meals)], ['Best ring toss', `${s.best.ring ?? 0} of 6`], ['Best free throws', `${s.best.hoops ?? 0} of 8`], ['Longest rally', `${s.best.rally ?? 0} shots`], ['Best quiz', `${s.best.quiz ?? 0} of 5`],
  ]
  return (
    <>
      <section><h3>Level {level.number}: {level.name}</h3><Meter value={level.progress} label="Progress to the next level" /><p>{level.to === null ? `${xp} XP. There is no higher level. Go outside.` : `${xp} XP. ${level.to - xp} more for level ${level.number + 1}.`}</p></section>
      <section><h3>100 km walk</h3><Meter value={next === null ? 1 : (s.metres - from) / (next - from)} label="Progress to the next walking mark" /><p>{distanceText(s.metres)} walked{next === null ? '. All of it!' : `. Next mark at ${distanceText(next)}.`}</p></section>
      <section>
        <h3>{clan ? `${clan.name} clan` : 'No clan yet'}</h3>
        {clan ? <><Meter value={s.clanPoints / CLAN_GOAL} label="Clan points towards the goal" /><p>{s.clanPoints} points earned. "{clan.motto}"</p></> : <p>The four captains wait near the neem tree.</p>}
      </section>
      <dl className="ru-stats">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </>
  )
}
export function Journal() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Quests'), xp = useGame((s) => s.xp), level = levelFor(xp)
  const move = (d: number) => { const i = (TABS.indexOf(tab) + d + TABS.length) % TABS.length; setTab(TABS[i]); document.getElementById(`ru-tab-${TABS[i]}`)?.focus() }
  return (
    <Panel title="Journal" onClose={() => show(null)} className="ru-journal" aside={<span className="ru-level">Level {level.number}</span>}>
      <div className="ru-tabs" role="tablist" aria-label="Journal pages" onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1) }}>
        {TABS.map((t) => <button key={t} id={`ru-tab-${t}`} type="button" role="tab" aria-selected={t === tab} aria-controls="ru-page" tabIndex={t === tab ? 0 : -1} data-first={t === 'Quests' || undefined} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <div id="ru-page" role="tabpanel" aria-labelledby={`ru-tab-${tab}`}>{tab === 'Quests' ? <Quests /> : tab === 'Finds' ? <Finds /> : tab === 'Badges' ? <Badges /> : <You />}</div>
    </Panel>
  )
}

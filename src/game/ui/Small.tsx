import { useEffect, useState } from 'react'
import { useGame } from '../../state/store'
import { useLift } from '../../world/lift'
import { BUILDINGS } from '../../world/buildings'
import { CHAI_MENU, sameOrder, type Order } from '../data/menu'
import { levelAt } from '../data/places'
import { playerPose } from '../../player'
import { emit, skipTo, travel } from '../director'
import { clockText, levelFor } from '../rules'
import { useSave } from '../save'
import { show, toast, useSession } from '../session'
import { Guess, Icon, Panel } from './parts'

export function LiftMenu({ building }: { building: string }) {
  const stops = useLift((s) => s.stops[building]) ?? [], b = BUILDINGS.find((x) => x.id === building), here = b ? levelAt(b, playerPose.position.y) : 0
  const close = () => useLift.getState().show(null)
  return (
    <Panel title={b ? `${b.name} lift` : 'Lift'} onClose={close} className="ru-lift">
      <ul>
        {[...stops].sort((x, y) => y.level - x.level).map((s) => (
          <li key={`${s.level}-${s.label}`}>
            <button type="button" aria-current={s.level === here || undefined} data-first={s.level !== here || undefined} onClick={() => { close(); if (s.level !== here) travel(s.spawn, s.heading) }}>
              <b>{s.level === 0 ? 'G' : s.level}</b><span>{s.label}{s.level === here && <small>You are here</small>}</span>
            </button>
          </li>
        ))}
      </ul>
      {stops.length === 0 && <p>The lift is still on its way. Try the stairs.</p>}
    </Panel>
  )
}

export function OrderPanel() {
  const [order, setOrder] = useState<Order>({}), [no, setNo] = useState(false), wanted = useSave((s) => s.order), total = Object.values(order).reduce((a, b) => a + b, 0)
  const add = (id: (typeof CHAI_MENU)[number]['id'], d: number) => { setNo(false); setOrder({ ...order, [id]: Math.min(6, Math.max(0, (order[id] ?? 0) + d)) }) }
  return (
    <Panel title="Chai Adda" onClose={() => show(null)} className="ru-order">
      <p className="ru-lead">What did Barfi ask for?</p>
      <ul>
        {CHAI_MENU.map((m) => (
          <li key={m.id}>
            <span><strong>{m.name}</strong><small>{m.note}</small></span>
            <button type="button" onClick={() => add(m.id, -1)} disabled={!order[m.id]} aria-label={`One less ${m.name}`}><Icon name="minus" /></button>
            <output aria-label={`${m.name}: ${order[m.id] ?? 0}`}>{order[m.id] ?? 0}</output>
            <button type="button" onClick={() => add(m.id, 1)} aria-label={`One more ${m.name}`}><Icon name="plus" /></button>
          </li>
        ))}
      </ul>
      <div className="ru-dock">
      {no && <p className="ru-no" role="alert">Adrak bhaiya shakes his head. "Barfi never orders that. Think again, or go ask her."</p>}
      <button
        type="button" className="ru-btn ru-strong" disabled={total === 0}
        onClick={() => {
          if (wanted && !sameOrder(order, wanted)) return setNo(true)
          show(null)
          toast({ kind: 'note', title: 'Order ready', text: 'Two minutes before it goes cold. Bhaago!' })
          emit('order')
        }}
      >Place the order</button>
      </div>
    </Panel>
  )
}

const RESTS = [[7, 'Until breakfast', 'Good morning', 'Sun is up. Breakfast is on.'], [12.6, 'Until lunch', 'Lunch time', 'You wake up hungry.'], [17.5, 'Until evening', 'Evening', 'Everyone is heading outside.'], [20, 'Until after dark', 'Night', 'Lanterns are on under the neem.']] as const
export function RestPanel() {
  const hour = useGame((s) => s.hour)
  return (
    <Panel title="Rest" onClose={() => show(null)} className="ru-rest">
      <p className="ru-lead">It is {clockText(hour)}. How long do you want to sleep?</p>
      <div className="ru-replies">
        {RESTS.map(([to, label, title, text], i) => <button key={to} type="button" data-first={i === 0 || undefined} onClick={() => { show(null); skipTo(to, title, text) }}>{label}<small>{clockText(to)}</small></button>)}
        <button type="button" onClick={() => { show(null); skipTo(hour + 1, 'One hour later', 'Power nap done.') }}>One hour<small>{clockText(hour + 1)}</small></button>
      </div>
    </Panel>
  )
}

export function Finale() {
  const xp = useGame((s) => s.xp), badges = useGame((s) => s.badges), metres = useSave((s) => s.metres)
  return (
    <Panel title="Day one, done" onClose={() => show(null)} className="ru-finale">
      <p className="ru-big">You came in through the gate with one bag and no idea where the mess was. Now you have a room, a class, a library and a tree.</p>
      <p>You walked {metres < 1000 ? `${Math.round(metres)} metres` : `${(metres / 1000).toFixed(1)} km`}, reached level {levelFor(xp).number} and earned {badges.length} {badges.length === 1 ? 'badge' : 'badges'}.</p>
      <p>The rest of campus has more to do: pick a clan, find forty small things, beat Kaju, or walk the full 100 km.</p>
      <button type="button" className="ru-btn ru-strong" data-first onClick={() => show('journal')}>See the side quests</button> <button type="button" className="ru-btn" onClick={() => show(null)}>Keep walking</button>
    </Panel>
  )
}

/** Time passing: jali shutters close over the view for a moment. */
export function Card({ title, text }: { title: string; text: string }) {
  useEffect(() => {
    const end = () => useSession.setState({ card: null }), id = setTimeout(end, 2600)
    // The press that caused this must not also skip it.
    const arm = setTimeout(() => { addEventListener('pointerdown', end); addEventListener('keydown', end) }, 500)
    return () => { clearTimeout(id); clearTimeout(arm); removeEventListener('pointerdown', end); removeEventListener('keydown', end) }
  }, [title, text])
  const hour = useGame((s) => s.hour)
  return <div className="ru-card" role="status"><div><b>{clockText(hour)}</b><h2>{title}</h2><p>{text}</p></div></div>
}
export function Toasts() {
  const toasts = useSession((s) => s.toasts)
  return <div className="ru-toasts"><ul aria-hidden="true">{toasts.map((t) => <li key={t.id} data-kind={t.kind}><span><strong>{t.title}</strong>{t.guess && <Guess />}{t.text && <small>{t.text}</small>}</span>{t.xp ? <b>+{t.xp} XP</b> : null}</li>)}</ul>{toasts.some((t) => t.reload) && <button type="button" className="ru-btn ru-strong" onClick={() => location.reload()}>Reload the page</button>}</div>
}

/** Over the empty shell while a room loads around the player. */
export const Opening = ({ name }: { name: string }) => <div className="ru-opening" role="status"><div><h2>{name}</h2><p>Opening the doors…</p></div></div>

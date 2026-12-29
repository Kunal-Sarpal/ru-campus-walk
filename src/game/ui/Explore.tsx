import { useState } from 'react'
import { OUTINGS, explore, linkTo, surprise } from '../explore'
import { useSave } from '../save'
import { show, toast } from '../session'
import { Panel } from './parts'

/** Pictures of the game itself, taken in the game. */
const PICTURES = import.meta.glob<string>('./explore/*.jpg', { eager: true, import: 'default' })

function Share() {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = linkTo(null, location.href)
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ title: document.title, text: 'Walk around the campus in your browser', url })
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch (e) {
      // Closing the share sheet is not a failure.
      if ((e as Error).name !== 'AbortError') toast({ kind: 'note', title: 'Copy this link to share', text: url })
    }
  }
  return <button type="button" className="ru-btn" onClick={share}><span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span></button>
}

/** A dozen things worth doing, one press away. */
export function Explore() {
  const been = useSave((s) => s.outings)
  return (
    <Panel title="Explore" onClose={() => show(null)} className="ru-explore">
      <div className="ru-explore-top">
        <p className="ru-lead">{been.length ? `${been.length} of ${OUTINGS.length} done. Pick one and you are there.` : 'Pick one and you are there.'}</p>
        <button type="button" className="ru-btn ru-strong" onClick={surprise}>Surprise me</button>
        <Share />
      </div>
      <ul className="ru-outings">
        {OUTINGS.map((o, i) => (
          <li key={o.id}>
            <button type="button" onClick={() => explore(o.id)} data-first={i === 0 || undefined}>
              <img src={PICTURES[`./explore/${o.id}.jpg`]} alt="" width={480} height={300} loading="lazy" decoding="async" />
              <span><strong>{o.name}</strong><small>{o.line}</small>{been.includes(o.id) && <i>Done</i>}</span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

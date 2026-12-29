import { lazyPart } from '../../state/lazyPart'
import { useSave } from '../save'
import { toast } from '../session'

const useGround = lazyPart(() => import('./FestGround'))
const packAway = () => {
  useSave.getState().put({ fest: false })
  toast({ kind: 'note', title: 'The fest did not load', text: 'Check your connection, reload the page, then set it up again.' })
}

/** Damru Fest: stage, stalls, bunting and bulbs, put up and taken down from Options. Loads the first time it is wanted. */
export function Fest() {
  const FestGround = useGround(useSave((s) => s.fest), packAway)
  return FestGround && <FestGround />
}

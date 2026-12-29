import { lazyPart } from '../../state/lazyPart'
import { useSave } from '../save'
import { toast } from '../session'

const useGround = lazyPart(() => import('./FestGround'))
/** It stays wanted, so loading the page again brings it up. An old tab, left open over an update, needs exactly that. */
const failed = () => toast({ kind: 'note', title: 'Damru Fest did not load', text: 'Reload the page and it will be up. Your progress is safe.', reload: true })

/** Damru Fest: stage, stalls, bunting and bulbs, put up from Explore or Options. Loads the first time it is wanted. */
export function Fest() {
  const FestGround = useGround(useSave((s) => s.fest), failed)
  return FestGround && <FestGround />
}

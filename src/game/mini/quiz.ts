import { FAILURES, type Failure } from '../../interiors/blockA/failures'

export interface Question { prompt: string; options: string[]; answer: number; after: string }
export const QUESTIONS = 5
const shuffle = <T,>(list: readonly T[], random: () => number): T[] => {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}
/** Questions come straight from the posters in the corridor, so reading the wall is enough to pass. */
export function makeQuiz(random: () => number): Question[] {
  return shuffle(FAILURES, random).slice(0, QUESTIONS).map((f: Failure, i) => {
    const byYears = i % 5 === 3, others = shuffle(FAILURES.filter((x) => x.name !== f.name), random).slice(0, 3), all = shuffle([f, ...others], random)
    return {
      prompt: byYears ? `When did ${f.name} rise and fall?` : f.note, options: all.map((x) => (byYears ? x.years : x.name)), answer: all.indexOf(f),
      after: byYears ? f.note : `${f.name}, ${f.years}.`,
    }
  })
}

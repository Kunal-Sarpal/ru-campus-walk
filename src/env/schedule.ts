import type { Confidence, Place } from '../types'

/**
 * ILLUSTRATIVE ONLY. The university does not publish mess, class or sports timings, so these hours
 * and crowd levels are invented to make the campus feel alive. Show SCHEDULE_NOTE wherever they appear.
 */
export const SCHEDULE_CONFIDENCE: Confidence = 'inferred'
export const SCHEDULE_NOTE = 'Illustrative timings, not the official campus schedule.'

export type PeriodId = 'breakfast' | 'classes-am' | 'lunch' | 'classes-pm' | 'sports' | 'dinner' | 'night'
export type PlaceKind = Place['kind']

export interface Period {
  id: PeriodId
  label: string
  /** Start hour, inclusive. */
  start: number
  /** End hour, exclusive. Less than `start` when the period crosses midnight. */
  end: number
  /** 0 empty to 1 busiest, for each kind of place. */
  crowd: Readonly<Record<PlaceKind, number>>
}

/** In clock order. Together they cover the whole day with no gaps. */
export const SCHEDULE: readonly Period[] = [
  { id: 'breakfast', label: 'Breakfast', start: 7, end: 9,
    crowd: { gate: 0.4, academic: 0.25, hostel: 0.6, food: 0.85, library: 0.1, sport: 0.3, open: 0.45, other: 0.25 } },
  { id: 'classes-am', label: 'Morning classes', start: 9, end: 12.5,
    crowd: { gate: 0.3, academic: 0.95, hostel: 0.15, food: 0.2, library: 0.5, sport: 0.1, open: 0.3, other: 0.4 } },
  { id: 'lunch', label: 'Lunch', start: 12.5, end: 14,
    crowd: { gate: 0.25, academic: 0.35, hostel: 0.35, food: 1, library: 0.3, sport: 0.1, open: 0.55, other: 0.35 } },
  { id: 'classes-pm', label: 'Afternoon classes', start: 14, end: 17,
    crowd: { gate: 0.3, academic: 0.85, hostel: 0.2, food: 0.25, library: 0.6, sport: 0.15, open: 0.3, other: 0.4 } },
  { id: 'sports', label: 'Evening sports', start: 17, end: 19.5,
    crowd: { gate: 0.45, academic: 0.25, hostel: 0.45, food: 0.45, library: 0.45, sport: 1, open: 0.8, other: 0.4 } },
  { id: 'dinner', label: 'Dinner', start: 19.5, end: 21.5,
    crowd: { gate: 0.2, academic: 0.1, hostel: 0.6, food: 0.95, library: 0.4, sport: 0.35, open: 0.5, other: 0.25 } },
  { id: 'night', label: 'Night', start: 21.5, end: 7,
    crowd: { gate: 0.05, academic: 0.02, hostel: 0.7, food: 0.05, library: 0.12, sport: 0.02, open: 0.08, other: 0.05 } },
]

/** People drift between places over this many hours either side of a boundary. */
export const CHANGEOVER = 0.25

const wrap = (h: number) => ((h % 24) + 24) % 24

function indexAt(hour: number): number {
  const h = wrap(hour)
  const i = SCHEDULE.findIndex((p) => (p.start < p.end ? h >= p.start && h < p.end : h >= p.start || h < p.end))
  // The table covers 24 hours; a non-finite hour is the only way to miss, and night is the safe reading.
  return i < 0 ? SCHEDULE.length - 1 : i
}

export const periodAt = (hour: number): Period => SCHEDULE[indexAt(hour)]

export const nextPeriod = (hour: number): Period => SCHEDULE[(indexAt(hour) + 1) % SCHEDULE.length]

/** Game hours until the current period ends. */
export const hoursLeft = (hour: number): number => wrap(periodAt(hour).end - wrap(hour))

/** Which meal the mess is serving, if any. */
export function mealAt(hour: number): 'breakfast' | 'lunch' | 'dinner' | null {
  const { id } = periodAt(hour)
  return id === 'breakfast' || id === 'lunch' || id === 'dinner' ? id : null
}

/** Crowd level 0..1 for a kind of place, blended smoothly across period boundaries. */
export function crowdDensity(kind: PlaceKind, hour: number): number {
  const i = indexAt(hour)
  const n = SCHEDULE.length
  const here = SCHEDULE[i].crowd[kind]
  const since = wrap(wrap(hour) - SCHEDULE[i].start)
  const left = hoursLeft(hour)
  const mix = (from: number, to: number, t: number) => from + (to - from) * t * t * (3 - 2 * t)
  if (since < CHANGEOVER) {
    return mix(SCHEDULE[(i + n - 1) % n].crowd[kind], here, 0.5 + since / (2 * CHANGEOVER))
  }
  if (left < CHANGEOVER) return mix(here, SCHEDULE[(i + 1) % n].crowd[kind], 0.5 - left / (2 * CHANGEOVER))
  return here
}

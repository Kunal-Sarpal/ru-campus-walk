/** The four clans are real campus names. The colours and mottos here are made up for the game. */
export type ClanId = 'chola' | 'maratha' | 'vijaya' | 'rajputana'
export interface Clan { id: ClanId; name: string; color: string; ink: string; motto: string; captain: string }
export const CLANS: readonly Clan[] = [
  { id: 'chola', name: 'Chola', color: '#1f6470', ink: '#ffffff', motto: 'Go far, come back with stories.', captain: 'idli' },
  { id: 'maratha', name: 'Maratha', color: '#d2691e', ink: '#1f1410', motto: 'Small team, big plan.', captain: 'tilgul' },
  { id: 'vijaya', name: 'Vijaya', color: '#6b7a1c', ink: '#ffffff', motto: 'Build it to last.', captain: 'upma' },
  { id: 'rajputana', name: 'Rajputana', color: '#9c2f63', ink: '#ffffff', motto: 'Stand tall, laugh loud.', captain: 'ghevar' },
]
export const isClan = (v: unknown): v is ClanId => CLANS.some((c) => c.id === v)
export const clanById = (id: ClanId) => CLANS.find((c) => c.id === id)!
export const CLAN_GOAL = 150

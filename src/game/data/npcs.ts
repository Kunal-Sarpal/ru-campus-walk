import type { P3 } from '../../types'
import { groundY } from './places'
import { BASE } from '../../world/buildings'
import { roomById } from '../../world/rooms'

/**
 * Everyone here is invented. All names are foods and spices, chosen so nobody can mistake them for real students or
 * staff. Placement and habits are invented too.
 */
export type Clip = 'idle' | 'talk' | 'phone' | 'wave' | 'walk' | 'run' | 'sit' | 'eat' | 'read' | 'type' | 'ground' | 'shoot' | 'cheer' | 'serve' | 'leap' | 'shake'
export interface Look {
  /** Index into the skin and hair lists. */
  skin: number
  hair: number
  top: string
  bottom: string
  accent?: string
  long?: boolean
  kurta?: boolean
  pack?: boolean
  card?: boolean
  apron?: boolean
  cap?: boolean
  glasses?: boolean
  dupatta?: boolean
  /** Height multiplier. */
  tall?: number
}
export const SKINS = ['#8a5a3c', '#a9744f', '#c08a63', '#6f452e', '#b67c55', '#9b6644'] as const
export const HAIRS = ['#1d1613', '#2a1c15', '#120f0e', '#3b2a20', '#8d8780'] as const

export type NpcId =
  | 'mishti' | 'kesar' | 'dhaniya' | 'haldi' | 'idli' | 'tilgul' | 'upma' | 'ghevar' | 'amrud' | 'elaichi' | 'jaiphal' | 'adrak'
  | 'reetha' | 'chana' | 'batasha' | 'kaju' | 'kulfi' | 'nimbu' | 'barfi' | 'imli' | 'kokum' | 'gajak'
export interface Npc { id: NpcId; name: string; role: string; p: P3; heading: number; clip: Clip; look: Look; radius?: number }

const N = 0, E = -Math.PI / 2, S = Math.PI, W = Math.PI / 2
const out = (x: number, z: number): P3 => [x, groundY(x, z), z]
const inside = (room: string, x: number, z: number): P3 => [x, roomById(room).spawn[1], z]

export const NPCS: readonly Npc[] = [
  { id: 'mishti', name: 'Mishti', role: 'Your guide, second year', p: out(27.5, 115.6), heading: E, clip: 'wave', radius: 2.8, look: { skin: 1, hair: 0, top: '#c3202f', bottom: '#2b3550', long: true, card: true } },
  { id: 'kesar', name: 'Kesar', role: 'Reception desk', p: inside('a-lobby', -50.3, 118.4), heading: E, clip: 'idle', radius: 3, look: { skin: 2, hair: 1, top: '#f0e6d2', bottom: '#3a3d45', long: true, card: true, accent: '#c3202f', dupatta: true, kurta: true } },
  { id: 'dhaniya', name: 'Dhaniya bhaiya', role: 'Mess counter, Block A', p: inside('mess', -57.2, 88), heading: E, clip: 'serve', radius: 3.4, look: { skin: 3, hair: 2, top: '#f4f1ea', bottom: '#34363c', apron: true, cap: true, accent: '#3c7a45' } },
  { id: 'haldi', name: 'Haldi bhaiya', role: 'Counter, Pushpa Devi Dining Hall', p: inside('pushpa-devi', -49.5, 54), heading: E, clip: 'serve', radius: 3.4, look: { skin: 0, hair: 4, top: '#f4f1ea', bottom: '#34363c', apron: true, cap: true, accent: '#d9a514' } },
  { id: 'idli', name: 'Idli', role: 'Chola clan captain', p: out(9.8, 39.2), heading: S, clip: 'talk', look: { skin: 3, hair: 2, top: '#1f6470', bottom: '#1f2226', tall: 1.03 } },
  { id: 'tilgul', name: 'Tilgul', role: 'Maratha clan captain', p: out(11.4, 38.6), heading: S, clip: 'idle', look: { skin: 1, hair: 0, top: '#d2691e', bottom: '#2b3550', long: true } },
  { id: 'upma', name: 'Upma', role: 'Vijaya clan captain', p: out(13, 38.6), heading: S, clip: 'talk', look: { skin: 5, hair: 1, top: '#6b7a1c', bottom: '#1f2226', glasses: true } },
  { id: 'ghevar', name: 'Ghevar', role: 'Rajputana clan captain', p: out(14.6, 39.2), heading: S, clip: 'idle', look: { skin: 4, hair: 0, top: '#9c2f63', bottom: '#34363c', long: true, tall: 0.98 } },
  { id: 'amrud', name: 'Amrud kaka', role: 'Looks after the Miyawaki Forest', p: out(43.4, 118), heading: W, clip: 'idle', look: { skin: 3, hair: 4, top: '#8a9a6a', bottom: '#6b5a48', cap: true, accent: '#d8c9a0' } },
  { id: 'elaichi', name: "Elaichi ma'am", role: 'Librarian', p: inside('library', 10.4, 137.2), heading: W, clip: 'idle', radius: 2.6, look: { skin: 2, hair: 4, top: '#7a8f3a', bottom: '#f0e6d2', kurta: true, dupatta: true, accent: '#e9d9a8', glasses: true, long: true } },
  { id: 'jaiphal', name: 'Professor Jaiphal', role: 'Takes the 2 pm class', p: inside('red-classroom', -53.6, 136.9), heading: S, clip: 'talk', radius: 3, look: { skin: 1, hair: 4, top: '#dfe5ea', bottom: '#4a4038', glasses: true, card: true, tall: 1.04 } },
  { id: 'adrak', name: 'Adrak bhaiya', role: 'Chai Adda', p: [72.9, BASE, -45.9], heading: N, clip: 'serve', radius: 2.9, look: { skin: 0, hair: 2, top: '#f2b233', bottom: '#34363c', apron: true, accent: '#7a4a22' } },
  { id: 'reetha', name: 'Reetha bhaiya', role: 'Laundry counter', p: inside('r1-lobby', -51.5, 53.15), heading: W, clip: 'idle', radius: 3, look: { skin: 5, hair: 0, top: '#4f86a8', bottom: '#2b3550', tall: 1.02 } },
  { id: 'chana', name: 'Chana', role: 'Basketball regular', p: out(71.6, -3.2), heading: W, clip: 'cheer', look: { skin: 0, hair: 2, top: '#e2662a', bottom: '#1f2226', tall: 1.06 } },
  { id: 'batasha', name: 'Batasha', role: 'Runs the ring toss', p: out(27.4, 27.4), heading: S, clip: 'wave', look: { skin: 4, hair: 1, top: '#e8b93a', bottom: '#8c2331', kurta: true, dupatta: true, accent: '#c3202f', long: true } },
  { id: 'kaju', name: 'Kaju', role: 'Table tennis, undefeated (his words)', p: inside('lounge', 69.7, -28.3), heading: W, clip: 'idle', look: { skin: 2, hair: 0, top: '#2f7fc4', bottom: '#34363c', glasses: true } },
  { id: 'kulfi', name: 'Kulfi', role: 'First year, already knows everyone', p: out(22.4, 40.8), heading: E, clip: 'talk', look: { skin: 5, hair: 2, top: '#e9a7b8', bottom: '#2b3550', long: true, pack: true } },
  { id: 'nimbu', name: 'Nimbu', role: 'First year, always hungry', p: out(24.4, 41.6), heading: N, clip: 'ground', look: { skin: 1, hair: 1, top: '#d8d24a', bottom: '#4a5a6a' } },
  { id: 'barfi', name: 'Barfi', role: 'Third year, chai expert', p: out(16.6, 44.8), heading: W, clip: 'phone', look: { skin: 2, hair: 0, top: '#efe9dc', bottom: '#7a3040', kurta: true, long: true, dupatta: true, accent: '#d2691e' } },
  { id: 'imli', name: 'Imli', role: 'Wall of Failures fan', p: inside('a-corridor', -46.1, 104.4), heading: E, clip: 'talk', radius: 1.9, look: { skin: 3, hair: 0, top: '#8c3b8f', bottom: '#1f2226', glasses: true, card: true } },
  { id: 'kokum', name: 'Kokum', role: 'Design student, sees patterns everywhere', p: out(-7.4, 88.4), heading: W, clip: 'phone', look: { skin: 4, hair: 3, top: '#f4f1ea', bottom: '#b3262e', long: true, pack: true } },
  { id: 'gajak', name: 'Gajak', role: 'Training for the 100 km walk', p: out(46, 70.4), heading: S, clip: 'idle', look: { skin: 0, hair: 2, top: '#c3202f', bottom: '#c3202f', pack: true, cap: true, accent: '#f4f1ea' } },
]
export const npcById = (id: string): Npc => NPCS.find((n) => n.id === id)!

/** For everyone who just happens to be around. Same rule: food, not people. */
export const CROWD_NAMES = [
  'Jalebi', 'Poha', 'Samosa', 'Dhokla', 'Papad', 'Rabri', 'Gujiya', 'Khakhra', 'Chikki', 'Murukku', 'Laddoo', 'Thepla', 'Litti', 'Momo', 'Peda',
  'Sandesh', 'Petha', 'Makhana', 'Mathri', 'Chakli', 'Churma', 'Shikanji', 'Lassi', 'Paneer', 'Rajma', 'Bhindi', 'Naan', 'Raita', 'Chutney', 'Achaar',
  'Kachori', 'Vada', 'Uttapam', 'Halwa', 'Kheer', 'Falooda', 'Jeera', 'Tulsi', 'Saunf', 'Mirchi',
] as const

/** One line each, chosen by where they are. */
export const CHATTER: Record<'walk' | 'eat' | 'study' | 'class' | 'sport' | 'chill' | 'chai' | 'run' | 'fest', readonly string[]> = {
  walk: [
    'Bhai, is it Tuesday or Thursday? Asking for my attendance.', 'If anyone asks, I was in the library.', 'I have a 9 am class. Pray for me, yaar.',
    'Shortcut chahiye? Go under the stone bridge. Free shade also.', 'My step count is mostly me forgetting my ID card.', 'You look new. Good. Newer than me.',
    'I came for the food fest and stayed for the degree.', 'Group project mein sab CEO hain. Nobody is making the slides.', 'Yaar, this court looks best at 6 pm. Photo le lo.',
  ],
  eat: [
    'Chaas first, then food. Scientific fact.', 'Paneer day hai. Do not talk to me, I am focused.', 'I said one roti. Bhaiya heard four. I am not angry.',
    'Try the counter end near the stairs. Shorter line, bigger smiles.', 'Diet starts Monday. Which Monday, I did not say.', 'Matar paneer count today: 6. New personal best.',
  ],
  study: ['Shhh. I am almost understanding this.', 'I have read this page five times. It is winning.', 'Booth mil gaya! I am never leaving.', 'Silent zone hai. Whisper your problems.', 'Exam tomorrow. Syllabus today. Classic.'],
  class: ['Save me, he is asking questions row by row.', 'I sat in front once. Never again.', 'Notes milenge? I was here, but not here.', 'These red desks have seen things.'],
  sport: ['One more point, last one. I said that ten points ago.', 'Losing team buys chai. Those are the rules.', 'My shoes are new. My knees are not.', 'Pass! Pass! ...or keep it, fine.'],
  chill: ['Sit, sit. The neem gives free AC.', 'We are planning a trip. It has been in planning since first year.', 'Golden hour. Nobody move.', 'Kal se gym. Pakka.', 'This lawn has heard every secret on campus.'],
  fest: ['Sound check has been going on for two hours. Best band so far.', 'Front row mil gaya! Now nobody move.', 'I volunteered. I have carried forty chairs.', 'Stall one has momos, stall two has a longer line for the same momos.'],
  chai: ['Two cutting chai and all problems are half.', 'Adrak bhaiya remembers every order. Scary, honestly.', 'Paratha here, assignment later.', 'Momos count as dinner. I will not debate this.'],
  run: ['Can not... talk... lap three!', 'Join me! Actually no, save yourself.', '100 km walk is coming. I am... almost... ready.'],
}

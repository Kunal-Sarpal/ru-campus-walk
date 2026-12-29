import type { NpcId } from './npcs'

/**
 * What can finish a step:
 * - `reach:<spot>`: stand at the spot
 * - `use:<id>`: press E at the spot
 * - anything else: an event of that name, or one that starts with it and a colon (`meal` matches `meal:lunch`)
 * - `have:<counter>`: a saved number reaches `need`
 */
export interface Step {
  id: string
  text: string
  hint: string
  spot: string | null
  on: string
  need?: number
  /** Prompt for `use` steps. */
  label?: string
  xp: number
  /** Moves the clock when the step begins, so the story always starts each part with time in hand. */
  clock?: { hour: number; note: string }
  /** The hour this should be done by. Being late never fails a quest; it only changes what people say. */
  before?: number
  late?: string
}
export type QuestId =
  | 'story' | 'clan' | 'walk' | 'breakfast' | 'laundry' | 'sapling' | 'tokens' | 'failures' | 'chai' | 'damru' | 'jali' | 'hoops' | 'rally' | 'sutras'
export interface Quest {
  id: QuestId
  title: string
  blurb: string
  giver?: NpcId
  steps: readonly Step[]
  xp: number
  clan: number
  badge: string
  /** Said when it is finished. */
  end: string
}

export const QUESTS: readonly Quest[] = [
  {
    id: 'story', title: 'First day at Rishihood', xp: 250, clan: 0, badge: 'first-day',
    blurb: 'New campus, new ID card, one map you keep turning upside down. Get through day one.',
    end: 'Day one done. You found your room, your lunch, your class and your people.',
    steps: [
      { id: 'gate', text: 'Walk in through Gate 2 to the fountain', hint: 'Go straight up the drive. The fountain is just inside, on the left.', spot: 'at:fountain', on: 'reach:fountain', xp: 20, clock: { hour: 10.25, note: 'Arrival day' } },
      { id: 'forecourt', text: 'Cross the forecourt to the Miyawaki Forest', hint: 'Follow the drive to the small forest with the red board.', spot: 'at:forest', on: 'reach:forest', xp: 20 },
      { id: 'guide', text: 'Meet Mishti, your guide, under the steel canopy', hint: 'She is waving. You cannot miss her.', spot: 'npc:mishti', on: 'talk:mishti', xp: 30 },
      { id: 'reception', text: 'Check in at Block A reception', hint: 'Cross the court. BLOCK A is written above the glass doors.', spot: 'npc:kesar', on: 'talk:kesar', xp: 30 },
      { id: 'room', text: 'Find your hostel room and drop your bags', hint: 'Go in at the front door, take the lift to level 3, then look for the open room. For R1, the front door is on the west road, round the back of Pushpa Devi.', spot: 'hostel:room', on: 'use:room', label: 'Drop your bags', xp: 50 },
      {
        id: 'lunch', text: 'Eat at the mess before lunch closes at 2 pm', hint: 'The two-storey glass box at the north end of Block A. The counter is at the back. Pushpa Devi Dining Hall is fine too.', spot: 'npc:dhaniya', on: 'meal', xp: 40,
        clock: { hour: 13, note: 'One nap later' }, before: 14, late: 'Lunch has closed, but go anyway. Dhaniya bhaiya never sends anyone away hungry.',
      },
      {
        id: 'class', text: 'Reach class in A 103 by 2 pm', hint: 'It is in Block A, on level 1. From the mess, walk through to reception and take the lift or the stairs. The room with the red desks is down the corridor.', spot: 'npc:jaiphal', on: 'talk:jaiphal', xp: 50,
        clock: { hour: 13.55, note: 'Food finished, chaas finished' }, before: 14, late: 'You are late. Go in quietly. Everyone has done it once.',
      },
      { id: 'library', text: 'Say hello at Ashok Goel Library', hint: 'Block B, level 2. The nice way is up to the design floor in Block A, one level above your class, and over the stone bridge. The lift in Block B works too.', spot: 'npc:elaichi', on: 'talk:elaichi', xp: 40, clock: { hour: 16, note: 'After class' } },
      { id: 'neem', text: 'Meet everyone at the big neem tree this evening', hint: 'The lone big tree on the lawn in front of R1, with red benches round it.', spot: 'npc:kulfi', on: 'talk:kulfi', xp: 60, clock: { hour: 17.4, note: 'Evening' } },
    ],
  },
  {
    id: 'clan', title: 'Pick your clan', giver: 'idli', xp: 80, clan: 0, badge: 'clan', blurb: 'Chola, Maratha, Vijaya or Rajputana. Choose one, then earn it points in games and quests.',
    end: 'Your clan has officially noticed you. In a good way.',
    steps: [
      { id: 'join', text: 'Join a clan at the clan corner on the lawn', hint: 'The four captains stand by the stone benches near the neem tree.', spot: 'at:clans', on: 'clan', xp: 30 },
      { id: 'points', text: 'Earn 150 points for your clan', hint: 'Every quest and mini-game adds points. Ring toss, basketball and table tennis are the fastest.', spot: null, on: 'have:clanPoints', need: 150, xp: 40 },
    ],
  },
  {
    id: 'walk', title: 'The 100 km walk', giver: 'gajak', xp: 1000, clan: 200, badge: 'walk-100', blurb: 'Students really walk 100 km in 48 hours. You get as long as you like. Only real steps count: no cycle, no fast travel.',
    end: 'One hundred kilometres. The drums are for you.',
    steps: [{ id: 'metres', text: 'Walk 100 km around campus, over as many visits as you need', hint: 'One lap of the lawn is about 330 metres. Badges at 1, 10 and 42 km too.', spot: null, on: 'have:metres', need: 100_000, xp: 0 }],
  },
  {
    id: 'breakfast', title: 'Breakfast before it closes', giver: 'nimbu', xp: 60, clan: 20, badge: 'early', blurb: 'Breakfast is missed by minutes, every single day. Be the one who makes it.',
    end: 'Hot aloo paratha, on time. You are now a legend in your corridor.',
    steps: [{ id: 'eat', text: 'Eat breakfast in either dining hall between 7 and 9 am', hint: 'Missed it? Rest in your hostel room until morning and try again.', spot: 'npc:dhaniya', on: 'meal:breakfast', xp: 40 }],
  },
  {
    id: 'laundry', title: 'Laundry run', giver: 'reetha', xp: 60, clan: 20, badge: 'laundry', blurb: 'The chair in your room is no longer a chair. It is a mountain of clothes.',
    end: 'Clean clothes! One sock is missing. It is always one sock.',
    steps: [
      { id: 'bag', text: 'Pick up the laundry bag from your room', hint: 'Your hostel room is on level 3.', spot: 'hostel:room', on: 'use:laundry-bag', label: 'Pick up the laundry bag', xp: 15 },
      { id: 'drop', text: 'Drop it at the laundry counter in your hostel lobby', hint: 'Look for the counter with bags on black racks.', spot: 'hostel:laundry', on: 'use:laundry-drop', label: 'Hand over the bag', xp: 15 },
      { id: 'wait', text: 'Give it three hours. Go and do something fun', hint: 'Game hours, not real ones. Resting in your room works too.', spot: null, on: 'have:laundryHours', need: 3, xp: 10 },
      { id: 'collect', text: 'Collect your clean clothes', hint: 'Same counter, lighter bag.', spot: 'hostel:laundry', on: 'use:laundry-collect', label: 'Collect your clothes', xp: 20 },
    ],
  },
  {
    id: 'sapling', title: 'Plant a sapling', giver: 'amrud', xp: 70, clan: 25, badge: 'green', blurb: 'Miyawaki forests are planted close and grow fast. Add one tree of your own.',
    end: 'Planted and watered. Come back in a few hours and see how it is doing.',
    steps: [
      { id: 'ask', text: 'Get a sapling from Amrud kaka at the Miyawaki Forest', hint: 'He is beside the little forest on the forecourt.', spot: 'npc:amrud', on: 'talk:amrud', xp: 15 },
      { id: 'plant', text: 'Plant it at the edge of the forest', hint: 'The marked patch of earth on the drive side.', spot: 'at:bed', on: 'use:plant', label: 'Plant the sapling', xp: 25 },
      { id: 'fetch', text: 'Fill the watering can at the tap', hint: 'A few steps down the drive.', spot: 'at:tap', on: 'use:fill', label: 'Fill the watering can', xp: 10 },
      { id: 'water', text: 'Water your sapling', hint: 'Slowly. It is a baby.', spot: 'at:bed', on: 'use:water', label: 'Water the sapling', xp: 20 },
    ],
  },
  {
    id: 'tokens', title: 'Jigyasa, Chikeersha, Ananda', giver: 'mishti', xp: 90, clan: 30, badge: 'three', blurb: 'Curiosity, the will to do, and joy. Three words, and three tokens hidden where each one lives.',
    end: 'Curiosity, will and joy, all in one pocket.',
    steps: [{ id: 'find', text: 'Find the three tokens', hint: 'Jigyasa waits among books. Chikeersha is where things get made. Ananda sits in the shade of the big neem.', spot: null, on: 'have:tokens', need: 3, xp: 50 }],
  },
  {
    id: 'failures', title: 'Wall of Failures quiz', giver: 'imli', xp: 70, clan: 25, badge: 'failures', blurb: 'A corridor of companies that fell down. Read the wall, then take the quiz. Failing the quiz would be on theme.',
    end: 'You passed a quiz about failing. Beautiful.',
    steps: [{ id: 'quiz', text: 'Get four of five right in the Wall of Failures quiz', hint: 'Talk to Imli in Block A, level 1, in the corridor beside the white tree. The answers are on the wall.', spot: 'npc:imli', on: 'mini:quiz', need: 4, xp: 40 }],
  },
  {
    id: 'chai', title: 'Chai Adda order', giver: 'barfi', xp: 70, clan: 25, badge: 'chai', blurb: 'Barfi has an order. She will say it once. Remember it, and bring it back hot.',
    end: 'Order correct, chai hot. You are now the official chai person. Sorry.',
    steps: [
      { id: 'hear', text: "Take Barfi's order by the stone benches on the lawn", hint: 'Near the neem tree. Listen carefully.', spot: 'npc:barfi', on: 'talk:barfi', xp: 10 },
      { id: 'order', text: 'Place the order at Chai Adda', hint: 'The covered corner of Learners Arena, beside the Tuck Shop.', spot: 'npc:adrak', on: 'order', xp: 25 },
      { id: 'bring', text: 'Take it back to Barfi while it is hot', hint: 'You have about two minutes. Running is allowed. Spilling is not.', spot: 'npc:barfi', on: 'talk:barfi', xp: 25 },
    ],
  },
  {
    id: 'damru', title: 'Damru night ring toss', giver: 'batasha', xp: 90, clan: 40, badge: 'damru', blurb: 'Lanterns, drums and a ring toss under the neem. Land three rings after dark to win a food coupon.',
    end: 'Three rings! Batasha hands you a food coupon and a very suspicious look.',
    steps: [{ id: 'toss', text: 'Land three rings after dark, under the neem tree', hint: 'The lanterns come on at 6:30 pm. You can practise in daylight.', spot: 'npc:batasha', on: 'mini:ring-night', need: 3, xp: 50 }],
  },
  {
    id: 'jali', title: 'Mend the jali', giver: 'kokum', xp: 70, clan: 25, badge: 'jali', blurb: 'The cream stone screens on every block follow one rule. Turn the pieces until the pattern joins up.',
    end: 'Every line meets. You will now see jali patterns when you close your eyes.',
    steps: [{ id: 'solve', text: 'Complete a jali pattern with Kokum', hint: 'She is in the court, beside the west wall of Block C.', spot: 'npc:kokum', on: 'mini:jali', need: 1, xp: 40 }],
  },
  {
    id: 'hoops', title: 'Free throws', giver: 'chana', xp: 70, clan: 30, badge: 'hoops', blurb: 'Eight shots at the basketball court. Losing team buys chai.',
    end: 'Chana is buying the chai. He is not happy about it.',
    steps: [{ id: 'shoot', text: 'Score four baskets out of eight', hint: 'The basketball courts beside the main drive.', spot: 'npc:chana', on: 'mini:hoops', need: 4, xp: 40 }],
  },
  {
    id: 'rally', title: 'Beat Kaju at table tennis', giver: 'kaju', xp: 70, clan: 30, badge: 'rally', blurb: 'Undefeated since last Tuesday, he says. Keep a rally going for twelve shots.',
    end: 'Kaju says the light was in his eyes. It was not.',
    steps: [{ id: 'play', text: 'Keep a twelve-shot rally going in the Learners Lounge', hint: 'Learners Arena, level 1.', spot: 'npc:kaju', on: 'mini:rally', need: 12, xp: 40 }],
  },
  {
    id: 'sutras', title: 'Fourteen sounds', giver: 'elaichi', xp: 70, clan: 25, badge: 'sutras', blurb: 'The glass wall in the library carries the sounds that open a very old grammar. Read it, then climb the hanging stair.',
    end: 'You read a 2,500-year-old opening line and did not trip on the stairs.',
    steps: [
      { id: 'read', text: 'Read the red letters on the library glass wall', hint: 'Straight past the oval atrium, on the glass that divides it from the study zone.', spot: 'at:sutras', on: 'use:sutras', label: 'Read the glass wall', xp: 25 },
      { id: 'climb', text: 'Climb the hung stair to the upper floor', hint: 'It starts in the middle of the atrium.', spot: 'at:stairTop', on: 'reach:stairTop', xp: 30 },
    ],
  },
]
export const questById = (id: string): Quest | undefined => QUESTS.find((q) => q.id === id)
export const SIDE_QUESTS = QUESTS.filter((q) => q.id !== 'story')

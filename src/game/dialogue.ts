import { mealAt } from '../env'
import { useGame } from '../state/store'
import { clanById, type ClanId } from './data/clans'
import { DISHES, ORDERS, orderText, type Meal } from './data/menu'
import type { NpcId } from './data/npcs'
import { HOSTELS, type HostelId } from './data/places'
import type { QuestId } from './data/quests'
import { eat, isStep, joinClan, openMini, replay, skipTo, startQuest } from './director'
import { questById } from './data/quests'
import { isActive, isDone } from './rules'
import { progress, useSave } from './save'
import { show, useSession, type Option, type Talk } from './session'

/** What everyone says. Simple English, a little Hinglish, nothing that sounds like a real person. */
type Says = Pick<Talk, 'lines' | 'options'>
const hour = () => useGame.getState().hour
const notStarted = (id: QuestId) => progress()[id] === undefined
const done = (id: QuestId) => isDone(questById(id)!, progress())
const active = (id: QuestId) => isActive(questById(id)!, progress())
const start = (id: QuestId, label = 'Yes, let us do it'): Option => ({ label, strong: true, act: () => startQuest(id) })
const later: Option = { label: 'Maybe later' }
const bye: Option = { label: 'Chalo, bye' }
const reply = (talk: Talk | null, lines: string[], options?: Option[]): Talk => ({ actor: talk?.actor ?? '', name: talk?.name ?? '', role: talk?.role ?? '', onEnd: talk?.onEnd, lines, options })
const current = () => useSession.getState().talk

const MEALS: Record<Meal, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner' }
function counter(where: string): Says {
  const meal = mealAt(hour())
  if (meal) return {
    lines: [`${MEALS[meal]} is on! Take a plate. What will you have?`],
    options: DISHES[meal].map((d): Option => ({ label: d.name, act: () => eat(meal, d.name, d.line) })),
  }
  // The step begins at one, so with no meal on, whatever the hour, lunch has come and gone.
  if (isStep('story', 'lunch')) return {
    lines: ['Arre, lunch is closed, beta.', 'But first day and empty stomach? Not in my mess. I kept one plate for you.'],
    options: [{ label: 'You are the best, bhaiya', strong: true, act: () => eat('kept', 'The saved plate', 'Matar paneer, still warm. You will remember this one.') }],
  }
  return { lines: [`${where} is resting. So am I, a little.`, 'Breakfast 7 to 9, lunch 12:30 to 2, dinner 7:30 to 9:30. Set an alarm, haan?'], options: [bye] }
}

function tellOrder(): { lines: string[]; options: Option[] } {
  const order = ORDERS[Math.floor(Math.random() * ORDERS.length)]
  useSave.getState().put({ order })
  return { lines: ['Phone in pocket. Listen once.', `${orderText(order)}. Got it?`, 'From Chai Adda, beside Learners Arena. And hot! Cold chai is just sad brown water.'], options: [{ label: 'Got it. I think', strong: true }] }
}
/** Goes straight on to the order: ending the talk here would count as having heard it. */
function orderNow(begin: () => void): Talk {
  begin()
  const { lines, options } = tellOrder()
  return reply(current(), lines, options)
}

const pickHostel = (id: HostelId): Option => ({
  label: HOSTELS[id].name,
  act: () => {
    useSave.getState().put({ hostel: id })
    return reply(current(), [`${HOSTELS[id].name}! ${HOSTELS[id].note}`, 'Your room is on level 3. Take the lift, then look for the open door. Go drop your bags.'], [{ label: 'Thank you!', strong: true }])
  },
})
function captain(id: ClanId, pitch: string, own: string): Says {
  const { clan, clanPoints } = useSave.getState(), c = clanById(id)
  if (clan === id) return { lines: [own, `You have brought us ${clanPoints} points so far. Ring toss, courts, table tennis: go get more.`], options: [bye] }
  if (clan) return { lines: [`You are with ${clanById(clan).name}? Fine, fine. We will still beat you nicely.`], options: [{ label: `Switch to ${c.name}`, act: () => joinClan(id) }, { label: 'Never!', strong: true }] }
  return { lines: [pitch, `${c.name} clan motto: "${c.motto}" I made that up just now. Want to join?`], options: [{ label: `Join ${c.name}`, strong: true, act: () => joinClan(id) }, { label: 'Let me ask the others' }] }
}
const game = (id: QuestId, mini: 'ring' | 'hoops' | 'rally' | 'jali' | 'quiz', label: string): Option => ({ label, strong: true, act: () => { if (notStarted(id)) startQuest(id); openMini(mini) } })
const again = (mini: 'ring' | 'hoops' | 'rally' | 'jali' | 'quiz', label = 'Play again'): Option => ({ label, strong: true, act: () => openMini(mini) })

export function dialogueFor(id: NpcId): Says {
  const save = useSave.getState()
  switch (id) {
    case 'mishti':
      if (isStep('story', 'guide')) return {
        lines: ['Heyy, you made it! I am Mishti, second year, your guide, part-time weather reporter.', 'Quick map: Block B on your left, Block C on your right, Block A straight ahead. Mess is the glass box behind C.', 'First stop is Block A reception. Get your hostel, then food. Always in that order. Actually, food can also be first.'],
        options: [{ label: 'Got it. Block A!', strong: true }],
      }
      if (notStarted('tokens')) return {
        lines: ['You know the three words they keep telling us? Jigyasa, Chikeersha, Ananda.', 'Curiosity, the will to do, and joy. Someone hid three tokens on campus with those names. Want to look?'], options: [start('tokens'), later],
      }
      if (active('tokens')) return { lines: [`${save.tokens.length} of 3 found. Think about where each word would sit. Books, workshops, shade.`], options: [bye] }
      return { lines: ['Look at you, giving directions to other people now. I am so proud. And a bit out of work.'], options: [bye] }
    case 'kesar':
      if (isStep('story', 'reception') || isStep('story', 'guide')) return {
        lines: ['Welcome to Block A! ID card, smile, done. That was the whole form.', 'Now the big question. Which hostel would you like?'], options: [pickHostel('r1'), pickHostel('new'), pickHostel('old')],
      }
      return { lines: [`You are in ${HOSTELS[save.hostel].name}. Would you like to move? No forms, no stamps. It is a miracle.`], options: [...(['r1', 'new', 'old'] as const).filter((h) => h !== save.hostel).map(pickHostel), { label: 'I like it there', strong: true }] }
    case 'dhaniya': return counter('The mess')
    case 'haldi': return counter('Pushpa Devi Dining Hall')
    case 'idli': return captain('chola', 'Chola clan. We sailed ships. You can at least walk to the football ground.', 'Captain on deck! I am the captain. It is my deck.')
    case 'tilgul': return captain('maratha', 'Maratha clan! Small group, full planning, zero sleep before inter-clan day.', 'My favourite strategist. Do not tell the other four hundred.')
    case 'upma': return captain('vijaya', 'Vijaya clan. We build things that stay up. Mostly. The tent was not our fault.', 'Good, you are here. We need someone who can carry chairs AND ideas.')
    case 'ghevar': return captain('rajputana', 'Rajputana clan. Big moustache energy. Moustache not needed.', 'Walk tall! Taller! Okay, too tall, mind the branch.')
    case 'amrud':
      if (isStep('sapling', 'ask')) return { lines: ['Ah, for the forest? Take this one. It is a strong one, it told me.', 'Plant it at the marked patch, close to its friends. In a Miyawaki forest everyone stands close, like the mess line.'], options: [{ label: 'I will be careful', strong: true }] }
      if (notStarted('sapling')) return { lines: ['You see this small jungle? Planted by many hands. Trees are close together, so they race for the sun.', 'You want to add one?'], options: [start('sapling', 'Yes, give me a sapling'), later] }
      if (done('sapling')) return { lines: ['Your tree is doing fine. I say good morning to it for you.'], options: [{ label: 'Plant another one', act: () => replay('sapling') }, bye] }
      return { lines: ['Soil, plant, then water. Slowly slowly. Trees do not have deadlines.'], options: [bye] }
    case 'elaichi':
      if (isStep('story', 'library')) return { lines: ['Welcome to Ashok Goel Library. Indoor voice, outdoor shoes, both allowed.', 'The curved stair hangs from the ceiling on thin rods. Yes, it is safe. No, please do not jump to check.', 'Your friends were asking for you. Something about the neem tree this evening.'], options: [{ label: 'Neem tree, got it', strong: true }] }
      if (notStarted('sutras')) return { lines: ['Did you notice the red letters on the glass wall? Fourteen little lines of sound. A whole grammar starts there.', 'Read them, then go up the hung stair. That is my favourite walk in this building.'], options: [start('sutras', 'Show me'), later] }
      return { lines: ['Books are like chai. Better slow, and better shared. Return both cups.'], options: [bye] }
    case 'jaiphal': {
      if (isStep('story', 'class')) return save.late.includes('class')
        ? { lines: ['Aaiye, aaiye. We were just discussing time. You have given us a live example.', 'Sit. Today we ask one question: what would you build if nobody could laugh at you?', '...Good. Keep that answer. Class over.'], options: [{ label: 'Sorry, sir. And thank you, sir', strong: true }] }
        : { lines: ['On time! On the first day! Class, please look at this rare bird.', 'Today we ask one question: what would you build if nobody could laugh at you?', '...Good. Keep that answer. Class over.'], options: [{ label: 'Thank you, sir', strong: true }] }
      return { lines: ['No class now. Even professors get chai breaks.', 'Vyakti, vichar, vyavastha. The person, the idea, the system. Start with the first. That is you.'], options: [bye] }
    }
    case 'adrak':
      if (isStep('chai', 'order')) return { lines: ['Aao aao! Barfi sent you? She always sends someone. Bolo, what is the order?'], options: [{ label: 'Place the order', strong: true, act: () => show('order') }, { label: 'Wait, let me remember' }] }
      if (isStep('chai', 'bring')) return { lines: ['Why are you still here? Chai is getting cold! Bhaago!'], options: [{ label: 'Running!', strong: true }] }
      return { lines: ['One cutting chai for the road? On the house. The house is this window.', 'Ginger, milk, patience. That is the full recipe.'], options: [{ label: 'Drink the chai', strong: true, act: () => eat('snack', 'Cutting chai', 'Small glass, big opinion. You feel ready for anything.') }, bye] }
    case 'reetha':
      if (notStarted('laundry')) return { lines: ['I can see it from here. That T-shirt is on day three.', 'Bring your laundry bag to your hostel counter. Three hours, clean clothes.'], options: [start('laundry', 'Okay, okay, I will do it'), { label: 'It is day two!' }] }
      if (done('laundry')) return { lines: ['The missing sock? Which sock? I do not know any sock.'], options: [{ label: 'Another laundry run', act: () => replay('laundry') }, bye] }
      return { lines: ['Three hours, bas. Machines do not understand urgency. I also do not.'], options: [bye] }
    case 'chana':
      return done('hoops') ? { lines: ['You again. My wallet is hiding.'], options: [again('hoops', 'Shoot eight more'), bye] }
        : { lines: ['Eight shots. Four baskets and I buy the chai. Less than four, and you do.', 'Aim, hold, let go. Hold too long and it goes to the hostel.'], options: [game('hoops', 'hoops', 'Give me the ball'), later] }
    case 'batasha': {
      const night = hour() >= 18.5 || hour() < 5
      if (done('damru')) return { lines: ['My best customer! And my worst customer. Same person.'], options: [again('ring', 'Six more rings'), bye] }
      return night
        ? { lines: ['Aaiye aaiye! Lanterns are on, rings are ready! Six rings, three bottles for a coupon!', 'Slide to aim, hold for power, let go. The far bottles are worth the same, but better for bragging.'], options: [game('damru', 'ring', 'Give me six rings'), later] }
        : { lines: ['The real game starts after dark, when the lanterns come on. Coupons only at night.', 'But practice is free. My cousin practised once and now he is unbearable.'], options: [game('damru', 'ring', 'Practise now'), { label: 'Wait here until evening', act: () => { skipTo(18.75, 'Evening', 'Lanterns on. Drums somewhere.'); if (notStarted('damru')) startQuest('damru') } }, later] }
    }
    case 'kaju':
      return done('rally') ? { lines: ['Best of fifteen? Best of fifty?'], options: [again('rally', 'One more rally'), bye] }
        : { lines: ['Kaju. Table tennis. Undefeated since last Tuesday.', 'Keep twelve shots going with me and I will tell people you are okay. Hit when the ball is over your line.'], options: [game('rally', 'rally', 'Serve'), later] }
    case 'kulfi':
      if (isStep('story', 'neem')) return { lines: ['There you are! Sit, sit. This is the neem. This is the grass. That is Nimbu, he is thinking about dinner.', 'So? First day kaisa tha?', 'See, you already have a tree. That means you are from here now.'], options: [{ label: 'It feels like home', strong: true }, { label: 'I got lost four times', strong: true }] }
      if (hour() >= 17 || hour() < 6) return { lines: ['Stay for the lanterns. Batasha runs a ring toss after dark, just there. He cheats, but in a friendly way.'], options: [bye] }
      return { lines: ['We are saving this shade for the evening. You are allowed to help.'], options: [bye] }
    case 'nimbu':
      if (notStarted('breakfast')) return { lines: ['I have missed breakfast eleven days in a row. By four minutes. Every time four minutes.', 'If you make it before 9, please eat one paratha in my name.'], options: [start('breakfast', 'I accept this mission'), later] }
      if (done('breakfast')) return { lines: ['You made it to breakfast? What does the sun look like at that time?'], options: [bye] }
      return { lines: ['7 to 9 am. Do not trust the snooze button. The snooze button is against us.'], options: [bye] }
    case 'barfi': {
      if (isStep('chai', 'hear')) return tellOrder()
      if (isStep('chai', 'order')) return { lines: ['Forgot already? Last time, haan.', `${save.order ? orderText(save.order) : 'Two cutting chai'}.`], options: [{ label: 'Now I have it', strong: true }] }
      if (isStep('chai', 'bring')) return (useSession.getState().cooling ?? 0) > 0
        ? { lines: ['Still steaming! You ran, no? I can see that you ran.'], options: [{ label: 'I did not run (you ran)', strong: true }] }
        : { lines: ['Hmm. Lukewarm. Like my interest in Monday.', 'But the order is right, and you came back. Full marks for that.'], options: [{ label: 'Next time I will run', strong: true }] }
      if (notStarted('chai')) return { lines: ['I have a craving and no energy. You have energy. You see where I am going with this?'], options: [{ label: 'Tell me the order', strong: true, act: () => orderNow(() => startQuest('chai')) }, later] }
      return { lines: ['Best chai delivery on campus. Do not let it go to your head.'], options: [{ label: 'Take another order', act: () => orderNow(() => replay('chai')) }, bye] }
    }
    case 'imli':
      return done('failures') ? { lines: ['My favourite is still Pets.com. Two years, one sock puppet, full drama.'], options: [again('quiz', 'Five new questions'), bye] }
        : { lines: ['This is the Wall of Failures. Big companies, big falls. I come here when my code breaks. Very calming.', 'Read the posters, then try my quiz. Four out of five to pass.'], options: [game('failures', 'quiz', 'Start the quiz'), { label: 'Let me read first' }] }
    case 'kokum':
      return done('jali') ? { lines: ['I made a bigger one. I may have a problem.'], options: [again('jali', 'Show me'), bye] }
        : { lines: ['See the cream screens? That is jali. Light comes in, heat stays out, and it looks like lace made of stone.', 'My model fell and every piece turned around. Help me put the pattern back?'], options: [game('jali', 'jali', 'Let me try'), later] }
    case 'gajak':
      return notStarted('walk') ? { lines: ['100 kilometres in 48 hours. People here actually did it. In red T-shirts. With a drum welcome at the end.', 'You do not need 48 hours. Just start. I will count your steps, real ones only.'], options: [start('walk', 'Count me in'), later] }
        : { lines: [`${(save.metres / 1000).toFixed(2)} km so far. Every step counts. The cycle does not. I checked.`], options: [bye] }
  }
}

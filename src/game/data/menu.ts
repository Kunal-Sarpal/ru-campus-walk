/** Dishes students mention in public videos. The day each one is served is invented. All vegetarian. */
export type Meal = 'breakfast' | 'lunch' | 'dinner'
export const DISHES: Record<Meal, readonly { name: string; line: string }[]> = {
  breakfast: [
    { name: 'Aloo paratha with dahi', line: 'Butter melting. Life is good.' }, { name: 'Poha with lemon', line: 'Light, quick, second plate already planned.' }, { name: 'Veg sandwich and chai', line: 'You can eat it while running to class. People do.' },
  ],
  lunch: [
    { name: 'Matar paneer, rice and roti', line: 'You counted seven pieces of paneer. Lucky day.' }, { name: 'Matar kulcha with chaas', line: 'Chaas first. Always chaas first.' }, { name: 'Sindhi kadhi with rice', line: 'Tastes like someone called home about you.' },
  ],
  dinner: [
    { name: 'Gobhi matar aloo with roti', line: 'Simple food after a long day. Perfect.' }, { name: 'Dal, rice and macaroni salad', line: 'Nobody ordered this mix. Everybody finishes it.' }, { name: 'Matar paneer and ice cream', line: 'Ice cream day! The whole mess is smiling.' },
  ],
}

export type ItemId = 'cutting' | 'adrak' | 'paratha' | 'momos' | 'samosa' | 'maska'
export const CHAI_MENU: readonly { id: ItemId; name: string; note: string }[] = [
  { id: 'cutting', name: 'Cutting chai', note: 'Half glass, full feeling' }, { id: 'adrak', name: 'Adrak chai', note: 'Extra ginger' }, { id: 'paratha', name: 'Aloo paratha', note: 'With pickle' },
  { id: 'momos', name: 'Veg momos', note: 'Six pieces, red chutney' }, { id: 'samosa', name: 'Samosa', note: 'Hot, careful' }, { id: 'maska', name: 'Bun maska', note: 'Dip it in chai' },
]
export type Order = Partial<Record<ItemId, number>>
export const ORDERS: readonly Order[] = [{ cutting: 2, momos: 1, maska: 1 }, { adrak: 1, cutting: 1, samosa: 3 }, { adrak: 2, paratha: 2 }, { cutting: 3, maska: 2 }]
export const orderText = (o: Order) => {
  const parts = CHAI_MENU.filter((m) => o[m.id]).map((m) => `${o[m.id]} ${m.name.toLowerCase()}`)
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0]
}
export const sameOrder = (a: Order, b: Order) => CHAI_MENU.every((m) => (a[m.id] ?? 0) === (b[m.id] ?? 0))

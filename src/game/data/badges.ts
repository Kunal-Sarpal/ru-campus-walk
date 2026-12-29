export interface Badge { id: string; name: string; how: string; glyph: Glyph }
export type Glyph = 'gate' | 'clan' | 'shoe' | 'sun' | 'shirt' | 'leaf' | 'token' | 'fall' | 'cup' | 'damru' | 'jali' | 'ball' | 'bat' | 'book' | 'map' | 'moon' | 'clock' | 'star'
export const BADGES: readonly Badge[] = [
  { id: 'first-day', name: 'Day one, done', how: 'Finish the story', glyph: 'gate' },
  { id: 'on-time', name: 'Back bencher', how: 'Eat lunch and find your first class in the story', glyph: 'clock' },
  { id: 'clan', name: 'Clan material', how: 'Earn 150 clan points', glyph: 'clan' },
  { id: 'early', name: 'Second helping', how: 'Eat a plate in Nimbu\'s name', glyph: 'sun' },
  { id: 'laundry', name: 'One sock short', how: 'Finish a laundry run', glyph: 'shirt' },
  { id: 'green', name: 'Green thumb', how: 'Plant a Miyawaki sapling', glyph: 'leaf' },
  { id: 'three', name: 'Three good words', how: 'Find Jigyasa, Chikeersha and Ananda', glyph: 'token' },
  { id: 'failures', name: 'Failed upwards', how: 'Pass the Wall of Failures quiz', glyph: 'fall' },
  { id: 'chai', name: 'Chai runner', how: 'Get the Chai Adda order right', glyph: 'cup' },
  { id: 'damru', name: 'Damru night', how: 'Land three rings after dark', glyph: 'damru' },
  { id: 'jali', name: 'Pattern keeper', how: 'Mend a jali panel', glyph: 'jali' },
  { id: 'hoops', name: 'Nothing but net', how: 'Score four of eight free throws', glyph: 'ball' },
  { id: 'rally', name: 'Kaju beaten', how: 'Hold a twelve-shot rally', glyph: 'bat' },
  { id: 'sutras', name: 'Fourteen sounds', how: 'Read the glass wall and climb the hung stair', glyph: 'book' },
  { id: 'walk-1', name: 'First kilometre', how: 'Walk 1 km', glyph: 'shoe' },
  { id: 'walk-10', name: 'Ten down', how: 'Walk 10 km', glyph: 'shoe' },
  { id: 'walk-42', name: 'Campus marathon', how: 'Walk 42 km', glyph: 'shoe' },
  { id: 'walk-100', name: 'The hundred', how: 'Walk 100 km', glyph: 'star' },
  { id: 'explorer', name: 'Knows a shortcut', how: 'Visit every outdoor place on the map', glyph: 'map' },
  { id: 'outings', name: 'Main character', how: 'Try everything in Explore', glyph: 'star' },
  { id: 'collector', name: 'Kulhad collector', how: 'Find every kulhad and jali tile', glyph: 'cup' },
  { id: 'night-owl', name: 'Night owl', how: 'Be out on campus in the middle of the night', glyph: 'moon' },
]
export const badgeById = (id: string) => BADGES.find((b) => b.id === id)

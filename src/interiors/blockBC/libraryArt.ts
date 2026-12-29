/** Signs, sutras and book covers of the library. Titles and covers are invented and name nobody. */
import { FONT, Atlas, starLines, text, type Cells, type Draw } from './atlas'
import { C } from './shared'
import { SUTRAS } from './sutras'

const TITLES = [
  'Small Steps', 'River Notes', 'The Neem Tree', 'Letters Home', 'First Light', 'Field Work', 'Open Doors',
  'Monsoon Maths', 'Quiet Courage', 'Village Atlas', 'Night Trains', 'Clay & Code', 'Why We Ask', 'The Long Walk',
  'Seeds', 'Paper Boats', 'Common Ground', 'Ten Failures', 'Songs of Work', 'Blue Hour', 'Begin Again',
] as const
export const COVERS = TITLES.length
const INKS = [['#9e2b32', '#f4d9a8'], ['#1f3f5c', '#e8d9b8'], ['#3d6b4a', '#f2e6c4'], ['#d98a2b', '#3a1f16'], ['#ece4d2', '#7d2430'], ['#4a3560', '#f0b96a'], ['#c9d3cf', '#22403c']] as const

const cover = (i: number): Draw => (g, w, h) => {
  const [ground, ink] = INKS[(i * 3 + Math.floor(i / 7)) % INKS.length]
  g.fillStyle = ground
  g.fillRect(-4, -4, w + 8, h + 8)
  g.fillStyle = g.strokeStyle = ink
  g.lineWidth = 2.5
  const cx = w / 2, cy = h * 0.62, R = w * 0.27
  g.beginPath()
  switch (i % 5) {
    case 0: // sun over a line
      g.arc(cx, cy, R, Math.PI, 0)
      g.fill()
      g.fillRect(w * 0.12, cy + 5, w * 0.76, 3)
      break
    case 1: // waves
      for (let k = 0; k < 5; k++) for (let x = 0; x <= w; x += 4) g[x ? 'lineTo' : 'moveTo'](x, cy - 26 + k * 13 + Math.sin(x * 0.11 + k) * 5)
      g.stroke()
      break
    case 2: // leaf
      g.ellipse(cx, cy, R * 0.55, R * 1.15, 0.5, 0, 7)
      g.fill()
      break
    case 3: // steps
      for (let k = 0; k < 5; k++) g.rect(w * 0.18 + k * w * 0.13, cy + 26 - k * 13, w * 0.12, 13 * k + 8)
      g.fill()
      break
    default: // rings
      for (let k = 1; k < 5; k++) { g.moveTo(cx + R * 0.27 * k, cy); g.arc(cx, cy, R * 0.27 * k, 0, 7) }
      g.stroke()
  }
  text(TITLES[i].split(/ (?=[^ ]+$)/), { color: ink, sizes: [1, 1], pad: 0.12 })(g, w, h * 0.36)
}

/** Metres of glass each verse takes: a long one needs more. */
export const sutraWidth = (i: number) => (SUTRAS[i][0].length > 8 ? 1.5 : SUTRAS[i][0].length < 5 ? 0.84 : 1)

/** A stretch of the frosted band with one sutra on it. */
const sutra = (i: number): Draw => (g, w, h) => {
  const [deva, latin] = SUTRAS[i]
  g.fillStyle = 'rgba(236,242,241,.86)'
  g.fillRect(-4, 0, w + 8, h)
  g.fillStyle = 'rgba(176,28,44,.95)'
  g.fillRect(-4, 0, w + 8, 3)
  g.fillRect(-4, h - 3, w + 8, 3)
  // A small two-headed drum between verses.
  g.beginPath()
  g.moveTo(w / 2 - 15, 17); g.lineTo(w / 2, 26); g.lineTo(w / 2 + 15, 17); g.lineTo(w / 2 + 15, 39); g.lineTo(w / 2, 30); g.lineTo(w / 2 - 15, 39)
  g.closePath()
  g.fill()
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const fit = (t: string, px: number, y: number, weight: number) => {
    g.font = `${weight} ${px}px ${FONT}`
    const k = Math.min(1, (w - 16) / g.measureText(t).width)
    g.font = `${weight} ${px * k}px ${FONT}`
    g.fillText(t, w / 2, y)
  }
  fit(deva, 52, h * 0.52, 600)
  fit(latin, 26, h * 0.83, 500)
}

const door = (name: string): [number, number, Draw] => [300, 64, text([name], { color: '#ffffff', background: '#a81f2d', weight: 600, pad: 0.16 })]

export const libraryAtlas = new Atlas(2048, 1024, {
  community: [980, 92, text(['‘Books by the Rishihood Community’'], { color: C.maroon, weight: 700, shadow: true, pad: 0.02 })],
  ...Object.fromEntries(TITLES.map((_, i) => [`cover${i}`, [92, 127, cover(i)] as const])),
  ...Object.fromEntries(SUTRAS.map((_, i) => [`sutra${i}`, [Math.round(204 * sutraWidth(i)), 190, sutra(i)] as const])),
  sign: [520, 309, (g, w, h) => {
    starLines('#dcb9b2', '#eeebe3', 70)(g, w, h)
    text(['ASHOK GOEL LIBRARY'], { color: '#1f2023', weight: 800, pad: 0.05 })(g, w, h * 1.06)
    g.fillStyle = '#2a2b2e'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `${h * 0.092}px Georgia, "Times New Roman", serif`
    g.fillText('rishihood university', w / 2, h * 0.7)
  }],
  reading: [280, 100, text(['OUTDOOR READING', 'ZONE'], { color: '#ffffff', background: '#b3202e', weight: 700, sizes: [1, 1], pad: 0.14 })],
  kept: [200, 80, text(['Please use', 'the other door'], { color: '#2b2c30', background: '#f7f5f0', weight: 600, sizes: [1, 1] })],
  rules: [200, 292, (g, w, h) => {
    g.fillStyle = '#f8f6f1'
    g.fillRect(-4, -4, w + 8, h + 8)
    g.fillStyle = '#a81f2d'
    g.fillRect(0, h * 0.05, w, h * 0.13)
    g.fillRect(0, h * 0.93, w, h * 0.03)
    g.save()
    g.translate(0, h * 0.05)
    text(['LIBRARY MANNERS'], { color: '#ffffff', pad: 0.2 })(g, w, h * 0.13)
    g.restore()
    ;['Keep your voice low', 'Leave bags in the rack', 'Phones on silent', 'No food inside', 'Put chairs back', 'Return books on time'].forEach((line, i) => {
      g.save()
      g.translate(w * 0.06, h * (0.24 + i * 0.105))
      text([`${i + 1}.  ${line}`], { color: '#33353a', align: 'left', weight: 500, pad: 0.1 })(g, w * 0.86, h * 0.085)
      g.restore()
    })
  }],
  processing: door('BOOK PROCESSING'),
  store: door('STORE'),
  upstairs: [300, 64, text(['Quiet reading upstairs'], { color: '#ffffff', background: '#3f6b4c', weight: 600 })],
  bridge: [300, 64, text(['Bridge to Block C'], { color: '#ffffff', background: '#4b4f54', weight: 600 })],
  returns: [300, 80, text(['Issue and return'], { color: C.dark, background: '#f3f1ec', weight: 600 })],
  notices: [320, 230, (g, w, h) => {
    g.fillStyle = '#b98d5a'
    g.fillRect(-4, -4, w + 8, h + 8)
    const tints = ['#f6f3ea', '#e9d9a0', '#cfe0d2', '#f0c9b4', '#dfe3ee']
    for (let i = 0; i < 9; i++) {
      const x = 16 + (i % 3) * 100, y = 14 + Math.floor(i / 3) * 70
      g.fillStyle = tints[(i * 2) % 5]
      g.fillRect(x + (i % 2) * 6, y, 84, 58)
      g.fillStyle = 'rgba(40,40,50,.5)'
      for (let k = 0; k < 5; k++) g.fillRect(x + 10, y + 12 + k * 8, 44 + ((i * k * 7) % 20), 2.5)
    }
  }],
  screen: [360, 230, (g, w, h) => {
    g.fillStyle = '#f4f5f2'
    g.fillRect(-4, -4, w + 8, h + 8)
    g.fillStyle = C.green
    g.fillRect(0, h - 26, w, 26)
    text(['Author talks', 'every month in the library'], { color: '#2d3b36', sizes: [1, 0.5], pad: 0.2 })(g, w, h * 0.8)
  }],
} satisfies Cells)

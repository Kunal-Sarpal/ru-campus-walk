/** Pictures and signs of level 1, all original: the white tree, the mountain mural, the failure posters, the hanging sign. */
import { rng } from '../../kit'
import { FAILURES, type Failure } from './failures'
import { BRAND, fill, line, paragraph, type Ctx, type Draw } from './sheet'

export const TREE_GREY = '#8d9195'

/** A bare tree in white line on grey, trunk on the floor line, twigs up to the ceiling. */
export const whiteTree: Draw = (g, w, h) => {
  fill(g, w, h, TREE_GREY)
  g.strokeStyle = '#f6f6f3'
  g.lineCap = 'round'
  const r = rng(77)
  const grow = (x: number, y: number, a: number, len: number, px: number, depth: number) => {
    const bend = (r() - 0.5) * 0.35, ex = x + Math.sin(a + bend) * len, ey = y - Math.cos(a + bend) * len
    g.lineWidth = Math.max(0.7, px)
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + Math.sin(a) * len * 0.5, y - Math.cos(a) * len * 0.5, ex, ey)
    g.stroke()
    if (depth === 0) return
    const n = depth > 5 ? 3 : 2
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) * (depth > 5 ? 0.62 : 0.72) + (r() - 0.5) * 0.3
      // Outer boughs droop a little, so the crown is wider than it is tall.
      const next = a + spread, k = 0.74 + r() * 0.12
      grow(ex, ey, Math.max(-1.75, Math.min(1.75, next)), len * k, px * 0.62, depth - 1)
    }
  }
  grow(w * 0.52, h + 4, 0.02, h * 0.3, h * 0.03, 8)
}

type Ridge = readonly [base: number, tall: number, light: string, dark: string, seed: number]
/** Faceted range across the whole picture: each peak has a sunlit side and a shaded one. */
function ridge(g: Ctx, w: number, h: number, [base, tall, light, dark, seed]: Ridge, snow?: string) {
  const r = rng(seed), n = 5 + (seed % 3), step = w / n
  for (let i = -1; i <= n; i++) {
    const x = (i + 0.5 + (r() - 0.5) * 0.5) * step, up = tall * (0.62 + r() * 0.38) * h, top = base * h - up, half = step * (0.85 + r() * 0.4), foot = h * 1.02
    const kink = x + (r() - 0.35) * step * 0.3, at = (t: number, side: number) => [x + side * half * t * (foot - top) / up, top + (foot - top) * t] as const
    for (const [side, color] of [[-1, light], [1, dark]] as const) {
      const [ex] = at(1, side)
      g.fillStyle = color
      g.beginPath()
      g.moveTo(x, top)
      g.lineTo(ex, foot)
      g.lineTo(kink, foot)
      g.lineTo(x + (kink - x) * 0.4, top + up * 0.55)
      g.fill()
    }
    if (!snow) continue
    g.fillStyle = snow
    g.beginPath()
    g.moveTo(x, top)
    const cut = 0.17 + r() * 0.06
    for (const [t, side] of [[cut, 1], [cut * 0.62, 0.35], [cut * 1.12, 0.05], [cut * 0.6, -0.4], [cut * 1.05, -1]] as const) {
      const [px, py] = at(t, side)
      g.lineTo(px, py)
    }
    g.fill()
  }
}

/** Mountains at sunrise: gold sky, snow peaks, orange and red foothills, a river of light. */
export const mountains: Draw = (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h * 0.75)
  for (const [t, c] of [[0, '#e9682c'], [0.45, '#f6a63c'], [1, '#fbe3a6']] as const) sky.addColorStop(t, c)
  g.fillStyle = sky
  g.fillRect(-4, -4, w + 8, h + 8)
  g.fillStyle = 'rgba(255,240,196,.35)'
  for (const k of [0.3, 0.22]) {
    g.beginPath()
    g.arc(w * 0.66, h * 0.36, h * k, 0, 7)
    g.fill()
  }
  g.fillStyle = '#fff3cf'
  g.beginPath()
  g.arc(w * 0.66, h * 0.36, h * 0.14, 0, 7)
  g.fill()
  ridge(g, w, h, [0.72, 0.36, '#f3c07c', '#e29b5c', 4])
  ridge(g, w, h, [0.86, 0.56, '#e98a4a', '#b9543a', 11], '#fdf8ec')
  ridge(g, w, h, [0.96, 0.36, '#d9472f', '#a52a2b', 23])
  ridge(g, w, h, [1.08, 0.3, '#8f2230', '#5f1627', 31])
  // River: narrow at the foot of the snow, wide at the floor.
  g.fillStyle = '#fbd98f'
  g.beginPath()
  g.moveTo(w * 0.42, h * 0.8)
  g.bezierCurveTo(w * 0.52, h * 0.85, w * 0.3, h * 0.9, w * 0.4, h * 1.02)
  g.lineTo(w * 0.52, h * 1.02)
  g.bezierCurveTo(w * 0.38, h * 0.92, w * 0.56, h * 0.86, w * 0.42, h * 0.8)
  g.fill()
  g.strokeStyle = '#5f1627'
  g.lineWidth = h * 0.006
  for (const [x, y, s] of [[0.24, 0.2, 1], [0.29, 0.16, 0.8], [0.33, 0.22, 0.7], [0.86, 0.17, 0.9]] as const) {
    const k = h * 0.022 * s
    g.beginPath()
    g.moveTo(w * x - k * 1.6, h * y - k * 0.5)
    g.quadraticCurveTo(w * x - k * 0.6, h * y - k * 0.9, w * x, h * y)
    g.quadraticCurveTo(w * x + k * 0.6, h * y - k * 0.9, w * x + k * 1.6, h * y - k * 0.5)
    g.stroke()
  }
}

/** One plain lesson per story, for the lower half of each poster. */
const LESSON: Record<string, string> = {
  Kodak: 'Back the new idea early, even if it hurts the old one.',
  Blockbuster: 'Watch how people want to be served, not how you serve them.',
  'Pan Am': 'A famous name does not pay for fuel.',
  'Kingfisher Airlines': 'Grow at the speed your cash allows.',
  'Pets.com': 'Check that each sale earns more than it costs.',
  Webvan: 'Prove one city before you build ten.',
  Polaroid: 'Own the need, not only the machine.',
  Commodore: 'Start on the next model while this one sells.',
  'Lehman Brothers': 'Borrowed money shrinks your room for mistakes.',
  Quibi: 'Test the habit before you spend on it.',
}
const DEEP = ['#1d3f86', '#2f3439', '#c8202c', '#23603a', '#c9661f']

/** White head with the name, a band on why it failed and a band on what it teaches. */
export const failurePoster = (i: number): Draw => (g, w, h) => {
  const f: Failure = FAILURES[i], x = w * 0.08, deep = DEEP[i % DEEP.length] === f.tint ? '#2f3439' : DEEP[i % DEEP.length]
  fill(g, w, h, '#fbfaf7')
  line(g, `STORY ${i + 1} OF ${FAILURES.length}`, x, h * 0.055, h * 0.027, { align: 'left', weight: 600, color: '#5b6066' })
  line(g, f.name.toUpperCase(), x, h * 0.122, h * 0.074, { align: 'left', weight: 800, color: f.tint, max: w * 0.84 })
  line(g, f.years, x, h * 0.188, h * 0.031, { align: 'left', weight: 600, color: '#33383d', max: w * 0.84 })
  // A line that climbs and then drops, different for each.
  g.fillStyle = '#e9e7e1'
  g.fillRect(x, h * 0.222, w * 0.84, h * 0.115)
  g.strokeStyle = f.tint
  g.lineWidth = h * 0.009
  g.lineJoin = 'round'
  g.beginPath()
  const peak = 0.4 + ((i * 37) % 30) / 100
  ;[[0.12, 0.32], [peak * 0.6, 0.295 - (i % 3) * 0.012], [peak, 0.24], [peak + 0.1, 0.268 + (i % 2) * 0.02], [0.88, 0.327]].forEach(([a, c], k) => (k ? g.lineTo(w * a, h * c) : g.moveTo(w * a, h * c)))
  g.stroke()
  for (const [y0, y1, color, head, text] of [[0.36, 0.69, f.tint, 'WHY DID IT FAIL?', f.note], [0.69, 1.02, deep, 'LESSONS LEARNED', LESSON[f.name]]] as const) {
    g.fillStyle = color
    g.fillRect(-4, h * y0, w + 8, h * (y1 - y0))
    line(g, head, x, h * (y0 + 0.05), h * 0.036, { align: 'left', weight: 800, color: '#fff' })
    paragraph(g, text, x, h * (y0 + 0.09), h * 0.038, w * 0.85, { color: '#fff', weight: 500 })
  }
}

export const failureTitle: Draw = (g, w, h) => {
  fill(g, w, h, '#f7f6f2')
  line(g, 'WALL OF FAILURES', w / 2, h * 0.54, h * 0.68, { weight: 800, color: BRAND, max: w * 0.93 })
}

// ---------------------------------------------------------------- signs

type Mark = 'stairs' | 'lift' | 'water' | 'toilets'
/** White pictures on a red ground, `q` pixels tall, centred at x, y. */
function mark(g: Ctx, kind: Mark, x: number, y: number, q: number) {
  g.strokeStyle = g.fillStyle = '#fff'
  g.lineWidth = q * 0.09
  g.lineJoin = 'miter'
  const person = (px: number, s: number, skirt = false, ink = '#fff') => {
    g.fillStyle = ink
    g.beginPath()
    g.arc(px, y - q * 0.33 * s, q * 0.09 * s, 0, 7)
    g.fill()
    g.beginPath()
    const a = q * (skirt ? 0.06 : 0.12) * s, c = q * (skirt ? 0.18 : 0.12) * s
    g.moveTo(px - a, y - q * 0.2 * s)
    g.lineTo(px + a, y - q * 0.2 * s)
    g.lineTo(px + c, y + q * 0.16 * s)
    g.lineTo(px - c, y + q * 0.16 * s)
    g.fill()
    for (const k of [-1, 1]) g.fillRect(px + k * q * 0.055 * s - q * 0.035 * s, y + q * 0.14 * s, q * 0.07 * s, q * 0.3 * s)
  }
  if (kind === 'stairs') {
    g.beginPath()
    g.moveTo(x - q * 0.5, y + q * 0.4)
    for (let i = 0; i < 4; i++) {
      g.lineTo(x - q * (0.5 - i * 0.25), y + q * (0.4 - (i + 1) * 0.2))
      g.lineTo(x - q * (0.25 - i * 0.25), y + q * (0.4 - (i + 1) * 0.2))
    }
    g.stroke()
  } else if (kind === 'lift') {
    g.fillRect(x - q * 0.46, y - q * 0.5, q * 0.92, q)
    for (const k of [-1, 0, 1]) person(x + k * q * 0.27, 0.86, false, BRAND)
  } else if (kind === 'water') {
    g.beginPath()
    g.moveTo(x, y - q * 0.48)
    g.bezierCurveTo(x + q * 0.12, y - q * 0.2, x + q * 0.32, y, x + q * 0.32, y + q * 0.16)
    g.arc(x, y + q * 0.16, q * 0.32, 0, Math.PI)
    g.bezierCurveTo(x - q * 0.32, y, x - q * 0.12, y - q * 0.2, x, y - q * 0.48)
    g.fill()
  } else {
    person(x - q * 0.27, 1)
    person(x + q * 0.27, 1, true)
    g.fillRect(x - q * 0.025, y - q * 0.45, q * 0.05, q * 0.9)
  }
}
/** The hanging sign: a white cell with the level, then pictures over double chevrons. `ahead` is false on the side read with your back to them. */
export const hangingSign = (level: number, ahead: boolean): Draw => (g, w, h) => {
  fill(g, w, h, BRAND)
  g.fillStyle = '#f7f6f2'
  g.fillRect(w * 0.022, -4, w * 0.115, h + 8)
  line(g, String(level), w * 0.08, h * 0.42, h * 0.62, { weight: 800, color: BRAND })
  line(g, 'First floor', w * 0.08, h * 0.86, h * 0.1, { weight: 600, color: '#55595d', max: w * 0.1 })
  ;(['stairs', 'lift', 'water', 'toilets'] as const).forEach((k, i) => {
    const x = w * (0.26 + i * 0.205)
    mark(g, k, x, h * 0.37, h * 0.48)
    g.lineWidth = h * 0.045
    g.strokeStyle = '#fff'
    for (const d of [0, 1]) {
      const y = h * (0.76 + d * 0.1), s = ahead ? 1 : -1
      g.beginPath()
      g.moveTo(x - h * 0.09, y + s * h * 0.035)
      g.lineTo(x, y - s * h * 0.045)
      g.lineTo(x + h * 0.09, y + s * h * 0.035)
      g.stroke()
    }
  })
}

/** A door plate in the building's own style: number, use, seats, all from the left. */
export const doorPlate = (number: string, use: string, seats?: number): Draw => (g, w, h) => {
  fill(g, w, h, '#cf2333')
  line(g, number, w * 0.07, h * 0.28, h * 0.36, { align: 'left', weight: 700, color: '#fff' })
  line(g, use, w * 0.07, h * 0.58, h * 0.19, { align: 'left', weight: 600, color: '#fff', max: w * 0.86 })
  if (seats === undefined) return
  g.fillStyle = '#fff'
  g.fillRect(w * 0.07, h * 0.76, h * 0.16, h * 0.05)
  g.fillRect(w * 0.07, h * 0.84, h * 0.16, h * 0.05)
  line(g, String(seats), w * 0.07 + h * 0.23, h * 0.83, h * 0.16, { align: 'left', weight: 600, color: '#fff' })
}

/** Facets from red to navy, as on the board beside the pitching room. */
export const collaboration: Draw = (g, w, h) => {
  fill(g, w, h, '#26305f')
  const tone = ['#c22433', '#b01f3a', '#8c1f49', '#5d2454', '#3b2a5e', '#26305f']
  for (let i = 0; i < 6; i++) {
    g.fillStyle = tone[i]
    g.beginPath()
    g.moveTo(w * (i * 0.17 - 0.06), -4)
    g.lineTo(w * 1.1, -4)
    g.lineTo(w * 1.1, h * 1.1)
    g.lineTo(w * (i * 0.17 + (i % 2 ? 0.12 : -0.14)), h * 1.1)
    g.fill()
  }
  line(g, 'INDUSTRY-ACADEMIA', w * 0.07, h * 0.22, h * 0.13, { align: 'left', weight: 700, color: '#fff', max: w * 0.84 })
  line(g, 'COLLABORATION', w * 0.07, h * 0.4, h * 0.13, { align: 'left', weight: 300, color: '#fff', max: w * 0.84 })
}

/** Papers on a pale board: dark lines that nobody has to read. */
export const papers = (seed: number, title: string): Draw => (g, w, h) => {
  fill(g, w, h, '#ece8dd')
  line(g, title, w / 2, h * 0.075, h * 0.065, { weight: 700, color: '#2c4b79', max: w * 0.9 })
  const r = rng(seed), n = Math.max(3, Math.round(w / h / 0.42))
  for (let i = 0; i < n * 2; i++) {
    const x = w * (0.04 + ((i % n) * 0.93) / n), y = h * (i < n ? 0.15 : 0.57) + r() * h * 0.03, pw = (w * 0.78) / n, ph = h * (0.3 + r() * 0.07)
    g.fillStyle = r() > 0.82 ? '#f7d774' : '#ffffff'
    g.fillRect(x, y, pw, ph)
    g.fillStyle = r() > 0.6 ? BRAND : '#2c4b79'
    g.fillRect(x + pw * 0.1, y + ph * 0.08, pw * 0.6, ph * 0.06)
    g.fillStyle = '#8f9498'
    for (let k = 0; k < 8; k++) g.fillRect(x + pw * 0.1, y + ph * (0.22 + k * 0.09), pw * (0.5 + r() * 0.3), ph * 0.022)
  }
}

/** Autumn leaves round a sheet of verse, after the kind of display students pin up. */
export const leaves: Draw = (g, w, h) => {
  fill(g, w, h, '#f7f4ec')
  const r = rng(12), tint = ['#c9402b', '#e0872c', '#e8b730', '#5a3a26', '#a8322c', '#7f8f3a']
  for (let i = 0; i < 26; i++) {
    const left = i % 2 === 0, x = w * (left ? 0.05 + r() * 0.22 : 0.73 + r() * 0.22), y = h * (0.05 + (i / 26) * 0.9), q = w * (0.07 + r() * 0.05)
    g.save()
    g.translate(x, y)
    g.rotate(r() * 6)
    g.fillStyle = tint[Math.floor(r() * tint.length)]
    g.beginPath()
    g.moveTo(0, -q)
    g.quadraticCurveTo(q * 0.9, -q * 0.1, 0, q)
    g.quadraticCurveTo(-q * 0.9, -q * 0.1, 0, -q)
    g.fill()
    g.restore()
  }
  line(g, 'Turn over', w / 2, h * 0.2, h * 0.07, { weight: 700, color: '#5a3a26', max: w * 0.42 })
  line(g, 'a new leaf', w / 2, h * 0.28, h * 0.07, { weight: 400, color: '#5a3a26', max: w * 0.42 })
  g.fillStyle = '#a89f8d'
  for (let i = 0; i < 9; i++) g.fillRect(w * 0.33, h * (0.4 + i * 0.055), w * (0.24 + ((i * 7) % 5) * 0.022), h * 0.008)
}

/** What the wall screen shows. */
export const screenToday: Draw = (g, w, h) => {
  fill(g, w, h, '#12161b')
  g.fillStyle = BRAND
  g.fillRect(-4, -4, w + 8, h * 0.2)
  line(g, 'FIRST FLOOR', w * 0.05, h * 0.1, h * 0.12, { align: 'left', weight: 800, color: '#fff' })
  ;[['Gallery', 'open to all, all day'], ['Wall of Failures', 'north, past the tree'], ['A 103', 'south, past the lift']].forEach(([a, c], i) => {
    line(g, a, w * 0.05, h * (0.37 + i * 0.22), h * 0.105, { align: 'left', weight: 700, color: '#ffb27a' })
    line(g, c, w * 0.95, h * (0.37 + i * 0.22), h * 0.075, { align: 'right', weight: 400, color: '#f3f1ea', max: w * 0.45 })
  })
}

import { rng } from '../../../kit'

/** Original artwork, drawn in code. No people, brands or real documents. */
type G = CanvasRenderingContext2D
type Draw = (g: G, w: number, h: number) => void
interface Art { w: number; h: number; draw: Draw }
const FONT = '"Segoe UI", "Helvetica Neue", "Noto Sans Devanagari", "Kohinoor Devanagari", Arial, sans-serif'

const fill = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h) }
const disc = (g: G, c: string, x: number, y: number, r: number) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill() }
const poly = (g: G, c: string, pts: number[]) => {
  g.fillStyle = c
  g.beginPath()
  for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
  g.fill()
}
const sweep = (g: G, h: number, stops: string[]) => {
  const l = g.createLinearGradient(0, 0, 0, h)
  stops.forEach((s, i) => l.addColorStop(i / (stops.length - 1), s))
  return l
}
/** Text shrunk to fit a box, centred on (x, y). */
function text(g: G, s: string, x: number, y: number, maxW: number, px: number, color: string, weight = 800, align: CanvasTextAlign = 'center') {
  g.textAlign = align
  g.textBaseline = 'middle'
  g.fillStyle = color
  g.font = `${weight} ${px}px ${FONT}`
  const w = g.measureText(s).width
  if (w > maxW) g.font = `${weight} ${(px * maxW) / w}px ${FONT}`
  g.fillText(s, x, y)
}
const sign = (w: number, h: number, lines: string[], bg: string, fg = '#ffffff', border = false): Art => ({
  w, h,
  draw: (g) => {
    if (bg !== 'clear') fill(g, bg, 0, 0, w, h)
    if (border) { g.strokeStyle = fg; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12) }
    const first = lines.length > 1 ? 0.5 : 0.62
    lines.forEach((l, i) => text(g, l, w / 2, h * (lines.length > 1 ? 0.33 + i * (0.42 / (lines.length - 1)) : 0.53), w * 0.9, h * (i ? 0.26 : first), fg, i ? 600 : 800))
  },
})
const poster = (draw: Draw): Art => ({ w: 200, h: 284, draw })
const speck = (g: G, w: number, h: number, seed: number, n: number, color: () => string, size: () => number) => {
  const r = rng(seed)
  for (let i = 0; i < n; i++) fill(g, color(), r() * w, r() * h, size(), size())
}
const zig = (g: G, w: number, h: number, step: number, colors: string[]) => {
  for (let y = -step, i = 0; y < h + step; y += step, i++) {
    g.strokeStyle = colors[i % colors.length]
    g.lineWidth = step * 0.62
    g.beginPath()
    for (let x = -step, k = 0; x <= w + step; x += step, k++) g.lineTo(x, y + (k % 2 ? step * 0.7 : 0))
    g.stroke()
  }
}
/** Bowl of food seen from above on a steel tray. */
const dish = (base: string, bits: string[], seed: number, sheen = 0.18): Art => ({
  w: 64, h: 64,
  draw: (g, w, h) => {
    fill(g, base, 0, 0, w, h)
    const r = rng(seed)
    for (let i = 0; i < 90; i++) disc(g, bits[Math.floor(r() * bits.length)], r() * w, r() * h, 1.5 + r() * 3.4)
    g.globalAlpha = sheen
    disc(g, '#ffffff', w * 0.35, h * 0.3, 9)
    g.globalAlpha = 1
  },
})

export const ART = {
  white: { w: 16, h: 16, draw: (g, w, h) => fill(g, '#ffffff', 0, 0, w, h) },

  // ---- posters
  hills: poster((g, w, h) => {
    fill(g, sweep(g, h, ['#f6b04d', '#f3705a', '#7d3b63']), 0, 0, w, h)
    disc(g, '#ffe7a8', w * 0.62, h * 0.36, 34)
    const r = rng(3)
    ;['#a2476a', '#6e3359', '#432649', '#221a33'].forEach((c, i) => {
      const y = h * (0.46 + i * 0.12), p = [0, h]
      for (let x = 0; x <= w; x += 20) p.push(x, y + Math.sin(x * 0.03 + i * 2) * 16 - r() * 12)
      poly(g, c, [...p, w, h])
    })
    text(g, 'KEEP CLIMBING', w / 2, h - 22, w * 0.84, 22, '#ffe7c4')
  }),
  orbit: poster((g, w, h) => {
    fill(g, '#121a34', 0, 0, w, h)
    speck(g, w, h, 5, 120, () => '#dfe8ff', () => 1.4)
    g.strokeStyle = '#5a6fae'
    g.lineWidth = 1.5
    for (const r of [34, 58, 84]) { g.beginPath(); g.arc(w / 2, h * 0.42, r, 0, 7); g.stroke() }
    disc(g, '#f5b83d', w / 2, h * 0.42, 18)
    disc(g, '#e8674a', w / 2 + 24, h * 0.42 - 24, 6)
    disc(g, '#58b7c9', w / 2 - 57, h * 0.42 + 9, 9)
    disc(g, '#c9a4e0', w / 2 + 50, h * 0.42 + 67, 7)
    text(g, 'SMALL PLANET,', w / 2, h * 0.82, w * 0.8, 19, '#f3f0e6')
    text(g, 'BIG PLANS', w / 2, h * 0.9, w * 0.8, 19, '#f5b83d')
  }),
  vinyl: poster((g, w, h) => {
    fill(g, '#e9dfc9', 0, 0, w, h)
    disc(g, '#1f1c1f', w / 2, h * 0.42, 80)
    g.strokeStyle = '#3a363a'
    for (let r = 32; r < 78; r += 5) { g.beginPath(); g.arc(w / 2, h * 0.42, r, 0, 7); g.stroke() }
    disc(g, '#cf3f31', w / 2, h * 0.42, 26)
    disc(g, '#e9dfc9', w / 2, h * 0.42, 4)
    text(g, 'SIDE B', w / 2, h * 0.82, w * 0.8, 40, '#cf3f31', 900)
    text(g, 'late night hostel tapes', w / 2, h * 0.92, w * 0.8, 14, '#1f1c1f', 500)
  }),
  cricket: poster((g, w, h) => {
    fill(g, '#1f6b52', 0, 0, w, h)
    disc(g, '#2b8465', w / 2, h * 0.5, 96)
    fill(g, '#d9bb84', w / 2 - 12, h * 0.26, 24, 130)
    g.save()
    g.translate(w * 0.64, h * 0.5)
    g.rotate(0.6)
    fill(g, '#f0d6a2', -11, -20, 22, 88)
    fill(g, '#263043', -4, -62, 8, 44)
    g.restore()
    disc(g, '#c22c2c', w * 0.3, h * 0.38, 14)
    text(g, 'SUNDAY', w / 2, h * 0.1, w * 0.86, 34, '#fbf3da', 900)
    text(g, 'GULLY LEAGUE', w / 2, h * 0.92, w * 0.86, 24, '#fbf3da', 900)
  }),
  chai: poster((g, w, h) => {
    fill(g, '#f2a33c', 0, 0, w, h)
    disc(g, '#f7bd63', w / 2, h * 0.52, 78)
    poly(g, '#7a3a1c', [w * 0.32, h * 0.44, w * 0.68, h * 0.44, w * 0.62, h * 0.68, w * 0.38, h * 0.68])
    poly(g, '#c98a52', [w * 0.33, h * 0.47, w * 0.67, h * 0.47, w * 0.655, h * 0.52, w * 0.345, h * 0.52])
    g.strokeStyle = '#fff4dd'
    g.lineWidth = 5
    g.lineCap = 'round'
    for (const x of [0.42, 0.5, 0.58]) { g.beginPath(); g.moveTo(w * x, h * 0.4); g.bezierCurveTo(w * (x + 0.06), h * 0.36, w * (x - 0.06), h * 0.32, w * x, h * 0.27); g.stroke() }
    text(g, 'चाय', w / 2, h * 0.14, w * 0.8, 46, '#5b2411', 900)
    text(g, 'FIXES MOST THINGS', w / 2, h * 0.87, w * 0.84, 20, '#5b2411', 900)
  }),
  code: poster((g, w, h) => {
    fill(g, '#15181f', 0, 0, w, h)
    const L = [['while', '#e67aa3', ' (awake) {', '#dfe3ea'], ['  learn', '#7cc7e8', '();', '#dfe3ea'], ['  build', '#7cc7e8', '();', '#dfe3ea'], ['  chai', '#f0b35a', ' += 1', '#dfe3ea'], ['}', '#dfe3ea', '', ''], ['sleep', '#8fd08a', '(); // soon', '#6d7685']]
    g.textAlign = 'left'
    g.textBaseline = 'middle'
    g.font = '700 21px Menlo, Consolas, monospace'
    L.forEach(([a, c, b, d], i) => {
      g.fillStyle = c
      g.fillText(a, 18, 62 + i * 32)
      g.fillStyle = d
      g.fillText(b, 18 + g.measureText(a).width, 62 + i * 32)
    })
    ;['#ef6a5f', '#f2bd4d', '#62c554'].forEach((c, i) => disc(g, c, 22 + i * 18, 24, 5))
  }),
  mandala: poster((g, w, h) => {
    fill(g, '#7f1d2a', 0, 0, w, h)
    const cx = w / 2, cy = h / 2
    ;[[92, 16, '#e8b64c'], [70, 12, '#f3e3c3'], [48, 10, '#d9573f'], [28, 8, '#e8b64c']].forEach(([r, n, c]) => {
      for (let i = 0; i < (n as number); i++) {
        g.save()
        g.translate(cx, cy)
        g.rotate((i / (n as number)) * Math.PI * 2)
        g.fillStyle = c as string
        g.beginPath()
        g.ellipse(0, -(r as number) * 0.78, (r as number) * 0.14, (r as number) * 0.24, 0, 0, 7)
        g.fill()
        g.restore()
      }
    })
    disc(g, '#f3e3c3', cx, cy, 10)
    g.strokeStyle = '#e8b64c'
    g.lineWidth = 5
    g.strokeRect(12, 12, w - 24, h - 24)
  }),
  train: poster((g, w, h) => {
    fill(g, sweep(g, h, ['#8fc3cf', '#dfe6cf', '#e6cf9a']), 0, 0, w, h)
    poly(g, '#6f9a6d', [0, h * 0.5, w * 0.35, h * 0.4, w, h * 0.52, w, h * 0.7, 0, h * 0.7])
    fill(g, '#c24a35', 0, h * 0.56, w, 44)
    fill(g, '#f2ead6', 0, h * 0.56 + 28, w, 5)
    for (let x = 8; x < w; x += 30) fill(g, '#26333c', x, h * 0.56 + 8, 20, 14)
    fill(g, '#3a3a3a', 0, h * 0.56 + 44, w, 6)
    text(g, 'THE LONG', w / 2, h * 0.14, w * 0.84, 32, '#26333c', 900)
    text(g, 'WAY HOME', w / 2, h * 0.27, w * 0.84, 32, '#c24a35', 900)
    text(g, 'window seat only', w / 2, h * 0.9, w * 0.84, 15, '#26333c', 500)
  }),
  waves: poster((g, w, h) => {
    fill(g, '#f3eee3', 0, 0, w, h)
    // Two sets of rings, like stones dropped in a pond.
    g.lineWidth = 3
    for (const [x, y, c] of [[w * 0.3, h * 0.3, '#d5522f'], [w * 0.7, h * 0.58, '#1f6b7a']] as const) for (let r = 8; r < 130; r += 13) {
      g.globalAlpha = 1 - r / 150
      g.strokeStyle = c
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.stroke()
    }
    g.globalAlpha = 1
    fill(g, '#f3eee3', 0, h - 50, w, 50)
    text(g, 'SMALL RIPPLES', w / 2, h - 26, w * 0.8, 22, '#20303f', 900)
  }),
  leafy: poster((g, w, h) => {
    fill(g, '#efe9dc', 0, 0, w, h)
    g.strokeStyle = '#3f6b45'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(w / 2, h * 0.84)
    g.quadraticCurveTo(w * 0.46, h * 0.5, w * 0.54, h * 0.14)
    g.stroke()
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
      g.save()
      g.translate(w * (0.485 + i * 0.006), h * (0.76 - i * 0.072))
      g.rotate(s * (1.05 - i * 0.05))
      g.fillStyle = i % 2 ? '#4f8152' : '#3f6b45'
      g.beginPath()
      g.ellipse(0, -26 + i, 9 - i * 0.4, 25 - i, 0, 0, 7)
      g.fill()
      g.restore()
    }
    text(g, 'Azadirachta indica', w / 2, h * 0.93, w * 0.8, 15, '#3b3b34', 500)
  }),

  // ---- paper on boards
  week: { w: 240, h: 170, draw: (g, w, h) => {
    fill(g, '#fbfaf5', 0, 0, w, h)
    text(g, 'THIS WEEK', w / 2, 16, w, 16, '#b3262e')
    const c = ['#f3c969', '#9cc6d9', '#e9a08b', '#b6d08e', '#d6c0e4', '#ffffff'], r = rng(8)
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { fill(g, c[Math.floor(r() * 6)], 10 + i * 37, 32 + j * 22, 34, 19) }
  } },
  notes: { w: 170, h: 170, draw: (g, w, h) => {
    fill(g, '#c69a63', 0, 0, w, h)
    speck(g, w, h, 4, 260, () => '#a97e49', () => 2)
    const n = [['#ffe26b', 'call maa'], ['#ff9ec0', 'DBMS quiz'], ['#9fe0f0', 'gym??'], ['#c5ec8a', 'laundry!'], ['#ffc37a', 'fest poster'], ['#ffe26b', 'sleep']]
    n.forEach(([c, t], i) => {
      g.save()
      g.translate(30 + (i % 3) * 54, 46 + Math.floor(i / 3) * 74)
      g.rotate(((i * 37) % 9 - 4) * 0.03)
      fill(g, c, -23, -26, 46, 50)
      text(g, t, 0, 0, 40, 12, '#33302a', 600)
      g.restore()
    })
  } },
  photos: { w: 220, h: 100, draw: (g, w, h) => {
    // Little landscape prints on a string.
    g.clearRect(0, 0, w, h)
    g.strokeStyle = '#5a5148'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(0, 8)
    g.quadraticCurveTo(w / 2, 26, w, 8)
    g.stroke()
    const sky = [['#f3b562', '#d4615a'], ['#8fc5dc', '#e6eedd'], ['#2c3a66', '#7f6aa0'], ['#a9d6c4', '#f0e0a8'], ['#f0a7a0', '#ffe2b8']]
    sky.forEach(([a, b], i) => {
      g.save()
      g.translate(24 + i * 43, 50 + [4, 9, 11, 9, 4][i])
      g.rotate((i - 2) * 0.03)
      fill(g, '#fdfcf7', -18, -32, 36, 46)
      const l = g.createLinearGradient(0, -28, 0, 4)
      l.addColorStop(0, a)
      l.addColorStop(1, b)
      fill(g, l, -15, -29, 30, 32)
      poly(g, ['#5b2f45', '#4c7a52', '#1b2036', '#3f7f74', '#8c4d4d'][i], [-15, 3, -15, -6, -5, -13, 4, -5, 10, -10, 15, -5, 15, 3])
      fill(g, '#b98b55', -3, -37, 6, 9)
      g.restore()
    })
  } },
  calendar: { w: 120, h: 150, draw: (g, w, h) => {
    fill(g, '#ffffff', 0, 0, w, h)
    fill(g, '#b3262e', 0, 0, w, 44)
    text(g, 'MY SEMESTER', w / 2, 23, w * 0.86, 17, '#ffffff')
    for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
      disc(g, (i * 3 + j * 5) % 11 === 0 ? '#f2a33c' : i === 6 ? '#e3b0ad' : '#d8d6cf', 14 + i * 15.5, 60 + j * 18, 5)
    }
  } },
  notice: { w: 400, h: 220, draw: (g, w, h) => {
    fill(g, '#2f5f56', 0, 0, w, h)
    speck(g, w, h, 21, 500, () => '#2a554d', () => 2)
    fill(g, '#f0c14a', 0, 0, w, 30)
    text(g, 'FLOOR NOTICE BOARD', w / 2, 16, w * 0.8, 18, '#2a2a22')
    const p: [number, number, number, number, string, string, string][] = [
      [16, 44, 92, 120, '#ffffff', 'MESS MENU', '#b3262e'], [120, 42, 96, 70, '#fff3b8', 'LOST: ONE BLUE SOCK', '#33302a'], [230, 46, 74, 100, '#f6b9a7', 'OPEN MIC', '#6b1f2c'],
      [316, 42, 70, 92, '#cfe4f0', 'CHESS CLUB', '#1f3d5c'], [120, 124, 96, 76, '#d6ebc4', 'PLANT A SAPLING', '#2d5a34'], [16, 172, 92, 38, '#ffe26b', 'QUIET AFTER 11', '#33302a'], [230, 156, 156, 50, '#ffffff', 'ROOMMATES WANTED FOR FOOTBALL', '#1f6b52'],
    ]
    for (const [x, y, a, b, c, t, k] of p) {
      fill(g, 'rgba(0,0,0,.25)', x + 3, y + 3, a, b)
      fill(g, c, x, y, a, b)
      text(g, t, x + a / 2, y + Math.min(18, b / 2), a * 0.86, 15, k)
      for (let l = y + 34; l < y + b - 8; l += 9) fill(g, 'rgba(40,40,40,.28)', x + 9, l, a - 18 - ((l * 7) % 23), 3)
      disc(g, '#d8362e', x + a / 2, y + 3, 3.5)
    }
  } },

  // ---- screens
  editor: { w: 200, h: 125, draw: (g, w, h) => {
    fill(g, '#1b1f2a', 0, 0, w, h)
    fill(g, '#141821', 0, 0, 34, h)
    const c = ['#e67aa3', '#7cc7e8', '#8fd08a', '#f0b35a', '#c5cad6'], r = rng(12)
    for (let y = 14; y < h - 8; y += 9) {
      let x = 44 + Math.floor(r() * 3) * 10
      for (let k = 0; k < 2 + r() * 3; k++) { const l = 8 + r() * 28; fill(g, c[Math.floor(r() * 5)], x, y, l, 4); x += l + 5 }
      fill(g, '#4a5268', 8, y, 18, 3)
    }
  } },
  lofi: { w: 200, h: 125, draw: (g, w, h) => {
    fill(g, sweep(g, h, ['#24305c', '#6a4a86', '#e58a74']), 0, 0, w, h)
    disc(g, '#ffe0a3', w * 0.7, h * 0.34, 15)
    poly(g, '#1d2140', [0, h, 0, h * 0.62, w * 0.2, h * 0.5, w * 0.42, h * 0.66, w * 0.66, h * 0.48, w, h * 0.68, w, h])
    fill(g, '#ffffff', 14, h - 14, w - 28, 3)
    fill(g, '#f2503f', 14, h - 14, w * 0.4, 3)
  } },
  dials: sign(96, 64, ['12:47', '▲ 3'], '#101316', '#ff6a3d'),
  tread: { w: 128, h: 64, draw: (g, w, h) => {
    fill(g, '#10151a', 0, 0, w, h)
    text(g, '5.2 km', w * 0.3, h * 0.32, 60, 18, '#66e08a')
    text(g, '9.0', w * 0.75, h * 0.32, 40, 22, '#f5c542')
    for (let i = 0; i < 16; i++) fill(g, '#3f9fd0', 10 + i * 7, h - 8 - (8 + 14 * Math.abs(Math.sin(i * 0.7))), 5, 8 + 14 * Math.abs(Math.sin(i * 0.7)))
  } },
  keys: { w: 128, h: 56, draw: (g, w, h) => {
    fill(g, '#9b9ea3', 0, 0, w, h)
    for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) fill(g, '#25272b', 5 + i * 10, 4 + j * 8.6, 8.4, 7)
    fill(g, '#85888d', 46, 40, 36, 14)
  } },

  // ---- cloth and rugs
  velvet: { w: 128, h: 128, draw: (g, w, h) => {
    fill(g, '#8f1220', 0, 0, w, h)
    g.strokeStyle = '#b3283a'
    g.lineWidth = 5
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 11, (i + j) % 2 ? 0 : 2, 4.4); g.stroke() }
  } },
  razai: { w: 128, h: 128, draw: (g, w, h) => {
    fill(g, '#f3ead8', 0, 0, w, h)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = 16 + i * 32, y = 16 + j * 32
      for (let k = 0; k < 6; k++) disc(g, (i + j) % 2 ? '#c84b37' : '#2f5f8f', x + Math.cos(k * 1.047) * 7, y + Math.sin(k * 1.047) * 7, 3.6)
      disc(g, '#e2a93b', x, y, 3)
    }
    g.strokeStyle = '#2f6b52'
    g.lineWidth = 3
    g.strokeRect(1.5, 1.5, w - 3, h - 3)
  } },
  checks: { w: 128, h: 128, draw: (g, w, h) => {
    fill(g, '#dfe6ea', 0, 0, w, h)
    g.globalAlpha = 0.5
    for (let i = 0; i < 8; i++) { fill(g, i % 2 ? '#41688f' : '#7ea2bd', i * 16, 0, 9, h); fill(g, i % 2 ? '#41688f' : '#7ea2bd', 0, i * 16, w, 9) }
    g.globalAlpha = 1
  } },
  /** Bed sheet with small leaves. */
  leaves: { w: 128, h: 256, draw: (g, w, h) => {
    fill(g, '#eceee6', 0, 0, w, h)
    const r = rng(41), c = ['#6f8f7a', '#9fb3a0', '#c98f6a', '#5f7f94']
    for (let i = 0; i < 150; i++) {
      g.save()
      g.translate(r() * w, r() * h)
      g.rotate(r() * 6.3)
      g.fillStyle = c[Math.floor(r() * 4)]
      g.beginPath()
      g.ellipse(0, 0, 6, 2.3, 0, 0, 6.3)
      g.fill()
      g.restore()
    }
  } },
  /** Perforated orange metal of the corridor ceiling, lit from behind. */
  mesh: { w: 128, h: 128, draw: (g, w, h) => {
    fill(g, '#f2641c', 0, 0, w, h)
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) disc(g, '#7d2505', i * 8 + (j % 2 ? 6 : 2), j * 8 + 4, 2.1)
    fill(g, '#ff8a45', 0, 0, w, 3)
    fill(g, '#b8420c', 0, h - 3, w, 3)
  } },
  stripes: { w: 128, h: 64, draw: (g, w, h) => {
    const c = ['#f5efe2', '#e0803a', '#f5efe2', '#2f7f86', '#f5efe2', '#e6b93f', '#f5efe2', '#a3303a']
    c.forEach((k, i) => fill(g, k, i * 16, 0, 16, h))
  } },
  dhurrie: { w: 200, h: 128, draw: (g, w, h) => {
    fill(g, '#8d2f2b', 0, 0, w, h)
    zig(g, w, h, 16, ['#e3b04b', '#8d2f2b', '#f1e5cc', '#27515c'])
    fill(g, '#27515c', 0, 0, w, 10)
    fill(g, '#27515c', 0, h - 10, w, 10)
  } },
  spines: { w: 200, h: 64, draw: (g, w, h) => {
    fill(g, '#2a2119', 0, 0, w, h)
    const c = ['#b3262e', '#2f5f8f', '#e2a93b', '#3f7f5a', '#f0ead9', '#5b3a6b', '#d5522f', '#20303f'], r = rng(33)
    for (let x = 0; x < w;) { const t = 8 + r() * 9, k = 4 + r() * 16; fill(g, c[Math.floor(r() * 8)], x, k, t - 1, h - k); fill(g, 'rgba(255,255,255,.6)', x + 2, k + 9, t - 5, 3); x += t }
  } },

  // ---- machines
  vending: { w: 150, h: 260, draw: (g, w, h) => {
    fill(g, '#1f2a33', 0, 0, w, h)
    const c = ['#e2582f', '#f0b83c', '#4c9f62', '#3f7fb5', '#b13a56', '#f3efe2'], r = rng(17)
    fill(g, '#dfe9ea', 8, 10, 104, 200)
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < 6; i++) fill(g, c[Math.floor(r() * 6)], 11 + i * 17, 16 + j * 33, 13, 23)
      fill(g, '#77848b', 8, 40 + j * 33, 104, 3)
    }
    fill(g, '#0f1418', 18, 222, 84, 24)
    fill(g, '#9fd8a8', 120, 40, 22, 14)
    for (let i = 0; i < 9; i++) fill(g, '#c9d1d4', 120 + (i % 3) * 8, 62 + Math.floor(i / 3) * 9, 6, 7)
    fill(g, '#0f1418', 124, 100, 14, 6)
  } },
  washer: { w: 128, h: 160, draw: (g, w, h) => {
    fill(g, '#eceeee', 0, 0, w, h)
    fill(g, '#d4d8da', 0, 0, w, 30)
    disc(g, '#5a6167', 104, 15, 8)
    fill(g, '#2f7fae', 14, 9, 46, 12)
    disc(g, '#aeb4b8', w / 2, 94, 47)
    disc(g, '#39444c', w / 2, 94, 37)
    disc(g, '#6f8794', w / 2 - 6, 88, 25)
    poly(g, '#c94f45', [w / 2 - 30, 100, w / 2 - 6, 90, w / 2 + 12, 112, w / 2 - 10, 124])
    poly(g, '#e9c85d', [w / 2, 104, w / 2 + 28, 96, w / 2 + 22, 116, w / 2 + 2, 122])
  } },
  fridge: { w: 110, h: 210, draw: (g, w, h) => {
    fill(g, '#c9ced2', 0, 0, w, h)
    fill(g, '#9ba1a6', 0, 62, w, 3)
    fill(g, '#70777c', 10, 24, 5, 30)
    fill(g, '#70777c', 10, 74, 5, 60)
    fill(g, '#ffe26b', 52, 90, 34, 30)
    text(g, 'label it!', 69, 105, 30, 9, '#33302a', 600)
    disc(g, '#d5522f', 40, 36, 7)
    fill(g, '#3f7fb5', 74, 28, 20, 14)
    disc(g, '#4c9f62', 84, 146, 8)
  } },
  oven: { w: 128, h: 72, draw: (g, w, h) => {
    fill(g, '#22252a', 0, 0, w, h)
    fill(g, '#0c0e10', 8, 8, 86, h - 16)
    fill(g, '#5cd08b', 100, 10, 22, 10)
    for (let i = 0; i < 6; i++) fill(g, '#5c636b', 101 + (i % 3) * 8, 28 + Math.floor(i / 3) * 10, 6, 7)
  } },

  // ---- hostel signs
  laundry: sign(330, 60, ['LAUNDRY DROP-OFF'], '#b3262e'),
  laundryHow: { w: 150, h: 200, draw: (g, w, h) => {
    fill(g, '#fbf6ea', 0, 0, w, h)
    fill(g, '#2f7f86', 0, 0, w, 34)
    text(g, 'DROP & GO', w / 2, 18, w * 0.8, 18, '#ffffff')
    ;['Bag it', 'Tag it', 'Drop it', 'Collect it'].forEach((t, i) => {
      disc(g, ['#b3262e', '#e2803a', '#e2b23b', '#3f7f5a'][i], 26, 58 + i * 38, 13)
      text(g, String(i + 1), 26, 59 + i * 38, 20, 16, '#ffffff')
      text(g, t, 48, 59 + i * 38, 90, 19, '#33302a', 700, 'left')
    })
  } },
  lift: { w: 64, h: 128, draw: (g, w, h) => {
    fill(g, '#b9bec2', 0, 0, w, h)
    fill(g, '#14181b', 10, 8, w - 20, 30)
    poly(g, '#ff7a3d', [w / 2, 13, w / 2 + 10, 32, w / 2 - 10, 32])
    for (const y of [64, 98]) { disc(g, '#f4f6f7', w / 2, y, 13); disc(g, '#f0a63c', w / 2, y, 10) }
    poly(g, '#3b3f43', [w / 2, 57, w / 2 + 6, 69, w / 2 - 6, 69])
    poly(g, '#3b3f43', [w / 2, 105, w / 2 + 6, 93, w / 2 - 6, 93])
  } },
  floors: sign(150, 90, ['FLOOR 3', 'rooms and common area'], '#b3262e'),
  oldName: sign(330, 56, ['OLD HOSTEL'], '#b3262e'),
  newName: sign(330, 56, ['NEW HOSTEL'], '#b3262e'),
  r1Name: sign(330, 56, ['RESIDENCY-1'], '#b3262e'),
  common: sign(240, 46, ['COMMON AREA'], '#b3262e'),
  stairs: sign(130, 40, ['STAIRS'], '#3f4a54'),
  shut: sign(170, 40, ['OTHER FLOORS CLOSED'], '#3f4a54'),
  welcome: { w: 128, h: 72, draw: (g, w, h) => {
    fill(g, '#5c4a34', 0, 0, w, h)
    speck(g, w, h, 3, 700, () => '#6d5940', () => 2)
    text(g, 'आइए', w / 2, h / 2 + 2, w * 0.7, 34, '#e9d9b8', 900)
  } },
  doorArt: { w: 90, h: 60, draw: (g, w, h) => {
    fill(g, '#ffe26b', 0, 0, w, h)
    text(g, 'knock', w / 2, 20, 70, 19, '#33302a', 700)
    text(g, '(I have headphones on)', w / 2, 42, 78, 10, '#33302a', 500)
  } },
  doorStar: { w: 64, h: 64, draw: (g, w, h) => {
    g.clearRect(0, 0, w, h)
    const p: number[] = []
    for (let i = 0; i < 10; i++) p.push(w / 2 + Math.sin((i * Math.PI) / 5) * (i % 2 ? 13 : 30), h / 2 - Math.cos((i * Math.PI) / 5) * (i % 2 ? 13 : 30))
    poly(g, '#f0a63c', p)
  } },
  rangoli: { w: 128, h: 128, draw: (g, w, h) => {
    g.clearRect(0, 0, w, h)
    const c = w / 2
    ;[[60, 12, '#d8362e'], [47, 12, '#f2a33c'], [34, 8, '#f3e8d0'], [21, 8, '#2f8f86']].forEach(([r, n, k]) => {
      const p: number[] = []
      for (let i = 0; i < (n as number) * 2; i++) { const a = (i * Math.PI) / (n as number), q = (r as number) * (i % 2 ? 0.74 : 1); p.push(c + Math.cos(a) * q, c + Math.sin(a) * q) }
      poly(g, k as string, p)
    })
    disc(g, '#d8362e', c, c, 8)
  } },

  // ---- arena signs and pictures
  pool: sign(330, 56, ['SWIMMING POOL'], '#b3262e'),
  wellness: sign(330, 50, ['HEALTH & WELLNESS CENTRE'], '#b3262e'),
  office: sign(240, 50, ['SPORTS OFFICE'], '#b3262e'),
  salon: sign(170, 50, ['SALON'], '#b3262e'),
  changing: sign(240, 50, ['CHANGING ROOMS'], '#b3262e'),
  tuck: sign(240, 50, ['TUCK SHOP'], '#b3262e'),
  hall: sign(330, 50, ['MULTI PURPOSE HALL'], '#b3262e'),
  gym: sign(240, 50, ['GYMNASIUM'], '#b3262e'),
  squash: sign(240, 50, ['SQUASH COURT'], '#b3262e'),
  lounge: sign(330, 56, ['LEARNERS LOUNGE'], '#b3262e'),
  store: sign(170, 50, ['STORE'], '#3f4a54'),
  directory: { w: 230, h: 260, draw: (g, w, h) => {
    fill(g, '#b3262e', 0, 0, w, h)
    text(g, 'LEARNERS ARENA', w / 2, 24, w * 0.86, 22, '#ffffff', 900)
    const put = (t: string, y: number, big: boolean) => text(g, t, 18, y, w - 36, big ? 17 : 14.5, big ? '#ffd9a0' : '#ffffff', big ? 800 : 500, 'left')
    put('GROUND FLOOR', 54, true)
    ;['Swimming Pool', 'Health & Wellness Centre', 'Sports Office', 'Salon', 'Tuck Shop'].forEach((t, i) => put(t, 74 + i * 18, false))
    put('FIRST FLOOR', 172, true)
    ;['Multi Purpose Hall', 'Gymnasium', 'Squash Court', 'Learners Lounge'].forEach((t, i) => put(t, 192 + i * 18, false))
  } },
  swimA: { w: 220, h: 130, draw: (g, w, h) => {
    fill(g, sweep(g, h, ['#2a86c4', '#123f78']), 0, 0, w, h)
    for (let i = 0; i < 5; i++) { g.strokeStyle = ['#f2c233', '#5db3cf', '#9fd8ea', '#3f8fc0', '#0f2f5c'][i]; g.lineWidth = 15; g.beginPath(); for (let x = -10; x <= w + 10; x += 8) g.lineTo(x, 70 + i * 14 + Math.sin(x * 0.055 + i) * 8); g.stroke() }
    text(g, 'MAKE WAVES', w / 2, 28, w * 0.8, 28, '#ffffff', 900)
  } },
  swimB: { w: 220, h: 130, draw: (g, w, h) => {
    fill(g, sweep(g, h, ['#1f5f9f', '#4fb0d0']), 0, 0, w, h)
    for (let i = 0; i < 6; i++) disc(g, `rgba(255,255,255,${0.1 + i * 0.05})`, 30 + i * 34, 86 - ((i * 23) % 40), 8 + i * 2)
    poly(g, '#f2c233', [40, 100, 130, 50, 182, 60, 120, 86, 76, 104])
    text(g, 'BREATHE. GLIDE. REPEAT.', w / 2, 24, w * 0.86, 20, '#ffffff', 900)
  } },
  swimRules: { w: 110, h: 150, draw: (g, w, h) => {
    fill(g, '#ffffff', 0, 0, w, h)
    fill(g, '#1f5f9f', 0, 0, w, 28)
    text(g, 'POOL RULES', w / 2, 15, w * 0.84, 15, '#ffffff')
    ;['Shower first', 'Walk, never run', 'Shallow: no diving', 'Keep to your lane', 'Dry off after'].forEach((t, i) => { disc(g, '#3f9fd0', 13, 45 + i * 21, 4); text(g, t, 24, 45 + i * 21, w - 32, 12, '#26333c', 600, 'left') })
  } },
  // One pierced panel against the day outside: rosettes of straps, and a shield hanging in the top of each.
  poolScreen: { w: 124, h: 200, draw: (g, w, h) => {
    fill(g, sweep(g, h, ['#ffffff', '#f7fafc', '#eef2ee', '#d3dcc8', '#c2cdb4']), 0, 0, w, h)
    const strap = '#57492f', cx = w / 2
    g.strokeStyle = strap
    g.lineJoin = 'round'
    for (const cy of [h * 0.02, h * 0.5, h * 0.98]) {
      for (const [r, lw, turn] of [[62, 6, 0], [36, 5, Math.PI / 6]] as const) {
        g.lineWidth = lw
        g.beginPath()
        for (let i = 0; i <= 12; i++) {
          const a = (i * Math.PI) / 6 + turn, k = i % 2 ? r * 0.62 : r
          g.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k)
        }
        g.stroke()
      }
      g.lineWidth = 5
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + Math.PI / 6
        g.beginPath()
        g.moveTo(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36)
        g.lineTo(cx + Math.cos(a) * 100, cy + Math.sin(a) * 100)
        g.stroke()
      }
    }
    poly(g, strap, [cx - 19, h * 0.17, cx + 19, h * 0.17, cx + 17, h * 0.25, cx, h * 0.31, cx - 17, h * 0.25])
    g.lineWidth = 7
    g.strokeRect(0, 0, w, h)
  } },
  score: { w: 200, h: 100, draw: (g, w, h) => {
    fill(g, '#14171b', 0, 0, w, h)
    text(g, 'HOME', w * 0.24, 18, 70, 15, '#ffffff', 600)
    text(g, 'GUEST', w * 0.76, 18, 70, 15, '#ffffff', 600)
    text(g, '18', w * 0.24, 60, 80, 54, '#ff5a3d')
    text(g, '16', w * 0.76, 60, 80, 54, '#ff5a3d')
    text(g, ':', w / 2, 56, 20, 40, '#ffd24a')
  } },
  carrom: { w: 128, h: 128, draw: (g, w, h) => {
    fill(g, '#4a2a18', 0, 0, w, h)
    fill(g, '#e6c28c', 8, 8, w - 16, h - 16)
    for (const [x, y] of [[14, 14], [114, 14], [14, 114], [114, 114]]) disc(g, '#1c1410', x, y, 7)
    g.strokeStyle = '#8a2a20'
    g.lineWidth = 1.6
    g.strokeRect(28, 28, 72, 72)
    g.strokeRect(24, 24, 80, 80)
    g.beginPath()
    g.arc(64, 64, 18, 0, 7)
    g.stroke()
    const r = rng(6)
    for (let i = 0; i < 13; i++) disc(g, i === 0 ? '#c22c2c' : i % 2 ? '#1f1a17' : '#f7efdd', 64 + (r() - 0.5) * 62, 64 + (r() - 0.5) * 62, 4)
  } },
  chess: { w: 96, h: 96, draw: (g, w, h) => {
    fill(g, '#5a3a22', 0, 0, w, h)
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) fill(g, (i + j) % 2 ? '#6b4327' : '#ecd9b4', 8 + i * 10, 8 + j * 10, 10, 10)
  } },
  quote: { w: 400, h: 90, draw: (g, w, h) => {
    g.clearRect(0, 0, w, h)
    text(g, 'PLAY IS PRACTICE', w / 2, 34, w * 0.9, 42, '#b3262e', 900)
    text(g, 'खेलो, सीखो, बढ़ो', w / 2, 72, w * 0.6, 24, '#3f4a54', 700)
  } },
  jersey: { w: 110, h: 120, draw: (g, w, h) => {
    fill(g, '#efe7d6', 0, 0, w, h)
    poly(g, '#7f1d2a', [30, 18, 44, 14, 55, 22, 66, 14, 80, 18, 100, 40, 88, 52, 80, 46, 80, 108, 30, 108, 30, 46, 22, 52, 10, 40])
    fill(g, '#e8b64c', 30, 58, 50, 7)
    text(g, 'ARENA', 55, 80, 44, 14, '#ffffff', 900)
  } },
  packs: { w: 256, h: 128, draw: (g, w, h) => {
    fill(g, '#3a2c20', 0, 0, w, h)
    const c = ['#d8362e', '#f2a33c', '#2f7fb5', '#4c9f62', '#8b4aa0', '#f4e04d', '#e06b8b', '#f5efe2'], r = rng(44)
    for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) {
      const x = 4 + i * 19.4, y = 4 + j * 42, k = c[Math.floor(r() * 8)]
      fill(g, k, x, y + 2, 17, 34)
      fill(g, 'rgba(255,255,255,.75)', x + 2, y + 9, 13, 8)
      disc(g, c[Math.floor(r() * 8)], x + 8.5, y + 25, 5)
      fill(g, '#8a8d90', 0, y + 38, 260, 3)
    }
  } },
  bottles: { w: 128, h: 200, draw: (g, w, h) => {
    fill(g, '#e4f0f2', 0, 0, w, h)
    const c = ['#e2582f', '#7a3a1c', '#f0b83c', '#4c9f62', '#5db3cf', '#f7f7f2'], r = rng(55)
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 8; i++) { const k = c[Math.floor(r() * 6)], x = 5 + i * 15.4, y = 8 + j * 48; fill(g, k, x, y + 9, 11, 30); fill(g, k, x + 3, y, 5, 10); fill(g, '#ffffff', x, y + 18, 11, 8) }
      fill(g, '#8f9aa0', 0, 47 + j * 48, w, 3)
    }
  } },

  // ---- dining
  todayMenu: { w: 300, h: 200, draw: (g, w, h) => {
    fill(g, '#23302b', 0, 0, w, h)
    g.strokeStyle = '#a97e49'
    g.lineWidth = 9
    g.strokeRect(4, 4, w - 8, h - 8)
    text(g, "TODAY'S THALI", w / 2, 30, w * 0.8, 26, '#ffe08a')
    text(g, 'a sample plate', w / 2, 52, w * 0.8, 13, '#a9c2b4', 500)
    ;['Dal tadka', 'Matar paneer', 'Jeera rice', 'Tawa roti'].forEach((t, i) => text(g, t, 26, 78 + i * 26, 130, 18, '#f3efe2', 600, 'left'))
    ;['Kachumber salad', 'Chaas', 'Gulab jamun', 'Second helpings'].forEach((t, i) => text(g, t, 158, 78 + i * 26, 128, 18, '#f3efe2', 600, 'left'))
  } },
  serve: sign(240, 44, ['SERVING COUNTER'], '#b3262e'),
  wash: sign(170, 44, ['HAND WASH'], '#2f7f86'),
  trays: sign(200, 44, ['RETURN PLATES HERE'], '#2f7f86'),
  kitchen: sign(170, 44, ['KITCHEN'], '#3f4a54'),
  waste: sign(200, 60, ['TAKE ALL YOU EAT', 'eat all you take'], '#3f7f5a'),
  tiles: { w: 256, h: 64, draw: (g, w, h) => {
    const c = ['#b8232c', '#e8e6e0', '#8f9296', '#2b2c2f', '#e8e6e0', '#b8232c', '#8f9296'], r = rng(9)
    for (let x = 0; x < w; x += 8) for (let y = 0; y < h; y += 32) fill(g, c[Math.floor(r() * 7)], x, y, 7.2, 31)
  } },
  dal: dish('#d9a02c', ['#e8b84a', '#c48a1c', '#a83a1c', '#4c7a35'], 1),
  paneer: dish('#b8431f', ['#cf5a28', '#f6ecd2', '#f6ecd2', '#5b9a42'], 2),
  rice: dish('#f6f2e6', ['#ffffff', '#e9e2cf', '#8a6a3a'], 3, 0.05),
  sabzi: dish('#6f8f33', ['#8fb045', '#e2b23b', '#d77a2c', '#4c6a24'], 4),
  salad: dish('#cfe0a4', ['#c8403a', '#8fc26a', '#f2efe0', '#e8892f'], 5),
  roti: dish('#e6c692', ['#dcb87e', '#b98a4a', '#f0d8ab'], 6, 0),
  chaas: dish('#f4f3ea', ['#ffffff', '#cfdcb8'], 7, 0.3),
  sweet: dish('#8a4a1c', ['#6b3410', '#a8622c', '#c98a4a'], 8, 0.35),
} satisfies Record<string, Art>

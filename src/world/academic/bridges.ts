/** Cream stone walkways with slate copings: three stacked bands between Blocks B and C, and the long one from A to B. */
import type { Batch } from '../../kit'
import { BASE, BRIDGES } from '../buildings'
import { CREAM, SLATE, downlight, onSide } from './parts'

/** Parapet height above the deck, and how far the stone runs below it. */
const RAIL = 1.1
const DROP = 0.72
const GUARD = 5
const T = 0.24

export function bridges(b: Batch) {
  for (const r of BRIDGES) {
    const alongX = r.x1 - r.x0 > r.z1 - r.z0, len = alongX ? r.x1 - r.x0 : r.z1 - r.z0, wide = alongX ? r.z1 - r.z0 : r.x1 - r.x0
    // Local frame: x across, z along.
    b.at([(r.x0 + r.x1) / 2, r.y, (r.z0 + r.z1) / 2], alongX ? Math.PI / 2 : 0, () => {
      b.box('granite', [0, -0.12, 0], [wide - T * 2, 0.24, len], { omit: 'xXyzZ', color: r.id === 'stone-bridge' ? '#b9c2ba' : '#cfd0cd' })
      b.box('plaster', [0, -DROP + 0.1, 0], [wide - T * 2, 0.2, len], { omit: 'xXYzZ', color: CREAM })
      b.collider([0, -DROP / 2, 0], [wide, DROP, len])
      for (const s of [-1, 1]) {
        const x = s * (wide / 2 - T / 2)
        b.box('stone', [x, (RAIL - DROP) / 2, 0], [T, RAIL + DROP, len], { color: CREAM, omit: 'zZ' })
        // Where people walk, the rail is solid well above its coping, so no jump on the deck carries anyone over.
        const solid = r.walkable ? GUARD : RAIL
        b.collider([x, solid / 2, 0], [T, solid, len])
        b.box('paint', [x, RAIL + 0.04, 0], [T + 0.12, 0.08, len], { color: r.id === 'stone-bridge' ? '#a3abad' : SLATE, omit: 'zZ' })
        b.box('paint', [x - s * (T / 2 + 0.01), 0.07, 0], [0.03, 0.14, len], { color: SLATE, omit: 'zZ' })
        if (!r.walkable || r.id === 'stone-bridge') continue
        const n = Math.floor(len / 3.2)
        for (let i = 0; i < n; i++) {
          const z = ((i + 0.5) / n - 0.5) * len, k = x - s * (T / 2 + 0.03)
          b.box('paint', [k, 0.78, z], [0.06, 0.22, 0.12], { color: '#1d1f22' })
          b.box('lampGlow', [k - s * 0.035, 0.76, z], [0.02, 0.1, 0.08])
        }
      }
    })
    if (r.id === 'stone-bridge') {
      deck(b, r)
      // Square cream leg at the Block B end.
      const x = r.x1 - 0.85, z = (r.z0 + r.z1) / 2
      b.box('stone', [x, (r.y - DROP) / 2, z], [1.3, r.y - DROP, 1.3], { color: CREAM, omit: 'yY', collide: true })
      for (const k of [-27.5, -22]) downlight(b, k, r.y - DROP, z, BASE - 0.13, 3)
    } else if (r.id === 'link-1') for (const z of [113.4, 120.1]) downlight(b, (r.x0 + r.x1) / 2, r.y - DROP, z, BASE - 0.13, 2.8)
  }
}

const ORANGE = '#e8862f'
/** Hopscotch courts from the Block B end: one square or two side by side, in metres from that end. */
const COURTS: number[] = [1, 2, 1, 2, 1]

/** What is painted on the long bridge's deck, and the iron fittings along the inner faces of its parapets. */
function deck(b: Batch, r: (typeof BRIDGES)[number]) {
  const z0 = r.z0 + T, z1 = r.z1 - T, cz = (r.z0 + r.z1) / 2, top = r.y + 0.004
  const mark = (x0: number, x1: number, a: number, c: number, color: string, up = 0) =>
    b.quad('line', [[x0, top + up, c], [x1, top + up, c], [x1, top + up, a], [x0, top + up, a]], { color })
  // Short orange dashes in rows along the way, every second row half a step on.
  const rows = 6, step = 1.15
  for (let k = 0; k < rows; k++) {
    const z = z0 + 0.35 + ((z1 - z0 - 0.7) * k) / (rows - 1)
    for (let x = r.x0 + 0.5 + (k % 2) * (step / 2); x + 0.5 < r.x1 - 0.2; x += step) mark(x, x + 0.5, z - 0.045, z + 0.045, ORANGE)
  }
  // Hopscotch in black and white dashes, with a ring in each square.
  const size = 0.82, from = r.x1 - 1.7
  const edge = (x0: number, x1: number, a: number, c: number) => {
    const long = x1 - x0 > c - a, n = 8
    for (let i = 0; i < n; i++) {
      const [u, v] = [i / n, (i + 1) / n], color = i % 2 ? '#1f2225' : '#f4f4f0'
      if (long) mark(x0 + (x1 - x0) * u, x0 + (x1 - x0) * v, a, c, color, 0.004)
      else mark(x0, x1, a + (c - a) * u, a + (c - a) * v, color, 0.004)
    }
  }
  COURTS.forEach((n, i) => {
    const x1 = from - i * size, x0 = x1 - size
    for (let k = 0; k < n; k++) {
      const a = cz - (n * size) / 2 + k * size, c = a + size, w = 0.055, mx = (x0 + x1) / 2, mz = (a + c) / 2
      edge(x0, x1, a - w / 2, a + w / 2)
      if (k === n - 1) edge(x0, x1, c - w / 2, c + w / 2)
      edge(x1 - w / 2, x1 + w / 2, a, c)
      if (i === COURTS.length - 1 || COURTS[i + 1] < n) edge(x0 - w / 2, x0 + w / 2, a, c)
      const R = 0.17, t = 0.022, seg = 12
      for (let q = 0; q < seg; q++) {
        const [g, h] = [(q / seg) * Math.PI * 2, ((q + 1) / seg) * Math.PI * 2]
        const at = (ang: number, rad: number): [number, number, number] => [mx + Math.cos(ang) * rad, top + 0.004, mz - Math.sin(ang) * rad]
        b.quad('line', [at(g, R - t), at(g, R + t), at(h, R + t), at(h, R - t)], { color: '#2a2d30' })
      }
    }
  })
  // Iron fittings: an upright with two short bars across it. And a square stone block closes each rail at Block B.
  for (const [side, at] of [['n', z1], ['s', z0]] as const) {
    const k = side === 'n' ? -1 : 1
    onSide(b, side, at, () => {
      for (let x = r.x0 + 1.5; x < r.x1 - 1.2; x += 2.5) {
        const iron = (up: number, w: number, h: number) => b.box('paint', [k * x, up, 0.02], [w, h, 0.05], { color: '#23262a', omit: 'z' })
        iron(r.y + 0.52, 0.05, 0.88)
        iron(r.y + 0.72, 0.2, 0.04)
        iron(r.y + 0.6, 0.2, 0.04)
        iron(r.y + 0.09, 0.13, 0.05)
      }
    })
    const z = at - k * 0.02
    b.box('stone', [r.x1 - 0.3, r.y + 0.56, z], [0.6, 1.12, 0.36], { color: CREAM, omit: 'yX', collide: true })
    b.box('paint', [r.x1 - 0.3, r.y + 1.16, z], [0.68, 0.09, 0.44], { color: '#a3abad', omit: 'X' })
  }
}

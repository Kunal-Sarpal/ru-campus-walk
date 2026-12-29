/** A 103: white desks with red tops on six low steps, grey chairs, a board to the north, windows to the west. */
import type { Batch } from '../../kit'
import type { P3 } from '../../types'
import type { InnerDoor, Passage } from '../../world/rooms'
import { roomById } from '../../world/rooms'
import type { SeatSpot } from './parts'
import { fill, line, type Draw } from './sheet'
import { FACE, INK, LINE, LOOK, Y, besideDoor, ceiling, floor, skirting, strip, wallX, wallZ, windowWall, type Space } from './space'

const F = Y(1), R = roomById('red-classroom')
const HIGH = 3.5, CREAM = '#fbf5e9', FLOOR = '#a4aba9', RED = '#d0303c', BODY = '#f3f2ee', GREY = '#83898e'
/** Six steps south from the front floor, one row of desks on each. */
export const TIERS = { z0: 138.8, rows: 6, pitch: 1.2, rise: 0.15 } as const
/** Desk blocks either side of the middle aisle: a three-seater and a two-seater in each row. */
const PLACE = 0.96, BLOCKS = [{ x0: -59.15, runs: [2, 3] }, { x0: -52.7, runs: [3, 2] }] as const

/** Visitor chair: grey shell on thin steel legs. `r` is the way the sitter faces. */
function chair(b: Batch, p: P3, r: number) {
  b.at(p, r, () => {
    b.box('plastic', [0, 0.45, 0], [0.44, 0.035, 0.42], { color: GREY })
    b.box('plastic', [0, 0.7, 0.225], [0.43, 0.3, 0.03], { color: GREY, rot: [0.16, 0, 0] })
    for (const k of [-1, 1]) {
      b.tube('chrome', [k * 0.2, 0, -0.2], [k * 0.2, 0.44, -0.17], 0.011, { seg: 4 })
      b.tube('chrome', [k * 0.2, 0, 0.24], [k * 0.2, 0.62, 0.2], 0.011, { seg: 4 })
    }
  })
}

/** Desk for `n`, sitters on its south side. */
function desk(b: Batch, x: number, y: number, z: number, n: number) {
  const w = n * PLACE - 0.06
  b.at([x + (n * PLACE) / 2, y, z], 0, () => {
    b.box('gloss', [0, 0.745, 0], [w, 0.034, 0.44], { color: RED })
    b.box('paint', [0, 0.715, 0], [w - 0.02, 0.026, 0.42], { color: BODY, omit: 'Y' })
    b.box('paint', [0, 0.5, -0.17], [w - 0.1, 0.4, 0.02], { color: BODY, omit: 'Y' })
    for (const k of [-1, 1]) {
      b.box('paint', [k * (w / 2 - 0.05), 0.36, 0], [0.045, 0.68, 0.3], { color: BODY, omit: 'yY' })
      b.box('gloss', [k * (w / 2 - 0.05), 0.02, 0], [0.06, 0.04, 0.42], { color: RED, omit: 'y' })
    }
    b.collider([0, 0.38, 0], [w, 0.76, 0.42])
  })
}

const board: Draw = (g, w, h) => {
  fill(g, w, h, '#fbfcfb')
  line(g, 'Why do good ideas fail?', w * 0.05, h * 0.16, h * 0.12, { align: 'left', weight: 500, color: '#2c4b79' })
  g.strokeStyle = '#33383d'
  g.lineWidth = h * 0.008
  g.beginPath()
  g.moveTo(w * 0.08, h * 0.32)
  g.lineTo(w * 0.08, h * 0.86)
  g.lineTo(w * 0.42, h * 0.86)
  g.stroke()
  g.strokeStyle = '#c3202f'
  g.lineWidth = h * 0.012
  g.beginPath()
  g.moveTo(w * 0.09, h * 0.8)
  g.bezierCurveTo(w * 0.2, h * 0.76, w * 0.22, h * 0.34, w * 0.27, h * 0.38)
  g.bezierCurveTo(w * 0.32, h * 0.44, w * 0.32, h * 0.76, w * 0.41, h * 0.8)
  g.stroke()
  line(g, 'users', w * 0.055, h * 0.29, h * 0.055, { align: 'left', weight: 400, color: '#33383d' })
  line(g, 'time', w * 0.4, h * 0.93, h * 0.055, { weight: 400, color: '#33383d' })
  ;['1  Too early', '2  Too fast', '3  Nobody asked', '4  Money ran out'].forEach((t, i) => line(g, t, w * 0.52, h * (0.38 + i * 0.145), h * 0.085, { align: 'left', weight: 400, color: i === 2 ? '#c3202f' : '#33383d' }))
}

/** Builds the room and the end of the corridor beside it, where the window is. */
export function lectureTheatre(s: Space, door: InnerDoor, hall: Passage): SeatSpot[] {
  const { b } = s, { x0, x1, z0, z1 } = R, top = F + HIGH, wx = x0 + LINE, seats: SeatSpot[] = [], { rows, pitch, rise } = TIERS, dz = door.p[2], half = door.width / 2
  floor(b, x0, x1, z0 - 0.1, TIERS.z0, F, 'granite', FLOOR)
  ceiling(s, x0, x1 + 0.1, z0, z1, top, { color: '#ffffff' })
  wallZ(b, z1 + 0.1, x0, x1, F, HIGH, { t: 0.2, color: CREAM })
  wallX(b, (x1 + hall.x0) / 2, hall.z0, hall.z1, F, HIGH, { t: hall.x0 - x1, color: '#fbf4e6', inner: CREAM, gaps: [{ at: dz, w: door.width, h: door.height }] })
  windowWall(s, 'w', z0, z1, F, HIGH, [{ at: 137.7, w: 2.3, sill: 1.05, h: 1.85, cols: 2 }, { at: 142.3, w: 2.3, sill: 1.35, h: 1.6, cols: 2 }], { color: CREAM })
  besideDoor(b, x1, F, dz + half, 'w', 's', '#5d646b')
  // Doorway floor, through the thickness of the wall.
  b.box('granite', [(x1 + hall.x0) / 2, F - 0.1, dz], [hall.x0 - x1 + 0.02, 0.2, door.width], { color: FLOOR, omit: 'yxXzZ', collide: true })

  for (let i = 0; i < rows; i++) {
    const a = TIERS.z0 + i * pitch, h = (i + 1) * rise, back = i === rows - 1 ? z1 : a + pitch, y = F + h
    b.box('granite', [(x0 + x1) / 2, F - 0.1 + h / 2, (a + back) / 2], [x1 - x0, h + 0.2, back - a], { color: FLOOR, collide: true, omit: 'yxXZ' })
    b.box('paint', [(x0 + x1) / 2, y + 0.001, a + 0.03], [x1 - x0, 0.004, 0.05], { color: '#565c60', omit: 'yxXzZ' })
    s.soft.strip([wx, F + h - rise + 0.012, a], [x1, F + h - rise + 0.012, a], [x1, F + h - rise + 0.012, a - 0.3], [wx, F + h - rise + 0.012, a - 0.3], 0.3, 0.7)
    for (const { x0: from, runs } of BLOCKS) {
      let x: number = from
      s.soft.patch(from + 2.4, y + 0.013, a + 0.62, 5.3, 1.1, 0.68, 0.35)
      for (const n of runs) {
        desk(b, x, y, a + 0.32, n)
        for (let k = 0; k < n; k++) {
          // Two or three chairs were left pushed out.
          const cx = x + (k + 0.5) * PLACE, cz = a + 0.82, turn = LOOK.n + ((((i * 7 + k * 3 + n) % 5) - 2) * 0.04)
          chair(b, [cx, y, cz], turn)
          seats.push({ p: [cx, y + 0.45, cz], r: LOOK.n, label: 'Sit at the red desk' })
        }
        x += n * PLACE
      }
    }
  }
  // Aisle lights on the ceiling follow the rows; fans between them.
  for (const z of [137, 139.8, 142.6, 145]) for (const x of [-57.4, -53.5, -49.6]) strip(b, [x, top - 0.043, z], 1.5, false, 0.12)
  for (const x of [-55.5, -51.5]) for (const z of [138.4, 143.8]) ventBox(b, [x, top, z])
  // One coat of paint over the core's back wall and the lobby's.
  b.box('plaster', [(x0 + x1) / 2, F + HIGH / 2, z0 + 0.006], [x1 - x0, HIGH, 0.012], { color: CREAM, omit: 'zxXyY' })
  // Board, its tray and the lamp of a projector above; a table and a lectern below.
  b.box('paint', [-54.6, F + 1.62, z0 + 0.02], [4.3, 1.4, 0.04], { color: '#c4c9cc', omit: 'z' })
  s.signs.sign([-54.6, F + 1.62, z0 + 0.044], FACE.s, 4.2, 1.3, board, 190)
  b.box('paint', [-54.6, F + 0.93, z0 + 0.08], [4.2, 0.03, 0.12], { color: '#b2b8bb' })
  for (const [k, c] of [[-0.4, '#c3202f'], [-0.2, '#2c4b79'], [0.05, '#1d1f22']] as const) b.box('paint', [-54.6 + k, F + 0.955, z0 + 0.09], [0.13, 0.02, 0.022], { color: c, omit: 'y' })
  b.box('plaster', [-54.6, top - 0.09, z0 + 0.16], [3.2, 0.16, 0.16], { color: '#f8f8f6', omit: 'Y' })
  b.box('gloss', [-56.6, F + 0.745, 136.9], [1.5, 0.034, 0.6], { color: RED })
  b.box('paint', [-56.6, F + 0.46, 137.12], [1.4, 0.5, 0.02], { color: BODY })
  for (const k of [-1, 1]) b.box('paint', [-56.6 + k * 0.68, F + 0.365, 136.9], [0.045, 0.73, 0.5], { color: BODY, omit: 'yY' })
  b.collider([-56.6, F + 0.38, 136.9], [1.5, 0.76, 0.6])
  b.box('paint', [-51.2, F + 0.55, 136.4], [0.6, 1.1, 0.45], { color: BODY, collide: true, omit: 'y' })
  b.box('gloss', [-51.2, F + 1.13, 136.4], [0.66, 0.035, 0.52], { color: RED, rot: [-0.16, 0, 0] })
  s.soft.patch(-56.6, F + 0.013, 136.9, 2.3, 1.4, 0.55, 0.5)
  s.soft.patch(-51.2, F + 0.013, 136.4, 1.3, 1.1, 0.55, 0.45)
  skirting(b, wx, x1, z0, TIERS.z0, F, [['e', dz - half, dz + half], ['s', wx, x1]], '#5a5f63', 0.12)
  s.soft.room(wx, x1, z0, z1, F + 0.001, top, { floor: 0.8 })

  // The corridor ends in a window.
  const [hx0, hx1, end] = [hall.x0, hall.x1, hall.z1], w = 1.9, sill = 0.85, wh = 1.75, c = (hx0 + hx1) / 2
  wallZ(b, end + 0.1, hx0 - 0.1, hx1 + 0.15, F, 2.9, { t: 0.2, color: '#fbf4e6', collide: false, gaps: [{ at: c, w, h: wh, sill, fill: 'open' }] })
  b.collider([c, F + 1.45, end + 0.1], [hx1 - hx0 + 0.25, 2.9, 0.2])
  s.view.pane([c - w / 2, F + sill, end + 0.15], [c + w / 2, F + sill, end + 0.15], [c + w / 2, F + sill + wh, end + 0.15], [c - w / 2, F + sill + wh, end + 0.15])
  for (const k of [-1, 0, 1]) b.box('paint', [c + k * (w / 2 - 0.03), F + sill + wh / 2, end + 0.1], [0.06, wh, 0.06], { color: INK, omit: 'yY' })
  for (const y of [0.03, 1.2, wh - 0.03]) b.box('paint', [c, F + sill + y, end + 0.1], [w, 0.06, 0.06], { color: INK, omit: 'xX' })
  s.soft.patch(c, F + 0.0145, end - 1.2, 2.3, 2.6, [1.4, 1.38, 1.3], 0.9, 'day')
  return seats
}

/** Ceiling cassette: a square grille with four slots. */
function ventBox(b: Batch, [x, y, z]: P3) {
  b.box('paint', [x, y - 0.02, z], [0.84, 0.04, 0.84], { color: '#eceded', omit: 'Y' })
  b.box('paint', [x, y - 0.043, z], [0.44, 0.006, 0.44], { color: '#c6cacc', omit: 'Y' })
  for (const k of [-1, 1]) {
    b.box('paint', [x + k * 0.33, y - 0.042, z], [0.06, 0.004, 0.56], { color: '#43484c', omit: 'Y' })
    b.box('paint', [x, y - 0.042, z + k * 0.33], [0.56, 0.004, 0.06], { color: '#43484c', omit: 'Y' })
  }
}

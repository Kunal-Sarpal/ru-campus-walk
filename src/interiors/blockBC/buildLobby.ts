/**
 * Block B's ground floor lobby: tall windows to the north, the red-barred stair in the middle, timber doors to the
 * auditorium in the south and the lift on a mustard wall in the east. The parts are from video, their order is inferred.
 */
import { putProp, slab, wall, type Batch } from '../../kit'
import { BLOCK_B } from '../../world/buildings'
import { INNER_DOORS, ROOMS } from '../../world/rooms'
import type { P3 } from '../../types'
import { decal, text, type Atlas, type Cells } from './atlas'
import { WELL, buildRedStair } from './redStair'
import { potted, timberLeaf } from './furniture'
import { C, SLAB, Y, lining, onWall, skirting } from './shared'
import { CEILING } from './sizes'

const room = ROOMS.find((r) => r.id === 'b-lobby')!, Y0 = Y[0], TOP = CEILING[0]
export const LOBBY = { x0: room.x0, x1: room.x1, z0: room.z0, z1: room.z1, top: TOP }
const door = INNER_DOORS.find((d) => d.id === 'auditorium-north')!
/** The doorway in use, and a second pair that stays shut. */
const SHUT = door.p[0] + 3.5

const poster = (title: string, line: string, ground: string, ink: string) => [200, 280, (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  g.fillStyle = ink
  g.globalAlpha = 0.9
  for (let i = 0; i < 5; i++) {
    g.beginPath()
    g.moveTo(w * 0.1, h * (0.2 + i * 0.09))
    g.lineTo(w * 0.9, h * (0.14 + i * 0.09))
    g.lineTo(w * (0.9 - i * 0.12), h * (0.19 + i * 0.09))
    g.closePath()
    g.fill()
  }
  g.globalAlpha = 1
  g.translate(0, h * 0.68)
  text([title, line], { color: ink, sizes: [1, 0.5] })(g, w, h * 0.28)
}] as const

export const lobbyCells: Cells = {
  way: [760, 260, (g, w, h) => {
    text(['Rishihood Way of Learning'], { color: C.red, align: 'left', pad: 0.02 })(g, w, h * 0.36)
    g.translate(0, h * 0.4)
    text(['Context Before Content', 'Experience Before Explanation', 'Heritage Before Horizon'], { color: '#2a2c30', align: 'left', sizes: [1, 1, 1], weight: 600, pad: 0.03 })(g, w * 0.8, h * 0.58)
  }],
  board: [300, 420, (g, w, h) => {
    g.fillStyle = '#8c1c2c'
    g.fillRect(-6, -6, w + 12, h + 12)
    text(['BLOCK B'], { color: '#ffffff', align: 'left', weight: 800, pad: 0.16 })(g, w, h * 0.2)
    g.fillStyle = 'rgba(255,255,255,.55)'
    g.fillRect(w * 0.07, h * 0.21, w * 0.86, 3)
    const rows = [['3', 'Library, upper floor'], ['2', 'Ashok Goel Library'], ['1', 'Closed'], ['0', 'Main Auditorium']]
    rows.forEach(([n, name], i) => {
      g.save()
      g.translate(0, h * (0.27 + i * 0.17))
      text([n], { color: '#ffffff', weight: 800, pad: 0.05 })(g, w * 0.22, h * 0.13)
      g.translate(w * 0.24, 0)
      text([name], { color: '#ffffff', align: 'left', weight: 600, pad: 0.05 })(g, w * 0.72, h * 0.13)
      g.restore()
    })
  }],
  push: [150, 56, text(['PUSH'], { color: '#ffffff', background: '#b3202e', weight: 800 })],
  main: [300, 56, text(['MAIN AUDITORIUM'], { color: '#ffffff', background: '#b3202e' })],
  closed: [420, 90, text(['Level 1 is closed to visitors'], { color: '#ffffff', background: '#4b4f54', weight: 600 })],
  drama: poster('DAMRU', 'campus fest', '#b8202e', '#ffe2b0'),
  music: poster('Open mic', 'every month', '#27304a', '#f0b45a'),
  talk: poster('Big ideas', 'evening talks', '#e8dcc2', '#7a2a26'),
}

export function buildLobby(b: Batch, art: Batch, atlas: Atlas) {
  const { x0, x1, z0, z1 } = LOBBY, h = TOP - Y0
  const at = (id: string) => BLOCK_B.doors.find((d) => d.id === id)!, front = at('b-auditorium'), side = at('b-passage')
  const glass = BLOCK_B.glazing.find((g) => g.side === 'n' && g.y0 < 2)!
  slab(b, { x: [x0, x1 + 0.1], z: [z0, z1 + 0.2], y: Y0, thickness: 0.3, material: 'marble' })
  // Thin dark lines let into the stone.
  for (const [x, z, long] of [[-6.6, 124.7, 1], [-2.4, 125.4, 1], [1.8, 126.4, 1], [4.4, 129.4, 0], [7.6, 126, 1], [9.9, 128.6, 0], [3, 131, 1], [7.4, 130.6, 1], [-4, 130.4, 1], [-8.9, 128.6, 0]] as const) {
    b.box('granite', [x, Y0 + 0.002, z], long ? [1.1, 0.006, 0.08] : [0.08, 0.006, 1.1], { color: '#3a2c26', omit: 'yxXzZ' })
  }
  buildRedStair(b, art, atlas)

  // Outer walls, lined; the shell's tall clear windows show through on the north side.
  lining(b, {
    from: [x1, z0 + 0.025], to: [x0, z0 + 0.025], y: Y0, height: h, color: C.white,
    openings: [{ at: x1 - front.p[0], width: front.width + 0.1, height: front.height + 0.05 }, { at: x1 - (glass.from + glass.to) / 2, width: glass.to - glass.from, height: glass.y1 - glass.y0, sill: glass.y0 - Y0 }],
  })
  lining(b, { from: [x0 + 0.025, z0], to: [x0 + 0.025, z1], y: Y0, height: h, color: C.white, openings: [{ at: side.p[2] - z0, width: side.width + 0.1, height: side.height + 0.05 }] })
  onWall(b, [x0, z0 + 0.05], [x1, z0 + 0.05], Y0, (n) => {
    skirting(b, 0, front.p[0] - front.width / 2 - x0 - 0.06, '#c9bda6')
    skirting(b, front.p[0] + front.width / 2 - x0 + 0.06, n, '#c9bda6')
  })

  // The wall to the hall, two storeys high, because the hall behind it is.
  wall(b, {
    from: [x0, z1 + 0.1], to: [x1, z1 + 0.1], y: Y0, height: Y[2] - SLAB - Y0, thickness: 0.2, material: 'plaster', color: C.white,
    openings: [{ at: door.p[0] - x0, width: door.width, height: door.height, fill: 'open' }],
  })
  onWall(b, [x1, z1], [x0, z1], Y0, (n) => {
    const u = (x: number) => x1 - x
    skirting(b, 0, u(SHUT) - 1.05, '#c9bda6')
    skirting(b, u(door.p[0]) + 1.05, n, '#c9bda6')
    for (const x of [door.p[0], SHUT]) {
      for (const s of [-1, 1]) b.box('timber', [u(x) + s * (door.width / 2 + 0.07), door.height / 2 + 0.07, 0.04], [0.14, door.height + 0.14, 0.1], { color: '#8a5f3d', omit: 'zy' })
      b.box('timber', [u(x), door.height + 0.07, 0.04], [door.width, 0.14, 0.1], { color: '#8a5f3d', omit: 'zxX' })
    }
  })
  const w = door.width / 2 - 0.01, H = door.height
  // The pair in use stands open into the lobby; the other is shut.
  timberLeaf(b, [door.p[0] - door.width / 2 + 0.03, Y0, z1 - 0.06], Math.PI / 2 + 0.24, w, H)
  timberLeaf(b, [door.p[0] + door.width / 2 - 0.03, Y0, z1 - 0.06], Math.PI / 2 - 0.24, w, H)
  timberLeaf(b, [SHUT - door.width / 2, Y0, z1 - 0.03], 0, w, H, false)
  timberLeaf(b, [SHUT + door.width / 2, Y0, z1 - 0.03], Math.PI, w, H, false)
  for (const s of [-1, 1]) decal(art, atlas, 'push', [SHUT + s * 0.45, Y0 + 1.86, z1 - 0.062], Math.PI, 0.26, 0.097)
  decal(art, atlas, 'main', [door.p[0], Y0 + H + 0.3, z1 - 0.012], Math.PI, 1.1, 0.205)
  decal(art, atlas, 'main', [SHUT, Y0 + H + 0.3, z1 - 0.012], Math.PI, 1.1, 0.205)

  // Words and pictures on the white walls.
  decal(art, atlas, 'way', [2.45, Y0 + 2.05, z1 - 0.012], Math.PI, 3, 1.026)
  b.box('paint', [11.05, Y0 + 1.55, z1 - 0.02], [1.02, 1.42, 0.04], { color: '#5e1420', omit: 'Z' })
  decal(art, atlas, 'board', [11.05, Y0 + 1.55, z1 - 0.045], Math.PI, 0.98, 1.37)
  for (const [i, name] of (['drama', 'music', 'talk'] as const).entries()) {
    const x = -7.4 + i * 1.3
    b.box('paint', [x, Y0 + 1.6, z1 - 0.02], [0.92, 1.26, 0.04], { color: C.dark, omit: 'Z' })
    decal(art, atlas, name, [x, Y0 + 1.6, z1 - 0.045], Math.PI, 0.84, 1.18)
  }

  // Mustard round the way to the lift.
  onWall(b, [x1 - 0.004, z0], [x1 - 0.004, z1], Y0, (n) => {
    b.quad('paint', [[127.2 - z0, 0, 0.004], [n, 0, 0.004], [n, h, 0.004], [127.2 - z0, h, 0.004]], { color: '#d9a02e' })
    skirting(b, 127.2 - z0, n, '#c9bda6')
  })

  // Lights: long tubes over the walk, square ones over the seats.
  for (const x of [-7, -3, 1, 5, 9]) putProp(b, 'tubeLight', [x, TOP, 124.9])
  for (const x of [2.6, 6, 9.4]) for (const z of [128, 130.6]) putProp(b, 'panelLight', [x, TOP, z])
  for (const x of [-7.4, -3.4]) putProp(b, 'panelLight', [x, TOP, 130.4])

  // Places to wait behind the stair, and plants along the windows.
  putProp(b, 'sofa', [-6.1, Y0, 131.45], 0, { color: '#c9bda6' })
  putProp(b, 'tubChair', [-8.6, Y0, 130.4], -Math.PI / 2, { color: '#b8202e' })
  putProp(b, 'tubChair', [-3.4, Y0, 131.2], 0.5, { color: '#b8202e' })
  for (const [i, x] of [-1.7, 2.4, 6.6, 10.9].entries()) potted(b, [x, Y0, z0 + 0.42], i * 2.1)
  for (const [i, p] of ([[-9.2, Y0, 131.6], [-0.4, Y0, 131.6], [0.9, Y0, WELL.z0 + 0.6], [7.25, Y0, 131.6]] as P3[]).entries()) potted(b, p, i * 1.7)
}

/** Places to sit in the lobby: floor point, and where the sitter faces. */
export const LOBBY_SEATS: { p: P3; h: number }[] = [
  { p: [-6.6, Y0, 131.4], h: 0 }, { p: [-5.6, Y0, 131.4], h: 0 }, { p: [-8.6, Y0, 130.4], h: -Math.PI / 2 }, { p: [-3.4, Y0, 131.2], h: 0.5 },
  { p: [WELL.x1 - 1.8, Y0, WELL.mid - 0.42], h: 0 }, { p: [WELL.x1 - 0.95, Y0, WELL.mid - 0.42], h: 0 },
]

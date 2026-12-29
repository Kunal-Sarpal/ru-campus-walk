import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { BANNER, FLOOR_BOARD, MENU } from './chai'

/** Three drawn panels on one texture and one draw call: the Chai Adda banner, its menu and the arena's floor board. */
const SIZE = 1024
const REGION = { banner: [0, 0, 1024, 414], menu: [0, 424, 270, 596], board: [290, 424, 396, 596] } as const
const FONT = '"Segoe UI", "Helvetica Neue", "Noto Sans Devanagari", "Kohinoor Devanagari", Arial, sans-serif'

type Ctx = CanvasRenderingContext2D
function text(g: Ctx, s: string, x: number, y: number, px: number, color: string, maxWidth: number, weight = 700) {
  g.font = `${weight} ${px}px ${FONT}`
  g.fillStyle = color
  g.fillText(s, x, y, maxWidth)
}

function drawBanner(g: Ctx, w: number, h: number) {
  const bg = g.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#2b1a12')
  bg.addColorStop(0.5, '#15110f')
  bg.addColorStop(1, '#36210f')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  // Soft street lights out of focus.
  for (let i = 0; i < 26; i++) {
    const x = ((i * 397) % w), y = ((i * 211) % h) * 0.8, r = 14 + ((i * 37) % 30)
    const glow = g.createRadialGradient(x, y, 0, x, y, r)
    glow.addColorStop(0, i % 3 ? 'rgba(255,176,82,0.28)' : 'rgba(255,226,170,0.2)')
    glow.addColorStop(1, 'rgba(255,170,80,0)')
    g.fillStyle = glow
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  // Yellow kettle.
  g.save()
  g.translate(188, 236)
  g.lineCap = 'round'
  g.strokeStyle = '#f0b429'
  g.lineWidth = 16
  g.beginPath()
  g.arc(0, -52, 74, Math.PI * 1.08, Math.PI * 1.92)
  g.stroke()
  g.lineWidth = 26
  g.beginPath()
  g.moveTo(74, 24)
  g.quadraticCurveTo(116, 10, 132, -46)
  g.stroke()
  g.fillStyle = '#f5bd31'
  g.beginPath()
  g.moveTo(-66, -46)
  g.lineTo(66, -46)
  g.quadraticCurveTo(104, 40, 80, 92)
  g.lineTo(-80, 92)
  g.quadraticCurveTo(-104, 40, -66, -46)
  g.fill()
  g.fillStyle = '#d99a17'
  g.fillRect(-72, -58, 144, 15)
  g.beginPath()
  g.arc(0, -68, 13, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = 'rgba(255,255,255,0.55)'
  g.lineWidth = 7
  for (const k of [0, 1]) {
    g.beginPath()
    g.moveTo(140 + k * 22, -74)
    g.bezierCurveTo(122 + k * 22, -98, 164 + k * 22, -112, 142 + k * 22, -142)
    g.stroke()
  }
  g.restore()
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  text(g, 'चाय', 372, 178, 214, '#fbf8f1', 330)
  text(g, 'ADDA', 640, 286, 138, '#f4cf62', 350, 800)
}

function drawMenu(g: Ctx, w: number, h: number) {
  g.fillStyle = '#c01f2c'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#a31723'
  g.fillRect(0, 0, w, 92)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  text(g, 'MENU', w / 2, 48, 54, '#fff4dc', w - 30, 800)
  ;['Chai', 'Parathas', 'Momos', 'Snacks'].forEach((s, i) => {
    const y = 158 + i * 112
    text(g, s, w / 2, y, 40, '#ffffff', w - 40)
    g.fillStyle = 'rgba(255,240,215,0.5)'
    g.fillRect(40, y + 38, w - 80, 2)
    // A small picture dot, as on printed canteen boards.
    g.fillStyle = ['#d9a25a', '#e8b84c', '#f3e7cf', '#c9732e'][i]
    g.beginPath()
    g.ellipse(w / 2, y + 62, 26, 11, 0, 0, Math.PI * 2)
    g.fill()
  })
}

function drawBoard(g: Ctx, w: number, h: number) {
  g.fillStyle = '#bd2130'
  g.fillRect(0, 0, w, h)
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  let y = 40
  for (const [head, ...rows] of [
    ['GROUND FLOOR', 'Health & Wellness Centre', 'Sports Office', 'Swimming Pool', 'Saloon', 'Tuck Shop', 'Cafeteria'],
    ['FIRST FLOOR', 'Multi Purpose Hall', 'Indoor Badminton Court', 'Indoor Basketball Court', 'Gymnasium', 'Learners Lounge', 'Squash Court'],
  ]) {
    text(g, head, 28, y, 34, '#ffffff', w - 50, 800)
    g.fillStyle = 'rgba(255,255,255,0.6)'
    g.fillRect(28, y + 22, w - 56, 2)
    y += 48
    for (const r of rows) {
      text(g, r, 28, y, 24, '#ffeeea', w - 50, 500)
      y += 34.5
    }
    y += 24
  }
}

function makeTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = SIZE
  const g = c.getContext('2d')!
  for (const [key, draw] of [['banner', drawBanner], ['menu', drawMenu], ['board', drawBoard]] as const) {
    const [x, y, w, h] = REGION[key]
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    g.translate(x, y)
    draw(g, w, h)
    g.restore()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** One geometry for the three panels, in world metres. */
function makePanels() {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = []
  for (const [key, o] of [['banner', BANNER], ['menu', MENU], ['board', FLOOR_BOARD]] as const) {
    const [rx, ry, rw, rh] = REGION[key], base = pos.length / 3, cos = Math.cos(o.ry), sin = Math.sin(o.ry)
    for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      pos.push(o.p[0] + (cos * a * o.w) / 2, o.p[1] + (c * o.h) / 2, o.p[2] - (sin * a * o.w) / 2)
      nor.push(sin, 0, cos)
      uv.push((rx + ((a + 1) / 2) * rw) / SIZE, 1 - (ry + ((1 - c) / 2) * rh) / SIZE)
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeBoundingSphere()
  return g
}

export function Signs() {
  const { geometry, material } = useMemo(() => {
    const map = makeTexture()
    return { geometry: makePanels(), material: new THREE.MeshStandardMaterial({ map, roughness: 0.55, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.22 }) }
  }, [])
  useEffect(() => () => {
    geometry.dispose()
    material.map?.dispose()
    material.dispose()
  }, [geometry, material])
  return <mesh geometry={geometry} material={material} matrixAutoUpdate={false} />
}

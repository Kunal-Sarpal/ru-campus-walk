import { useEffect, useRef } from 'react'
import { playerPose } from '../../player'
import { buildingAt, levelAt } from '../data/places'
import { guide } from '../session'
import { VIEW, drawCampus, drawRooms } from './mapArt'

const SCALE = 3
let sheet: HTMLCanvasElement | null = null
/** The whole campus, drawn once and reused by both maps. */
export function campusSheet() {
  if (sheet) return sheet
  sheet = document.createElement('canvas')
  sheet.width = (VIEW.x1 - VIEW.x0) * SCALE
  sheet.height = (VIEW.z1 - VIEW.z0) * SCALE
  drawCampus(sheet.getContext('2d')!, SCALE, true)
  return sheet
}

/** Turns with the view, so ahead is always up. */
export function MiniMap({ size }: { size: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!, dpr = Math.min(2, devicePixelRatio || 1), art = campusSheet()
    c.width = c.height = size * dpr
    let raf = 0, last = 0, zoom = 1.25
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (now - last < 50) return
      last = now
      const { x, y, z } = playerPose.position, r = size / 2, b = buildingAt(x, y, z), want = b ? 2.6 : 1.25
      zoom += (want - zoom) * 0.12
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.fillStyle = '#e4dcc6'
      g.fillRect(0, 0, size, size)
      g.translate(r, r + 6)
      g.rotate(playerPose.cameraYaw)
      g.scale(zoom, zoom)
      g.translate(-x, -z)
      g.drawImage(art, VIEW.x0, VIEW.z0, VIEW.x1 - VIEW.x0, VIEW.z1 - VIEW.z0)
      if (b) drawRooms(g, b.id, levelAt(b, y))

      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      const turn = playerPose.cameraYaw, cos = Math.cos(turn), sin = Math.sin(turn)
      if (guide.active) {
        const dx = (guide.x - x) * zoom, dz = (guide.z - z) * zoom, px = dx * cos - dz * sin, py = dx * sin + dz * cos, far = Math.max(Math.abs(px) / (r - 12), Math.abs(py) / (r - 14), 1)
        g.fillStyle = '#c3202f'
        g.strokeStyle = '#fff'
        g.lineWidth = 2.5
        g.beginPath(); g.arc(r + px / far, r + 6 + py / far, 6.5, 0, 7); g.stroke(); g.fill()
      }
      // North, riding the edge.
      const nx = r + Math.sin(turn) * (r - 11), ny = r - Math.cos(turn) * (r - 11)
      g.fillStyle = '#f5f0e8'
      g.beginPath(); g.arc(nx, ny, 8, 0, 7); g.fill()
      g.fillStyle = '#1c1815'
      g.font = '700 10px system-ui, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('N', nx, ny + 0.5)
      // The visitor.
      g.translate(r, r + 6)
      g.rotate(turn - playerPose.heading)
      g.fillStyle = '#1c1815'
      g.strokeStyle = '#fff'
      g.lineWidth = 2
      g.beginPath(); g.moveTo(0, -8.5); g.lineTo(6.5, 7); g.lineTo(0, 3.6); g.lineTo(-6.5, 7); g.closePath(); g.stroke(); g.fill()
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [size])
  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden="true" />
}

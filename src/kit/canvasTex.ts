import * as THREE from 'three'
import { useGame } from '../state/store'

/**
 * Resolution scale for static 2D canvas textures/atlases based on quality tier.
 * Halving 2048+ atlases on medium/low cuts GPU VRAM and 2D canvas RAM by 4x without changing UV coordinates.
 */
export function canvasScale(maxDim: number): number {
  const q = useGame.getState().quality
  if (q === 'high') return 1
  if (q === 'low') return maxDim >= 512 ? 0.5 : 1
  return maxDim >= 1536 ? 0.5 : 1
}

/**
 * Frees the 2D canvas pixel backing store from CPU RAM right after WebGL uploads the texture.
 * Stores the real GPU dimensions on `userData.gpuSize` for diagnostics.
 */
export function releaseCanvasAfterUpload(t: THREE.CanvasTexture, c: HTMLCanvasElement, w = c.width, h = c.height): THREE.CanvasTexture {
  t.userData.gpuSize = [w, h]
  const prev = t.onUpdate
  t.onUpdate = (tex) => {
    prev?.(tex)
    t.onUpdate = null
    c.width = 0
    c.height = 0
  }
  return t
}

export interface CanvasTextureOpts {
  anisotropy?: number
  srgb?: boolean
  wrapS?: THREE.Wrapping
  wrapT?: THREE.Wrapping
  repeat?: number | readonly [number, number]
  maxScale?: number
}

/**
 * Creates a static CanvasTexture painted in logical `(w, h)` coordinates, scaled by quality tier,
 * and releases its CPU 2D canvas backing store immediately after GPU upload.
 */
export function makeCanvasTexture(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, scale: number, canvas: HTMLCanvasElement) => void,
  opts: CanvasTextureOpts = {},
): THREE.CanvasTexture {
  const scale = Math.min(opts.maxScale ?? 1, canvasScale(Math.max(w, h)))
  const pw = Math.max(32, Math.round(w * scale))
  const ph = Math.max(32, Math.round(h * scale))
  const c = document.createElement('canvas')
  c.width = pw
  c.height = ph
  const g = c.getContext('2d')!
  if (scale !== 1) g.scale(scale, scale)
  draw(g, scale, c)
  const t = new THREE.CanvasTexture(c)
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace
  const q = useGame.getState().quality
  const maxAniso = q === 'low' ? 1 : q === 'medium' ? 4 : 8
  t.anisotropy = Math.min(opts.anisotropy ?? 8, maxAniso)
  if (opts.wrapS !== undefined) t.wrapS = opts.wrapS
  if (opts.wrapT !== undefined) t.wrapT = opts.wrapT
  if (opts.repeat !== undefined) {
    if (typeof opts.repeat === 'number') t.repeat.setScalar(opts.repeat)
    else t.repeat.set(opts.repeat[0], opts.repeat[1])
  }
  return releaseCanvasAfterUpload(t, c, pw, ph)
}

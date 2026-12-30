import { drawSurface, halveSurface, type SurfaceName } from './textures'

/** Draws one surface at a time and hands its pixels over without copying them. */
self.onmessage = ({ data }: MessageEvent<SurfaceName | { name: SurfaceName; half: boolean }>) => {
  const name = typeof data === 'string' ? data : data.name
  const half = typeof data === 'string' ? false : data.half
  const raw = drawSurface(name)
  const s = half ? halveSurface(raw) : raw
  const buffers = new Set([s.map, s.normalMap].flatMap((r) => (r ? [r.data, ...(r.mips ?? [])] : [])).map((a) => a.buffer as ArrayBuffer))
  ;(self as unknown as Worker).postMessage({ name, s }, [...buffers])
}

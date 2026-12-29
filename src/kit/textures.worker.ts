import { drawSurface, type Raster, type SurfaceName } from './textures'

/** Halves a raster cleanly with a 2x2 box filter, cutting GPU + CPU texture memory by 4x on low-RAM devices. */
function halve(r: Raster): Raster {
  if (r.w < 512 && r.h < 512) return r
  if (r.mips && r.mips.length > 1) {
    return { ...r, w: r.w >> 1, h: r.h >> 1, data: r.mips[1], mips: r.mips.slice(1) }
  }
  const nw = r.w >> 1, nh = r.h >> 1, src = r.data, out = new Uint8Array(nw * nh * 4)
  for (let y = 0; y < nh; y++) {
    const sy = y * 2, r0 = sy * r.w, r1 = (sy + 1) * r.w
    for (let x = 0; x < nw; x++) {
      const sx = x * 2
      const i00 = (r0 + sx) * 4, i10 = (r0 + sx + 1) * 4, i01 = (r1 + sx) * 4, i11 = (r1 + sx + 1) * 4
      const o = (y * nw + x) * 4
      for (let c = 0; c < 4; c++) out[o + c] = (src[i00 + c] + src[i10 + c] + src[i01 + c] + src[i11 + c] + 2) >> 2
    }
  }
  return { ...r, w: nw, h: nh, data: out }
}

/** Draws one surface at a time and hands its pixels over without copying them. */
self.onmessage = ({ data }: MessageEvent<SurfaceName | { name: SurfaceName; half: boolean }>) => {
  const name = typeof data === 'string' ? data : data.name
  const half = typeof data === 'string' ? false : data.half
  const raw = drawSurface(name)
  const s = half ? { map: halve(raw.map), normalMap: raw.normalMap ? halve(raw.normalMap) : undefined } : raw
  const buffers = new Set([s.map, s.normalMap].flatMap((r) => (r ? [r.data, ...(r.mips ?? [])] : [])).map((a) => a.buffer as ArrayBuffer))
  ;(self as unknown as Worker).postMessage({ name, s }, [...buffers])
}

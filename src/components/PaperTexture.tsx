import { useEffect, useState } from 'react'

/**
 * Crumpled-paper lighting overlay.
 *
 * The look comes from an SVG filter (feTurbulence + feDiffuseLighting), but a
 * live filter is far too expensive to keep on screen: the browser re-runs it
 * whenever anything nearby repaints. So the filter is rendered ONCE into a
 * tileable bitmap and every sheet of paper just shows that image.
 *
 * The original multiply / screen blends are baked into the pixels:
 *   multiply by gray T  ==  black at alpha (1 - T)
 *   screen   with gray T ==  white at alpha T
 * so no mix-blend-mode is needed either.
 */

const TILE_W = 1920
const TILE_H = 1080

const cache = new Map<string, Promise<string | null>>()

function filterSvg(dark: boolean) {
  const matrix = dark
    ? '0.16 0 0 0 -0.1  0.16 0 0 0 -0.1  0.16 0 0 0 -0.1  0 0 0 0 1'
    : '0.95 0 0 0 0.16  0.95 0 0 0 0.16  0.95 0 0 0 0.16  0 0 0 0 1'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${TILE_H}">
  <filter id="f" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.0028 0.0042" numOctaves="5" seed="7" stitchTiles="stitch" result="noise"/>
    <feDiffuseLighting in="noise" surfaceScale="${dark ? 3 : 7}" diffuseConstant="1.05" lighting-color="#fff">
      <feDistantLight azimuth="225" elevation="52"/>
    </feDiffuseLighting>
    <feColorMatrix type="matrix" values="${matrix}"/>
  </filter>
  <rect width="100%" height="100%" filter="url(#f)"/>
</svg>`
}

async function bake(dark: boolean, opacity: number): Promise<string | null> {
  // let the first frame paint before doing the one-off heavy work
  await new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 500 }) : setTimeout(r, 50)))
  try {
    const img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(filterSvg(dark))
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = TILE_W
    canvas.height = TILE_H
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(img, 0, 0)
    const data = ctx.getImageData(0, 0, TILE_W, TILE_H)
    const px = data.data
    const ink = dark ? 255 : 0
    for (let i = 0; i < px.length; i += 4) {
      const t = px[i] / 255
      px[i] = px[i + 1] = px[i + 2] = ink
      px[i + 3] = Math.round((dark ? t : 1 - t) * opacity * 255)
    }
    ctx.putImageData(data, 0, 0)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
    return blob ? URL.createObjectURL(blob) : null
  } catch (err) {
    console.warn('[PaperTexture] could not bake texture', err)
    return null
  }
}

function getTexture(dark: boolean, opacity: number) {
  const key = `${dark ? 'd' : 'l'}:${opacity}`
  let p = cache.get(key)
  if (!p) {
    p = bake(dark, opacity)
    cache.set(key, p)
  }
  return p
}

export function PaperTexture({
  seed = 3,
  opacity = 0.75,
  dark = false,
  scale = 1,
  className = '',
}: {
  /** Only shifts the tile so different sheets don't line up. */
  seed?: number
  opacity?: number
  dark?: boolean
  /** Design-px → CSS-px factor, for use outside a <Stage>. */
  scale?: number
  className?: string
}) {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    getTexture(dark, opacity).then((u) => live && setUrl(u))
    return () => {
      live = false
    }
  }, [dark, opacity])

  const ox = (seed * 397) % TILE_W
  const oy = (seed * 211) % TILE_H

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: url ? `url(${url})` : undefined,
        backgroundSize: `${TILE_W * scale}px ${TILE_H * scale}px`,
        backgroundPosition: `${-ox * scale}px ${-oy * scale}px`,
      }}
    />
  )
}

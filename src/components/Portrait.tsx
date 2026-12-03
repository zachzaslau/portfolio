import { useEffect, useRef, useState } from 'react'
import { content } from '../content'

/**
 * Transparent cut-out with a solid "sticker" outline.
 *
 * A solid silhouette in the outline colour (the cut-out used as a mask) sits
 * directly under the photo and carries the outline (chained zero-blur
 * drop-shadows). So the red is filled in underneath the whole picture: soft or
 * half-transparent edge pixels show red, never a pale seam between the outline
 * and the photo.
 *
 * With `href`, the picture is a link — but only where it's actually drawn
 * (the cut-out plus its outline), not the transparent corners of its box.
 */
export function Portrait({
  outline = '#ff1f2d',
  thickness = 16,
  src = content.marquee.portrait,
  href,
  label,
  className = '',
  style,
}: {
  outline?: string
  thickness?: number
  src?: string
  href?: string
  /** accessible name for the link */
  label?: string
  className?: string
  style?: React.CSSProperties
}) {
  const t = thickness
  const d = Math.round(t * 0.625)
  const filter = [`${t}px 0`, `-${t}px 0`, `0 ${t}px`, `0 -${t}px`, `${d}px ${d}px`, `-${d}px -${d}px`]
    .map((o) => `drop-shadow(${o} 0 ${outline})`)
    .join(' ')
  const mask = `url("${src}") top center / contain no-repeat`

  // --- hit-testing against the picture's alpha (dilated by the outline) ---
  const boxRef = useRef<HTMLAnchorElement>(null)
  const hit = useRef<{ w: number; h: number; a: Uint8Array } | null>(null)
  const [over, setOver] = useState(false)

  useEffect(() => {
    if (!href) return
    let cancelled = false
    const img = new Image()
    img.src = src
    img.decode().then(() => {
      if (cancelled) return
      // small alpha map (1/4 size) — plenty for hit-testing
      const w = Math.max(1, Math.round(img.naturalWidth / 4))
      const h = Math.max(1, Math.round(img.naturalHeight / 4))
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const x = c.getContext('2d', { willReadFrequently: true })!
      x.drawImage(img, 0, 0, w, h)
      const px = x.getImageData(0, 0, w, h).data
      const a = new Uint8Array(w * h)
      for (let i = 0; i < w * h; i++) a[i] = px[i * 4 + 3]
      hit.current = { w, h, a }
    })
    return () => {
      cancelled = true
    }
  }, [href, src])

  /** is the pointer over the picture or its outline? */
  const onPicture = (e: React.PointerEvent | React.MouseEvent) => {
    const m = hit.current
    const el = boxRef.current
    if (!m || !el) return false
    const r = el.getBoundingClientRect()
    // object-contain + object-top: the image fills the width, top-aligned
    const scale = r.width / m.w
    const ix = (e.clientX - r.left) / scale
    const iy = (e.clientY - r.top) / scale
    // outline thickness in map px (box is in design px; r is in screen px)
    const rad = Math.ceil(((t * r.width) / (el.offsetWidth || r.width)) / scale)
    for (let dy = -rad; dy <= rad; dy += Math.max(1, rad >> 1)) {
      for (let dx = -rad; dx <= rad; dx += Math.max(1, rad >> 1)) {
        const x = Math.round(ix + dx)
        const y = Math.round(iy + dy)
        if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue
        if (m.a[y * m.w + x] > 40) return true
      }
    }
    return false
  }

  const layers = (
    <>
      {/* filled red silhouette + outline, underneath */}
      <div aria-hidden className="absolute inset-0" style={{ filter }}>
        <div className="absolute inset-0" style={{ background: outline, WebkitMask: mask, mask }} />
      </div>
      <img src={src} alt={href ? '' : content.name} className="absolute inset-0 h-full w-full object-contain object-top" draggable={false} />
    </>
  )

  if (!href) {
    return (
      <div className={className} style={style}>
        {layers}
      </div>
    )
  }

  return (
    <a
      ref={boxRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label ?? `${content.name} on LinkedIn`}
      className={`block outline-none ${className}`}
      style={{ ...style, cursor: over ? 'pointer' : 'default' }}
      onPointerMove={(e) => setOver(onPicture(e))}
      onPointerLeave={() => setOver(false)}
      onClick={(e) => {
        // clicks on the transparent corners of the box do nothing
        if (e.detail > 0 && !onPicture(e)) e.preventDefault()
      }}
    >
      {layers}
    </a>
  )
}

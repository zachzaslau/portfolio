import { useEffect, useRef } from 'react'
import { content } from '../content'

/**
 * Ribbon marquee, modelled on the reference GIF: the whole line of text is one
 * strip that is warped column by column — letters keep upright verticals but
 * their height, vertical position and width change smoothly across the screen
 * (tall / high at the edges, shorter / lower in the middle, like text on a
 * surface curving toward you).
 *
 * Measured from the reference (1920 px wide): with d = |x − 960| / 960,
 *   band top    = 155 − 99·d³
 *   band bottom = 277 − 61·d³
 * i.e. centre = 216 − 80·d³ and height = 122 + 38·d³.
 *
 * Motion: smooth, one full pass of the text every `loopMs` (the original pace).
 *
 * Rendering: the strip (text + marks, cap height = band height) is drawn once
 * to an offscreen canvas; each frame it's copied to the visible canvas in thin
 * vertical slices, each stretched to its column's band. Design px throughout.
 */

const W = 1920
const SLICE = 3 // design px per slice
const EDGE_RISE = 80 // band centre is this much higher at the edges
const H_CENTER = 122 // band height at the centre (cap height)
const H_EDGE_EXTRA = 38 // extra height at the edges
const CAP = 0.688 // Archivo (wdth 125, 900) cap height / font size

function band(x: number, scale: number, centerY: number) {
  const d = Math.min(1, Math.abs(x - W / 2) / (W / 2))
  const d3 = d * d * d
  return { c: centerY - EDGE_RISE * scale * d3, h: (H_CENTER + H_EDGE_EXTRA * d3) * scale }
}

// the three marks as canvas paths (100×100 boxes, same shapes as Marks.tsx)
function burstPath() {
  const pts: string[] = []
  for (let i = 0; i < 24; i++) {
    const r = i % 2 === 0 ? 50 : 27
    const a = (Math.PI * i) / 12 - Math.PI / 2
    pts.push(`${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`)
  }
  return new Path2D('M' + pts.join(' L') + ' Z')
}
const SPARKLE = 'M50 0 C54 34 66 46 100 50 C66 54 54 66 50 100 C46 66 34 54 0 50 C34 46 46 34 50 0Z'
function clubPath() {
  const p = new Path2D()
  for (const [cx, cy] of [
    [50, 27],
    [26, 56],
    [74, 56],
  ]) {
    p.moveTo(cx + 22, cy)
    p.arc(cx, cy, 22, 0, Math.PI * 2)
  }
  p.addPath(new Path2D('M44 55 L56 55 L62 98 L38 98 Z'))
  return p
}

export function WarpMarquee({
  items = content.marquee.items,
  centerY = 520,
  scale = 1.15,
  loopMs = 22160,
  color = '#ececec',
  height = 960,
  style,
}: {
  items?: readonly string[]
  /** band centre (design px) at the middle of the screen */
  centerY?: number
  /** size relative to the reference */
  scale?: number
  /** ms for one full pass of the text (same pace as the original marquee) */
  loopMs?: number
  color?: string
  height?: number
  style?: React.CSSProperties
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const key = items.join('\u0000')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let raf = 0
    let running = false
    let cancelled = false
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const words = key.split('\u0000').map((w) => w.toUpperCase())

    const setup = async () => {
      await document.fonts.load('900 100px "Archivo Variable"')
      await document.fonts.ready
      if (cancelled) return

      // --- resolution: device px per design px (max stretch at the edges) ---
      const cssPerDesign = () => canvas.getBoundingClientRect().width / W || 1
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      // --- build the strip (in strip px; strip cap height = SRC_CAP) ---
      const maxH = (H_CENTER + H_EDGE_EXTRA) * scale
      const res = Math.min(2.2, cssPerDesign() * dpr) // strip px per design px of max band
      const SRC_CAP = Math.round(maxH * res)
      const font = SRC_CAP / CAP
      const pad = Math.round(font * 0.12)
      const srcH = SRC_CAP + pad * 2
      const baseline = pad + SRC_CAP
      const icon = font * 0.62
      const gap = font * 0.23

      const m = document.createElement('canvas').getContext('2d')!
      m.font = `900 ${font}px "Archivo Variable"`
      m.fontStretch = 'expanded'
      const segs: ({ kind: 'word'; text: string; w: number } | { kind: 'mark'; i: number; w: number })[] = []
      for (const word of words) {
        segs.push({ kind: 'word', text: word, w: m.measureText(word).width })
        for (let i = 0; i < 3; i++) segs.push({ kind: 'mark', i, w: gap + icon + (i === 2 ? gap : 0) })
      }
      const stripLen = Math.ceil(segs.reduce((a, s) => a + s.w, 0))

      const src = document.createElement('canvas')
      src.width = stripLen
      src.height = srcH
      const sx = src.getContext('2d')!
      sx.font = m.font
      sx.fontStretch = 'expanded'
      sx.fillStyle = color
      sx.textBaseline = 'alphabetic'
      const marks = [burstPath(), new Path2D(SPARKLE), clubPath()]
      let x = 0
      let firstWordMid = 0
      for (const s of segs) {
        if (s.kind === 'word') {
          if (!firstWordMid) firstWordMid = x + s.w / 2
          sx.fillText(s.text, x, baseline)
        } else {
          sx.save()
          sx.translate(x + gap, baseline - icon * 0.86)
          sx.scale(icon / 100, icon / 100)
          sx.fill(marks[s.i])
          sx.restore()
        }
        x += s.w
      }

      // --- column table: band + strip position for every slice ---
      const cols = Math.ceil(W / SLICE)
      const U = new Float64Array(cols + 1) // strip px at the left edge of each slice
      const bands = Array.from({ length: cols }, (_, i) => band(i * SLICE + SLICE / 2, scale, centerY))
      // horizontal density follows the band height (wider where taller)
      const hMid = H_CENTER * scale
      for (let i = 0; i < cols; i++) U[i + 1] = U[i] + (SLICE * hMid) / bands[i].h * (SRC_CAP / hMid)
      // start with the first word centred on screen
      const shift0 = (((firstWordMid - U[Math.floor(cols / 2)]) % stripLen) + stripLen) % stripLen

      // --- visible canvas ---
      const ctx = canvas.getContext('2d')!
      const size = () => {
        const k = cssPerDesign() * dpr
        canvas.width = Math.round(W * k)
        canvas.height = Math.round(height * k)
        ctx.setTransform(k, 0, 0, k, 0, 0)
        ctx.imageSmoothingQuality = 'high'
      }
      size()
      const ro = new ResizeObserver(size)
      ro.observe(canvas)

      const t0 = performance.now()
      const draw = (now: number) => {
        const p = reduce ? 0 : ((now - t0) % loopMs) / loopMs
        const shift = (shift0 + p * stripLen) % stripLen
        ctx.clearRect(0, 0, W, height)
        const srcPerCap = SRC_CAP
        for (let i = 0; i < cols; i++) {
          const b = bands[i]
          let u0 = (U[i] + shift) % stripLen
          const du = U[i + 1] - U[i]
          // band = cap height; include the strip's top/bottom padding proportionally
          const k = b.h / srcPerCap
          const dy = b.c - b.h / 2 - pad * k
          const dh = srcH * k
          const dx = i * SLICE
          if (u0 + du <= stripLen) {
            ctx.drawImage(src, u0, 0, du, srcH, dx, dy, SLICE + 0.6, dh)
          } else {
            const a = stripLen - u0
            ctx.drawImage(src, u0, 0, a, srcH, dx, dy, (SLICE * a) / du, dh)
            u0 = 0
            ctx.drawImage(src, 0, 0, du - a, srcH, dx + (SLICE * a) / du, dy, (SLICE * (du - a)) / du + 0.6, dh)
          }
        }
      }
      const tick = (now: number) => {
        draw(now)
        if (running) raf = requestAnimationFrame(tick)
      }
      draw(performance.now())
      if (reduce) return () => ro.disconnect()

      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !running) {
          running = true
          raf = requestAnimationFrame(tick)
        } else if (!e.isIntersecting && running) {
          running = false
          cancelAnimationFrame(raf)
        }
      })
      io.observe(canvas)
      return () => {
        ro.disconnect()
        io.disconnect()
      }
    }

    let cleanup: (() => void) | undefined
    setup().then((c) => {
      if (cancelled) c?.()
      else cleanup = c
    })
    return () => {
      cancelled = true
      running = false
      cancelAnimationFrame(raf)
      cleanup?.()
    }
  }, [key, centerY, scale, loopMs, color, height])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={items.join(' · ')}
      className="pointer-events-none absolute left-0 top-0"
      style={{ width: W, height, ...style }}
    />
  )
}

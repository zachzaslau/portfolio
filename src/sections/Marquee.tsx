import { useEffect, useId, useRef, useState } from 'react'
import { content } from '../content'
import { Burst, Club, Sparkle } from '../components/Marks'

/** Default curve (design px) — the warped band behind the portrait. */
export const MARQUEE_PATH = 'M-260 196 C 380 268, 900 360, 1240 300 S 1900 150, 2260 60'
const LUT_STEP = 2 // path sampled every 2 design px

const ICONS = [Burst, Sparkle, Club] as const

/** `w` = advance along the path; `pad` = empty space before the drawn glyph */
type Token = { kind: 'char'; ch: string; w: number; pad: 0 } | { kind: 'icon'; icon: 0 | 1 | 2; w: number; pad: number }
type Item = Token & { start: number; drawW: number }
type Layout = { items: Item[]; stripLen: number; pathLen: number; firstLen: number; xs: Float32Array; ys: Float32Array; angs: Float32Array }

export type MarqueeProps = {
  /** SVG path the text rides along (design px, in this box's coordinates) */
  path?: string
  items?: readonly string[]
  fontSize?: number
  iconSize?: number
  /** equal space before, between and after the three marks */
  gap?: number
  color?: string
  /** draw outlined glyphs with this stroke width instead of solid fill */
  outline?: number
  /** ms for one full pass of the text */
  loopMs?: number
  /** run left → right instead of right → left */
  reverse?: boolean
  /** start with the first item centred at x = width / 2 */
  centerFirst?: boolean
  /** hold still this long (ms) before scrolling */
  holdMs?: number
  width?: number
  height?: number
  className?: string
  style?: React.CSSProperties
}

/**
 * Curved marquee: text + marks ride along a bent path.
 * Each glyph / icon is its own GPU layer (will-change: transform) whose origin
 * is the glyph's baseline-left point. Every frame only the transforms change,
 * so nothing is repainted — the compositor just moves the layers.
 */
export function Marquee({
  path: pathD = MARQUEE_PATH,
  items: words = content.marquee.items,
  fontSize = 212,
  iconSize = 132,
  gap = 48,
  color = '#ececec',
  outline,
  loopMs = 22160, // one full pass, same as the source GIF
  reverse = false,
  centerFirst = false,
  holdMs = 0,
  width = 1920,
  height = 700,
  className = '',
  style,
}: MarqueeProps) {
  const cls = `mq-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const rootRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const measureRef = useRef<SVGTextElement>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const [layout, setLayout] = useState<Layout | null>(null)
  const wordsKey = words.join('\u0000')

  const glyphStyle =
    `.${cls}{font-family:"Archivo Variable",sans-serif;font-weight:900;font-stretch:125%;font-size:${fontSize}px;` +
    (outline ? `fill:none;stroke:${color};stroke-width:${outline}px;stroke-linejoin:round}` : `fill:${color}}`)

  // 1. measure glyphs + sample the path (once, after fonts load)
  useEffect(() => {
    let cancelled = false
    document.fonts.ready.then(() => {
      if (cancelled) return
      const path = pathRef.current!
      const measure = measureRef.current!

      const tokens: Token[] = []
      for (const item of wordsKey.split('\u0000')) {
        const word = item.toUpperCase()
        measure.textContent = word
        const x0 = measure.getStartPositionOfChar(0).x
        for (let i = 0; i < word.length; i++) {
          const start = measure.getStartPositionOfChar(i).x - x0
          const end = i + 1 < word.length ? measure.getStartPositionOfChar(i + 1).x - x0 : measure.getComputedTextLength()
          tokens.push({ kind: 'char', ch: word[i], w: end - start, pad: 0 })
        }
        // gap · burst · gap · sparkle · gap · club · gap
        tokens.push({ kind: 'icon', icon: 0, w: gap + iconSize, pad: gap })
        tokens.push({ kind: 'icon', icon: 1, w: gap + iconSize, pad: gap })
        tokens.push({ kind: 'icon', icon: 2, w: gap + iconSize + gap, pad: gap })
      }
      measure.textContent = ''
      const firstWord = wordsKey.split('\u0000')[0].length
      const firstLen = tokens.slice(0, firstWord).reduce((a, t) => a + t.w, 0)
      const stripLen = tokens.reduce((a, t) => a + t.w, 0)

      const pathLen = path.getTotalLength()
      const n = Math.ceil(pathLen / LUT_STEP) + 1
      const xs = new Float32Array(n)
      const ys = new Float32Array(n)
      const angs = new Float32Array(n)
      for (let i = 0; i < n; i++) {
        const s = Math.min(i * LUT_STEP, pathLen)
        const p = path.getPointAtLength(s)
        const a = path.getPointAtLength(Math.max(s - 3, 0))
        const b = path.getPointAtLength(Math.min(s + 3, pathLen))
        xs[i] = p.x
        ys[i] = p.y
        angs[i] = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
      }

      const copies = Math.ceil(pathLen / stripLen) + 1
      const items: Item[] = []
      for (let c = 0; c < copies; c++) {
        let x = c * stripLen
        for (const t of tokens) {
          const drawW = t.kind === 'char' ? t.w : iconSize
          items.push({ ...t, start: x + t.pad, drawW })
          x += t.w
        }
      }
      setLayout({ items, stripLen, pathLen, firstLen, xs, ys, angs })
    })
    return () => {
      cancelled = true
    }
  }, [pathD, wordsKey, fontSize, iconSize, gap])

  // 2. animate (only while on screen)
  useEffect(() => {
    if (!layout) return
    const { items, stripLen, pathLen, firstLen, xs, ys, angs } = layout
    const els = itemRefs.current
    const visible = new Array<boolean>(items.length).fill(false)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t0 = performance.now()
    let raf = 0
    let running = false
    const margin = fontSize * 1.5

    // starting offset: put the middle of the first item where the path
    // crosses the box's horizontal centre
    let shift0 = 0
    if (centerFirst) {
      let best = 0
      for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - width / 2) < Math.abs(xs[best] - width / 2)) best = i
      const centreAt = best * LUT_STEP
      // first copy starts at stripLen so it can also slide in from the left
      shift0 = (((stripLen + firstLen / 2 - centreAt) % stripLen) + stripLen) % stripLen
    }

    const place = (now: number) => {
      const p = reduce ? 0 : (Math.max(0, now - t0 - holdMs) % loopMs) / loopMs
      const shift = (shift0 + (reverse ? 1 - p : p) * stripLen) % stripLen
      for (let i = 0; i < items.length; i++) {
        const it = items[i]
        const el = els[i]
        if (!el) continue
        const s = it.start - shift + it.drawW / 2
        const show = s >= -margin && s <= pathLen + margin
        if (show !== visible[i]) {
          el.style.visibility = show ? 'visible' : 'hidden'
          visible[i] = show
        }
        if (!show) continue
        const f = Math.min(Math.max(s, 0), pathLen) / LUT_STEP
        const k = Math.min(Math.floor(f), xs.length - 2)
        const u = f - k
        const x = xs[k] + (xs[k + 1] - xs[k]) * u
        const y = ys[k] + (ys[k + 1] - ys[k]) * u
        const ang = angs[k] + (angs[k + 1] - angs[k]) * u
        el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${ang.toFixed(3)}deg) translateX(${(-it.drawW / 2).toFixed(2)}px)`
      }
    }

    const tick = (now: number) => {
      place(now)
      if (running) raf = requestAnimationFrame(tick)
    }

    place(performance.now())
    if (reduce) return

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true
          raf = requestAnimationFrame(tick)
        } else if (!entry.isIntersecting && running) {
          running = false
          cancelAnimationFrame(raf)
        }
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(rootRef.current!)
    return () => {
      running = false
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [layout, loopMs, reverse, fontSize, centerFirst, holdMs, width])

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={words.join(' · ')}
      className={`absolute left-0 top-0 ${className}`}
      style={{ width, height, ...style }}
    >
      {/* hidden helpers: the path to follow + a text node for glyph measuring */}
      <svg className="absolute left-0 top-0 h-0 w-0 overflow-hidden" aria-hidden>
        <style>{glyphStyle}</style>
        <path ref={pathRef} d={pathD} fill="none" />
        <text ref={measureRef} className={cls} x={-9999} y={-9999} />
      </svg>

      {layout?.items.map((it, i) => {
        const Icon = it.kind === 'icon' ? ICONS[it.icon] : null
        return (
          <div
            key={i}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            aria-hidden
            className="absolute left-0 top-0 h-0 w-0 origin-top-left"
            style={{ visibility: 'hidden', willChange: 'transform' }}
          >
            {Icon ? (
              <div className="absolute left-0" style={{ top: -iconSize * 0.86 }}>
                <Icon size={iconSize} color={color} />
              </div>
            ) : (
              <svg className="absolute left-0 top-0 overflow-visible" width={1} height={1}>
                <text className={cls}>{it.kind === 'char' ? it.ch : ''}</text>
              </svg>
            )}
          </div>
        )
      })}
    </div>
  )
}

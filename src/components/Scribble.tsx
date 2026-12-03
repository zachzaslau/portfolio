import { useEffect, useRef, useState } from 'react'

/**
 * Hand-drawn note: an arrow that draws itself (head, then shaft) followed by
 * handwritten text written left → right. Repeats every `cycleMs`; starts when
 * scrolled into view (after `delayMs`). Remount it (change `key`) to redraw.
 *
 * Paths are in the box's own px (= design px). Both arrow paths start at the
 * arrow's tip so the shaft draws out from the tip.
 */
export function Scribble({
  text,
  head,
  shaft,
  textAt,
  fontSize = 44,
  box,
  delayMs = 0,
  cycleMs = 5000,
  color = '#161616',
}: {
  text: string
  head: string
  shaft: string
  /** baseline-left of the text */
  textAt: [number, number]
  fontSize?: number
  box: { left: number; top: number; width: number; height: number }
  delayMs?: number
  cycleMs?: number
  color?: string
}) {
  const ref = useRef<SVGSVGElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let t = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        t = window.setTimeout(() => setOn(true), delayMs)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [delayMs])

  const anim = (name: string) => (on ? { animation: `${name} ${cycleMs}ms infinite` } : undefined)

  return (
    <svg
      ref={ref}
      className={`scribble pointer-events-none absolute overflow-visible ${on ? '' : 'opacity-0'}`}
      style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
      viewBox={`0 0 ${box.width} ${box.height}`}
      aria-hidden
    >
      <g style={anim('scr-fade')}>
        <g fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
          <path d={head} pathLength={1} className="scr-path" style={anim('scr-head')} />
          <path d={shaft} pathLength={1} className="scr-path" style={anim('scr-shaft')} />
        </g>
        <text
          x={textAt[0]}
          y={textAt[1]}
          fontSize={fontSize}
          fill={color}
          style={{ fontFamily: 'var(--font-hand)', ...anim('scr-write') }}
          className="scr-text"
        >
          {text}
        </text>
      </g>
    </svg>
  )
}

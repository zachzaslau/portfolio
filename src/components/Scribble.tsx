import { useEffect, useRef, useState } from 'react'

/**
 * Hand-drawn note: an arrow and handwritten text, revealed together by one
 * left → right sweep (like a pen moving across). Repeats every `cycleMs` (default 8 s); starts when
 * scrolled into view (after `delayMs`). Remount it (change `key`) to redraw.
 *
 * Paths are in the box's own px (= design px).
 */
export function Scribble({
  text,
  head,
  shaft,
  textAt,
  fontSize = 44,
  box,
  delayMs = 0,
  cycleMs = 8000,
  scale = 1,
  hold = false,
  gone = false,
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
  /** draw the whole note smaller / larger (box.left/top stay put) */
  scale?: number
  /** draw once and stay up (no fade, no redraw) */
  hold?: boolean
  /** fade the note out (it stays faded) */
  gone?: boolean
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

  const anim = (name: string) => {
    if (!on) return undefined
    if (!hold) return { animation: `${name} ${cycleMs}ms infinite` }
    return name === 'scr-fade' ? undefined : { animation: `${name} ${cycleMs}ms 1 both` }
  }

  return (
    <svg
      ref={ref}
      className={`scribble pointer-events-none absolute overflow-visible ${on ? '' : 'opacity-0'}`}
      style={{
        left: box.left,
        top: box.top,
        width: box.width * scale,
        height: box.height * scale,
        opacity: gone ? 0 : undefined,
        transition: 'opacity 600ms ease',
      }}
      viewBox={`0 0 ${box.width} ${box.height}`}
      aria-hidden
    >
      <g style={anim('scr-fade')}>
        {/* arrow + words are revealed together by one left → right sweep */}
        <g className="scr-sweep" style={anim('scr-sweep')}>
          <g fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
            <path d={head} />
            <path d={shaft} />
          </g>
          <text x={textAt[0]} y={textAt[1]} fontSize={fontSize} fill={color} style={{ fontFamily: 'var(--font-hand)' }}>
            {text}
          </text>
        </g>
      </g>
    </svg>
  )
}

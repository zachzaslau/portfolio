import { useId, useMemo } from 'react'

/**
 * Handwritten name (Shadows Into Light, unchanged) that "draws itself on".
 *
 * The real text is shown through a mask. The mask is a set of thick pen
 * strokes traced along the centre line of each letter, in writing order;
 * animating their stroke-dashoffset uncovers the text as if it were being
 * written. Coordinates are design px: text origin (4, 62) = baseline-left,
 * font-size 64.
 *
 * The centre lines are traced for "Zach Zaslau". Any other text falls back to
 * a plain left-to-right reveal.
 */

const LOOP_S = 11.75 // hero timeline (see index.css)
const WRITE_START = 10.2 // % of the loop — same window as the arrow → name sequence
const WRITE_END = 39.6
const PEN_LIFT = 0.5 // % of the loop between strokes
const PEN_W = 9 // mask pen width (glyph strokes are ~4.5)

const VIEW_W = 310
const VIEW_H = 90
const ORIGIN_X = 4
const BASELINE = 62

type Stroke = [d: string, len: number]

const TRACED: Record<string, Stroke[]> = {
  'Zach Zaslau': [
    ['M6.5 19.5 L39 19.5 L6 60.5 L45 59', 124.2], // Z
    ['M66.5 30 C62 26 57 29 54 36 C50 44 47 54 49 59 C51 63 56 61 60 52 C63 45 66 36 66.5 30 L68 61', 111.1], // a
    ['M86.5 35 C87 28 84 24 81 25 C76 26 73 36 72.5 46 C72 56 76 62 81 61.5 C87 61 91 55 92.5 47', 76.7], // c
    ['M99 16 L99 60 L100 50 C104 44 108 33 113 31 C119 30 121 36 121.5 44 L122 61', 112.2], // h
    ['M156.6 19.5 L189.1 19.5 L156.1 60.5 L195.1 59', 124.2], // Z
    ['M216.6 30 C212.1 26 207.1 29 204.1 36 C200.1 44 197.1 54 199.1 59 C201.1 63 206.1 61 210.1 52 C213.1 45 216.1 36 216.6 30 L218.1 61', 111.1], // a
    ['M239 31 C233 30 226 33 224 39 C222 46 230 47 236 48 C242 50 241 56 228 62', 57.5], // s
    ['M246.5 9 L249.5 60', 51.1], // l
    ['M272.3 30 C267.8 26 262.8 29 259.8 36 C255.8 44 252.8 54 254.8 59 C256.8 63 261.8 61 265.8 52 C268.8 45 271.8 36 272.3 30 L273.8 61', 111.1], // a
    ['M280 32 C279 46 280 60 288 62 C293 62 295 52 295.5 32 L297.5 62', 95.8], // u
  ],
}
const FALLBACK: Stroke[] = [[`M0 ${VIEW_H / 2} L${VIEW_W} ${VIEW_H / 2}`, VIEW_W]]

export function Signature({
  text,
  color = '#161616',
  className = '',
  style,
}: {
  text: string
  color?: string
  className?: string
  style?: React.CSSProperties
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const traced = TRACED[text]
  const strokes = traced ?? FALLBACK
  const penW = traced ? PEN_W : VIEW_H * 1.2

  const css = useMemo(() => {
    const total = strokes.reduce((a, s) => a + s[1], 0)
    const span = WRITE_END - WRITE_START - PEN_LIFT * (strokes.length - 1)
    let t = WRITE_START
    let out = ''
    strokes.forEach(([, len], i) => {
      const a = t
      const b = t + (span * len) / total
      t = b + PEN_LIFT
      const n = `sig-${uid}-${i}`
      out +=
        `@keyframes ${n}{0%,${a.toFixed(3)}%{stroke-dashoffset:1;opacity:0}${(a + 0.01).toFixed(3)}%{opacity:1}` +
        `${b.toFixed(3)}%,100%{stroke-dashoffset:0;opacity:1}}` +
        `.${n}{animation:${n} ${LOOP_S}s linear infinite}`
    })
    return out + '@media (prefers-reduced-motion:reduce){.sig-pen{animation:none!important;stroke-dashoffset:0!important;opacity:1!important}}'
  }, [strokes, uid])

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      width={VIEW_W}
      height={VIEW_H}
      className={`overflow-visible ${className}`}
      style={style}
      role="img"
      aria-label={text}
    >
      <style>{css}</style>
      <mask id={`sig-mask-${uid}`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={VIEW_W + 40} height={VIEW_H + 40}>
        <g fill="none" stroke="#fff" strokeWidth={penW} strokeLinecap="round" strokeLinejoin="round">
          {strokes.map(([d], i) => (
            <path key={i} className={`sig-pen sig-${uid}-${i}`} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
          ))}
        </g>
      </mask>
      <text
        x={ORIGIN_X}
        y={BASELINE}
        fontSize={64}
        fill={color}
        style={{ fontFamily: 'var(--font-hand)' }}
        mask={`url(#sig-mask-${uid})`}
      >
        {text}
      </text>
    </svg>
  )
}

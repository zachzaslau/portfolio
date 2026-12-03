import { useId, type ReactNode } from 'react'
import { PaperTexture } from './PaperTexture'
import { paperAbove, paperBelow, seededRange, tornEdge, wobble } from './torn'

type Shadow = { dy: number; blur: number; opacity: number }

/**
 * A sheet of graph paper with one ripped edge.
 * `edge` is a coarse polyline (design px, left → right) that gets roughened.
 *
 * "Paper physics" options (all optional, off by default):
 *  - `wander`: mid-scale irregularity so the tear doesn't follow a clean curve
 *  - `rim`: [min, max] width of the bright fibrous core exposed by the tear;
 *    it varies along the edge like real paper
 *  - `shadow`: cast shadow (dy < 0 casts upward, for a lifted lower sheet)
 *  - `curl`: soft shading on the paper along the tear, as if the edge bends
 *    away from the light
 *
 * Performance: the shadow is a separate static SVG underneath (not a CSS
 * filter on the wrapper), and children sit outside the clip-path, so animated
 * content never forces the shadow / clip to be recomputed.
 */
export function TornPaper({
  edge,
  side,
  height,
  seed = 1,
  textureSeed = 4,
  wander = 0,
  rim = [7, 7],
  shadow = { dy: 6, blur: 5, opacity: 0.55 },
  curl = false,
  rimStyle = 'plain',
  gridStyle,
  children,
  className = '',
}: {
  edge: [number, number][]
  side: 'top' | 'bottom' // which side of the edge the paper is on
  height: number
  seed?: number
  textureSeed?: number
  wander?: number
  rim?: [number, number]
  shadow?: Shadow
  curl?: boolean
  /** 'fibrous': a brighter, textured rim with stray fibres (exposed paper core) */
  rimStyle?: 'plain' | 'fibrous'
  gridStyle?: React.CSSProperties
  children?: ReactNode
  className?: string
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const coarse = wander ? wobble(edge, seed, 70, wander) : edge
  const e = tornEdge(coarse, seed)
  // A second, slightly bigger rip gives the bright fibrous paper rim; its
  // width varies point to point.
  const dir = side === 'top' ? 1 : -1
  const rimW = seededRange(seed + 5, rim[0], rim[1])
  const rimEdge = tornEdge(
    coarse.map(([x, y]) => [x, y + dir * rimW()] as [number, number]),
    seed + 17,
    5,
    6,
  )
  const clip = side === 'top' ? paperAbove(e) : paperBelow(e, height + 10)
  const rimPath = side === 'top' ? paperAbove(rimEdge) : paperBelow(rimEdge, height + 10)
  const edgeLine = 'M' + e.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')
  // short hair-like fibres sticking out of the rim (fibrous style only)
  let fibres = ''
  if (rimStyle === 'fibrous') {
    const r = seededRange(seed + 31, 0, 1)
    for (let i = 0; i < rimEdge.length; i += 2) {
      if (r() < 0.55) continue
      const [x, y] = rimEdge[i]
      const len = 3 + r() * 7
      const ang = (r() - 0.5) * 1.2
      fibres += `M${x.toFixed(1)} ${(y - dir * 1).toFixed(1)} l${(Math.sin(ang) * len).toFixed(1)} ${(dir * Math.cos(ang) * len).toFixed(1)} `
    }
  }

  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`}>
      {/* cast shadow */}
      <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <filter id={`tp-shadow-${uid}`} x="-5%" y="-20%" width="110%" height="140%">
          <feGaussianBlur stdDeviation={shadow.blur} />
        </filter>
        <g filter={`url(#tp-shadow-${uid})`} opacity={shadow.opacity} transform={`translate(0 ${shadow.dy})`}>
          <path d={rimPath} />
          <path d={clip} />
        </g>
      </svg>
      {rimStyle === 'fibrous' ? (
        <div className="absolute inset-0 bg-[#f7f7f5]" style={{ clipPath: `path('${rimPath}')` }}>
          <PaperTexture seed={textureSeed + 3} opacity={0.45} />
          {/* stray fibres along the torn edge */}
          <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <path d={fibres} fill="none" stroke="#d9d9d6" strokeWidth={0.9} strokeLinecap="round" />
          </svg>
        </div>
      ) : (
        <div className="absolute inset-0 bg-[#f4f4f2]" style={{ clipPath: `path('${rimPath}')` }} />
      )}
      <div className="graph-grid absolute inset-0" style={{ clipPath: `path('${clip}')`, ...gridStyle }}>
        <PaperTexture seed={textureSeed} />
        {curl && (
          <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <filter id={`tp-curl-${uid}`} x="-5%" y="-50%" width="110%" height="200%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            {/* shading where the paper bends toward the tear */}
            <path d={edgeLine} fill="none" stroke="#000" strokeOpacity={0.2} strokeWidth={46} filter={`url(#tp-curl-${uid})`} />
            {/* thin crease highlight just inside the edge */}
            <path
              d={edgeLine}
              fill="none"
              stroke="#fff"
              strokeOpacity={0.35}
              strokeWidth={3}
              transform={`translate(0 ${-dir * 9})`}
              filter={`url(#tp-hi-${uid})`}
            />
            <filter id={`tp-hi-${uid}`} x="-5%" y="-50%" width="110%" height="200%">
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
          </svg>
        )}
      </div>
      <div className="absolute inset-0 [&>*]:pointer-events-auto">{children}</div>
    </div>
  )
}

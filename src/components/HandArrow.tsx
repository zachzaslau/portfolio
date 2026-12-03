/**
 * Hand-drawn arrow (draws on in the hero's 11.75 s loop — see .hero-arrow-*
 * in index.css). 90×160 design px; the tip is at the top, the tail ends at
 * (62, 134) pointing right.
 */
export function HandArrow({ color = '#161616', className = '', style }: { color?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`h-[160px] w-[90px] overflow-visible ${className}`} style={style} viewBox="0 0 90 160" aria-hidden>
      <g fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path className="hero-arrow-head" pathLength={1} d="M7 30 L20 8 L33 28" />
        <path className="hero-arrow-shaft" pathLength={1} d="M20 9 C12 44 10 88 18 112 C24 128 38 136 62 134" />
      </g>
    </svg>
  )
}

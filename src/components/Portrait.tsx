import { content } from '../content'

/**
 * Transparent cut-out with a solid "sticker" outline. The outline is built from
 * chained zero-blur drop-shadows, so it follows any cut-out shape.
 */
export function Portrait({
  outline = '#ff1f2d',
  thickness = 16,
  src = content.marquee.portrait,
  className = '',
  style,
}: {
  outline?: string
  thickness?: number
  src?: string
  className?: string
  style?: React.CSSProperties
}) {
  const t = thickness
  const d = Math.round(t * 0.625)
  const filter = [
    `${t}px 0`,
    `-${t}px 0`,
    `0 ${t}px`,
    `0 -${t}px`,
    `${d}px ${d}px`,
    `-${d}px -${d}px`,
  ]
    .map((o) => `drop-shadow(${o} 0 ${outline})`)
    .join(' ')
  return <img src={src} alt={content.name} className={`object-contain object-top ${className}`} style={{ filter, ...style }} />
}

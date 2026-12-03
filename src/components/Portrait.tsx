import { content } from '../content'

/**
 * Transparent cut-out with a solid "sticker" outline.
 *
 * A solid silhouette in the outline colour (the cut-out used as a mask) sits
 * directly under the photo and carries the outline (chained zero-blur
 * drop-shadows). So the red is filled in underneath the whole picture: soft or
 * half-transparent edge pixels show red, never a pale seam between the outline
 * and the photo.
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
  const filter = [`${t}px 0`, `-${t}px 0`, `0 ${t}px`, `0 -${t}px`, `${d}px ${d}px`, `-${d}px -${d}px`]
    .map((o) => `drop-shadow(${o} 0 ${outline})`)
    .join(' ')
  const mask = `url("${src}") top center / contain no-repeat`
  return (
    <div className={className} style={style}>
      {/* filled red silhouette + outline, underneath */}
      <div aria-hidden className="absolute inset-0" style={{ filter }}>
        <div className="absolute inset-0" style={{ background: outline, WebkitMask: mask, mask }} />
      </div>
      <img src={src} alt={content.name} className="absolute inset-0 h-full w-full object-contain object-top" />
    </div>
  )
}

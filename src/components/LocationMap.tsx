/**
 * State silhouette with a red star on the place. Outlines are generated from
 * US Census boundaries (us-atlas states-10m, Mercator fitted to the box).
 * To add a place, project its [lon, lat] with the same projection.
 */

type StateShape = { w: number; h: number; d: string }

const STATES: Record<string, StateShape> = {
  NJ: {
    w: 70,
    h: 128,
    d: 'M1.5,91.5L3.5,88.6L4.8,87.1L5.5,84.4L7.2,82.5L9.7,80.5L15.2,79.4L18.8,77.4L18.8,74.2L21.1,73.1L22.1,71.6L27.1,68.4L29.7,67.7L31.4,65.4L32.8,65.7L35.3,64L33.3,60.8L30.4,58.9L29.4,56.6L26.3,54.1L25.3,51L21.7,50.2L21.1,48.1L21.4,43.8L20,42.1L17.5,42.3L16.2,41.7L15.9,37.9L16.9,36.5L15.8,35.5L17.1,31L18.7,31.2L22,26L18.5,20.5L20.4,18.3L23,17L25.3,14.4L24.7,13.3L27.2,11.7L28.8,9.5L30.8,3.8L34,0.6L36.3,0L49,8L68.1,19.3L68.5,20.1L65.6,28.7L63.9,31.7L63.3,34.6L62.5,35.6L61.5,37.2L56.1,38.8L55.5,42.6L54.2,43.3L53.8,45.6L53.8,47.6L56.5,48.8L58.8,48L62.3,50L64.3,50.4L64.9,48.4L65.5,52.5L65.1,57.4L63,65.6L61.2,76.8L60.4,84.6L54.7,95.4L53.1,97.5L51.8,97.9L52.2,99.4L50.8,101.8L47.9,104.7L47.7,105.5L43.2,108L38.6,112.8L35.6,118.1L32.4,124.7L29.5,127.4L26.8,128L25.2,127.4L26,123.5L28.2,119.1L28.6,116.1L25.6,114.4L23,114.2L22.1,113.1L19.5,113.3L18.5,114.9L17.2,113.8L16.9,111.7L14.3,110L13.9,108.7L12.5,109.2L10.3,106.2L9.3,106.5L6.7,104L5.2,101.4L2.5,100.3L3.3,94L1.6,92.7Z',
  },
}

/** "City, ST" → state + point in that state's box (projected lon/lat). */
const PLACES: Record<string, { state: string; at: [number, number] }> = {
  'Red Bank, NJ': { state: 'NJ', at: [61.7, 53.8] }, // −74.064, 40.347
}

function starPoints(cx: number, cy: number, r: number) {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.42 : r
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

export function LocationMap({
  place,
  height,
  color = '#161616',
  star = '#ff1f2d',
  className = '',
  style,
}: {
  place: string
  /** rendered height in design px (default: the shape's own height) */
  height?: number
  color?: string
  star?: string
  className?: string
  style?: React.CSSProperties
}) {
  const p = PLACES[place]
  const s = p && STATES[p.state]
  if (!p || !s) return null
  const [x, y] = p.at
  const h = height ?? s.h
  const w = (s.w * h) / s.h
  return (
    // hovering shows the place name in a small label above the map
    <div className={`group ${className}`} style={{ width: w, height: h, ...style }}>
      <svg viewBox={`0 0 ${s.w} ${s.h}`} width={w} height={h} className="block overflow-visible" role="img" aria-label={place}>
        <path d={s.d} fill={color} />
        {/* centred exactly on the place */}
        <polygon points={starPoints(x, y, 4)} fill={star} stroke="#f4f4f2" strokeWidth={0.8} strokeLinejoin="round" paintOrder="stroke" />
      </svg>
      <span
        aria-hidden
        style={{ color: '#f4f4f2' }}
        className="body-copy pointer-events-none absolute bottom-full left-1/2 mb-[10px] -translate-x-1/2 translate-y-[4px] whitespace-nowrap rounded-[8px] bg-[#161616] px-[12px] py-[6px] text-[18px] font-bold leading-none opacity-0 transition duration-150 group-hover:translate-y-0 group-hover:opacity-100"
      >
        {place}
      </span>
    </div>
  )
}

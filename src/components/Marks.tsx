/** The three little marks: burst, four-point sparkle, club. */
export function Burst({ size = 64, color = 'currentColor' }: { size?: number; color?: string }) {
  const pts: string[] = []
  const n = 12
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? 50 : 27
    const a = (Math.PI * i) / n - Math.PI / 2
    pts.push(`${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`)
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <polygon points={pts.join(' ')} fill={color} />
    </svg>
  )
}

export function Sparkle({ size = 64, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <path d="M50 0 C54 34 66 46 100 50 C66 54 54 66 50 100 C46 66 34 54 0 50 C34 46 46 34 50 0Z" fill={color} />
    </svg>
  )
}

export function Club({ size = 64, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <g fill={color}>
        <circle cx="50" cy="27" r="22" />
        <circle cx="26" cy="56" r="22" />
        <circle cx="74" cy="56" r="22" />
        <path d="M44 55 L56 55 L62 98 L38 98 Z" />
      </g>
    </svg>
  )
}

export function MarksRow({ size = 64, gap = 6, color = 'currentColor' }: { size?: number; gap?: number; color?: string }) {
  return (
    <div className="flex items-center" style={{ gap }}>
      <Burst size={size} color={color} />
      <Sparkle size={size} color={color} />
      <Club size={size} color={color} />
    </div>
  )
}

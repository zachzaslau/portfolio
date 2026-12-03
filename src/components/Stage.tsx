import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Renders children on a fixed-size design canvas (default 1920 wide) and
 * scales it to the available width, so every position/size matches the
 * original 1:1 at any screen size.
 */
export function Stage({
  width = 1920,
  height,
  className = '',
  children,
}: {
  width?: number
  height: number
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(el.clientWidth / width)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])

  return (
    <div ref={ref} className={`relative w-full overflow-hidden ${className}`} style={{ height: height * scale }}>
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width, height, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  )
}

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export const HERO_W = 1920
export const HERO_H = 960

export type HeroBox = {
  /** design px → CSS px */
  s: number
  /** full section width in design px (≥ 1920 on wide/short screens) */
  fullW: number
  /** x (design px) where the centred 1920-wide artboard starts */
  ox: number
}

/**
 * Full-screen hero frame. The artwork is a 1920×960 design artboard that is
 * scaled to fit the window (one screen tall, never taller than 2:1) and
 * centred. The child layer is `fullW` design px wide, so backgrounds, tears
 * and marquees can run edge to edge while centred content uses `ox`.
 */
export function HeroFrame({
  className = '',
  style,
  children,
}: {
  className?: string
  style?: React.CSSProperties
  children: (box: HeroBox) => ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const [size, setSize] = useState({ w: HERO_W, h: HERO_H })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const w = el.clientWidth
      setSize({ w, h: Math.min(window.innerHeight, (w * HERO_H) / HERO_W) })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  const s = Math.min(size.w / HERO_W, size.h / HERO_H)
  const fullW = size.w / s
  const ox = (fullW - HERO_W) / 2

  return (
    <section ref={ref} className={`relative w-full overflow-hidden ${className}`} style={{ height: size.h, ...style }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: fullW, height: HERO_H, transform: `scale(${s})` }}>
        {children({ s, fullW, ox })}
      </div>
    </section>
  )
}

/**
 * Tiny confetti engine: one fixed, click-through canvas over the page that only
 * animates while there are particles in flight. Particles live in *page*
 * coordinates and are drawn offset by the current scroll, so they scroll with
 * the page instead of sliding over it. `burst` takes viewport px.
 */

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  spin: number
  w: number
  h: number
  color: string
  life: number
  round: boolean
}

const GRAVITY = 0.32
const DRAG = 0.985

let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let raf = 0

function ensureCanvas() {
  if (canvas) return
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '60' })
  document.body.appendChild(canvas)
  ctx = canvas.getContext('2d')
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas!.width = Math.round(window.innerWidth * dpr)
    canvas!.height = Math.round(window.innerHeight * dpr)
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)
}

function frame() {
  if (!ctx || !canvas) return
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  const sx = window.scrollX
  const sy = window.scrollY
  const bottom = document.documentElement.scrollHeight + 40
  particles = particles.filter((p) => p.life > 0 && p.y < bottom)
  for (const p of particles) {
    p.vx *= DRAG
    p.vy = p.vy * DRAG + GRAVITY
    p.x += p.vx
    p.y += p.vy
    p.rot += p.spin
    p.life -= 1
    ctx.save()
    ctx.globalAlpha = Math.min(1, p.life / 30)
    ctx.translate(p.x - sx, p.y - sy)
    ctx.rotate(p.rot)
    ctx.fillStyle = p.color
    if (p.round) {
      ctx.beginPath()
      ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // flutter: squash the strip as it spins
      ctx.scale(1, Math.cos(p.rot * 2))
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
    }
    ctx.restore()
  }
  raf = particles.length ? requestAnimationFrame(frame) : 0
  if (!particles.length) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
}

/**
 * Spray confetti from (x, y). `angle` is the spray direction in degrees
 * (0 = right, −90 = up); `spread` is the cone width in degrees.
 */
export function burst(
  x: number,
  y: number,
  { count = 40, angle = -15, spread = 55, speed = 11, colors = ['#fa4616', '#0021a5', '#ffffff', '#fa4616', '#0021a5'] } = {},
) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ensureCanvas()
  for (let i = 0; i < count; i++) {
    const a = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180
    const v = speed * (0.45 + Math.random() * 0.75)
    const size = 5 + Math.random() * 5
    particles.push({
      x: x + window.scrollX,
      y: y + window.scrollY,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.4,
      w: size,
      h: size * (0.4 + Math.random() * 0.3),
      color: colors[(Math.random() * colors.length) | 0],
      life: 110 + Math.random() * 50,
      round: Math.random() < 0.2,
    })
  }
  if (!raf) raf = requestAnimationFrame(frame)
}

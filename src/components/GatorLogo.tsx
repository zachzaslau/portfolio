import { useEffect, useId, useRef, useState } from 'react'
import { burst } from './confetti'

/**
 * UF Gators logo that chomps: the upper head swings down and the lower jaw
 * swings up around the same hinge, snapping shut twice. Chomps once (no
 * confetti) when it first scrolls into view.
 *
 * Click it: plays one of `songs` (random first, then alternating) and keeps
 * chomping and spitting confetti — chomp, rest `pauseMs`, chomp — until
 * clicked again or the song ends.
 *
 * Rig (in the 679×414 image's own px):
 *  - full image: shown at rest, hidden while chomping (no seams at rest)
 *  - badge rings (orange / white / blue ovals fitted to the logo), clipped to
 *    the moving parts, so nothing is empty where they swing away
 *  - static rest: image minus JAW and HEAD (back of the head + badge)
 *  - lower jaw: image clipped to JAW, rotates up about HINGE
 *  - upper head: image clipped to HEAD, rotates down about HINGE, drawn on top
 *    so the upper teeth close over the lower ones
 * JAW and HEAD share the mouth line, so together they tile the gator.
 */

const W = 679
const H = 414
const HINGE = [151, 276] as const

// shared mouth line, left → right (just below the upper teeth)
const MOUTH =
  '177.3,196.7 192,230.2 244.9,230.2 291.8,231.9 327.1,230.2 350.6,217.3 371.1,206.7 403.4,205.5 432.8,202.6 479.7,202.6 ' +
  '497.4,208.5 538.5,206.7 556.1,202.6 597.2,193.8 616,198 630,214 639,236 645,258'
// lower jaw: mouth line, then down round the jaw tip, belly and back to the hinge
const JAW =
  MOUTH +
  ' 646,276 641.2,296.5 626,306 610,314 590,319 548,323 534,334 518,343 500,350 444.5,352.3 385.8,358.2 327.1,364.1 ' +
  '268.3,364.1 227.2,358.2 192,346.4 162.7,320 142.1,293.6 139.2,270.1 150.9,246.6 168.5,223.1'
// upper head: mouth line, then up round the snout tip, along the top of the
// head (13px outside the green — its full outline — so the badge ring stays put) and the back of the head
const HEAD =
  MOUTH +
  ' 660,180 662,150 662,126 667,112 675,104 680,96 682,88 680,80 673,72 652,61 644,57 636,52 628,43 620,32 612,29 604,29 596,32 588,36 580,45 572,40 564,38 556,38 548,39 540,40 532,43 524,48 516,52 508,58 500,66 492,67 484,67 476,69 468,70 460,71 452,71 444,71 436,71 428,70 420,69 412,68 404,67 396,65 388,64 380,63 372,61 364,61 356,60 348,59 340,45 332,39 324,33 316,28 308,26 300,25 292,27 284,31 276,45 268,43 260,43 252,51 244,44 236,38 228,34 220,31 212,30 204,30 196,31 188,34 180,39 172,48 165,58 150,84 138,110 140,160 150,200 168.5,223.1'
const toD = (pts: string) => 'M' + pts.split(' ').join(' L') + ' Z'
const JAW_D = toD(JAW)
const HEAD_D = toD(HEAD)
const BLUE = '#01329b'
const ORANGE = '#f55516'

const DUR = '.9s'
const CSS = `
.gator-jaw,.gator-head{transform-box:view-box;transform-origin:${HINGE[0]}px ${HINGE[1]}px}
.gator-chomp .gator-jaw{animation:gator-jaw ${DUR} both}
.gator-chomp .gator-head{animation:gator-head ${DUR} both}
.gator-chomp .gator-full{animation:gator-hide ${DUR} steps(1,end) both}
.gator-chomp{animation:gator-bob ${DUR} both}
@keyframes gator-jaw{
  0%{transform:rotate(0);animation-timing-function:cubic-bezier(.55,0,.8,.3)}
  14%{transform:rotate(-4.5deg);animation-timing-function:cubic-bezier(.2,.7,.3,1)}
  32%{transform:rotate(1deg);animation-timing-function:cubic-bezier(.55,0,.8,.3)}
  46%{transform:rotate(-4.5deg);animation-timing-function:cubic-bezier(.2,.7,.3,1)}
  66%{transform:rotate(.5deg);animation-timing-function:ease-in-out}
  100%{transform:rotate(0)}
}
@keyframes gator-head{
  0%{transform:rotate(0);animation-timing-function:cubic-bezier(.55,0,.8,.3)}
  14%{transform:rotate(4deg);animation-timing-function:cubic-bezier(.2,.7,.3,1)}
  32%{transform:rotate(-1deg);animation-timing-function:cubic-bezier(.55,0,.8,.3)}
  46%{transform:rotate(4deg);animation-timing-function:cubic-bezier(.2,.7,.3,1)}
  66%{transform:rotate(-.5deg);animation-timing-function:ease-in-out}
  100%{transform:rotate(0)}
}
@keyframes gator-hide{0%{opacity:0}100%{opacity:1}}
@keyframes gator-bob{
  0%,100%{transform:none}
  14%,46%{transform:scale(1.045) rotate(-1.5deg)}
  32%{transform:scale(.99)}
}
@media (prefers-reduced-motion:reduce){.gator-chomp .gator-jaw,.gator-chomp .gator-head,.gator-chomp .gator-full,.gator-chomp{animation:none}}
`

// where the mouth opens (fraction of the image) — confetti comes out here
const MOUTH_AT = [640 / W, 205 / H] as const
// confetti spits as the jaws reopen after each bite (ms into the 0.9 s chomp)
/**
 * Launch for a typical confetti piece (same drag / gravity as confetti.ts,
 * average speed) to come back to its start height dx px sideways: the
 * slowest speed (and its angle) that makes it.
 */
function aimLevel(dx: number): { angle: number; speed: number } {
  const dist = Math.abs(dx)
  for (let speed = 8; speed <= 60; speed += 1) {
    const v = speed * 0.825
    for (let deg = -2; deg >= -75; deg -= 1) {
      const a = (deg * Math.PI) / 180
      let px = 0
      let py = 0
      let vx = Math.cos(a) * v
      let vy = Math.sin(a) * v
      for (let i = 0; i < 600 && px < dist && vx > 0.05; i++) {
        vx *= 0.985
        vy = vy * 0.985 + 0.32
        px += vx
        py += vy
      }
      if (px >= dist && Math.abs(py) < 12) return { angle: dx < 0 ? -180 - deg : deg, speed }
    }
  }
  return { angle: dx < 0 ? -160 : -20, speed: 30 }
}

const SPITS = [
  { at: 290, count: 34 },
  { at: 595, count: 22 },
]

export function GatorLogo({
  src = '/images/uf-gator.png',
  songs = [],
  pauseMs = 1000,
  onPlayingChange,
  className = '',
  style,
  title = 'University of Florida',
}: {
  src?: string
  /** clicking plays one (random first, then alternating); clicking again stops */
  songs?: readonly string[]
  /** rest between chomps while a song plays */
  pauseMs?: number
  /** told whenever the song starts / stops */
  onPlayingChange?: (playing: boolean) => void
  className?: string
  style?: React.CSSProperties
  title?: string
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const ref = useRef<SVGSVGElement>(null)
  const [chomping, setChomping] = useState(false)
  const [playing, setPlaying] = useState(false)
  const notify = useRef(onPlayingChange)
  notify.current = onPlayingChange
  useEffect(() => notify.current?.(playing), [playing])
  const playingRef = useRef(false)
  const audiosRef = useRef<HTMLAudioElement[]>([])
  const gen = useRef(0)
  const lastSong = useRef<number | null>(null)
  const timers = useRef<number[]>([])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const spit = (count: number) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = r.left + r.width * MOUTH_AT[0]
    const y = r.top + r.height * MOUTH_AT[1]
    // fly to the horizontal middle of the screen at the mouth's height
    const dx = window.innerWidth / 2 - x
    const { angle, speed } = aimLevel(dx)
    burst(x, y, { count, angle, spread: 22, speed })
  }

  const chomp = (confetti = true) => {
    setChomping(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setChomping(true)))
    if (confetti) for (const s of SPITS) later(() => spit(s.count), s.at)
  }

  // one preloaded player per song, so a click starts instantly
  const players = () => {
    if (audiosRef.current.length !== songs.length) {
      audiosRef.current = songs.map((src) => {
        const a = new Audio(src)
        a.preload = 'auto'
        return a
      })
    }
    return audiosRef.current
  }

  const stop = () => {
    gen.current++ // anything still pending from the old play is now stale
    playingRef.current = false
    setPlaying(false)
    clearTimers()
    for (const a of audiosRef.current) {
      a.pause()
      a.currentTime = 0
    }
  }

  const toggle = () => {
    if (playingRef.current) return stop()
    if (!songs.length) return chomp()
    // random the first time, then alternate (a click-stop counts as an end)
    const i = lastSong.current === null ? Math.floor(Math.random() * songs.length) : (lastSong.current + 1) % songs.length
    lastSong.current = i
    const a = players()[i]
    const mine = ++gen.current
    a.currentTime = 0
    a.onended = () => mine === gen.current && stop()
    a.play().catch((err: DOMException) => {
      // only a real failure of *this* play stops the gator — not an older
      // play() that was interrupted by a pause / restart
      if (mine === gen.current && err.name !== 'AbortError') stop()
    })
    playingRef.current = true
    setPlaying(true)
    clearTimers()
    chomp()
  }

  // first chomp when it scrolls into view
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          chomp(false) // intro chomp: no confetti
          io.disconnect()
        }
      },
      { threshold: 0.9 },
    )
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // preload the songs as soon as the page loads; stop on unmount
  useEffect(() => {
    if (!songs.length) return
    players().forEach((a) => a.load())
    return () => {
      clearTimers()
      audiosRef.current.forEach((a) => a.pause())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songs.join('|')])

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      className={`cursor-pointer overflow-visible outline-none ${chomping ? 'gator-chomp' : ''} ${className}`}
      style={style}
      role="button"
      tabIndex={0}
      aria-pressed={playing}
      aria-label={playing ? `${title} — stop the fight song` : `${title} — play the fight song`}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggle()
        }
      }}
      onAnimationEnd={(e) => {
        if (e.animationName !== 'gator-jaw') return
        setChomping(false)
        // while the song plays: chomp, rest, chomp again…
        if (playingRef.current) later(() => playingRef.current && chomp(), pauseMs)
      }}
    >
      <title>{playing ? 'Click to stop' : title}</title>
      <style>{CSS}</style>
      <defs>
        <clipPath id={`jaw-${uid}`}>
          <path d={JAW_D} />
        </clipPath>
        <clipPath id={`head-${uid}`}>
          <path d={HEAD_D} />
        </clipPath>
        <clipPath id={`moving-${uid}`}>
          <path d={`${JAW_D} ${HEAD_D}`} />
        </clipPath>
        <clipPath id={`rest-${uid}`}>
          <path d={`M0 0 H${W} V${H} H0 Z ${JAW_D} ${HEAD_D}`} clipRule="evenodd" />
        </clipPath>
      </defs>

      <image className="gator-full" href={src} width={W} height={H} />

      {/* badge rings behind the moving parts */}
      <g clipPath={`url(#moving-${uid})`}>
        <ellipse cx={343} cy={207} rx={309} ry={204} fill={ORANGE} />
        <ellipse cx={343} cy={207} rx={276} ry={182} fill="#fff" />
        <ellipse cx={343} cy={207} rx={272} ry={178} fill={BLUE} />
      </g>

      <image href={src} width={W} height={H} clipPath={`url(#rest-${uid})`} />
      <g className="gator-jaw">
        <image href={src} width={W} height={H} clipPath={`url(#jaw-${uid})`} />
      </g>
      <g className="gator-head">
        <image href={src} width={W} height={H} clipPath={`url(#head-${uid})`} />
      </g>
    </svg>
  )
}

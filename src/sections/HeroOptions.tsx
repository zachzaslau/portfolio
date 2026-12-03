import { content } from '../content'
import { HeroFrame } from '../components/HeroFrame'
import { PaperTexture } from '../components/PaperTexture'
import { Portrait } from '../components/Portrait'
import { Signature } from '../components/Signature'
import { HandArrow } from '../components/HandArrow'
import { Marquee } from './Marquee'
import { Hero } from './Hero'

/**
 * Merged hero explorations — title + scrolling text + portrait in one
 * full-screen section. Each is shown at /option1 … /option5.
 * All coordinates are design px on a 1920×960 artboard (`ox` = artboard left
 * inside the full-width layer).
 */

const INK = '#161616'
const LIGHT = '#ececec'
const RED = '#ff1f2d'
const DARK = '#141414'
const NAME = [content.name]
const ROLE = [content.role]

function DarkBg() {
  return (
    <div className="absolute inset-0" style={{ background: DARK }}>
      <PaperTexture seed={21} dark opacity={0.22} />
    </div>
  )
}

/** arrow + self-writing name; (x, y) = arrow box top-left */
function SignedArrow({ x, y, color = INK }: { x: number; y: number; color?: string }) {
  return (
    <>
      <HandArrow color={color} className="absolute" style={{ left: x, top: y }} />
      <Signature text={content.hero.signature} color={color} className="absolute" style={{ left: x + 74, top: y + 92 }} />
    </>
  )
}

function TitleStack({ ox, top, color, size = 236 }: { ox: number; top: number; color: string; size?: number }) {
  return (
    <div className="absolute text-center" style={{ left: ox, top, width: 1920, color }}>
      <div className="display text-[50px] leading-none" style={{ color }}>
        {content.role}
      </div>
      <div className="display mt-[18px] leading-[0.74]" style={{ color, fontSize: size }}>
        Portfolio
      </div>
    </div>
  )
}

/* ─────────────────────────── 1 · Dark stage ─────────────────────────── */
export function HeroOption1() {
  return (
    <HeroFrame style={{ background: DARK }}>
      {({ ox }) => (
        <>
          <DarkBg />
          <TitleStack ox={ox} top={92} color={LIGHT} />
          <Marquee
            path="M-260 610 C 380 670, 900 770, 1240 700 S 1900 530, 2260 470"
            style={{ left: ox }}
            height={960}
            fontSize={190}
            iconSize={118}
          />
          <Portrait className="absolute" style={{ left: ox + 960 - 340, top: 330, width: 680, height: 910 }} />
          <SignedArrow x={ox + 1300} y={640} color={LIGHT} />
        </>
      )}
    </HeroFrame>
  )
}

/* ─────────────────────────── 3 · Crossed marquees ─────────────────────────── */
export function HeroOption3() {
  return (
    <HeroFrame style={{ background: DARK }}>
      {({ ox }) => (
        <>
          <DarkBg />
          {/* giant outlined PORTFOLIO behind everything */}
          <div
            className="display absolute whitespace-nowrap text-center text-[300px] leading-[0.74]"
            style={{ left: ox - 200, width: 2320, top: 360, color: 'transparent', WebkitTextStroke: '3px #444' }}
          >
            Portfolio
          </div>
          <Marquee
            items={NAME}
            path="M-320 150 C 500 190, 1300 600, 2240 820"
            style={{ left: ox }}
            height={960}
            fontSize={160}
            iconSize={100}
            loopMs={18000}
          />
          <Marquee
            items={ROLE}
            path="M-320 880 C 600 780, 1300 360, 2240 210"
            style={{ left: ox }}
            height={960}
            fontSize={160}
            iconSize={100}
            color={RED}
            loopMs={20000}
            reverse
          />
          <Portrait className="absolute" style={{ left: ox + 960 - 330, top: 300, width: 660, height: 883 }} />
          <SignedArrow x={ox + 1310} y={612} color={LIGHT} />
        </>
      )}
    </HeroFrame>
  )
}

/* ─────────────────────────── 4 · Red poster ─────────────────────────── */
export function HeroOption4() {
  return (
    <HeroFrame style={{ background: RED }}>
      {({ ox }) => (
        <>
          <div className="absolute inset-0" style={{ background: RED }}>
            <PaperTexture seed={7} opacity={0.5} />
          </div>
          <TitleStack ox={ox} top={92} color={INK} />
          <Marquee
            path="M-260 560 C 380 640, 900 740, 1240 680 S 1900 500, 2260 440"
            style={{ left: ox }}
            height={960}
            fontSize={200}
            iconSize={124}
            color={INK}
          />
          <Portrait outline="#f4f4f2" className="absolute" style={{ left: ox + 960 - 340, top: 330, width: 680, height: 910 }} />
          <SignedArrow x={ox + 1300} y={640} color={INK} />
        </>
      )}
    </HeroFrame>
  )
}

/* ─────────────────────────── 5 · Text wall ─────────────────────────── */
const WALL = [
  { y: 150, items: NAME, color: LIGHT, outline: undefined, reverse: false, loop: 26000 },
  { y: 330, items: ROLE, color: '#4a4a4a', outline: 2.5, reverse: true, loop: 30000 },
  { y: 510, items: NAME, color: RED, outline: undefined, reverse: false, loop: 22000 },
  { y: 690, items: ROLE, color: '#4a4a4a', outline: 2.5, reverse: true, loop: 28000 },
  { y: 870, items: NAME, color: LIGHT, outline: undefined, reverse: false, loop: 24000 },
]

export function HeroOption5() {
  const tape = Array.from({ length: 6 }, () => `${content.role} ✸ Portfolio ✸ ${content.name} ✸ `).join('')
  return (
    <HeroFrame style={{ background: DARK }}>
      {({ fullW, ox }) => (
        <>
          <DarkBg />
          {WALL.map((r, i) => (
            <Marquee
              key={i}
              items={r.items}
              path={`M-260 ${r.y} C 400 ${r.y + 40}, 1000 ${r.y - 40}, 1500 ${r.y} S 2100 ${r.y + 30}, 2260 ${r.y}`}
              style={{ left: ox }}
              height={960}
              fontSize={150}
              iconSize={94}
              color={r.color}
              outline={r.outline}
              reverse={r.reverse}
              loopMs={r.loop}
            />
          ))}
          <Portrait className="absolute" style={{ left: ox + 960 - 320, top: 230, width: 640, height: 857 }} />
          {/* caution-tape strip across the chest */}
          <div
            className="display absolute flex items-center overflow-hidden whitespace-nowrap text-[44px] leading-none"
            style={{ left: -40, width: fullW + 80, top: 770, height: 88, background: '#f4f4f2', color: INK, transform: 'rotate(-3deg)', boxShadow: '0 10px 24px rgba(0,0,0,.45)' }}
          >
            <span className="pl-[24px]">{tape}</span>
          </div>
        </>
      )}
    </HeroFrame>
  )
}

export const HERO_OPTIONS = [
  { Hero: HeroOption1, sheet: { tornTop: true, topBg: DARK } },
  { Hero: Hero, sheet: { tornTop: false, topBg: DARK } }, // chosen design (also the home page)
  { Hero: HeroOption3, sheet: { tornTop: true, topBg: DARK } },
  { Hero: HeroOption4, sheet: { tornTop: true, topBg: RED } },
  { Hero: HeroOption5, sheet: { tornTop: true, topBg: DARK } },
] as const

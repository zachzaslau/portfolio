import { content } from '../content'
import { HeroFrame, HERO_H, HERO_W } from '../components/HeroFrame'
import { PaperTexture } from '../components/PaperTexture'
import { TornPaper } from '../components/TornPaper'
import { Portrait } from '../components/Portrait'
import { WarpMarquee } from './WarpMarquee'

/**
 * Landing: a graph-paper sheet ripped open (V above, Λ below) onto a dark band
 * with the warped name marquee scrolling behind the portrait. The portrait
 * pokes out over the upper sheet and tucks under the lower one. Design px on a
 * 1920×960 artboard (`ox` = artboard left inside the full-width layer).
 */

const DARK = '#141414'

// V-shaped upper tear (point hidden behind the head) and Λ-shaped lower tear
// (peak under the chin), as if the portrait burst through the sheet
const TOP_EDGE: [number, number][] = [
  [-500, 40], [0, 96], [240, 146], [480, 200], [700, 258], [880, 306], [960, 326],
  [1050, 300], [1250, 246], [1480, 186], [1700, 136], [1920, 104], [2420, 44],
]
const BOTTOM_EDGE: [number, number][] = [
  [-500, 970], [0, 950], [260, 924], [520, 896], [760, 868], [960, 846],
  [1170, 870], [1420, 898], [1680, 926], [1920, 948], [2420, 970],
]
// lifts the whole composition so the rip's left/right ends (y 96 … 950) sit
// centred on the 960-tall screen
const LIFT = 43
// ribbon marquee: band centre (design px) at the middle of the screen
const MARQUEE_CENTER = 470 - LIFT
// portrait top (design px): whole face + collar inside the tear
const PORTRAIT_TOP = 24 - LIFT

const shift = (pts: [number, number][], dx: number) => pts.map(([x, y]) => [x + dx, y - LIFT] as [number, number])

export function Hero() {
  return (
    <HeroFrame style={{ background: DARK }}>
      {({ fullW, ox }) => {
        // keep the hero's graph grid in step with the full-width HELLO sheet
        // below it, whatever the hero's own scale is
        const k = fullW / HERO_W
        const g = 64 * k
        const gridStyle = {
          backgroundSize: `${g}px ${g}px`,
          backgroundPosition: `${50 * k}px ${(HERO_H + 54 * k) % g}px`,
        }
        return (
          <>
            {/* dark band + marquee */}
            <div className="absolute inset-0" style={{ background: DARK }}>
              <PaperTexture seed={21} dark opacity={0.22} />
            </div>
            {/* starts with the name centred */}
            <WarpMarquee style={{ left: ox }} centerY={MARQUEE_CENTER} height={HERO_H} />

            {/* upper sheet */}
            <TornPaper side="top" height={HERO_H} seed={5} textureSeed={11} edge={shift(TOP_EDGE, ox)} gridStyle={gridStyle} />

            {/* portrait: whole face + collar inside the tear; pokes out over the
                upper sheet, chest tucks under the lower sheet */}
            <Portrait
              href={content.linkedin}
              className="absolute"
              style={{ left: ox + 960 - 374, top: PORTRAIT_TOP, width: 747, height: 1000 }}
            />

            {/* lower sheet */}
            <TornPaper side="bottom" height={HERO_H} seed={9} textureSeed={15} edge={shift(BOTTOM_EDGE, ox)} gridStyle={gridStyle} />
          </>
        )
      }}
    </HeroFrame>
  )
}

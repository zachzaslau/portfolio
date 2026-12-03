import { Stage } from '../components/Stage'
import { PaperTexture } from '../components/PaperTexture'
import { TornPaper } from '../components/TornPaper'
import { AboutContent } from './AboutContent'

/**
 * Stand-alone HELLO page (used under the merged heroes). Either a plain graph
 * paper sheet, or one whose top edge is torn over the hero's background colour.
 */
export function AboutSheet({ tornTop = true, topBg = '#141414' }: { tornTop?: boolean; topBg?: string }) {
  const H = 1024 // 16 grid rows (room for the gator's note at the bottom)
  if (!tornTop) {
    return (
      <Stage height={H}>
        <div className="graph-grid absolute inset-0">
          <PaperTexture seed={11} />
          <AboutContent />
        </div>
      </Stage>
    )
  }
  return (
    <Stage height={H}>
      <div className="absolute inset-0" style={{ background: topBg }} />
      <TornPaper
        side="bottom"
        height={H}
        seed={23}
        textureSeed={11}
        edge={[
          [0, 46],
          [180, 22],
          [420, 38],
          [700, 30],
          [980, 52],
          [1260, 34],
          [1560, 44],
          [1920, 26],
        ]}
      >
        <AboutContent />
      </TornPaper>
    </Stage>
  )
}

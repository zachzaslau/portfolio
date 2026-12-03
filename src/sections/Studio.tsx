import { content } from '../content'
import { Stage } from '../components/Stage'
import { PaperTexture } from '../components/PaperTexture'

const cards = [
  { cx: 400, cy: 344, rot: 10.5, z: 1 },
  { cx: 984, cy: 377, rot: -5.5, z: 2 },
  { cx: 1572, cy: 343, rot: 7.5, z: 3 },
]

/** Section 4 — Featured Projects: three tilted polaroids (photo + blank strip). */
export function Studio({ heading = false }: { heading?: boolean }) {
  // with `heading`, "THE STUDIO" sits above the cards (used on the /optionN pages)
  const dy = heading ? 170 : 0
  return (
    <Stage height={900 + dy}>
      <div className="graph-grid absolute inset-0" style={{ backgroundPosition: '-14px -26px' }}>
        <PaperTexture seed={31} />
        {heading && (
          <h2 className="display absolute left-0 top-[86px] w-full text-center text-[64px] leading-[0.74]">{content.studio.heading}</h2>
        )}
        {content.studio.polaroids.map((p, i) => {
          const c = cards[i]
          return (
            <figure
              key={i}
              className="absolute m-0 h-[620px] w-[520px] bg-[#f6f5f0] p-[26px] pb-0"
              style={{
                left: c.cx - 260,
                top: c.cy - 310 + dy,
                zIndex: c.z,
                transform: `rotate(${c.rot}deg)`,
                boxShadow: '0 18px 28px -8px rgba(0,0,0,0.45), 0 2px 4px rgba(0,0,0,0.2)',
              }}
            >
              <img src={p.photo} alt="" className="block h-[405px] w-full object-cover" />
            </figure>
          )
        })}
      </div>
    </Stage>
  )
}

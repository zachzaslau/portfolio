import { useState } from 'react'
import { content } from '../content'
import { Scribble } from '../components/Scribble'
import { SkillTile } from './SkillTile'
import { LocationMap } from '../components/LocationMap'
import { GatorLogo } from '../components/GatorLogo'

/**
 * HELLO page content (intro, education, skills, experience), positioned in
 * design px on a 1920-wide sheet whose graph grid has lines at
 * x = 50 + 64n, y = 54 + 64n (the default .graph-grid offset).
 */
// state map: right edge on the skills grid's right edge (1138 + 5·96 + 4·32 = 1746),
// i.e. left = 1746 − map width (NJ at 128px tall is 70px wide), relative to x=1138
const MAP_LEFT = 1746 - 70 - 1138
// space between the company header ("Internship") and the first role
const ROLES_GAP = 2
// Florida map (education): top-left in design px
// 29px right of the widest education line (which ends at x = 827)
const FL_LEFT = 856
const FL_TOP = 846 - 64
// size of the hand-drawn notes
const NOTE_SCALE = 0.8

export function AboutContent() {
  const a = content.about
  const [gatorEverPlayed, setGatorEverPlayed] = useState(false)
  const [gatorDone, setGatorDone] = useState(false)
  const onGatorPlaying = (p: boolean) => {
    if (p) setGatorEverPlayed(true)
    else if (gatorEverPlayed) setGatorDone(true)
  }
  // gator note: "Click me!" (redraws) → first click: "Click to stop!" draws once and
  // stays for the song → first song stops (click or end): it fades and stays gone
  // (even on later plays) until reload
  // map notes disappear for good (until reload) on first hover
  const [mapHovered, setMapHovered] = useState(false)
  const [flHovered, setFlHovered] = useState(false)
  return (
    <>
    {/*
      Everything below snaps to this sheet's 64px graph grid
      (vertical lines at x = 50 + 64n, horizontal at y = 54 + 64n):
      left edges sit on vertical lines, text baselines on horizontal lines
      (body copy on a 32px half-grid rhythm), tiles on grid intersections.
    */}

    {/* left column: intro + education (x = 178) */}
    {/* HELLO: cap top on y=118, baseline on y=246 (two cells tall); x nudged for the H side-bearing */}
    <h2 className="display absolute left-[165px] top-[115px] text-[186px] leading-[0.74]">Hello</h2>
    {/* first baseline y=310, then every 32px */}
    <div className="body-copy absolute left-[178px] top-[286px] w-[860px] text-[23px] leading-[32px]">
      <p className="font-bold text-ink">{a.greeting}</p>
      {a.paragraphs.map((p, i) => (
        <p key={i} className="mt-[32px]">
          {p}
        </p>
      ))}
    </div>
    {/* baseline y=758 */}
    <h3 className="display absolute left-[175px] top-[714px] text-[62px] leading-[0.74]">Education</h3>
    {/* school logo (120px wide, x=178, centred on the 3 lines) · text at x=318, baselines y=822, 854, 886 */}
    <div className="body-copy absolute left-[178px] top-[798px] pl-[140px] text-[23px] leading-[32px]">
      <div className="absolute left-0 top-1/2 w-[120px] -translate-y-1/2">
        <GatorLogo
          src={a.education.logo}
          songs={a.education.gator.songs}
          pauseMs={a.education.gator.pauseMs}
          onPlayingChange={onGatorPlaying}
          className="block h-auto w-full"
        />
      </div>
      <p className="font-bold text-ink">{a.education.degree}</p>
      <p>{a.education.college}</p>
      <p>{a.education.school}</p>
    </div>
    {/* Florida: 128px tall like New Jersey, just right of the education lines, centred on them */}
    <LocationMap
      place={a.education.location}
      height={128}
      onHover={() => setFlHovered(true)}
      className="absolute"
      style={{ left: FL_LEFT, top: FL_TOP }}
    />

    {/* right column: skills + experience (x = 1138) */}
    {/* baseline y=182 */}
    <h3 className="display absolute left-[1135px] top-[138px] text-[62px] leading-[0.74]">Skills</h3>
    {/* 96px tiles on a 128px pitch: every tile's top-left is a grid intersection */}
    <div className="absolute left-[1138px] top-[246px] grid grid-cols-[repeat(5,96px)] gap-[32px]">
      {a.skills.map((s) => (
        <SkillTile key={s} skill={s} size={96} />
      ))}
    </div>
    {/* baseline y=566 */}
    <h3 className="display absolute left-[1135px] top-[522px] text-[62px] leading-[0.74]">Experience</h3>
    {/*
      Experience, grouped by company:
        logo 96px at x=1138 (on its own, left of the header)
        company + detail at x=1266, baselines y=630, 662
        a small gap, then the roles timeline: dots flush with the header's
        left edge (x=1266), role text at x=1306
        one state map, centred on the roles timeline, right edge flush with the skills
        grid (x=1746); hovering it shows the place
    */}
    <div className="body-copy absolute left-[1138px] top-[606px] text-[23px] leading-[32px]">
      {a.experience.map((g, gi) => {
        const n = g.roles.length
        const rolesTop = 64 + ROLES_GAP
        const rolesH = n * 64 + (n - 1) * 32
        const groupH = rolesTop + rolesH
        return (
          <div key={gi} className={`relative pl-[128px] ${gi ? 'mt-[64px]' : ''}`} style={{ height: groupH }}>
            <a href={g.url} target="_blank" rel="noopener noreferrer" aria-label={`${g.company} website`} className="absolute left-0 top-0 block h-[96px] w-[96px] transition-transform duration-150 hover:scale-[1.04]">
              <img src={g.logo} alt={g.company} title={g.company} className="h-full w-full object-contain" draggable={false} />
            </a>
            <p className="display text-[27px]" style={{ lineHeight: '32px' }}>
              {g.company}
            </p>
            <p style={{ color: '#6a6a6a' }}>{g.detail}</p>

            <ol className="relative pl-[40px]" style={{ marginTop: ROLES_GAP }}>
              {/* rail joining the role dots (dot centres at x=7, y=16 of each role) */}
              {n > 1 && <span aria-hidden className="absolute left-[6px] top-[16px] bottom-[48px] w-[2px] bg-ink" />}
              {g.roles.map((r, ri) => (
                <li key={ri} className={`relative ${ri ? 'mt-[32px]' : ''}`}>
                  <span
                    aria-hidden
                    className="absolute left-[-40px] top-[9px] h-[14px] w-[14px] rounded-full border-[2.5px] border-ink"
                    style={{ background: ri === 0 ? '#ff1f2d' : '#f4f4f2' }}
                  />
                  <p className="font-bold text-ink">{r.title}</p>
                  <p style={{ color: '#6a6a6a' }}>{r.years}</p>
                </li>
              ))}
            </ol>

            <LocationMap place={g.location} height={128} onHover={() => setMapHovered(true)} className="absolute" style={{ left: MAP_LEFT, top: rolesTop + (rolesH - 128) / 2 }} />
          </div>
        )
      })}
    </div>

    {/* hand-drawn notes (redraw every 8 s), drawn at 80% */}
    {/* gator: arrow up at its belly, note running off to the right */}
    <Scribble
      key={gatorEverPlayed ? 'stop' : 'play'}
      text={gatorEverPlayed ? 'Click to stop!' : 'Click me!'}
      head="M52 8 L40 26 M52 8 L64 24"
      shaft="M52 9 C44 40 50 72 78 84 C92 89 106 89 120 86"
      textAt={[130, 98]}
      // arrow tip (52, 8 in the note) → the gator's centre (x = 238), just under its belly (y ≈ 894)
      scale={NOTE_SCALE}
      box={{ left: 238 - 52 * NOTE_SCALE, top: 894 - 8 * NOTE_SCALE, width: 420, height: 112 }}
      delayMs={gatorEverPlayed ? 0 : 1000 /* first one waits for the intro chomp */}
      hold={gatorEverPlayed}
      gone={gatorDone}
    />
    {/* New Jersey: note to the upper right, arrow curls left and down onto the state */}
    {!mapHovered && (
      <Scribble
        text="Hover"
        head="M14 84 L3 70 M14 84 L27 73"
        shaft="M14 83 C20 46 56 30 92 34"
        textAt={[100, 46]}
        fontSize={40}
        // arrow tip (14, 84 in the note) → 12px above New Jersey's northern point (x = 1712, y = 688)
        scale={NOTE_SCALE}
        box={{ left: 1138 + MAP_LEFT + 36 - 14 * NOTE_SCALE, top: 688 - 12 - 84 * NOTE_SCALE, width: 200, height: 96 }}
      />
    )}
    {/* Florida: "Hover" right of EDUCATION, arrow runs right then down onto the state */}
    {!flHovered && (
      <Scribble
        text="Hover"
        head="M214 70 L203 57 M214 70 L226 58"
        shaft="M104 26 C140 20 186 18 204 34 C212 42 214 56 214 69"
        textAt={[0, 40]}
        fontSize={40}
        // arrow tip (214, 70 in the note) → 12px above Florida's top edge (76px into the map)
        scale={NOTE_SCALE}
        box={{ left: FL_LEFT + 76 - 214 * NOTE_SCALE, top: FL_TOP - 12 - 70 * NOTE_SCALE, width: 240, height: 80 }}
      />
    )}
    </>
  )
}

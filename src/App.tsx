import { Hero } from './sections/Hero'
import { AboutSheet } from './sections/AboutSheet'
import { Studio } from './sections/Studio'
import { HERO_OPTIONS } from './sections/HeroOptions'

/** /option1 … /optionN preview alternative merged heroes; / is the site. */
function optionFromPath() {
  const m = window.location.pathname.match(/^\/option(\d+)\/?$/)
  const n = m ? Number(m[1]) : 0
  return n >= 1 && n <= HERO_OPTIONS.length ? n : 0
}

export default function App() {
  const option = optionFromPath()
  const { Hero: TopHero, sheet } = option ? HERO_OPTIONS[option - 1] : { Hero, sheet: { tornTop: false } }
  return (
    <main className="mx-auto w-full max-w-[1920px]">
      <TopHero />
      <AboutSheet {...sheet} />
      <Studio heading />
      {/* "Logos & Marks" scrolling strip + the rest of the portfolio go here */}
    </main>
  )
}

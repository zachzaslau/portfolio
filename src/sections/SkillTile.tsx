// Official full-colour logos, from devicon (MIT) — see src/assets/skills/
import python from '../assets/skills/python.svg'
import java from '../assets/skills/java.svg'
import cplusplus from '../assets/skills/cplusplus.svg'
import javascript from '../assets/skills/javascript.svg'
import react from '../assets/skills/react.svg'
import html5 from '../assets/skills/html5.svg'
import css3 from '../assets/skills/css3.svg'
import git from '../assets/skills/git.svg'
import github from '../assets/skills/github.svg'
import n8n from '../assets/skills/n8n.svg'

export type Skill = 'Python' | 'Java' | 'C++' | 'JavaScript' | 'React' | 'HTML' | 'CSS' | 'Git' | 'GitHub' | 'n8n'

const LOGOS: Record<Skill, string> = {
  Python: python,
  Java: java,
  'C++': cplusplus,
  JavaScript: javascript,
  React: react,
  HTML: html5,
  CSS: css3,
  Git: git,
  GitHub: github,
  n8n: n8n,
}

// wide, short marks read small at the default size — nudge them up
const SCALE: Partial<Record<Skill, number>> = { n8n: 1.3 }

/** App-icon tile (`size` × `size` design px): white rounded square with the colour logo inset. */
export function SkillTile({ skill, size = 96 }: { skill: Skill; size?: number }) {
  const logo = Math.round(size * 0.6 * (SCALE[skill] ?? 1))
  return (
    <div
      title={skill}
      className="flex items-center justify-center bg-white"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.225,
        boxShadow: '0 0 0 1px rgba(0,0,0,0.07), 0 2px 3px rgba(0,0,0,0.10), 0 8px 18px -4px rgba(0,0,0,0.22)',
      }}
    >
      <img src={LOGOS[skill]} alt={skill} width={logo} height={logo} className="block" draggable={false} />
    </div>
  )
}

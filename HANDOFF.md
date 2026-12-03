# Handoff: Portfolio recreation (React + TS + Tailwind)

## Goal
Recreate the Behance project **"GRAPHIC DESIGN PORTFOLIO 2026"**
(https://www.behance.net/gallery/252076827/GRAPHIC-DESIGN-PORTFOLIO-2026) as a React + TypeScript + Tailwind site.
The animations should match the original exactly. The original designer's photos and artwork are replaced with placeholders, and Zach will swap in his own later.

**Scope:** start at the top of the page and stop where the graph paper ends and the scrolling **"LOGOS & MARKS"** strip begins. Nothing below that has been built yet.

## Location & run
- Project folder: `~/Desktop/portfolio` (macOS)
- Stack: Vite 8, React 19, TypeScript, Tailwind v4 (`@tailwindcss/vite`), fonts via `@fontsource-variable/archivo` (wdth axis), `@fontsource/shadows-into-light`, `@fontsource/reenie-beanie`
- **`npm install` has NOT been run on the Mac yet.** Run `npm install && npm run dev`.
- It builds cleanly (`tsc -b && vite build`). It was checked in headless Chromium at 1920px with no console errors.

## How the reference was analyzed
The Behance page is just a stack of GIF/PNG modules, all on `mir-s3-cdn-cf.behance.net/project_modules/...`:
1. `source/abda80252076827.6a520c2e6807d.gif`: hero, 1920×1080, 160 frames, **11.75s** loop
2. `source/35b2c6252076827.6a4638d2e6df8.gif`: HELLO/about, 203 frames at 80ms, **16.24s** loop
3. `source/753c5a252076827.6a588cce43a1d.gif`: warped marquee + portrait, 554 frames at 40ms, **22.16s** loop
4. `1400_webp/590da3252076827.6a5e52dd35779.png`: polaroids on graph paper (1400×656, static)
5. `1400/254e3d252076827.6a4f80d8255e1.gif`: 1400×55 "LOGOS & MARKS" scrolling strip. **Scope ends before this one.**

The CDN is blocked from the cloud container (proxy 403), but it loads in Chrome. Frames were decoded in the browser with `ImageDecoder` and drawn into contact sheets on a canvas.

## Architecture
Every section is drawn on a fixed **1920px design canvas** using `Stage` (`src/components/Stage.tsx`). Stage scales the canvas to the window width with a ResizeObserver plus `transform: scale`. All positions are hard-coded in design px that were measured from the GIF frames.

| File | What it is |
|---|---|
| `src/content.ts` | **All editable text and image paths** (name, bio, skills, experience, marquee words, polaroid quotes) |
| `src/index.css` | Tailwind theme, `.display` (Archivo 900, `font-stretch:125%`, uppercase), `.body-copy`, `.graph-grid` (64px grid), and **all keyframes** |
| `src/components/Stage.tsx` | 1920-wide scaled canvas |
| `src/components/PaperTexture.tsx` | crumpled-paper SVG filter (feTurbulence + feDiffuseLighting); `dark` variant for the black band |
| `src/components/torn.ts`, `TornPaper.tsx` | seeded jagged torn-edge generator; graph paper clipped with `clip-path: path()` plus a white fibrous rim and drop shadow |
| `src/components/Marks.tsx` | Burst / Sparkle / Club marks |
| `src/sections/Hero.tsx` | "DESIGNER / ILLUSTRATOR … 2026", "PORTF[face]LIO", hand-drawn arrow, handwritten signature, marks row |
| `src/sections/FaceIllustration.tsx` | **placeholder** SVG face. Animated groups: `.eye-pupils` (glances) and `.eye-lids` (blinks) |
| `src/sections/AboutAndPortrait.tsx` | Sections 2+3 on one **1920×2160** stage (the portrait overlaps both): HELLO page with selection frame, skills, experience, education; red-outlined portrait; lower torn page with "THE STUDIO" heading |
| `src/sections/SkillTile.tsx` | Ps/Ai/Ae/Pr letter tiles plus generic paint and 3D tiles (not the real logos) |
| `src/sections/Marquee.tsx` | warped marquee. Each glyph/icon is placed along an SVG path every frame (`getPointAtLength` + tangent rotation). Glyph widths are measured with SVG `getStartPositionOfChar`. One pass takes 22.16s. Path constant `PATH`, `FONT_SIZE=212`, `ICON=132` |
| `src/sections/Studio.tsx` | 1920×900; 3 polaroids (rotations 10.5° / -5.5° / 7.5°), handwritten quotes |
| `public/images/*.svg` | placeholders: `about-cutout`, `portrait-cutout`, `polaroid-1..3` |
| `README.md` | user-facing instructions |

## Animation timelines (matched to the GIFs)
- **Hero, 11.75s:** arrowhead draws 4.6–5.6%, shaft 5.6–9.8%, signature clip-reveal 10.2–39.6%. Eyes: glance left 51.5–55%, glance right 59.5–63%, blink 64.6–68.6%, look right 70.5–78.5%, blink 82.9–86.5%.
- **About, 16.24s:** the frame is empty, then a white silhouette flashes at 0.985–1.97% and again at 3.94–4.93%, then the photo shows. The placeholder uses a 3D `rotateY` turnaround (2 turns per loop). If `about.turnaroundVideo` is set, a `<video>` is used instead.
- **Portrait red outline:** chained CSS `drop-shadow` filters, so it adapts to any transparent cut-out.
- All animations respect `prefers-reduced-motion`.

## Decisions made
- The original's photos, face illustration, bio and Adobe/Procreate/Blender logos were not copied. Placeholders and generic tiles are used instead, and the name is "Your Name".
- In every frame of the original, the heading at the bottom of GIF 3 is cut off at "THE STU". It was completed as **"THE STUDIO"** (editable in `content.ts`).
- The polaroid quotes were kept as-is. They are famous quotes, and Zach can edit them.

## Next steps / open items
1. Run `npm install && npm run dev` on the Mac and check it visually.
2. Zach replaces the placeholders: cut-out PNGs, polaroid photos, his own face SVG (keep `eye-pupils`/`eye-lids`), and the text in `content.ts`.
3. Optional fine-tuning against the reference: the marquee curve (`PATH` in `Marquee.tsx`), the outline thickness, paper texture strength (`PaperTexture.tsx` surfaceScale/matrix), and body font (currently Archivo at 112% width).
4. Future: build the "LOGOS & MARKS" scrolling strip and everything after it (a slot is marked in `src/App.tsx`).

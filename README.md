# Portfolio 2026

React + TypeScript + Tailwind CSS (v4) + Vite.

```bash
npm install
npm run dev
```

## Make it yours

- **All text** lives in `src/content.ts` (name, bio, skills, experience, marquee words, quotes).
- **Photos** live in `public/images/` — replace the placeholder SVGs (keep the names or update the paths in `content.ts`):
  - `portrait.png` → head-and-shoulders cut-out, transparent background (the red sticker outline is generated automatically)
  - `polaroid-1/2/3.svg` → the three polaroid photos
- **Face illustration:** `src/sections/FaceIllustration.tsx` is a placeholder drawing. Replace it with your own SVG and keep the
  `eye-pupils` (glances) and `eye-lids` (blinks) groups so the eye animation still works.

## Layout

Every section is drawn on a fixed 1920-px-wide canvas (`Stage`) and scaled to the screen width, so positions and timings match the reference 1:1.

| Section | File | Loop |
| --- | --- | --- |
| PORTF(face)LIO title card | `src/sections/Hero.tsx` | 11.75 s — arrow draws, signature writes on, eyes glance + blink |
| HELLO / skills / experience | `src/sections/AboutAndPortrait.tsx` | static |
| Warped name marquee + portrait | `src/sections/Marquee.tsx` | 22.16 s per pass |
| The Studio polaroids | `src/sections/Studio.tsx` | static |

Animation keyframes are in `src/index.css`.

# Redesign A: "Swell"

Status: implemented on `redesign/swell`. One of two alternative visual directions
(the other is "Chillida"). Supersedes the visual part of PR #14.

## Concept

The site is a showcase for companies hiring and freelance clients. Boldness is spent
once: the name, set huge in a wide display face, over a Klein-blue sea of ridgelines that
look like a surf-forecast chart. Everything else is quiet typography on paper.

The career is shown as a tide chart: each job is one wave, taller for longer tenure,
wider for longer duration, on a shared time axis. The current role is the only Sun-coloured
element.

## Tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| Klein | `#1A2CCF` | `#1A2CCF` | hero ground, primary action fill |
| Paper | `#F3F2FF` | `#0A0F3C` (Ink) | page background; text on Klein |
| Ink | `#0A0F3C` | `#F3F2FF` (Paper) | body text; dark-mode background |
| Spray | `#A8F0E0` | `#A8F0E0` | secondary lines on Klein; links and chart strokes in dark |
| Sun | `#FFC93C` | `#FFC93C` | ONLY current/active state and focus ring |

Implemented as `light-dark()` pairs on `:root`. The existing `color-scheme` meta and
`:root.theme-dark` class keep working: `color-scheme` drives `light-dark()` resolution.

Dark mode: Ink background, Paper text, hero stays Klein.

## Type

- Display: **Anybody** (variable, `wdth` 50-150, `wght` 100-900), Astro Fonts API
  (google provider) with `experimental.variableAxis.wdth` requested.
  - Hero name: `font-stretch: 150%`, weight 800, mixed case, `clamp(3rem, 11vw, 10rem)`,
    line-height 0.9, letter-spacing -0.01em.
  - Section headings: `font-stretch: 100%`, weight 700.
- Body: **Newsreader** 400 / 600 and italic 400. 1.125rem, line-height 1.7, measure <= 70ch.
- Replaces Rubik and Public Sans.

## Hero

- Full-viewport-height section on Klein.
- ~40 white SVG ridgelines behind the name. Generated in a small client script from seeded
  smooth noise (sum of sines). Stroke 1-1.5px, opacity 35-70%; lower lines have larger amplitude.
- Slow phase drift via requestAnimationFrame (~60s cycle). Lines bulge gently toward the
  pointer (lerped).
- Animation pauses when the hero is off-screen (IntersectionObserver). Under
  `prefers-reduced-motion: reduce` the static frame is shown and no loop runs.
- The initial static SVG frame is rendered server-side in the Astro frontmatter, so there is
  no blank hero before JS and no layout shift.
- Portrait: duotone Klein/white (grayscale plus mix-blend-mode over Klein), tall
  poster crop, overlapping the waves on the right on desktop; below the name on mobile.
- Under the name: "Software & AI engineer" (Newsreader italic), primary mailto action
  (solid Paper rectangle, 2px radius) and "View All" as underlined text to /work/.

## Navigation

- Minimal text over the Klein hero: name left; Work, About, theme toggle right.
- Paper / Ink on other pages.

## Home sections

1. Hero (above).
2. Experience tide chart: SVG, one smooth wave per work entry, chronological
   left to right (oldest to newest, `sortByNewest` reversed). Height proportional to tenure
   in months (end missing = today), width proportional to duration on a time axis.
   Current role filled Sun; others stroked Klein (Spray in dark). Years along the baseline
   (tabular numerals). Each bump links to `/work/<id>/` with accessible name
   "<role>, <company>, <period>". Scales to 320px without horizontal scroll; labels reduce on
   narrow screens.
3. Below the chart: a plain list, newest first: period (`formatPeriod`), role, company,
   description. No cards.
4. What I do (three columns), technical skills as an inline list, contact. Quiet: Paper
   background, Newsreader, generous whitespace, headings in Anybody at wdth 100, weight 700.

## Other pages

- `/work/`: the same list with small duotone thumbnails that keep
  `view-transition-name: work-${id}`.
- `/work/<id>/`: shorter Klein header band with static waves (same component, no pointer
  interaction); role in Anybody wide; metadata; image; body <= 70ch.
- `/about/`: follows the system.
- `/404`: waves hero with "Page not found".

## Removed

- `.backgrounds` layers in BaseLayout, noise, `public/assets/backgrounds/`.
- Gradients, shadows, purple tokens, the gradient-filled Icon variant.
- Unused components (grep before deleting).

## Avoid

All-caps labels; `·` meta strings; `→` on links; card grids; per-section entrance
animations; hover transforms.

Focus ring: 3px Sun outline plus 2px Ink inner box-shadow.

Theme: follows the OS unless the user toggles. Persisted only on toggle click (the
MutationObserver in MainHead no longer persists on every class change).

## Contrast

Computed in the verification section of the PR. Target: >= 4.5:1 for text in both themes.

## Copy changes

See the PR body. Only the hero subtitle changes ("Software & AI engineer", derived from the
existing role). Everything else stays as-is.

## Verification

- `npm run lint`, `npm run build` (0 errors, 0 warnings), `npm test` (unit + smoke).
- Screenshots of /, /work/, /work/adevinta/, /about/ at 1440x900 and 390x844, light and dark.
- Lighthouse mobile on `/`: performance >= 90 target.

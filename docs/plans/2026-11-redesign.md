# Redesign — visual identity (PR 1, part B)

Brief: tomasmadariaga.com is the showcase of Tomas's professional profile for **companies hiring** and
**freelance clients looking for software & AI work**. English only. No location selling point.
The job of the site: in ~30 seconds a visitor understands the seniority and track record, then gets in touch.

PR 1 changes the visual identity and structure only. **Copy stays as-is** (rewritten in PR 2).

## Tokens

### Color (light / dark)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--ink` | `#13212B` | `#E4ECEC` | text |
| `--foam` | `#F4F7F6` | `#0D1A22` | page background |
| `--atlantic` | `#0F5C6E` | `#5FB3B3` | links, primary actions, active nav |
| `--swell` | `#5FB3B3` | `#2D7F8C` | secondary lines, timeline rail, borders tint |
| `--buoy` | `#F2C14E` | `#F2C14E` | ONE highlight only: current-role marker on the timeline + focus ring |
| `--muted` | `#4E6470` | `#9DB1B6` | secondary text (must pass 4.5:1 on foam) |
| `--line` | `#D5E0E0` | `#1F333D` | hairlines |

Origin: the Atlantic palette of the surf portrait; replaces the stock template's purple gradients.
Use `light-dark()` with the existing `color-scheme` mechanism. Body background is flat `--foam`:
**remove the decorative background images + noise** (`.backgrounds` layers in BaseLayout and `public/assets/backgrounds/`).

### Type
- Display: **Bricolage Grotesque** (variable; use `font-stretch`/`wdth` and `opsz` axes). Weights 400–700.
- Body/UI: **Atkinson Hyperlegible Next**, 400 / 700 + 400 italic.
- Load both with the Astro Fonts API (google provider), replacing Rubik / Public Sans.
- Scale (major third, 1.25): 0.8 / 1 / 1.25 / 1.563 / 1.953 / 2.441 / 3.052 rem; body 1.0625rem, line-height 1.6; headings 1.1.
- Hero name: `clamp(3.25rem, 9vw, 7.5rem)`, Bricolage at its widest width, tight tracking (-0.02em), weight 700. This is the one bold element of the site.
- Measure: body text max 68ch. Sentence case everywhere. No all-caps labels, no `·`-joined meta strings, no `→` on links.

### Layout
Left-aligned throughout; content column max ~72rem with 1.5rem gutters (1rem on mobile).

```
┌───────────────────────────────────────────────────────────┐
│ Tomas Madariaga                      Work  About   ◐      │  nav: plain text, no floating pill
├───────────────────────────────────────────────────────────┤
│ TOMAS                                      ┌──────────┐   │
│ MADARIAGA                                  │ portrait │   │  name huge (wide axis); portrait 4:5,
│ positioning sentence (existing tagline)    │          │   │  small radius, no blob shape
│ [Email me]  View work                      └──────────┘   │
├───────────────────────────────────────────────────────────┤
│ What I do       3 columns: title + 1–2 lines, no boxes    │
├───────────────────────────────────────────────────────────┤
│ Experience                                                │
│ ● 2018 – now   Senior Software Engineer, Adevinta         │  timeline: real career sequence;
│ │              description                                │  buoy dot only on current role;
│ ○ 2018         Lead Front End Engineer, Redpoints         │  rail in --swell; years tabular-nums
│ ○ …                                                       │  rows link to /work/<id>/
├───────────────────────────────────────────────────────────┤
│ Skills   React, Node.js, Web performance, …  (inline list)│
├───────────────────────────────────────────────────────────┤
│ Contact heading, email link, LinkedIn, GitHub             │  replaces gradient CTA block
└───────────────────────────────────────────────────────────┘
```
- Mobile: portrait goes above or below the name block (not beside); timeline period sits above the role.
- `/work/`: same timeline component with a small thumbnail per row (keeps the image→detail view transition).
- `/work/<id>/`: left-aligned header (role, company link, period, location from frontmatter, tags as plain outlined text), image, body at 68ch.
- `/about/`: same type system; education as a simple list.
- Pills: plain outlined tags (1px `--line`, small radius), not filled purple.
- Radius: 0.375rem for images/tags only; buttons are text-shaped (one primary filled `--atlantic`, rest text links).
- Shadows: none.

### Motion
Only the cross-document view transition (already in place). Remove decorative hover gradients/transforms; hover = underline / color change. Respect `prefers-reduced-motion`.

## Principles
1. Spend boldness once: the name. Everything else quiet, typographic, generous whitespace.
2. Structure is information: the timeline exists because the career is a sequence; no decorative cards, numbers or eyebrows.
3. Quality floor: responsive to 320px, visible focus (`--buoy` outline), 4.5:1 contrast in both themes, no layout shift.

## Review against the brief
- Dropped the template's purple gradient + glassy pill nav (generic, unrelated to the person).
- Considered a dark + neon "AI" look — rejected: it's a cliché and the audience includes hiring companies.
- Kept a light-first foam background (not cream) and a single yellow highlight used functionally, not decoratively.

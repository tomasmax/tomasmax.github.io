# Redesign B — "Chillida"

Direction B of two alternative visual redesigns (the other is "Swell"). This PR supersedes the visual part of PR #14.
Technical fixes already on the branch are kept: structured work frontmatter, `formatPeriod` / `sortByNewest` / `latestWork`,
color-scheme theme meta, cross-document view transitions on `work-<id>`, heading hierarchy.

Copy stays as-is except the changes listed at the end of this file.

## Concept

Basque sculpture (Eduardo Chillida, Jorge Oteiza): monumental black forms, negative space, corten steel.
A gallery tone: asymmetric, generous empty paper, one loud element (the name) and nothing decorative.

- The hero is the memorable thing. "Tomas" / "Madariaga" stacked in a condensed display face, bleeding to the right.
  Two black SVG forms with curved elbows and a notch cut through the letters and the portrait.
- Experience is a **carved column**: rows of role and company separated by thick black bars whose length is the
  tenure. The bars read as stacked sculpture pieces. The current role's bar is corten.
- Everything else is a gallery label: serif headings, sans body, staggered placement, no boxes.

## Tokens

### Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#F7F7F5` | `#0E0E0D` | page background |
| `--mass` | `#000000` | `#EDEDEA` | forms and text (inverted gallery in dark) |
| `--corten` | `#7A2E0E` | `#D2734A` | single accent: links, current role, focus ring |
| `--stone` | `#5E5E58` | `#9C9C95` | secondary text and meta (small text, passes 4.5:1) |
| `--stone-rule` | `#8C8C86` | `#5E5E58` | hairlines and non-text lines only |
| `--lime-wash` | `#E9E7E1` | `#1A1A18` | subtle section ground |
| `--shape-fill` | `#F7F7F5` | `#FBFBFA` | fill of the difference-blend forms (see Hero) |

All colours are `light-dark()` values on `:root`. The existing `color-scheme` mechanism picks the branch:
`MainHead` writes the resolved theme into `meta[name=color-scheme]`, and `global.css` derives `color-scheme` from it.
Theme follows the OS unless the visitor clicks the toggle. Only the toggle click writes `localStorage`.

Contrast (WCAG 2.x, computed):

| Pair | Ratio |
|---|---|
| Mass on Paper | 19.58 : 1 |
| Corten on Paper | 8.80 : 1 |
| Stone on Paper | 6.08 : 1 |
| Stone on Lime-wash | 5.28 : 1 |
| Paper on Mass (button text) | 19.58 : 1 |
| Mass (dark text) on Dark bg | 16.47 : 1 |
| Corten (dark) on Dark bg | 5.79 : 1 |
| Stone (dark) on Dark bg | 6.99 : 1 |
| Stone (dark) on Dark lime-wash | 6.31 : 1 |

Stone `#8C8C86` on Paper is 3.15 : 1, so it is used only for rules, never for text.

### Type

- **Big Shoulders Display** 900 (`--font-display`): the name, the work role header, the 404 numeral and the
  page titles. Mixed case, tight tracking (-0.02em), name at `clamp(4rem, 16vw, 15rem)` with line-height 0.82.
- **Instrument Serif** 400 + italic (`--font-serif`): h2 and large pull text, subtitle, role and company in the column,
  contact heading. Scale `clamp(2.25rem, 5vw, 5.5rem)` for h2.
- **Instrument Sans** 400 / 600 (`--font-sans`): body at 1.0625rem, line-height 1.6, measure at most 68ch; nav, meta, UI.
- Loaded through the Astro Fonts API (google provider) in `astro.config.mjs`. Rubik and Public Sans are removed.
- Tabular numerals (`font-variant-numeric: tabular-nums`) on periods.
- No all-caps labels. No `·` separators in meta strings. No `→` on links. Sentence case everywhere.

### Shape, space, motion

- Radius 0 everywhere. No shadows. No gradients. No noise, no background images.
- Focus: `outline: 3px solid var(--corten); outline-offset: 3px`.
- Gutter `clamp(1rem, 4vw, 4rem)` (16px minimum for phones).
- Motion: one reveal only. On load the two hero forms clip in over 900ms. Skipped under `prefers-reduced-motion`.
  No hover transforms, no scattered animation.

## Forms (the SVG technique)

- **Over the type (difference blend).** The form is filled with `--shape-fill` and uses `mix-blend-mode: difference`.
  Over paper it renders black. Over black letters it renders paper, so the overlapped parts of the letters are cut out.
  The section that holds the form is `isolation: isolate` with a paper background, so the blend only sees the page.
  (The brief suggested a black form with `difference`. That yields no visible form on paper, so the fill is the
  paper colour, which inverts to the black form; the visual result is the one the brief describes.)
- **Over the photograph (normal blend).** Solid `--mass`. It cuts the corner of the portrait frame.
- **Standalone forms** (work header, contact fragment, 404 numeral): solid `--mass`, clipped by their section with
  `overflow: clip`.
- Forms are static except for the one hero reveal.

## Layout per page

### Home `/`
1. **Hero.** Name block (h1, `sr-only` "Hello, my name is" kept), difference form across the second line.
   Below it, left: subtitle "Software & AI engineer" in serif, the three existing role labels as a plain list,
   the actions "Send Me a Message" (block button) and "View All" (corten text link). Right: hard-edged tall portrait
   (4:5, black and white `grayscale(1) contrast(1.3)`), cut at its lower-left corner by a normal-blend form.
2. **Selected Work (carved column).** Heading and intro line as before. All work entries, newest first
   (`sortByNewest`). Each row is one link to `/work/<id>/`: period (tabular, stone), role and company in serif,
   description in sans. A 6px black bar follows each row, its length `tenure / longest tenure`. The open-ended role is
   corten and its period reads "Present" in corten.
3. **What I do.** Three items from `skills.json`, staggered horizontally and vertically, no boxes, no icons.
4. **Technical skills.** Heading in a left column, the seven skills as an inline serif list on the right.
5. **Contact.** On a lime-wash ground. Serif heading, email as a corten link, block button, and a black form entering from the right edge.

### Work `/work/`
Hero header "My Work" (Big Shoulders), tagline, "Get my CV document" as corten text link. Then the carved column
with small black-and-white thumbnails (each keeps `view-transition-name: work-<id>`). Contact.

### Work detail `/work/<id>/`
Back link "Work". Header: the role in Big Shoulders (h1), company (linked), period and location as a plain
list, tags as a plain list, description in serif. Small black form at the top-right edge of the header.
Black-and-white hero image (keeps `work-<id>` view transition). Body in a column of at most 68ch. Contact.

### About `/about/`
Hero "About" (Big Shoulders) with tagline in serif, black-and-white surfing photo with hard edges. "Background" and
"Education" as h2 in serif. Education as a list with 1px stone rules. Background body at most 68ch.

### 404
Giant "404" in Big Shoulders (decorative, `aria-hidden`), cut at its base by a difference-blend form, then the
existing heading "Page Not Found" and tagline "Not found".

### Header and footer
Header: site name in sans, text links, theme toggle; mobile collapses to a square menu button.
Footer: copyright and three text links, corten links, separated by a stone rule.

## Copy changes

Only these changes were made; everything else is the existing text.

1. Home hero tagline replaced with "Software & AI engineer" (permitted by the brief).
2. Home h1 is split into two visible lines "Tomas" / "Madariaga". "Hello, my name is" stays in the DOM as
   screen-reader text.
3. Home hero role labels (Software Engineering, Mentoring, Leadership) kept as a plain text list without pill boxes.
4. Home "View All" keeps its text; its trailing arrow icon is removed.
5. Contact: the email address `madariaga.tomas@gmail.com` is shown as a link next to the existing heading.
6. Work detail: the role is the visible h1; the full entry title stays as the document `<title>` only.
7. 404: the large decorative numeral "404" is added.

## Verification

- `npm run lint`, `npm run build` (includes `astro check`), `npm test` (unit + smoke) all pass with no warnings.
- Unit tests for `tenureMonths` / `tenureShares` (bar proportions, open role = today).
- Full-page screenshots at 1440x900 and 390x844, light and dark, of `/`, `/work/`, `/work/adevinta/`, `/about/`
  into `/tmp/chillida-shots/`, each inspected and iterated.
- Lighthouse mobile on `/`: performance target 90 or more.
- Contrast figures above are computed from the hex values in `global.css` (WCAG relative luminance).

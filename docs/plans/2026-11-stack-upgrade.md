# Plan: actualización del stack (noviembre 2026)

Objetivo: dejar el stack al día y con mantenimiento automático. **No** se cambia diseño ni contenido
(eso va en una fase posterior). La web en producción (https://www.tomasmadariaga.com/) es la referencia
visual: tras la actualización debe verse igual.

Rama: `chore/astro-7-upgrade` · Rama por defecto: `master`

## Estado inicial

| Paquete | Antes | Objetivo |
|---|---|---|
| astro | 3.6.4 | 7.x |
| @astrojs/mdx | 1.1.5 | 8.x |
| @astrojs/sitemap | 3.0.3 | 3.7.x |
| @astrojs/check | 0.3.1 | 0.9.x |
| @astrojs/partytown | 2.0.2 | eliminado |
| typescript | 5.3.2 | ^6 (`@astrojs/check` no soporta TS 7) |
| eslint | 8.55 | 10.x (flat config) |
| sass, vitest, eslint-plugin-react-refresh | — | eliminados |
| Node (CI) | 20.1 | 26 LTS |

Problemas detectados:
- `site` apuntaba a `https://tomasmax.github.io` en vez del dominio del `CNAME` → sitemap/canonical erróneos.
- `.eslintrc.cjs` roto (usa `@typescript-eslint` no instalado, plugin de React sin React).
- GA4 no registra visitas: Partytown carga `gtag.js` en un worker sin CORS ni proxy y solo reenvía `dataLayer.push`.
- Workflow de deploy con Node 20.1 y actions obsoletas; sin CI en PRs.

## Fase 0 — Preparación ✅
- Descartado WIP de `BaseLayout.astro` (fondo rojo de debug, `url()` inválido) y el duplicado
  `src/assets/backgrounds/`. Los fondos ya pesan 12–29 KB y tienen variantes 800w/1440w + lazy load:
  optimizarlos no compensa.
- Rama creada.

## Fase 1 — Astro 3 → 7 ✅
- Actualizar `astro`, `@astrojs/mdx`, `@astrojs/sitemap`; eliminar `@astrojs/partytown`.
- `src/content/config.ts` → `src/content.config.ts` con loaders `glob()` (`work` en md, `about`/`home` en json).
- `entry.slug` → `entry.id`, `entry.render()` → `render(entry)`, `getDataEntryById` → `getEntry`.
- Schemas compatibles con Zod 4.
- `site: "https://www.tomasmadariaga.com"`.
- `.nvmrc` = 26, `engines.node >= 26`.

## Fase 2 — Dependencias y tooling ✅
- `typescript@^6` y `@astrojs/check` a `devDependencies`.
- ESLint 10 flat config (`eslint.config.js`) + `eslint-plugin-astro` + `typescript-eslint`; script `lint`.
- Eliminar `vitest`, `eslint-plugin-react-refresh`, `sass` (convertir `src/components/skills/index.scss` a CSS).

## Fase 3 — Mejoras ✅
- GA4 sin Partytown (`gtag.js` con `async`, ID `G-8Y1B5SV4EL`).
- Fuentes self-hosted con la Fonts API de Astro (Public Sans 400/700/400i, Rubik 500/600); quitar Google Fonts.
- `work.img` → `image()` en el schema; mover imágenes a `src/assets/work/` y renderizar con `<Image>`.

## Fase 4 — CI/CD, Dependabot, auto-merge ✅ (falta el PAT manual)
- `deploy.yml`: `actions/checkout@v7`, `withastro/action@v6`, `actions/deploy-pages@v5`, Node 26.
- `ci.yml` en `pull_request`: `npm ci` → `npm run lint` → `npm run build`.
- `.github/dependabot.yml`: npm semanal (grupos `astro`, `minor-patch`, majors sueltos) + github-actions semanal, `cooldown`.
- `dependabot-automerge.yml`: `dependabot/fetch-metadata@v3`; `gh pr merge --auto --squash` solo patch/minor.
- Repo: `allow_auto_merge=true`, ruleset en `master` con el check de CI obligatorio, alertas/updates de seguridad.
- **Manual:** PAT fine-grained (solo este repo, contents + pull-requests write) como secret de Dependabot
  `AUTOMERGE_TOKEN`. Necesario porque un merge hecho con `GITHUB_TOKEN` no dispara el deploy.

## Fase 5 — Verificación
- `npm run lint` y `npm run build` sin errores/warnings; mismas 11 páginas; sitemap con dominio correcto.
- `astro preview`: comparar todas las páginas (claro/oscuro) con producción; fuentes, imágenes, consola limpia.
- Lighthouse antes/después.
- PR con CI verde → merge → comprobar deploy y GA4 en Tiempo real.

## Siguiente (fuera de alcance)
Mejoras de diseño y actualización de contenido.

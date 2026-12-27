# Plan de acción — 2026-12-26

Repo: `danigonlinea.github.io` @ `master` `f85742d`. Inventario fuente: `docs/audits/2026-12-21-performance-visibility-audit.md` (IDs PERF/SEO/CONT/OFF).
Estado base medido hoy: `npm run lint` 0 errores · `npm run check` 0 errores · `npm run build` 25 páginas + placeholder guard OK · `npm run check:links` 27 HTML OK · `npm test` 12/12.

## Hecho — fase 1 (PR #13, mergeado y desplegado)

- [x] `docs/audits/` commiteado y formateado con Prettier (antes rompía `npm run format:check`).
- [x] SEO-03: `public/robots.txt` declara solo `sitemap-index.xml`.
- [x] SEO-24 + SEO-20 parcial: `<meta name="robots" content="max-image-preview:large, max-snippet:-1">` en páginas indexables (404 mantiene `noindex`) y `twitter:site`.
- [x] PERF-02 + PERF-06: fuera el preload de `jetbrains-mono-latin.woff2` (31,3 KB fuera del critical path); quedan 2 preloads (Schibsted, Public Sans) y el comentario ya es exacto. HTML home 39.943 → 39.962 B.
- [x] PERF-13 (parcial): `lighthouserc.json` añade el artículo más pesado (debloat EN/ES, 63,5 KB HTML); 6 URLs en el gate. CI verde (PR #13): las 6 URLs 100/100/100/100, LCP mediano 1,5-1,7 s, CLS 0, TBT 0 ms.

## Hecho — fase 2 (PRs #14-#18, mergeados en `master`)

- [x] Dependabot (PR #14): override `css-select@^7.0.0` → `domutils@4.1.2`; `npm audit` 0 vulnerabilidades (antes 2 alertas, high + medium).
- [x] SEO-05/06/27 (PR #15): `work` con `publishedAt: 2026-11-29` (fecha del commit `f0b56fb`, sin inventar) + `updatedAt` opcional; sitemap 24/24 URLs con `lastmod`; `datePublished`/`dateModified` en JSON-LD y OG de los 10 casos; RSS EN/ES 10/10 ítems con `pubDate` y `categories`.
- [x] PERF-09 (PR #16): `scripts/serve-dist.mjs` con gzip (home 39.962 → 9.819 B), ETag/304 y `Cache-Control` (immutable en `/_astro/` y `/fonts/`).
- [x] PERF-01 (PR #17): `inlineStylesheets: 'always'`; en CI las 6 URLs pasan de 6-7 a 5 peticiones y `render-blocking-resources` de 248-453 ms a 0 ms, todas 100/100/100/100; HTML home 39.962 → 65.857 B raw (14.704 B gzip).

## Hecho — fase 3 (ítems seguros pendientes)

- [x] SEO-28: RSS EN/ES con `content:encoded` renderizado (10/10 ítems: 5 artículos + 5 casos de estudio).
- [x] CONT-06: `llms.txt` con `Last updated: 2026-12-15` y fecha por entrada (20/20); CONT-09: `readingTime` derivado del body a 200 palabras/minuto y campo eliminado del schema y del frontmatter.
- [x] PERF-13 resto: LHCI con 8 URLs (home, blog index, artículo debloat y caso Watson, EN/ES); CI verde en este PR: 8/8 URLs 100/100/100/100, LCP mediano 1,5-1,66 s, TBT 0 ms.
- [x] OFF-07: paso `Notify IndexNow` tras el deploy en `ci.yml` (`continue-on-error: true` para no tumbar el deploy si IndexNow falla).

## Hecho — fase 4 (decisión del dueño; PRs #20, #21 y #22)

- [x] PR #20 — SEO-20/21/22/23/25: `Person` y `WebSite` con `@id`, `email` y `worksFor.url`; `Article.author` por `@id`; `publisher` `Organization` con logo, `wordCount`, `articleSection` e `isPartOf`; `ProfilePage` en la home; `theme-color` claro/oscuro, `manifest.webmanifest` e iconos PNG 192/512 (`scripts/generate-icons.mjs`); `og:image:type`, `og:image:alt` y `twitter:image:alt`.
- [x] PR #21 — SEO-15/16/17/18 + SEO-08/10/09: 16 `<title>` reescritos con `seoTitle` opcional y 16 meta descriptions reescritas; auditoría de `dist/` con 0 títulos >60 y 0 descripciones fuera de 140-155 en páginas indexables; home con `titleOverride` y blog index con descriptor; nuevos hubs `/work/` y `/es/work/` (`WorkIndexView`) y `/about/` y `/es/about/` (`AboutView`); nav, breadcrumb, CTA y 404 apuntan a los hubs; tests Playwright de 14 casos con hubs.
- [x] PR #22 — ADR 0007 (`docs/adr/0007-german-locale-architecture.md`) e infraestructura de locales: `LANGUAGES`, `Lang` derivado, schema `lang: z.enum(LANGUAGES)`, `hreflang` iterado en `BaseLayout` y `createRssFeed(lang, context)`; la salida EN/ES no cambia.

## Hecho — fase 5 (`feat/de-locale`, pendiente de revisión humana de copy DE y merge)

- [x] `/de` (fases 2 y 3 del ADR 0007): `LANGUAGES` ampliado con `'de'`, `UI.de`, `FEED_COPY.de` (`de-de`), `knowsLanguage` / `knowsAbout` y `readingTime` en alemán, `copy` alemán en las 6 vistas, `SystemLoopDiagram`, `AnalyticsConsent`, `BaseLayout` (`og:locale:alternate` múltiple, `inLanguage`, scroll restoration `/de`) y `404.astro`.
- [x] Rutas `/de`: `index`, `about`, `blog/index`, `blog/[slug]`, `work/index`, `work/[slug]` y `rss.xml.ts`.
- [x] Selector de 3 idiomas (`EN` / `ES` / `DE`) en `SiteHeader.astro` basado en `<details>` nativo (funciona sin JS, `Escape` cierra y devuelve foco, `aria-current="true"`, objetivos táctiles `>= 44px`, sin desbordamiento a 320px).
- [x] Traducción DE de los 5 artículos y 5 casos de estudio (~7.500 palabras origen), con `lang: 'de'`, `seoTitle` <= 42 chars y `description`/`summary` entre 140 y 155 chars; enlaces internos localizados (`/de/work/...`).
- [x] Sitemap (`en`/`es`/`de` + `lastmod` maps), `llms.txt` (`## Artikel (DE)`, `## Ausgewählte Arbeiten (DE)`), `tests/site.spec.ts` (EN/ES/DE en axe + 320px + no-JS + cambio de idioma), `tests/analytics.spec.ts` (panel DE) y `lighthouserc.json` (10 URLs con artículo y caso DE).
- Estado medido en `feat/de-locale`: `npm run lint` 0 errores · `npm run format:check` OK · `npm run check` 0 errores · `npm run build` 43 páginas + placeholder guard OK · `npm run check:links` 45 HTML OK · `npm test` 14/14.
- Auditoría `dist/`: 42/42 páginas indexables con `description` en 140–155 chars; 0 títulos DE >60 chars; `sitemap-0.xml` 42 URLs (36 con `lastmod`, 42 con `hreflang="de"`); `de/rss.xml` 10 ítems (`de-de`).

## Siguiente — restos diferidos

1. SEO-11 diferido con recomendación: 20 tags únicos por idioma sobre 5 posts, todos con 1 solo post; crear 60 páginas de un post va contra "ship density, not empty shells". Retomar cuando algún tag tenga >= 3 posts.
2. SEO-19 diferido con recomendación: OG por página con satori/resvg exige fuentes TTF/OTF (el repo solo tiene `.woff2`); requiere decidir dependencias o generación con navegador en build.

## Requiere aprobación de Daniel (decisión)

- Revisión editorial nativa/humana de las traducciones alemanas (`UI.de`, 6 vistas, 5 artículos y 5 casos de estudio) antes de publicar en `master` (requisito de ADR 0007).
- SEO-14 / CONT-01: 6 temas del backlog editorial en `CONTENT.md` (0 publicados; 5 artículos y 5 casos por idioma hoy).
- OFF-01: dominio propio (decisión de marca; el dueño lo deja para otro día).
- SEO-01/02/04 y OFF-08: indexación en GSC y alta en Bing Webmaster Tools (humano).

## Nota

Último snapshot `.analytics/snapshots/2026-12-20.json` (6 días): dentro de la cadencia semanal de 7 días.

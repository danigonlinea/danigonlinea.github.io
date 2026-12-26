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

## Siguiente — seguro, sin aprobación editorial

Sin ítems seguros pendientes en el inventario; solo quedan los de aprobación humana de abajo.

## Requiere aprobación de Daniel (copy o decisión)

- SEO-15/16/17/18: 16 de 27 HTML con `<title>` > 60 chars y 16 con meta description > 160 chars (home 209, artículos hasta 263). Reescribir títulos/descripciones es copy publicado.
- SEO-08/10: crear `/work/` y `/about/` (EN/ES) como hubs indexados y corregir enlaces a `/#work`.
- SEO-14 / CONT-01: 6 temas del backlog editorial en `CONTENT.md` (0 publicados; 5 artículos y 5 casos por idioma hoy).
- SEO-11/19/21/22/23/25: tags navegables, OG por página, JSON-LD Person `@id`/ProfilePage, manifest/theme-color.
- OFF-01: dominio propio (decisión de marca; hoy `danigonlinea.github.io`, 1 impresión GSC en 28 días).
- Idioma: el sitio solo tiene `en`/`es` en `astro.config.mjs`, `content.config.ts` y rutas. La regla ES+EN+DE exige ADR + rutas `/de`; no hay contenido nuevo en esta sesión, así que no se implementa sin decisión.

## Bloqueos humanos (GSC / cuentas)

- SEO-01/02/04: solicitar indexación de 24 URLs y reenviar sitemap en Search Console (capturas).
- OFF-08: verificar Bing Webmaster Tools. OFF-04: URL en bios. OFF-02/03/05/06: backlinks/syndication.

## Nota

Último snapshot `.analytics/snapshots/2026-12-20.json` (6 días): dentro de la cadencia semanal de 7 días.

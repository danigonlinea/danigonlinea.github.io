# Plan de acción — 2026-12-26

Repo: `danigonlinea.github.io` @ `master` `2d3fe85`. Inventario fuente: `docs/audits/2026-12-21-performance-visibility-audit.md` (IDs PERF/SEO/CONT/OFF).
Estado base medido hoy: `npm run lint` 0 errores · `npm run check` 0 errores · `npm run build` 25 páginas + placeholder guard OK · `npm run check:links` 27 HTML OK · `npm test` 12/12.

## Hecho en esta sesión (rama `feat/seo-perf-quick-wins`)

- [x] `docs/audits/` commiteado y formateado con Prettier (antes rompía `npm run format:check`).
- [x] SEO-03: `public/robots.txt` declara solo `sitemap-index.xml`.
- [x] SEO-24 + SEO-20 parcial: `<meta name="robots" content="max-image-preview:large, max-snippet:-1">` en páginas indexables (404 mantiene `noindex`) y `twitter:site`.
- [x] PERF-02 + PERF-06: fuera el preload de `jetbrains-mono-latin.woff2` (31,3 KB fuera del critical path); quedan 2 preloads (Schibsted, Public Sans) y el comentario ya es exacto. HTML home 39.943 → 39.962 B.
- [x] PERF-13 (parcial): `lighthouserc.json` añade el artículo más pesado (debloat EN/ES, 63,5 KB HTML); 6 URLs en el gate. CI verde (PR #13): las 6 URLs 100/100/100/100, LCP mediano 1,5-1,7 s, CLS 0, TBT 0 ms.

## Siguiente — seguro, sin aprobación editorial

1. PERF-01 `inlineStylesheets: 'always'` en `astro.config.mjs`: medir con CPU libre (hoy load avg 13,5 por otro worker; LH home osciló 87-99 y TBT 0-500 ms, no fiable).
2. PERF-09: gzip/ETag en `scripts/serve-dist.mjs` para que Lighthouse local no marque avisos fantasma.
3. SEO-05/06: fecha (`publishedAt`/`updatedAt`) en `src/content.config.ts` del collection `work` y lastmod en sus 10 URLs (hoy sitemap 24 URLs, solo 14 con lastmod).
4. SEO-27/28: RSS con `pubDate` en los 5 work, barras finales y `content:encoded`.
5. CONT-06: fechas en `llms.txt`; CONT-09: derivar `readingTime` del wordcount.
6. PERF-13 resto: añadir el caso de estudio a LHCI cuando se confirme score ≥95 estable en CI.
7. OFF-07: incluir `scripts/seo/ping-indexnow.mjs` en el job deploy de `ci.yml`.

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

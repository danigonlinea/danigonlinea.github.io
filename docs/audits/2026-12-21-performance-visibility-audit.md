# Auditoría de performance y visibilidad — 2026-12-21

Repo: `danigonlinea.github.io` @ `12155d6` (master). Sitio: Astro estático en GitHub Pages.
Origen: sesión de auditoría con Lighthouse 12 local + snapshot `.analytics/snapshots/2026-12-20.json`.
Uso: inventario de trabajo para revisar punto por punto. Los IDs son estables (PERF / SEO / CONT / OFF).

## Baseline medido (no estimado)

- Lighthouse 12 mobile (slow-4G simulado) sobre `dist/`: home 99/100/100/100, artículo 99/100/100/100.
  LCP 2,0 s · FCP 1,1 s · TBT 0 ms · CLS 0.
- Home: HTML 39,9 KB (9,8 KB gz) · CSS 26,2 KB (5,5 KB gz) · 3 fuentes precargadas 105,3 KB · 0 JS externo · 0 imágenes.
- `render-blocking-resources`: 128-138 ms de ahorro estimado (las 2 hojas de estilo).
- GSC 20-nov → 18-dic: 1 impresión, 0 clics, posición media 70. Inspección: home "Crawled – currently not indexed"
  (crawl 8-dic), otras 23 "URL is unknown to Google". Sitemap enviado 8-dic, `isPending: true`.
- GA4 28 días: 37 usuarios (36 localhost); producción: 1 usuario (Ashburn, US).
- Referrers conocidos por Google: 2 (getprog.ai, repo GitHub).
- Techo real de performance: LCP ~1,6-1,7 s y score 100. No hay x10 posible. La visibilidad sí tiene multiplicador,
  pero viene de indexación + contenido + enlaces.

## Proveedor opendesign — catálogo y routing

Endpoint: `https://amr-link.open-design.ai/v1` (API key en `~/.hermes/.env`, `OPENDESIGN_API_KEY`).
`providers.opendesign.models` en `~/.hermes/config.yaml` lista 15 modelos; `/v1/models` devuelve ~77 (con `discover_models: false`).
Si un modelo de abajo no está en esa lista, hay que añadirlo al config antes de usarlo.

### Planes (open-design.ai/pricing, verificado 2026-12-21)

| Plan    | Precio             | Pool Coding Plan                | Ventana 7 d             | Top Model credits |
| ------- | ------------------ | ------------------------------- | ----------------------- | ----------------- |
| Free    | $0                 | — (solo BYOK, API sin créditos) | —                       | $0                |
| Go      | $10/mes ($7 anual) | hasta $220/mes                  | $55 (Eco) / $30 (Flash) | no incluido       |
| Go Plus | $20/mes            | hasta $290/mes                  | $74                     | $20/mes           |
| Go Pro  | $100/mes           | hasta $660/mes                  | $90                     | $120/mes          |
| Go Max  | $200/mes           | hasta $1.110/mes                | $150                    | $300/mes          |

No hay endpoint público para leer el plan de la cuenta con la API key: el plan se ve en la consola
(https://open-design.ai/cloud/dashboard). Ajustar la columna "modelo" si el plan es Go (sin Top credits).

### Multiplicadores Coding Plan (consumen el pool antes que los Top credits)

- 0.27x: `deepseek-v4.1-flash-eco` (solo texto, 1M ctx)
- 0.42x: `deepseek-v4.1-flash-1214` (default actual, texto+imagen, 1M ctx)
- 0.5x: `deepseek-v4.1-flash` (según FAQ; no aparece en la tabla de precios)
- 0.75x: `kimi-k3.2-flash` (no está en el config)
- 1x: `minimax-m4`, `minimax-m3.1-flash`, `hy4`, `hy4-flash`, `deepseek-v4-flash`, `deepseek-v4-flash-vision-exp`,
  `deepseek-v4-pro`, `glm-5.3-flash`, `kimi-k2.7-code`, `hunyuan 4 flash`
- 4x: `mimo-v2.6-flash`, `mimo-v2.6-pro`, `claude-haiku-5.5`, `gpt-6-luna`

### Top models (gastan Top Model credits, no disponibles en Go)

`claude-sonnet-5.5`, `claude-sonnet-5.6`, `claude-opus-5.6`, `claude-opus-5`, `gpt-6.2-sol`, `gpt-6.1-sol`,
`gpt-6.1-terra`, `gpt-6-sol`, `gemini-4-carbon`, `gemini-4-argon`, `gemini-4-hydrogen`, `gemini-4-neon`,
`kimi-k3.1-pro`, `kimi-k3`, `grok-4.7`, `glm-5.4`, `muse-ember-1.1`, `muse-spark-1.3`. `gpt-6.3-astra` y
`claude-opus-5.5` / `claude-fable-5.x` figuran como "No incluido" incluso en Go Plus.

### Criterio de asignación

- **eco / flash (0.27x-0.42x)**: cambios mecánicos con verificación automática (config, un meta, un enlace, un
  workflow). No hace falta criterio editorial.
- **kimi-k2.7-code / deepseek-v4-pro (1x)**: código con estado o toolchain (nuevas rutas, refactors, scripts de
  build, extracción de fuentes, cambios de modelo de datos).
- **claude-sonnet-5.5 / gpt-6.2-sol (Top)**: copy con criterio (títulos, descripciones), redacción long-form,
  diagramas. Solo para ítems donde el texto ES el entregable.

Escala de esfuerzo: S <= 30 min · M = 1-3 h · L = media jornada o más.

---

## A. Performance (PERF-01 … PERF-22)

Formato: esf · modelo · qué · verificación.

- PERF-01 — S (20 min) · `deepseek-v4.1-flash-1214`
  qué: `build.inlineStylesheets: 'always'` en astro.config.mjs; elimina 2 peticiones bloqueantes (128-138 ms en mobile).
  ok: `render-blocking-resources` desaparece en LHCI; home/article siguen a 100.

- PERF-02 — S (15 min) · `deepseek-v4.1-flash-1214`
  qué: quitar `jetbrains-mono-latin.woff2` del `preload` (31,5 KB fuera del critical path).
  ok: `<link rel="preload">` solo para Schibsted y Public Sans; LHCI ok.

- PERF-03 — M (2-4 h) · `kimi-k2.7-code`
  qué: subsetear las 3 fuentes a glifos reales (hoy 105,3 KB: 47 + 26,8 + 31,5) con pyftsubset/glyphhanger; script reproducible en `scripts/`.
  ok: bytes por fuente auditados, texto compare igual en dark/light, sin FOUT visible.

- PERF-04 — S · `deepseek-v4.1-flash-1214`
  qué: `font-display: optional` en mono (o en todas con fallback métrico); evita swap tardío.
  ok: LHCI CLS <= 0,05; texto legible con fuentes bloqueadas.

- PERF-05 — S · `deepseek-v4.1-flash-1214`
  qué: `@font-face` de fallback con `size-adjust` / `ascent-override` para Public Sans y Schibsted.
  ok: medir CLS con throttling y fuentes deshabilitadas.

- PERF-06 — S (5 min) · `deepseek-v4.1-flash-eco`
  qué: corregir el comentario de fonts.css que llama "display and body" a un preload que incluye mono.
  ok: comentario coherente con PERF-02.

- PERF-07 — M (config) / L (migración) · `deepseek-v4-pro`
  qué: `public/_headers` es inerte en GitHub Pages (deploy con actions/deploy-pages). Decidir host: Cloudflare delante o migrar a Cloudflare Pages/Netlify para tener `Cache-Control: immutable` en /_astro y /fonts. Nota: `_headers` se publica hoy como `/_headers`.
  ok: `curl -I` a un CSS hasheado devuelve `immutable`; `/_headers` no se sirve.

- PERF-08 — S · `deepseek-v4.1-flash-eco`
  qué: los 4 headers de seguridad de `_headers` (nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy) se aplican solo si PERF-07 cambia el host.
  ok: `curl -I` los muestra; si no, borrar el bloque para no documentar algo falso.

- PERF-09 — S (30-60 min) · `kimi-k2.7-code`
  qué: `scripts/serve-dist.mjs` sin gzip ni ETag/Cache-Control; añadirlos para que Lighthouse local no marque "text compression" y "cache TTL" fantasma.
  ok: LH local deja de reportar 49 KiB sin comprimir y cache TTL 0,5.

- PERF-10 — M (1-2 h) · `kimi-k2.7-code`
  qué: sacar el script inline grande de BaseLayout (~5,4 KB/página) a un `_astro/*.js` con `defer`; dejar inline solo el init de tema (FOUC).
  ok: view transitions y theme siguen pasando `tests/site.spec.ts`.

- PERF-11 — S (30 min) · `kimi-k2.7-code`
  qué: cambiar el listener de scroll de HomeView (`getBoundingClientRect` por evento) a IntersectionObserver.
  ok: el test "home anchor, brand reveal" pasa; sin layout thrash en cada scroll.

- PERF-12 — S (30 min) · `deepseek-v4.1-flash-1214`
  qué: retrasar `gtag` a `window.load`/requestIdleCallback (hoy se inyecta al parsear el head).
  ok: consentimiento y opt-out siguen funcionando (`tests/analytics.spec.ts`).

- PERF-13 — S (15 min) · `deepseek-v4.1-flash-eco`
  qué: añadir artículo y caso de estudio a las URLs de lighthouserc.json (hoy solo home y blog index).
  ok: LHCI corre 6 URLs; la página más pesada (63,5 KB HTML) entra en el gate.

- PERF-14 — S · `deepseek-v4.1-flash-1214`
  qué: aserciones por auditoría además de categorías: LCP <= 2,5 s, CLS <= 0,05, TBT <= 200 ms, total <= 300 KB, font <= 120 KB.
  ok: LHCI falla si se pasa de presupuesto.

- PERF-15 — S (30 min) · `kimi-k2.7-code`
  qué: presupuesto de bytes de CSS/HTML en CI (size-limit o script propio; hoy 26,2 KB y 39,9 KB).
  ok: un cambio de CSS que pase el límite rompe el build.

- PERF-16 — M · `deepseek-v4-pro`
  qué: Shiki emite estilos inline por token (63,5 KB en debloat). Si crece el código: tema único + prefers-color-scheme o clases.
  ok: HTML del artículo baja sin perder resaltado en ambos temas.

- PERF-17 — S (10 min) · `deepseek-v4.1-flash-eco`
  qué: `data-astro-cid-*` ocupa 8,2 KB del HTML de la home (20 %); `scopedStyleStrategy: 'class'|'where'` lo reduce. Micro: gzip amortigua.
  ok: solo si no rompe estilos; medir gzip antes/después.

- PERF-18 — — (no-op)
  qué: HomeView.css ya se sirve solo en la home. Nada que hacer; anotado para no reabrir.

- PERF-19 — S · `deepseek-v4.1-flash-eco`
  qué: SVG de sol/luna duplicados (1,7 KB). Irrelevante; no tocar.

- PERF-20 — S (documentar) · `deepseek-v4.1-flash-1214`
  qué: política de imágenes futuras: AVIF/WebP + srcset + width/height + loading=lazy + fetchpriority solo al LCP.
  ok: nota en DESIGN.md o en ADR; hoy no hay imágenes.

- PERF-21 — — (no-op)
  qué: og-default.png (56,7 KB, 1200x630) solo lo piden crawlers sociales. No optimizar por performance.

- PERF-22 — — (no-op)
  qué: scroll-behavior, overflow-x clip, view-transition y reduced-motion están correctos.

## B. Indexación y SEO técnico (SEO-01 … SEO-29)

- SEO-01 — S (15 min) · humano
  qué: URL Inspection -> Solicitar indexación para las 24 URLs (10-15/día) y reenviar sitemap-index.xml.
  ok: captura del panel tras enviar; revisar en 72 h.

- SEO-02 — S · humano
  qué: sitemap 8-dic sigue `isPending: true` e `isSitemapsIndex: false`; enviar también sitemap-0.xml y verificar en 72 h.
  ok: sitemap en estado Success en GSC.

- SEO-03 — S (5 min) · `deepseek-v4.1-flash-eco`
  qué: robots.txt declara dos Sitemap; dejar solo sitemap-index.xml.
  ok: `cat dist/robots.txt`.

- SEO-04 — S · humano
  qué: GSC muestra sitemap-index.xml como página (1 impresión, pos. 70). Ruido; comprobar que desaparece tras SEO-02.

- SEO-05 — S · `deepseek-v4.1-flash-eco`
  qué: sitemap lastmod solo en blog y las 4 portadas; añadir lastmod a los 10 casos de estudio.
  ok: `sitemap-0.xml` con lastmod en las 24 URLs.

- SEO-06 — M · `deepseek-v4-pro`
  qué: modelo de datos: los casos de estudio no tienen fecha. Añadir campo (publishedAt/updatedAt) en `content.config.ts` y propagar a sitemap, RSS, JSON-LD y OG.
  ok: datePublished en Article de /work/*; pubDate en RSS.

- SEO-07 — S (30 min) · `deepseek-v4.1-flash-1214`
  qué: BreadcrumbList de casos de estudio apunta a `/#work` (ancla). Corregir cuando exista SEO-08.
  ok: Rich Results Test sin errores.

- SEO-08 — M/L (3-5 h) · `kimi-k2.7-code`
  qué: crear `/work/` y `/es/work/` como hub indexado (lista + resumen), entrada en sitemap, enlace en nav.
  ok: rutas construidas, `npm run check:links` en verde, test de reflow/axe para el nuevo template.

- SEO-09 — S · `deepseek-v4.1-flash-eco`
  qué: nav y CTA de artículos apuntan a `/#work`; cambiar al hub cuando exista.
  ok: grep sin `/#work` en componentes.

- SEO-10 — M · `deepseek-v4.1-flash-1214`
  qué: crear `/about/` y `/es/about/` con la bio de la home + perfiles + correo.
  ok: página bilingüe, enlace desde nav/footer, json-ld ProfilePage.

- SEO-11 — M · `kimi-k2.7-code`
  qué: tags son `<li class="tag">` sin href; convertirlos en enlaces o páginas /blog/tag/<slug>/ con hreflang.
  ok: enlaces navegables, sitemap actualizado, axe sin violaciones.

- SEO-12 — S/M · `deepseek-v4.1-flash-1214`
  qué: enlazado interno: solo 1 de 5 artículos enlaza a /work/. Añadir enlaces contextuales en los otros 4 (EN y ES).
  ok: cada artículo tiene >= 1 enlace interno.

- SEO-13 — S · `deepseek-v4.1-flash-1214`
  qué: caso de estudio -> artículo relacionado (enlazado inverso).
  ok: grep de enlaces en src/content/work.

- SEO-14 — L (contenido, requiere aprobación de Daniel) · `claude-sonnet-5.5`
  qué: los 10 casos de estudio tienen 168-296 palabras. Ampliar al formato caso (contexto/decisión/trade-off/resultado) o fusionar.
  ok: cada caso >= 400-600 palabras o consolidado en hub.

- SEO-15 — S (30 min) · `claude-sonnet-5.5`
  qué: 8 de 10 páginas de artículo superan 90 chars de título (hasta 124). Regla: omitir sufijo si el título pasa de 55.
  ok: todos los `<title>` <= 60 chars (excepto home).

- SEO-16 — M · `claude-sonnet-5.5`
  qué: reescribir descripciones a 140-155 chars (hoy 9/10 artículos, 3/10 casos y ambas home > 160, máx 263).
  ok: script de auditoría de longitudes en verde.

- SEO-17 — S · `claude-sonnet-5.5`
  qué: home title sin términos de búsqueda ("Daniel González — Engineering beyond code."); proponer variante con rol y temas (EN/ES).
  ok: decisión aprobada; actualizar UI.en/es.

- SEO-18 — S · `claude-sonnet-5.5`
  qué: blog index title "Blog — Daniel González" (22 chars): añadir descriptor de ingeniería de software.
  ok: title actualizado en EN y ES.

- SEO-19 — M/L · `kimi-k2.7-code`
  qué: OG por página en build (título + sección + idioma) con satori/resvg; añadir og:image:alt y twitter:image:alt.
  ok: cada URL sirve su PNG 1200x630; `og:image` distinto por página.

- SEO-20 — S · `deepseek-v4.1-flash-eco`
  qué: añadir `twitter:site`, `twitter:image:alt`, `og:image:type`.
  ok: grep en dist.

- SEO-21 — M · `deepseek-v4.1-flash-1214`
  qué: Person sin `@id` y duplicado en 25 páginas; definir `#person` y referenciar por `@id` desde Article.author/publisher; añadir image, email, worksFor.url.
  ok: JSON-LD válido (validator.schema.org); menos bytes repetidos.

- SEO-22 — M · `deepseek-v4.1-flash-1214`
  qué: Article de blog: publisher Organization con logo, wordCount, articleSection, isPartOf; readingTime derivado del contenido.
  ok: Rich Results Test sin warnings; wordCount real.

- SEO-23 — S · `deepseek-v4.1-flash-1214`
  qué: home sin ProfilePage; añadir `ProfilePage` con `mainEntity`.
  ok: JSON-LD de home incluye ProfilePage.

- SEO-24 — S · `deepseek-v4.1-flash-eco`
  qué: meta robots `max-image-preview:large, max-snippet:-1`.
  ok: grep en dist/index.html.

- SEO-25 — S · `deepseek-v4.1-flash-eco`
  qué: añadir theme-color (claro/oscuro) y manifest + iconos 192/512.
  ok: Lighthouse mobile brand color, manifest sin errores.

- SEO-26 — — (no-op)
  qué: 404 con noindex y sin alternates; correcto.

- SEO-27 — S (requiere SEO-06) · `deepseek-v4.1-flash-1214`
  qué: RSS: 5 ítems de work sin pubDate y links de blog sin barra final (`/blog/slug` -> 301). Añadir pubDate, barra final, categories, atom:link self.
  ok: feed validado; 0 ítems sin pubDate.

- SEO-28 — S · `kimi-k2.7-code`
  qué: RSS sin content ni content:encoded; incluir HTML renderizado en el feed.
  ok: `<content:encoded>` presente; feed sigue válido.

- SEO-29 — S (cuando se edite contenido) · `deepseek-v4.1-flash-1214`
  qué: `updatedAt` no existe en ningún artículo (0/12). Usarlo al reescribir y mostrarlo (ver CONT-03).

## C. Contenido, entidad y AEO (CONT-01 … CONT-11)

- CONT-01 — L (por post, requiere aprobación) · `claude-sonnet-5.5`
  qué: publicar los 6 "temas en preparación" del blog index (6 posts = 12 URLs EN/ES). Mayor multiplicador real.
  ok: 6 posts publicados, 12 URLs nuevas en sitemap y GSC.

- CONT-02 — M · `claude-sonnet-5.5`
  qué: asignar 1 query principal a cada artículo (title/H1/primer párrafo) y enlazarla desde un hub de tema.
  ok: tabla query -> URL; títulos alineados con SEO-15/16.

- CONT-03 — S · `deepseek-v4.1-flash-1214`
  qué: mostrar "Actualizado el ..." cuando haya updatedAt.
  ok: fecha visible en artículo con updatedAt; sin cambios visuales en el resto.

- CONT-04 — S · `deepseek-v4.1-flash-1214`
  qué: bloque de autor al final del artículo (bio 2 líneas + perfiles) para E-E-A-T.
  ok: componente reutilizado en EN/ES; axe ok.

- CONT-05 — S/M · `deepseek-v4.1-flash-1214`
  qué: sección "Fuentes" al final con los enlaces externos ya citados (METR, DORA, OpenAI, docs Google).
  ok: cada artículo con >= 3 fuentes listadas.

- CONT-06 — S/M · `deepseek-v4.1-flash-1214`
  qué: llms.txt (7,6 KB) sin hub /work/ ni fechas; añadir updated y, opcional, copias .md por artículo.
  ok: `dist/llms.txt` con fechas; opcional endpoint .md.

- CONT-07 — M · `claude-sonnet-5.5`
  qué: AEO: bajo cada H2 en forma de pregunta, párrafo-respuesta de 2-3 frases.
  ok: revisión editorial de 2 artículos piloto.

- CONT-08 — M (por diagrama) · `claude-sonnet-5.5`
  qué: 0 imágenes en todo el sitio; añadir un diagrama SVG propio por artículo core con title/desc y adaptado a ambos temas.
  ok: SVG accesible (role img / title), contraste en dark y light.

- CONT-09 — S · `deepseek-v4.1-flash-eco`
  qué: `readingTime` está a mano en frontmatter y no se recalcula; derivarlo del wordcount en build.
  ok: readingTime coherente tras editar un post.

- CONT-10 — S · `deepseek-v4.1-flash-eco`
  qué: frontmatter: añadir campo `updatedAt` opcional en los 12 artículos que se toquen.
  ok: schema valida; sitemap y JSON-LD lo reflejan.

- CONT-11 — S (opcional) · `deepseek-v4.1-flash-1214`
  qué: sin /uses, /now ni página de contacto propia; el correo solo vive en el footer.
  ok: decidir si se crea /contact/ o basta el footer.

## D. Off-page y distribución (OFF-01 … OFF-10)

- OFF-01 — decisión + M (ejecución) · humano (decisión) + `kimi-k2.7-code` (config)
  qué: dominio propio. Estás en `danigonlinea.github.io` (dominio ajeno, no acumula autoridad de marca). Con 5 posts es el momento barato: CNAME + 301 + propiedad de dominio en GSC.
  ok: dominio con HTTPS, 301 desde el subdominio, GSC sin errores de cobertura.

- OFF-02 — S/M · humano
  qué: backlinks: Google solo conoce 2 (getprog.ai, repo GitHub). Variable #1 de posicionamiento.
  ok: registrar dominios referentes en GSC cada mes.

- OFF-03 — M · `claude-sonnet-5.5` (adaptación) + humano (publicar)
  qué: syndication con canonical a Medium y dev.to/Hashnode.
  ok: cada copia con `rel=canonical` al original; GSC los canoniza al original.

- OFF-04 — S · humano (texto con `deepseek-v4.1-flash-1214`)
  qué: poner la web en la bio de GitHub, X, Medium, LinkedIn y en el README/pin del repo.
  ok: 5 perfiles con la URL.

- OFF-05 — S por post · `claude-sonnet-5.5` (borrador) + humano (publicar)
  qué: post en LinkedIn + hilo corto con la decisión clave por cada publicación.
  ok: 1 publicación por artículo.

- OFF-06 — S por post · humano
  qué: empujar debloat a r/Android o XDA y el de construir la web a r/astro / HN.
  ok: tráfico referido en GA4 (source = reddit/hn).

- OFF-07 — S · `deepseek-v4.1-flash-1214`
  qué: `scripts/seo/ping-indexnow.mjs` existe pero no está en ci.yml; añadirlo al job deploy tras publicar.
  ok: log de IndexNow 200 en el workflow; Bing ve URLs en minutos.

- OFF-08 — S · humano
  qué: Bing Webmaster Tools sin propiedad verificada; alta + importar desde GSC (alimenta ChatGPT Search y Copilot).
  ok: sitio verificado; sitemap importado.

- OFF-09 — — (expectativa) · humano
  qué: pasar de 1 impresión/28 días a 20-50/día = ~2000x; se consigue con 12-20 posts + 10-20 dominios enlazando en 6-12 meses.
  ok: revisar trimestralmente en GSC.

- OFF-10 — S · Hermes cronjob (no LLM) + humano
  qué: ritual semanal de analytics (último snapshot 20-dic); vigilar impresiones y URLs indexadas, no solo Lighthouse.
  ok: snapshot semanal; primera comparativa a 30 días.

---

## Orden recomendado

Hoy: SEO-01, SEO-02, PERF-01, PERF-02, PERF-07 (decisión), PERF-08, SEO-27, OFF-07.
Esta semana: SEO-08, SEO-10, SEO-14, SEO-15, SEO-16, PERF-13, PERF-14.
Este mes: OFF-01 (dominio) y CONT-01/CONT-02 (publicar los 6 temas por query).

## Modelos que habría que añadir a `~/.hermes/config.yaml`

- `claude-sonnet-5.5` (Top, copy y redacción)
- `gpt-6.2-sol` (Top, alternativa de redacción)
- `kimi-k3.2-flash` (0.75x Coding Plan; hoy solo está `kimi-k2.7-code`)

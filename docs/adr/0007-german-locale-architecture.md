# ADR 0007 — German Locale (`/de`) Architecture

- **Status:** Accepted (implemented on `feat/de-locale`; pending Daniel's editorial review before merge)
- **Date:** 2026-12-26
- **Related:** [ADR 0005](0005-bilingual-en-es-architecture.md)

## Context

The site ships English (`/`) and Spanish (`/es/`) as paired Markdown collections with shared Astro views. Daniel approved adding German as a third locale with the existing five articles and five case studies translated. The build is static, typography- and accessibility-led (WCAG 2.2 AA), and has a Lighthouse CI gate over fixed URLs, so the third locale must not change existing URLs, themes, or performance budgets.

## Decision

1. **URL prefix:** German lives under `/de/` (Spanish stays under `/es/`, English at root, `x-default` = English). No redirects and no changes to existing English or Spanish URLs.
2. **Locale registry:** `src/i18n/ui.ts` exports `LANGUAGES = ['en', 'es'] as const` and derives `Lang`. `src/content.config.ts` validates `lang` against `LANGUAGES`; `stripLangFromId`, `getLocalizedPath` and the `BaseLayout` `hreflang` alternates iterate over it. Adding German means appending `'de'` to `LANGUAGES`, `UI`, `FEED_COPY` and the Astro i18n `locales`.
3. **Content layout:** `src/content/blog/de/<slug>.md` and `src/content/work/de/<slug>.md` with the same slugs as EN/ES so `/de/blog/<slug>/` and `/de/work/<slug>/` mirror the other locales; `lang: 'de'`, `publishedAt`, `seoTitle` and frontmatter fields follow the existing schema.
4. **Routes and views:** Add `/de/index.astro`, `/de/blog/index.astro`, `/de/blog/[slug].astro`, `/de/work/index.astro`, `/de/work/[slug].astro`, `/de/about/index.astro` and `/de/rss.xml` as thin entrypoints reusing `HomeView`, `BlogIndexView`, `BlogDetailView`, `WorkIndexView`, `WorkDetailView`, `AboutView`. Each view keeps a per-locale `copy` object with German text; no machine translation is published without Daniel's review.
5. **RSS:** `src/utils/rssFeed.ts` builds a feed per locale (`createRssFeed(lang, context)`); `/de/rss.xml` adds a `de` entry to `FEED_COPY` with `language: 'de-de'`.
6. **SEO and structured data:**
   - `<html lang="de">`, `og:locale: de_DE`, `og:locale:alternate` for the other two locales, `hreflang` cluster `en` / `es` / `de` + `x-default` to English.
   - Sitemap: add `de` to the `@astrojs/sitemap` i18n `locales` map and extend the lastmod maps to read `src/content/*/de/`.
   - `Person`, `ProfilePage`, `Article` and `BreadcrumbList` JSON-LD use German `inLanguage: 'de'` and localized breadcrumbs (`Blog`, `Arbeiten`/`Projekte`, `Über mich`); `person` `@id` stays `#person` across locales.
   - Titles `<= 60` chars and meta descriptions `140-155` chars per German page, same rules as EN/ES.
   - `llms.txt` gains a `## Artikel (DE)` and `## Ausgewählte Arbeiten (DE)` section with dates.
7. **Language switch:** Replace the single EN/ES toggle in `SiteHeader.astro` with a three-way, keyboard-accessible language selector that preserves the current path and marks the active locale; touch targets stay `>= 44px`.
8. **Verification:** Extend `tests/site.spec.ts` `TEMPLATES` and the language-switch test to German; run axe and 320px reflow in both themes for `/de/` pages; add a German article and a German case study to `lighthouserc.json` (10 URLs) only after the German pages exist.

## Consequences

- **Pros:** Localized URLs and RSS per language, hreflang cluster without touching EN/ES, one route per locale via shared views, and locale additions become a registry edit instead of path conditionals.
- **Trade-offs:** German roughly triples Markdown maintenance (10 files per locale, ~7,000 words translated from English) and every shared view must carry German `copy`. A three-way language switch adds one control to the header on small screens, so reflow at 320px must be re-checked.
- **Rollout:**
  1. **Done:** locale registry, schema enum, `BaseLayout` alternates loop and `createRssFeed` factory are locale-driven and output for EN/ES is unchanged.
  2. **Done (pending editorial review):** German `UI`, view copy, German routes, three-way `<details>` language selector.
  3. **Done (pending editorial review):** 5 articles + 5 case studies translated into German, sitemap locales/lastmod, `llms.txt`, Playwright tests, and LHCI URLs (10 URLs).

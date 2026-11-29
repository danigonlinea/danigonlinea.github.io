# ADR 0002: Verification-First Behavioral Testing, Accessibility Gates, and CI Enforcement

- **Status:** Accepted
- **Date:** 2026-11-29

## Context

In agentic and AI-assisted workflows, traditional implementation-coupled unit tests frequently lose verification value because agents can rewrite or weaken assertions to make their own implementation pass technically without preserving user-facing behavior. At the same time, accessibility (WCAG 2.2 AA), dual-theme contrast, responsive reflow (320–1920px), and placeholder hygiene are non-negotiable for this platform.

## Decision

1. **Behavioral & E2E verification over brittle unit tests:** Use Playwright against the real compiled static output (`dist/` served via a deterministic zero-dependency Node server `scripts/serve-dist.mjs`) to verify real browser navigation, theme persistence, system `prefers-color-scheme` respect, keyboard skip-link focus management, and homepage scroll restoration.
2. **Automated WCAG 2.2 AA gate in both themes:** Run `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) on a representative page per template in both dark and light themes. Exercise both languages for the home, blog index, article, and case study, and include the shared 404. Pair the automated gate with manual keyboard, zoom, and screen-reader verification.
3. **Responsive reflow verification:** Check reflow at 320px on the representative pages. Check both homepages across viewport widths up to 1920px and at 200% text size.
4. **Build-time placeholder & link guards:** Enforce `scripts/check-placeholders.mjs` inside `npm run build` so any `TODO(daniel):` marker in `dist/` or `src/content/` fails the build immediately, plus `scripts/check-links.mjs` to catch broken internal routes.
5. **CI & Lighthouse strategy:** Run lint, format check, `astro check`, build + placeholder guard, internal link check, and Playwright + axe on every PR and push with least-privilege permissions (`contents: read`). Enforce a median Lighthouse score of at least 95 across three runs per URL in each category. On the default branch, publish the verified `dist/` artifact to GitHub Pages.

## Consequences

- **Positive:** Verification tests actual shipped HTML/CSS/JS behavior rather than internal component implementation details; regressions in contrast, semantics, reflow, or placeholder leakage are caught before merge.
- **Trade-offs:** Template sampling can miss accessibility and layout issues in individual articles or case studies. Review new content in the browser when it introduces elements the sampled pages do not cover. Add a permanent Playwright case for a new interaction, template, or specific regression that the current suite would miss.

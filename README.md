# Daniel González — Engineering Beyond Code

Personal engineering platform built with [Astro](https://astro.build/) (strict TypeScript, static output, full bilingual EN/ES routing with `hreflang`, self-hosted variable fonts, dual dark/light theme system, dual high-contrast Shiki code highlighting, and automated WCAG 2.2 AA verification gates).

## Project Status

- **Status:** Bilingual Astro site for `https://danigonlinea.github.io/`. See `CONTENT.md` for the route inventory and editorial approvals.
- **Design System:** Direction B — Systems Thinking (`DESIGN.md` + `.impeccable/design.json`).
- **Weekly Knowledge Sync:** `.agents/skills/sync-toluria-vault/SKILL.md` handles NDA-scrubbed weekly updates from Daniel's private local vault with a mandatory human approval gate.

## Persistent Context

- `PRODUCT.md` — Product truth, audience, positioning, constraints, and accessibility bar.
- `DESIGN.md` & `.impeccable/design.json` — Normative design tokens, components, and rules synced from the built system.
- `RESEARCH.md` — Evidence-backed research synthesis (13 verified primary sources, 2020–2026).
- `CONTENT.md` — Verified facts, vault sync log, remaining `TODO(daniel)` queue, confidentiality checklist, voice interview log, and editorial backlog.
- `AGENTS.md` — Repository operating rules, commands, and definition of done.
- `docs/adr/` — Architecture Decision Records (`0001`–`0006`).

## Commands

```bash
npm install            # Install dependencies
npm run dev            # Start Astro dev server at http://localhost:4321 (/ and /es)
npm run check          # Astro + strict TypeScript diagnostics
npm run lint           # ESLint across Astro & TypeScript
npm run format:check   # Prettier verification
npm run build          # Production build to dist/ + TODO(daniel) placeholder guard
npm run check:links    # Internal broken-link verification on dist/
npm test               # Playwright behavioral, reflow (320-1920px), 200% zoom, and axe WCAG 2.2 AA suite (EN & ES)
```

## Deployment Config

- GitHub Pages uses GitHub Actions as its source. The workflow in `.github/workflows/ci.yml` runs the verification gates on pull requests and publishes the verified `dist/` artifact on pushes to the default branch. After publishing, it verifies that every sitemap URL returns HTTP 200 directly and declares itself as canonical.

### Google Analytics 4

1. Create a GA4 property and a Web data stream for `https://danigonlinea.github.io`. Its measurement ID is `G-RPLLFYRWRR`. [Google Analytics setup](https://support.google.com/analytics/answer/14183469).
2. The repository variable `PUBLIC_GA_MEASUREMENT_ID` enables the integration. Google Tag Manager container `GTM-NTN4KSWH` loads only after the visitor accepts analytics cookies. Configure the container's Google tag to use measurement ID `G-RPLLFYRWRR`, with Google signals and ad personalization disabled. An empty repository variable keeps analytics disabled.
3. After the approved deployment, open the site, accept analytics cookies, and check **Reports → Realtime** for the visit. The bilingual cookie control also lets visitors revoke consent in the footer.

The pull request workflow uses a dummy ID and Playwright intercepts the Google tag request. To exercise that build locally, run `PUBLIC_GA_MEASUREMENT_ID=G-TEST123456 npm run build` and `PUBLIC_GA_MEASUREMENT_ID=G-TEST123456 npm test`.

## Launch verification

- 2026-11-29. Reviewed both homepages in Chromium at 320, 375, 390, 768, 1024, 1440, and 1920px in dark and light themes. Playwright also exercised keyboard focus, navigation, and reflow at 200% text size.
- VoiceOver in Chrome on macOS 27.2.1 announced the localized skip link and the level-one heading on both homepages. Activating the skip link moved focus to the main landmark in both languages. NVDA on Windows remains unverified.
- Lighthouse 12.6.1, mobile preset, measured 100 in all four categories on both homepages and both blog indexes in the [launch PR run](https://github.com/danigonlinea/danigonlinea.github.io/actions/runs/46279575702).

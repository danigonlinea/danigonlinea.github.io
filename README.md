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
- `docs/adr/` — Architecture Decision Records (`0001`–`0005`).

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

- GitHub Pages uses GitHub Actions as its source. The workflow in `.github/workflows/ci.yml` runs the verification gates on pull requests and publishes the verified `dist/` artifact on pushes to the default branch.

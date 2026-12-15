# AGENTS.md — Repository Operating Guide

This repository hosts Daniel González's personal engineering platform (_Engineering beyond code_). Treat this file together with `PRODUCT.md`, `DESIGN.md`, `RESEARCH.md`, and `CONTENT.md` as the persistent project memory.

---

## 1. Purpose & Positioning

- **Brand line:** _Engineering beyond code._
- **Supporting line:** Building systems that enable people, teams, and AI agents to deliver better software.
- **Role accuracy & framing:** Use the approved public role in `CONTENT.md` throughout the site. Frame Daniel as growing toward Staff Engineering and expanding organizational impact through architecture, systems design, automation, technical judgment, and leadership—**never** as "a Frontend Developer learning AI," **never** as an AI-only site, and **never** inflating his title to Staff Engineer or attributing team outcomes to him alone.
- **Tone:** Technically credible, pragmatic, independent-minded, calm. Evidence over adjectives.
- **Banned words:** passionate developer, innovative solutions, cutting-edge, visionary, guru, ninja, rockstar, "transforming the future".

---

## 2. Architecture & Tech Stack

- **Framework:** Astro (static output) with strict TypeScript.
- **Content:** Astro Content Collections (Markdown/MDX), fully bilingual in **English** (`/`, `src/content/*/en/`) and **neutral professional Spanish** (`/es`, `src/content/*/es/`) with `hreflang` alternates and mirrored routes (ADR 0005).
- **Weekly Vault Sync Skill:** Use `.agents/skills/sync-toluria-vault/SKILL.md` to import weekly NDA-scrubbed updates from `/Users/danielgonzalez/Code/toluria-vault` with mandatory confidentiality redaction, bilingual authoring, and human approval gates.
- **Styling:** Semantic CSS custom properties (tokens) for dark (primary) and light (first-class) themes. Self-hosted fonts only (zero third-party font requests).
- **Interactivity:** Minimal JavaScript. Use React islands only when an interaction genuinely requires component state.
- **Navigation:** Real routes, shareable URLs, no modals replacing pages, native browser history, scroll restoration on `/`, working anchor deep links, keyboard focus management.
- **Placeholders:** Use `TODO(daniel): ...` for unverified or missing personal facts in development. Production builds **must fail** if any `TODO(daniel):` marker exists in built output or published content.

---

## 3. Design & Craft Rules

- Follow `DESIGN.md` (established via Impeccable) once Checkpoint 1 is approved.
- **Impeccable Phase 3 refinement sequence:** After Phase 2 build & Checkpoint 2 approval, run the full Impeccable passes in order:
  1. `critique` (heuristic evaluation for flat blocks & visual hierarchy) → fix
  2. `typeset` + `colorize` (measure, typographic rhythm, dark/light contrast & surface hierarchy) → fix
  3. `audit` + `polish` (deterministic anti-pattern rules via `impeccable detect`, spacing/radii/token consistency, removing any AI tells) → fix
  4. `distill` where there is excess; `animate` only with functional purpose; optional `overdrive` at the very end only if Daniel wants elevated scroll choreography/micro-interactions while preserving WCAG 2.2 AA and `prefers-reduced-motion`.
  5. `document` (sync final `DESIGN.md` + `.impeccable/design.json` from the built system).
- **Site-specific visual bans:** generic purple-blue gradients, glowing orbs, decorative AI/robot imagery, default bento grids, nested cards, fake terminals, animated code backgrounds, tech logo walls, skill bars, fake testimonials, invented metrics, scroll hijacking, custom cursors, bounce easing, loading screens, eyebrow kickers above headings.
- **Themes:** Dark primary, light first-class (never a blind inversion). Respect `prefers-color-scheme` on first visit, dark fallback, persisted manual toggle, zero flash of wrong theme on load. Diagrams/SVGs must adapt to both themes.
- **Motion:** Functional only (state, hierarchy, navigation, feedback). Always honor `prefers-reduced-motion`.

---

## 4. Accessibility Bar (WCAG 2.2 AA — Non-Negotiable)

- Semantic HTML landmarks (`header`, `nav`, `main`, `footer`), skip link, single `h1` per page, logical heading order.
- Full keyboard operability, visible high-contrast focus indicators, focus management on route/navigation transitions.
- Contrast ≥ 4.5:1 (body text) and ≥ 3:1 (large text / UI components) in **both** dark and light themes.
- Accessible SVGs (`role="img"` + `aria-label` or `<title>` for meaningful diagrams; `aria-hidden="true"` for purely decorative geometry).
- Reflow and zoom support from 320px to 1920px without horizontal overflow.
- Automated `axe` checks in CI + manual keyboard, zoom, and documented screen-reader verification. Never claim full compliance from automation alone.

---

## 5. Confidentiality & Content Integrity

- Check `CONTENT.md` before adding or editing any personal claim, project detail, or metric.
- **Never** publish internal Docplanner information (source code, architecture, metrics, customer data, internal URLs, security details, screenshots, team discussions).
- Treat the Watson name, ~105 component count, and all candidate case studies as **requiring Daniel's explicit approval** until marked approved in `CONTENT.md`.
- Label all outcomes explicitly as **measured**, **estimated**, or **expected**.
- Never invent anecdotes, quotes, benchmarks, or articles.

---

## 6. Commands

- `npm install` — Install dependencies
- `npm run dev` — Run Astro dev server locally
- `npm run build` — Run strict production build + placeholder guard (`check-placeholders.mjs`)
- `npm run preview` — Preview production build locally
- `npm run check` — Astro + TypeScript strict typecheck (`astro check`)
- `npm run lint` — ESLint across Astro and TypeScript files
- `npm run format:check` — Prettier formatting verification
- `npm run check:links` — Internal broken-link verification on `dist/`
- `npm run analytics:sync` — Capture local GA4 + Search Console snapshot (`.analytics/`), regenerate dashboard, and verify reconciliation
- `npm test` — Playwright behavioral, navigation, responsive reflow (320–1920px), and `@axe-core/playwright` WCAG 2.2 AA checks in dark & light themes

### Weekly Analytics Cadence

- At the start of a new session in this repo, check the latest `YYYY-MM-DD.json` file in `.analytics/snapshots/` (local-only, gitignored). If no snapshot exists or the latest one is older than 7 days, proactively tell Daniel how many days ago the last snapshot ran and offer to run `npm run analytics:sync` now.

### Test policy

- **Keep a test only if it catches a plausible, consequential regression that existing checks would miss.** Name the failure and its impact before adding the test. Extend an existing scenario when it can cover the same risk. Use the build, typecheck, lint, and link checker for the guarantees they already provide. Skip trivial unit tests, assertions about implementation details or editorial copy, and tests added to meet a coverage quota.
- **Use Playwright for observable behavior in the compiled site.** Cover critical navigation, language switching, theme persistence, keyboard focus, accessibility, and reflow. Sample each shared template in the relevant languages and themes as defined in [ADR 0002](docs/adr/0002-verification-first-testing-and-ci.md). Add a case only when a distinct interaction, template, or regression requires coverage the suite lacks. A new article or case study using an existing template does not require its own browser test.
- **Verify agent-written changes against the requirement.** Define the expected result independently of the implementation. For a regression test, demonstrate that it fails before the fix and passes after it. Keep existing assertions effective. Explain any change or removal by pointing to a changed requirement or equivalent coverage.

---

## 7. Adding Content

- **Case studies:** Add Markdown/MDX under `src/content/work/` following the lean template (context/problem, constraints, my role vs. team's, approach & alternatives, key decisions & trade-offs, verification, labeled outcomes, lessons). Update `CONTENT.md`.
- **Articles:** Add Markdown/MDX under `src/content/blog/` only after Daniel approves the draft.
- **Architectural Decisions:** Record significant technical or design decisions in `docs/adr/NNNN-title.md`.

---

## 8. What Requires Daniel's Explicit Approval

- Approving Checkpoint 1 (research, positioning, visual direction, sitemap, wireframes, architecture) before Phase 2 site implementation.
- Approving Checkpoint 2 (running site, screenshots, quality checks) before Phase 3 polish/refinement.
- Publishing any personal copy, voice-interview content, case study, article, or employer-related detail.
- Enabling analytics or deploying/publishing to a public domain.

---

## 9. Definition of Done

- Identity clear in 30 seconds; distinctive, cohesive visual identity in dark & light themes.
- Nuanced, evidence-backed thesis; accurate representation of Daniel's role and scope.
- Verified at 320, 375, 390, 768, 1024, 1440, and 1920px in both themes with real screenshots inspected.
- WCAG 2.2 AA tested (automated axe + manual keyboard/zoom/screen-reader notes).
- Lighthouse 95+ across all 4 categories with recorded test conditions (never fabricated).
- CI passing; zero `TODO(daniel):` placeholders or confidential material in production; docs synchronized with implementation; unresolved limitations documented.

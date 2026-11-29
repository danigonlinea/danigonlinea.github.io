# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (strict TypeScript, static output, Content Collections with Markdown/MDX, CSS custom properties for design tokens, React islands only where real interactivity requires one; no backend, database, or CMS). Deployment target: Cloudflare Pages preferred, GitHub Pages-compatible.

## Users

- **Primary audience:** CTOs, engineering directors, heads of engineering, engineering managers, Staff/Principal engineers, technical founders, and recruiters hiring experienced engineers. They arrive evaluating technical depth, architectural judgment, communication clarity, and relevance to modern AI-augmented engineering organizations.
- **Secondary audience:** Software engineers interested in agentic development, design systems, accessibility (WCAG 2.2 AA), and developer experience.

## Product Purpose

A long-term personal professional platform (not a résumé or tech-logo portfolio) designed for credibility today and relevance over the next five years. It has three jobs:

1. Establish a distinctive personal brand (_Engineering beyond code_).
2. Defend a credible, nuanced, evidence-backed thesis about how software engineering is changing in the AI era.
3. Prove engineering standards through the craft, accessibility, performance, and clarity of the site itself.

**Success:** Within 30 seconds, a first-time visitor understands who Daniel González is, where his expertise comes from, what he believes about the evolving engineering role, how he builds software, and why that matters to modern organizations—attracting high-signal opportunities without reading like a job-seeking page.

## Positioning

**Brand line:** _Engineering beyond code._
**Supporting line:** Building systems that enable people, teams, and AI agents to deliver better software.

**Durable framing guardrail (5-year relevance):**

- This site must **not** become an AI-only site. Today's models and tools will change; designing systems, making explicit trade-offs, and raising organizational effectiveness endure.
- Frame Daniel not as "a Frontend Developer learning AI," but as a **Software Engineer** (currently Senior Frontend Engineer at Docplanner) expanding organizational impact through architecture, automation, technical judgment, and leadership. AI is one leverage mechanism, not the entire identity.

**Core thesis (six claims, awaiting Daniel's voice calibration):**

1. Implementation is getting cheap; judgment is not. Scarce skills are deciding what to build, specifying it, and owning outcomes. Programming is not "solved"; evidence shows only a small share of tasks can be fully delegated.
2. The bottleneck is shifting from writing code to **verification**: review, tests, security, accessibility, observability, and rollback.
3. The engineer shifts from implementer to **orchestrator**: decompose, supply context, set constraints and guardrails, coordinate agents, and define "done." Orchestration is an engineering discipline, not prompting.
4. At Staff level, impact moves from individual output to **organizational leverage**: platforms, design systems, tooling, quality gates, agent skills, context infrastructure, and documented decisions.
5. Engineering, product, and design are converging; breadth backed by real depth wins.
6. **AI-first is a mindset, not a tool budget:** for every repetitive process ask whether it needs to exist, whether it can be simplified, what an agent can do, what requires human judgment, and how outcomes are measured. Always distinguish completed work from proposals.

## Operating Context

- Static site built in a public GitHub repository (`danigonlinea.github.io`) with GitHub Actions CI (lint, format, typecheck, build, Playwright smoke tests, axe accessibility checks, broken-link checks, Lighthouse CI).
- Content is fully bilingual in **English** (`/`, `src/content/*/en/`) and **neutral professional Spanish** (`/es`, `src/content/*/es/`) with mirrored routes, `hreflang` alternates, and localized RSS feeds (ADR 0005).
- Weekly engineering and leadership updates from Daniel's private local knowledge vault are imported through `.agents/skills/sync-toluria-vault/SKILL.md` with strict NDA redaction and a mandatory human approval gate.
- Missing or unverified facts use `TODO(daniel): ...` markers in `CONTENT.md`; production builds fail automatically if any placeholder reaches `dist/` or `src/content/`.

## Capabilities and Constraints

- **Shipped scope (small, real, zero empty shells, EN + ES):** `/` & `/es` (personal online CV, experience, 6 areas of depth, selected work, software engineering perspective, latest blog & contact), `/work` & `/es/work` (+ 5 approved case studies each), `/blog` & `/es/blog` (+ 2 live bilingual articles each), `/now` & `/es/now`, `/about` & `/es/about`, and `/rss.xml` & `/es/rss.xml`.
- **Deferred backlog:** standalone `/philosophy`, `/ai`, and `/engineering-at-scale` pages.
- **Navigation:** Real routes and shareable URLs, no modals standing in for pages, native back/forward, scroll restoration when returning to `/` or `/es`, working anchor deep links, keyboard focus management, progressive-enhancement view transitions only if reliable and accessible.
- **Performance:** Lighthouse 95+ across all four categories, minimal JS, self-hosted fonts (zero third-party font requests, no consent banner needed).
- **Analytics:** None unless Daniel explicitly approves a minimal, privacy-friendly option.
- **Confidentiality:** No internal Docplanner source code, internal architecture, ticket IDs, colleague names, internal tool names, metrics, customer data, URLs, security details, screenshots, or private discussions. **Watson** and **React** are approved public names; exact component counts and Vue remain omitted until explicitly cleared in `CONTENT.md`.
- **Title accuracy:** Daniel is Senior Frontend Engineer at Docplanner, growing toward Staff Engineering. Never call him Staff Engineer or inflate his title or scope.
- **Remaining follow-ups (tracked in `CONTENT.md`):** Optional public email address, LinkedIn slug confirmation, pre-Docplanner experience entries, optional portrait photo, and live VoiceOver/NVDA manual screen-reader pass.

## Brand Commitments

- **Name:** Daniel González, Senior Frontend Engineer at Docplanner, based in Spain.
- **Voice:** Technically credible, pragmatic, independent-minded, calm. Substance over self-promotion. Not an AI influencer, evangelist, or consultant.
- **Banned language:** "passionate developer", "innovative solutions", "cutting-edge", "visionary", "guru", "ninja", "rockstar", "transforming the future". Prove with evidence, not adjectives.
- **Visual bans (binding from brief):** Generic purple-blue gradients, glowing orbs, decorative AI/robot imagery, default bento grids, nested cards, fake terminals, animated code backgrounds, tech logo walls, skill bars, fake testimonials, invented metrics, scroll hijacking, custom cursors, bounce easing, loading screens.
- **Theme commitment:** Dark is the primary identity; light is first-class (not an inversion). System preference on first visit, dark fallback, persisted manual toggle, no flash on load.

## Evidence on Hand

- **Verified biographical facts:** Senior Frontend Engineer at Docplanner, Spain; core member of the Watson design system team since July 2021 (Vue and React libraries, ~105 components — _name and count pending confidentiality approval_); focus areas: frontend architecture, design systems, WCAG 2.2 AA accessibility, developer experience, AI-augmented and agentic development, CI/CD automation.
- **Candidate case studies (awaiting public/confidentiality confirmation):**
  1. Multi-agent code-review workflow built and benchmarked across models.
  2. Orchestrator app driving AI coding CLIs as child processes.
  3. Google Meet transcription and live-search meeting assistant.
  4. GitHub Actions CI/CD automation for Watson.
  5. This website itself (to be written only after real implementation, audit, and Lighthouse evidence exist).
- **Absences that must never be fabricated:** Published articles, personal anecdotes, quotes, benchmarks, or metrics not supplied by Daniel; testimonials; employer approval for Watson details.

## Product Principles

1. **Understand before building:** Make problem framing and decisions explicit; document trade-offs in ADRs.
2. **Evidence over adjectives:** Every claim is labeled (verified, measured, estimated, expected, or proposed); never invent metrics or inflate scope.
3. **Verification is the craft:** Accessibility, testing, and quality gates are built in from day one, never bolted on.
4. **Ship density, not empty shells:** Every route earns its place with real substance.
5. **Preserve human judgment and voice:** AI assists execution; Daniel owns the thesis, voice, and publication decisions.

## Accessibility & Inclusion

- **Standard:** WCAG 2.2 AA (non-negotiable; core area of Daniel's expertise).
- **Requirements:** Semantic HTML, landmarks, skip link, full keyboard navigation, visible focus, focus management on navigation, contrast in both dark and light themes, accessible SVGs, reflow and zoom support, `prefers-reduced-motion` support, ARIA only when native semantics fall short.
- **Verification:** Automated axe checks in CI plus manual keyboard, zoom/reflow, and documented screen-reader testing. Never claim full compliance from automation alone.

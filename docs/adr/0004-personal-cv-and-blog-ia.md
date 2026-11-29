# ADR 0004: Personal CV-First Homepage and Unified `/blog` Architecture

- **Status:** Accepted
- **Date:** 2026-11-29

## Context

After reviewing the running local build, the original kickoff IA—pairing a standalone `/playbook` route, a separate `/writing` route, two large hero CTA buttons, and an "AI-first organizations" 5-step framework band—felt like a consultancy or product landing page selling a methodology rather than Daniel González's personal brand, online CV, selected work, and point of view on software engineering.

## Decision

1. **Refocus `/` as an online CV + selected work + engineering viewpoint:** Lead with `Daniel González` (`Senior Frontend Engineer at Docplanner · Spain`) and a structured CV summary rail, followed by an explicit Experience section, Selected Work, a concise personal perspective on software engineering, latest Blog entries + Now, and Contact. Remove the SaaS-style dual hero CTAs and the consultancy-framed "AI-first organizations" section.
2. **Replace `/playbook` and `/writing` with a single `/blog` route (`src/content/blog/`):** Consolidate all long-form writing—including how Daniel works with coding agents—into dated, tagged blog posts (`Work · Blog · About` primary navigation).
3. **Convert the agentic workflow notes into the inaugural blog post:** Publish `src/content/blog/working-with-coding-agents-verification-first.md` grounded in Daniel's real voice interview examples and verified industry evidence (METR 2025, DORA 2025).

## Consequences

- **Positive:** Visitors understand immediately within seconds that they are reading Daniel González's online CV, work, and engineering perspective—not a sales page. A chronological blog also ages naturally over five years as tools and engineering views evolve.
- **Trade-offs:** Consolidating `/playbook` into `/blog` removes a permanent framework landing page; timeless essays can be surfaced directly from the homepage and `/blog` index via tags as the archive grows.

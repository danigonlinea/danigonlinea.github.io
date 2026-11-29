---
title: 'Watson Design System: Token Architecture, Adversarial Accessibility & CI/CD Automation'
summary: 'Decoupling styling from component logic in Watson (2022), auditing WCAG 2.2 AA gates adversarially, and replacing repetitive manual workflows with deterministic GitHub Actions automation and written technical proposals.'
period: 'Design Systems · Ongoing'
scope: 'Design system architecture, 3-tier tokens, React library, adversarial WCAG 2.2 AA auditing, deterministic CI/CD, written technical proposals'
role: 'Core team member (Senior Frontend Engineer)'
teamContext: "Shared team effort inside Docplanner's Watson design system core team"
category: 'design-systems'
practiceStatus: 'established'
outcomeLabel: 'estimated'
outcomeSummary: 'Cleaner separation between visual styling and component behavior, fewer manual release and documentation handoffs, and higher trust in automated accessibility verification.'
order: 1
published: true
lang: 'en'
---

## Context and problem

When a design system serves multiple product teams, coupling visual styling directly to component behavior becomes an early scaling bottleneck. Visual refreshes force invasive changes inside component logic, theming drifts across surfaces, and manual release or documentation checks silently fall out of date.

Inside the **Watson** design system team at Docplanner, we needed an architecture and operating model that could scale cleanly across React components while keeping WCAG 2.2 AA accessibility verifiable, eliminating repetitive manual handoffs, and aligning design and engineering through explicit written proposals.

## Constraints

- Multiple consuming teams depending on stable, backward-compatible React APIs and predictable visual behavior.
- Accessibility (WCAG 2.2 AA) treated as a non-negotiable baseline rather than a downstream audit step.
- Strict confidentiality: all public descriptions remain focused on general architectural and engineering practices, with zero internal Docplanner source code, private metrics, internal tool names, or confidential team details.

## My role vs. the team's

Design system architecture and cross-team adoption are never solo work. Decisions around token taxonomy, component APIs, accessibility standards, and release governance are shaped collaboratively with fellow engineers and product designers inside the Watson core team and across consuming teams.

My contributions focus on frontend architecture, React component implementation, adversarial accessibility auditing, deterministic GitHub Actions CI/CD automation, and putting technical proposals, baselines, and trade-offs in writing to support roadmap planning, sync meetings, and cross-team alignment.

## Approach and alternatives considered

### 1. Three-tier token architecture (2022)

The foundational architectural decision was to **decouple component styling from component logic** using three token layers:

1. **Core tokens:** Raw, context-free primitive values (color ramps, spacing steps, typographic scales).
2. **Semantic tokens:** Purpose-driven aliases expressing intent (surface roles, foreground hierarchy, interactive states, accessible contrast pairs).
3. **Component tokens:** Scoped overrides bound cleanly to individual component anatomy without leaking raw values into behavioral logic.

**Alternatives considered:**

- _Keeping styles inline or tightly bound to component props:_ Faster initially, but every visual adjustment requires modifying component internals and re-testing behavior.
- _Two-tier tokens only (core + semantic):_ Simpler at first, but lacks a controlled escape hatch when complex components need predictable overrides without breaking global semantic meaning.

### 2. Deterministic CI/CD automation & eliminating manual steps

Alongside token layering, I focused on removing repetitive manual steps end-to-end via **GitHub Actions**—including automating cross-repo asset propagation, syncing verification status directly from CI into documentation rather than editing tables by hand, and designing deterministic metadata extraction pipelines from uniform component source files so any AI-assisted documentation stays strictly grounded in verified code facts.

### 3. Adversarial accessibility verification (WCAG 2.2 AA)

A green automated accessibility check can create false confidence if the test configuration skips rules, ignores mobile viewports or alternate themes, or lets CI pipelines pass with partial checks. Auditing accessibility configurations adversarially against real component code exposed concrete blind spots—reinforcing that automated checks must be audited themselves and paired with manual keyboard and screen-reader testing.

### 4. Written proposals & cross-team execution

Rather than pushing changes ad hoc, larger workflow improvements are framed in written proposals covering the problem, baseline, phased execution plan, explicit trade-offs, and measurable done criteria—then iterated with designers and engineers through focused sync meetings, brainstormings, and proactive rollout notices before behavioral changes land.

## Key decisions and trade-offs

- **Three-tier indirection vs. upfront simplicity:** Semantic and component token layers require naming discipline and onboarding effort up front, in exchange for agility when themes, contrast rules, or visual hierarchies evolve.
- **Deterministic extraction first, AI second:** Extracting component facts (props, variants, test presence, tokens) deterministically from TypeScript and CSS keeps the source of truth reliable; AI is restricted to summarizing or drafting from verified artifacts, never inventing component behavior.
- **Adversarial auditing vs. trusting green badges:** Questioning how CI gates actually execute takes extra engineering discipline, but prevents silent accessibility regressions from shipping behind green checks.

## Verification

- Token contracts checked against component states and contrast expectations in design reviews and automated component testing.
- Automated GitHub Actions pipelines running static checks, builds, and component verification on pull requests and releases.
- Adversarial review of automated accessibility suites combined with behavioral/E2E tests and manual keyboard verification.

## Outcomes

- **[Estimated / Architectural]:** Decoupling styling from component logic through core, semantic, and component tokens allowed the team to scale Watson rapidly with greater agility and cleaner separation of concerns.
- **[Estimated / Workflow]:** Replacing manual cross-repo and documentation updates with deterministic GitHub Actions automation reduced repetitive manual upkeep and kept published status aligned with CI.
- **[Estimated / Quality]:** Adversarial auditing of accessibility checks surfaced real configuration and interaction gaps that standard green test runs had masked.

_(No internal Docplanner business metrics or private tooling details are published here; outcomes reflect qualitative architectural and workflow results.)_

## Lessons and what I would change

- Good design system architecture is also the foundation for **agentic engineering**: clear semantic tokens, uniform file structures, explicit component contracts, and deterministic CI gates give both humans and AI agents unambiguous boundaries.
- Never treat a green automated check as proof of accessibility or quality without auditing what the check actually executes—and what it silently skips.

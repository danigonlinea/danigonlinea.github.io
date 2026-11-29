---
title: 'Spec-Driven Development for design systems: from Figma to consistent, token-backed components'
description: 'How to move from loose AI prompting to Spec-Driven Development (SDD) so new design system components stay faithful to Figma designs, foundations, three-tier design tokens, and web accessibility requirements.'
publishedAt: 2026-11-29
readingTime: '6 min read'
tags: ['Spec-Driven Development', 'Design Systems', 'Figma', 'Web Accessibility']
draft: false
lang: 'en'
---

Handing a coding agent a Figma screenshot and asking it to "build this component" works fine for a throwaway demo. Inside a shared design system consumed by multiple product teams, that approach breaks down on the first pull request.

Without explicit constraints, agents guess. They invent prop names that clash with existing components, hardcode hex colors or pixel gaps instead of using semantic tokens, skip keyboard interactions, and produce CSS that works in one theme while failing contrast in another. Each of those mismatches adds work during code review.

Here is one way to apply **Spec-Driven Development (SDD)** to a new component when you have a Figma design and a set of requirements.

## What Spec-Driven Development means in a design system

In SDD, you write compact, structured specification files before anyone generates implementation code. Those specs act as the contract between Product Design, Engineering, and the AI coding agent.

Instead of repeating long instructions in chat, this example uses four specs before implementation and a verification report to record the results:

```text
specs/ComponentName/
├── design.data.md        # Figma variants, states, foundations & design tokens
├── api.spec.md           # Props, TypeScript types, defaults & composition rules
├── behavior.spec.md      # Interactive flows, edge cases & state transitions
├── accessibility.spec.md # Semantic HTML, ARIA contract & keyboard map (WCAG 2.2 AA)
└── verify-report.md      # Automated test, token lint & manual review results
```

Keep the four specs short enough for a designer and an engineer to review together before implementation. Fill in the verification report as you run the checks.

## 1. Anchor the component to foundations and design tokens first

The fastest way a design system loses consistency is letting raw values slip into component stylesheets. `design.data.md` stops that before a line of CSS is written.

Starting from the Figma file and design-system foundations, we map every visual decision explicitly:

- Surface, text, border, and interactive colors mapped to **semantic tokens** (never raw hex values).
- Spacing, typography, radii, and elevation bound to **core foundations** and **component tokens** where scoped overrides are justified.
- Every variant, size, and visual state (default, hover, active, focus-visible, disabled, error) listed alongside its exact token bindings in both dark and light themes.

Once that table exists, a CSS linter can flag raw values where the token policy forbids them. Compare the implemented states with the spec to check that each token serves the intended purpose.

## 2. Lock the component API for system coherence

Every design system has conventions: how sizes are named (`sm`, `md`, `lg`), how icons attach, whether controlled and uncontrolled modes follow the same prop pair, and how subcomponents compose.

`api.spec.md` defines the TypeScript interface, default values, exported subcomponents, and explicit non-goals up front. Reviewing a short API spec catches naming mismatches and leaky abstractions before they spread across source files, stories, and tests.

## 3. Specify real behavior and accessibility contracts

Figma shows static states well, while interactive edge cases live in code. Splitting behavior and accessibility into their own specs keeps both clear:

- **`behavior.spec.md`** covers state transitions, empty or long-text edge cases, portal/overlay dismissal, form integration, and responsive wrapping down to 320px.
- **`accessibility.spec.md`** states the exact native HTML elements, which ARIA attributes the component manages internally versus which ones the consumer must pass, the complete keyboard map (`Tab`, `Enter`, `Space`, `Escape`, arrow keys), focus return behavior, and WCAG 2.2 AA contrast targets.

Writing these rules down before implementation gives reviewers a reference for a common failure mode with coding agents: when requirements are vague, agents often adjust tests to match whatever code they happened to write. Review the assertions against the agreed spec, especially when the same agent changes both the code and the tests.

## 4. Generate inside strict boundaries, then verify against the spec

Once the team agrees on the four specs, a coding agent can scaffold the component, styles, stories, and behavioral tests. The files give the agent a reference for the expected result.

Before merging, record the results in `verify-report.md`:

1. Strict TypeScript typechecking and token-only style linting pass with zero hardcoded raw values.
2. Behavioral and end-to-end tests in Playwright verify every interaction listed in `behavior.spec.md`.
3. Automated `axe-core` WCAG 2.2 AA checks pass across dark and light themes and mobile viewports, paired with manual keyboard and screen-reader checks for focus order and announcements.
4. Visual inspection against the Figma source confirms spacing, states, and typography align with the rest of the system.

## Why this approach scales across teams

Spec-Driven Development moves design and architecture decisions to a point where they are easier to change. The agreed specs give the agent and its reviewers a shared reference for checking the implementation against the system’s foundations, tokens, and accessibility requirements.

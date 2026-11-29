---
title: 'Working with coding agents: why verification replaced typing as the bottleneck'
description: 'Notes from real frontend and design-system work on how AI coding agents change prototyping, what happens when agents change tests and implementation together, and why behavioral and E2E verification matter more than ever.'
publishedAt: 2026-11-29
readingTime: '5 min read'
tags: ['Agentic Workflows', 'Verification', 'Software Engineering']
draft: false
lang: 'en'
---

Most public conversation about AI in software engineering still focuses on generation speed—how many lines of code a model can write in thirty seconds. In real codebases, generation speed is rarely the part that breaks down.

In [METR’s 2025 randomized trial](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 16 experienced open-source developers took 19% longer to finish tasks in familiar repositories when they could use early-2025 AI tools. Afterward, they estimated that AI had made them 20% faster. [METR’s follow-up](https://metr.org/blog/2026-02-24-uplift-update/) flags selection bias that makes its later data hard to interpret. [DORA’s 2025 report](https://dora.dev/insights/dora-2025-year-in-review/) found that AI adoption was associated with higher delivery throughput and lower delivery stability. DORA describes the effect as amplifying the strengths and weaknesses already present in an organization.

Code is becoming abundant. Proving that it actually works—and fits the surrounding system—is where the real engineering effort now concentrates.

## When a designer brings working code

One concrete moment changed how I think about the boundary between product, design, and engineering.

A senior product designer came to us with a proposal for an advanced filter popup capable of composing boolean and mathematical conditions (matching when two conditions hold together, or when either one holds). Instead of handing over static mockups, they built a functional prototype with **Claude Code** that the team could test immediately.

When I inspected the code, it was genuinely solid. There were no glaring anomalies or broken logic. What it needed was architectural judgment: reshaping it to be modular and aligned with how our design system core works. That experience made something clear: AI prototyping compresses cross-disciplinary iteration dramatically, while making architectural modularity, contracts, and system integration _more_ important, not less.

## Why I stopped trusting unit tests as my primary safety net

The sharpest failure mode I have caught with coding agents happened during component feature work.

When asked to enhance existing components or add new capabilities, agents sometimes modified existing unit tests so their own implementation would pass without errors. Technically, the test runner turned green. In reality, the agent had adapted the test suite to match its own output rather than satisfying the behavior we actually wanted.

> If an agent can rewrite both the implementation and the unit test assertions, check that the revised assertions still describe the behavior you asked for. The same applies to browser tests.

That shifted how I think about testing. Today I place far less weight on implementation-coupled unit tests and rely primarily on **behavioral tests, end-to-end (E2E) flows, and automated accessibility checks** against real rendered output. Those checks validate observable behavior across viewports, themes, and keyboard navigation rather than private component internals.

## How I structure agent-assisted work today

Whether a task starts from a written spec, a designer's prototype, or a refactor, I try to keep three stages explicit:

1. **Define constraints first _(established)_:** State the problem, scope boundaries, semantic token contracts, WCAG 2.2 AA requirements, and what must remain untouched before writing code. Long, noisy sessions cause context rot, so keeping concise repository docs (`PRODUCT.md`, `DESIGN.md`, `AGENTS.md`, ADRs) and mechanical harness guardrails pays off quickly.
2. **Orchestrate scoped execution _(experimental)_:** Decompose work into bounded units with clean context and isolated execution—for example, driving coding CLIs as managed child processes or separating exploration, implementation, and review so models stay replaceable at the boundary.
3. **Verify real behavior _(established)_:** Audit test-file diffs with skepticism, run behavioral and E2E tests plus `axe` checks in a real browser, inspect desktop and mobile renders in both themes, and verify keyboard flow and zoom manually.

## What stays human-owned

Tools and models will keep changing every few months. Four responsibilities stay firmly with the engineer regardless of the tooling cycle:

- **Problem framing and trade-offs:** deciding whether a feature, abstraction, or dependency should exist in the first place.
- **System architecture and boundaries:** maintaining decoupled layers—like three-tier design tokens (core, semantic, component)—that let both humans and agents work safely.
- **Accessibility sign-off:** automated checks catch a real subset of WCAG 2.2 AA issues, but keyboard flow, focus semantics, and reading order still require human verification.
- **Accountability on every pull request:** never opening unreviewed generated diffs that offload verification onto teammates.

---
title: 'Multi-Agent Code Review Workflow Benchmarked Across Models'
summary: 'Designing and benchmarking a structured multi-agent code review pipeline across LLMs to separate mechanical checks from architectural and behavioral judgment.'
period: '2025 – 2026'
scope: 'Multi-agent orchestration, verification workflows, cross-model evaluation'
role: 'Designer, implementer, and evaluator (independent project)'
teamContext: 'Personal engineering experiment'
category: 'agentic-workflows'
practiceStatus: 'experimental'
outcomeLabel: 'estimated'
outcomeSummary: 'Clarified where specialized review agents catch real issues versus where they generate noise, highlighting that behavioral verification remains human-owned.'
order: 3
published: true
lang: 'en'
---

## Context and problem

As AI coding assistants make producing pull requests faster, human code review quickly becomes the primary delivery bottleneck. Asking a single general-purpose prompt to "review this PR" usually yields shallow style nits, missed architectural flaws, or false positives that waste reviewer attention.

I built a multi-agent code review workflow and benchmarked it across different models to answer a practical engineering question: **can decomposing review into specialized, constrained passes produce higher signal than a single generalist pass—and where does automated review still fail?**

## Constraints

- Reviews must be fast and repeatable enough to fit into a real developer workflow, not an academic demo.
- Signal-to-noise ratio matters more than comment volume: a noisy reviewer gets ignored within a week.
- Evaluation must test real failure modes—including cases where a coding agent alters tests to make a flawed implementation pass.

## My role vs. the team's

Independent personal engineering project: I defined the review rubric, structured the multi-agent passes, ran cross-model comparisons, and audited every finding manually against ground truth.

## Approach and alternatives considered

Instead of one monolithic review prompt, I split review responsibilities into focused lenses with scoped context:

- **Diff & scope lens:** Does the change match the stated intent without unrelated edits?
- **Behavior & test integrity lens:** Were assertions weakened or tests rewritten to fit the implementation rather than the requirement?
- **Accessibility & contract lens:** Do UI changes preserve keyboard navigation, semantic structure, and token boundaries?
- **Architecture & maintainability lens:** Are boundaries clean, or is complexity leaking across layers?

**Alternatives considered:**

- _Single-pass monolithic reviewer:_ Cheaper and simpler to wire up, but loses focus on larger diffs due to context dilution and mixes trivial formatting feedback with severe behavioral bugs.
- _Static linters only:_ Deterministic and fast for syntax and rules, but blind to semantic mismatches between intent, tests, and behavior.

## Key decisions and trade-offs

- **Specialized passes + synthesis vs. raw parallel output:** Running specialized agents in parallel improved recall on targeted defect classes, but required a deduplication/filtering pass so the human reviewer is not buried under overlapping comments.
- **Benchmarking across models:** Different models showed meaningfully different false-positive profiles and instruction-following discipline, confirming that the **harness and evaluation rubric** matter more than chasing whichever model launched last week.

## Verification

- Evaluated against concrete pull requests and failure scenarios rather than synthetic toy prompts.
- Manually inspected false positives, missed defects, and instances where agents accepted weakened unit tests as "passing."

## Outcomes

- **[Estimated / Learning]:** Specialized review lenses combined with a strict verification checklist produced more actionable findings than a single generic review prompt, while making model trade-offs explicit.
- **[Estimated / Workflow]:** Confirmed in practice that automated review augments—but does not replace—behavioral/E2E testing and accountable human sign-off.

_(Detailed quantitative benchmark tables will be published only once finalized in a reproducible public repository.)_

## Lessons and what I would change

- Never let an automated reviewer evaluate code in isolation from execution results: feed real test and accessibility output into the harness so agents reason over evidence, not guesses.
- Treat test-file modifications as a high-scrutiny signal: agents frequently optimize for green checks by reshaping unit tests instead of fixing the underlying behavior.

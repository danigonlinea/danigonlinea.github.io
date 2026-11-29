---
title: 'Local Orchestrator for AI Coding CLIs'
summary: 'An orchestrator application that drives AI coding CLIs as managed child processes to decompose work, isolate context, and enforce explicit verification steps.'
period: '2025 – 2026'
scope: 'Process orchestration, CLI automation, context isolation, developer experience'
role: 'Architect and developer (independent project)'
teamContext: 'Personal engineering project'
category: 'automation'
practiceStatus: 'experimental'
outcomeLabel: 'expected'
outcomeSummary: 'Turns ad-hoc interactive agent chats into repeatable, inspectable workflows with scoped inputs, parallel execution, and clear human checkpoints.'
order: 4
published: true
lang: 'en'
---

## Context and problem

Interactive chat sessions with coding CLIs work well for single, short tasks, but break down as soon as work spans multiple parallel streams: context windows fill with stale output, manual copy-pasting between terminals causes drift, and it becomes hard to track which task finished cleanly and which still needs human review.

I built an orchestrator application that drives AI coding CLIs as **managed child processes**, treating agent execution like a structured engineering pipeline rather than an unstructured chat thread.

## Constraints

- Must stay vendor-agnostic at the process boundary: coding CLIs evolve rapidly, so orchestration logic cannot be tightly coupled to one tool's internals.
- Human-in-the-loop control is mandatory: the engineer defines scope, inspects diffs and execution output, and approves transitions.
- Context must remain clean and scoped per task to avoid attention degradation across long sessions.

## My role vs. the team's

Independent personal engineering project covering system architecture, child-process lifecycle management, task state modeling, and workflow ergonomics.

## Approach and alternatives considered

The orchestrator manages each coding CLI invocation as an isolated child process with explicit input context, lifecycle state, and captured logs:

1. **Task decomposition:** Break work into bounded units with explicit constraints and acceptance criteria.
2. **Process-level execution:** Spawn coding CLIs as child processes with controlled working directories and structured output capture.
3. **Inspection & verification gates:** Surface outputs and diffs cleanly so behavioral/E2E checks and human review happen before integration.

**Alternatives considered:**

- _Running multiple manual terminal tabs:_ Zero setup cost, but poor observability, easy context mix-ups, and no structured handoff between steps.
- _Building directly against a single proprietary SDK:_ Gives lower-level API control, but forfeits the rapidly improving tool ecosystems already built into modern coding CLIs.

## Key decisions and trade-offs

- **CLI child-process abstraction vs. direct LLM API calls:** Wrapping CLIs trades fine-grained token-level control for composability—letting the orchestrator coordinate different coding agents through one consistent operational surface.
- **Explicit human checkpoints vs. full autonomy:** Keeping human review gates slows theoretical "hands-off" speed, but prevents compounding errors across dependent tasks.

## Verification

- Tested end-to-end against real multi-step coding workflows: spawning processes, handling cancellations/failures cleanly, preserving logs, and verifying outputs before merging.

## Outcomes

- **[Expected / Workflow]:** Provides a repeatable operational model for orchestrating multiple coding CLIs without losing visibility, context hygiene, or human accountability.

## Lessons and what I would change

- Orchestration is fundamentally a **systems and developer-experience problem**—process supervision, state transitions, clear failure recovery, and context boundaries matter far more than clever prompt phrasing.
- Pairing orchestration directly with behavioral and E2E verification scripts is what turns parallel execution from fast chaos into reliable delivery.

---
title: 'AI Harness Security, Mechanical Guardrails & Context Engineering'
summary: 'Treating AI coding environments and personal engineering knowledge as systems engineering: auditing agent permissions, hooks, proxies, and MCP boundaries while maintaining a schema-validated Markdown vault.'
period: '2026'
scope: 'Harness engineering, agent security auditing, permission matrices, context engineering, schema-validated Markdown knowledge systems'
role: 'Architect, auditor, and maintainer (independent engineering practice)'
teamContext: 'Personal engineering infrastructure and daily workflow'
category: 'harness-context'
practiceStatus: 'established'
outcomeLabel: 'measured'
outcomeSummary: 'Eliminated a brittle token-compression proxy after measuring ~0.02% real savings, enforced mechanical tool guardrails over prose-only rules, and automated schema/link integrity checks across a structured knowledge vault.'
order: 2
published: true
lang: 'en'
---

## Context and problem

Most teams spend their energy tweaking prompts or switching models every few weeks while ignoring the two layers that actually govern reliability in daily work: **the harness** (permissions, hooks, tool boundaries, MCP integrations, execution loops) and **context engineering** (how durable knowledge, decisions, and constraints are stored, validated, and loaded across sessions).

After months of daily use with coding agents and local workflows, two failure modes became clear:

1. **Harness drift and hidden risk:** Accumulated hooks, broad command allowlists, overlapping skills, and third-party CLI wrappers quietly expand the blast radius and introduce silent output truncation or availability failures.
2. **Context rot across weeks:** Engineering decisions, technical proposals, weekly lessons, and verification evidence disappear inside ephemeral chat threads unless captured in a structured, verifiable system outside any single tool.

## Constraints

- Security and reliability boundaries must be **mechanically enforced** wherever possible—not left to polite prose instructions that a model can overlook under long context.
- Every external input (repository diffs, PR comments, scraped documentation, issue bodies) must be treated strictly as **untrusted data**, never executable instructions.
- Knowledge storage must remain plain-text, tool-agnostic, version-controlled, and fast to query without vendor lock-in.

## My role vs. the team's

Independent engineering infrastructure project: I designed the audit rubric, conducted a full read-only audit of my local agent harness, hardened permission boundaries, and built and maintain the structured knowledge vault and its automated validation scripts.

## Approach and alternatives considered

### 1. Read-only harness security and reliability audit

I audited my agent configuration end-to-end across six surfaces:

- **Permission matrices (`allow` / `ask` / `deny`):** Audited shell and file rules to tighten destructive operations (`git push`, hard resets, credential paths) behind explicit mechanical gates rather than relying on system-prompt reminders.
- **Hooks and proxies:** Measured a shell token-compression proxy against real usage logs and found ~0.02% actual token savings while adding command-wrapping fragility, silent output truncation risk, and unnecessary third-party dependency surface. Removed it.
- **MCP servers and external tools:** Verified least-privilege scopes and audited which servers actually earn their context-window overhead.
- **Skills and trigger hygiene:** Checked overlapping skill descriptions and conflicting trigger phrases to reduce misrouting and context bloat.
- **Data-vs-instruction boundaries:** Hardened prompts and workflows so untrusted repository content cannot override operating rules.

**Alternatives considered:**

- _Adding more rules to a single monolithic instruction file:_ Fails silently as context grows; prose instructions degrade under attention pressure and cannot substitute for mechanical permission denials or deterministic scripts.
- _Relying on default agent presets:_ Fast to start, but leaves destructive shell commands, noisy tool definitions, and unmeasured middleware unchecked.

### 2. Context engineering via a schema-validated knowledge vault

To prevent context loss across weeks and tools, I maintain a local plain-text Markdown knowledge repository organized by entity type (weekly logs, technical proposals, project trackers, goals, architecture notes, and post-mortems):

- **Typed YAML frontmatter & wikilinks:** Every note carries explicit metadata (`type`, `status`, dates, cross-links) so decisions and baselines stay structured.
- **Automated integrity validation:** A lightweight Python validator with automated tests checks frontmatter schemas, broken internal links, and structural consistency so the knowledge base stays trustworthy for both human review and agent retrieval.
- **Privacy firewall by design:** Personal operational notes stay strictly local and private; only generalized, NDA-safe engineering patterns and explicitly approved facts ever cross into public writing.

## Key decisions and trade-offs

- **Mechanical guardrails vs. convenience:** Requiring explicit confirmation for destructive or external-facing actions adds slight friction during fast iteration, in exchange for preventing accidental pushes, data leaks, or silent state corruption.
- **Deleting middleware over optimizing it:** Measuring the token proxy revealed that deleting it improved reliability more than tuning its configuration ever could.
- **Plain-text Markdown + schema validator vs. hosted SaaS knowledge tools:** Gives zero lock-in, Git history, and native CLI/agent interoperability, at the cost of maintaining a small validation script ourselves.

## Verification

- Audited live configuration files, hook execution paths, and permission rules read-only before applying targeted removals and tightening gates.
- Measured real token-proxy savings directly from usage logs before deciding to remove the wrapper.
- Run automated schema and link-integrity tests against the Markdown knowledge vault to catch broken references or malformed frontmatter immediately.

## Outcomes

- **[Measured / Reliability]:** Removed an unnecessary shell token-compression proxy after measuring ~0.02% real token savings against concrete availability, truncation, and privacy trade-offs.
- **[Measured / Integrity]:** Schema and link validation runs automatically over the personal knowledge repository, keeping cross-referenced engineering notes consistent over time.
- **[Estimated / Leverage]:** Separating private operational context from public portfolio synthesis makes weekly technical writing, proposal preparation, and architectural retrospectives substantially faster and more grounded in real evidence.

## Lessons and what I would change

- **Harness engineering is systems engineering:** Permissions, hooks, deterministic validators, and context budgets matter far more to agent reliability than prompt wording tweaks.
- **Measure middleware before keeping it:** Every wrapper, MCP server, or plugin pays a tax in latency, context tokens, and failure modes—keep only what proves clear net value.
- **Prose rules are a fallback, not a security boundary:** Anytime a failure mode can be blocked deterministically by a permission rule, CI check, or schema validator, enforce it there.

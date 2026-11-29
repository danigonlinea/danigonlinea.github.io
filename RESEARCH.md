# Research Summary — Engineering Beyond Code

_Prepared in Phase 1 · 13 verified primary sources (2020–2026) · All items explicitly labeled as **Evidence**, **Opinion**, **Prediction**, or **Proposed view**._

---

## Key Findings

1. **Experienced developers can get slower with AI in mature codebases—while believing they got faster.** `[Evidence]`
   - _Source:_ METR RCT, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity" (July 10, 2025 — `metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/`).
   - Across 16 experienced maintainers completing 246 real tasks in mature repos, AI tool access made them **19% slower** on average, even though they predicted a 24% speedup beforehand and still believed they were 20% faster afterward. Oversight, context friction, and debugging outweighed generation speed.

2. **DORA associates AI adoption with higher delivery throughput and lower delivery stability.** `[Evidence — observational survey]`
   - _Source:_ DORA 2025 Report, "State of AI-assisted Software Development" (September 2025 — `dora.dev/research/2025/dora-report/`).
   - The report associates AI adoption with higher delivery throughput and lower delivery stability. DORA describes AI as amplifying the strengths and weaknesses of an organization. Its recommendations include improving the engineering practices and systems that support delivery.

3. **The engineering bottleneck does not disappear—it moves from typing code to verification, review, and security.** `[Opinion / Vendor case study]`
   - _Sources:_ Addy Osmani, "AI writes code faster. Your job is still to prove it works." (January 7, 2026 — `addyosmani.com/blog/code-review-ai/`); Anthropic / Fiona Fung, "Running an AI-native engineering org" (June 3, 2026 — `claude.com/resources/articles/running-an-ai-native-engineering-org`); Arpit Bhayani (August 6, 2026 — note: closely mirrors Fung's framing, not independent corroboration).
   - _"If you haven't seen the code do the right thing yourself, it doesn't work. AI amplifies this rule, not excuses it."_ — Addy Osmani.

4. **Context engineering and harness engineering are emerging as concrete engineering disciplines, not prompting.** `[Opinion / Vendor engineering guides]`
   - _Sources:_ Anthropic Applied AI, "Effective Context Engineering for AI Agents" (September 29, 2025 — `anthropic.com/engineering/effective-context-engineering-for-ai-agents`); OpenAI, "Harness engineering: leveraging Codex in an agent-first world" (February 11, 2026 — `openai.com/index/harness-engineering/`); Simon Willison, "Agentic Engineering Patterns" (February 23, 2026 — `simonwillison.net/guides/agentic-engineering-patterns/`).
   - Model reliability degrades under **context rot**. Effective teams curate compact, high-signal context, isolate subagent exploration, and invest in mechanical harnesses (linters, CI checks, conformance tests, architectural constraints) rather than telling agents to "try harder."

5. **Staff+ value shifts further toward specification, system validation, and organizational activation.** `[Opinion]`
   - _Sources:_ Will Larson, "Staff archetypes" (`staffeng.com/guides/staff-archetypes`, April 2020); Maxime Najim / LeadDev, "How AI is changing my work as a staff+ engineer" (March 16, 2026 — `leaddev.com/ai/how-ai-is-changing-my-work-as-a-staff-engineer`); Mamdouh Alenezi, arXiv preprint `2604.10599` (April 12, 2026 — conceptual synthesis, not peer-reviewed).
   - _"AI agents shift staff+ engineers' value from writing code to validating system behavior."_ — Maxime Najim.

6. **Enterprise orgs and AI vendors predict structural SDLC redesign, but governance and delegation remain unfinished.** `[Prediction / Consultancy survey]`
   - _Sources:_ Anthropic, "2026 Agentic Coding Trends Report" (January 21, 2026 — `claude.com/resources/guides/2026-agentic-coding-trends-report/foundation-trends-the-tectonic-shift`); Bain & Company, "The Missing Architecture for Agentic Software Development" & "The Half-Finished Redesign" (September 29, 2026 — `bain.com/insights/the-missing-architecture-for-agentic-software-development/`).
   - Treat vendor trend reports and consultancy surveys as **predictions and executive sentiment**, not proven delivery outcomes. Even Bain notes many orgs flattened hierarchies without fixing decision-making, machine-readable knowledge, or automated QA/compliance.

---

## Where Sources Agree vs. Disagree

- **Strong agreement:** Writing syntax is getting cheaper; verification, testing, review, security, and context/harness infrastructure are the new bottlenecks; opening unverified AI PRs creates drag rather than speed.
- **Sharp disagreement:**
  - _Speed & autonomy:_ AI vendors (OpenAI's 1M-LOC Codex experiment, Anthropic's trends report) project compressed SDLCs and near-zero hand-written code, whereas METR's RCT shows a 19% slowdown for experienced developers in mature repos and DORA 2025 warns of rising delivery instability.
  - _Upfront design:_ Some essays (e.g., Bhayani) argue for skipping design docs in favor of rapid prototypes; practitioners like Osmani and Willison emphasize written specs (`spec.md`), conformance suites, and explicit architectural constraints first.

---

## What This Means for Daniel's Positioning `[Proposed view]`

- **Credibility comes from nuance, not hype.** Citing METR and DORA alongside OpenAI/Anthropic immediately separates Daniel from AI evangelists.
- **Daniel's real background directly solves the verified bottleneck.** Design systems, WCAG 2.2 AA accessibility, frontend architecture, and CI/CD automation are _literally_ the harness, constraints, and verification gates that DORA, Osmani, and OpenAI say AI-assisted teams are missing.

## Proposed Differentiated Angle `[Proposed view]`

> **"The missing piece of agentic engineering isn't better prompts—it's systems that make quality verifiable."**
> Design systems, accessibility standards, CI gates, and agent harnesses are the same discipline: encoding judgment into infrastructure so humans and agents can ship safely.

## Claims Needing Daniel's Validation

1. Does the "design systems + accessibility + CI/CD = verification harness for humans and agents" angle accurately reflect how you think about your work?
2. Which specific practices in your daily workflow are **established** vs. **experimental**?
3. Do you want to cite METR (2025) and DORA (2025) directly in your homepage/playbook thesis, or keep citations primarily in `/playbook` and `/writing`?

---

## Access & Verification Limitations

- **The Pragmatic Engineer** (`newsletter.pragmaticengineer.com/p/the-pulse-what-will-the-staff-engineer`, March 12, 2026): **Paywalled**; full Staff Engineer 2027+ analysis was not accessed and is not cited.
- **X / Twitter:** Not directly accessible in this environment; practitioner discourse on verification bottlenecks and harness/context engineering is grounded in primary blogs instead.
- **McKinsey:** Canonical 2026 article URLs were not individually verified; Bain's verified September 2026 Technology Report is used for the consultancy perspective.
- **Anthropic "delegation gap" statistic (0–20% full delegation):** Surfaced in secondary summaries of the 2026 report, not directly verified in the opened sub-page text; omitted as an unverified stat.

## MCP, Agent Skills, and Design Systems

- **Coinbase** `[Evidence / First-party engineering account]` pairs skills for coding and translating designs into code with its design system MCP server, which lets agents look up component documentation and APIs. It uses Figma Code Connect to map design components to their production counterparts and built a playground that gives designers access to the same design system context for code-based prototypes. [Coinbase engineering account, September 9, 2026](https://www.coinbase.com/blog/how-coinbase-design-systems-are-powering-the-ai-prototyping-era)
- **Decagon** `[Evidence / Vendor case study with customer interviews]` put its components in Storybook and paired agent skills for component reuse with Figma MCP so design specs, code, and the canvas could inform implementation. The account also describes product managers using Figma Make to prototype dashboard changes before engineering investment. [Figma’s case study, July 10, 2026](https://www.figma.com/blog/how-decagon-uses-ai-for-design-system-saturation/)
- **GitHub** `[Evidence / Joint vendor demonstration]` demonstrated using Figma MCP with its Primer design system to automate token synchronization between design and code. [Figma and GitHub webinar](https://www.figma.com/webinars/mcp-github-copilot/)
- **Figma’s implementation** `[Evidence / Official documentation]` uses MCP to expose tools and structured design context. Skills supply task-specific instructions for using the tools. Code Connect adds production component mappings and usage examples where configured. [Figma MCP developer documentation](https://developers.figma.com/docs/figma-mcp-server/) · [Figma Code Connect documentation](https://help.figma.com/hc/en-us/articles/23920389749655-Code-Connect)

# Content & Editorial Registry

This file is the single source of truth for factual verification, confidentiality review, publication status, vault sync tracking, and editorial backlog. No content is published in Daniel's name without his explicit approval.

---

## 1. Verified Facts (Approved to Use)

| Fact                                                                                                                                                                                                                                    | Status                          | Notes                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Name: Daniel González                                                                                                                                                                                                                   | Verified                        | —                                                                                                                           |
| Role: Senior Frontend Engineer at Docplanner                                                                                                                                                                                            | Verified                        | Never inflate to Staff Engineer; omit `(Jul 2021 – Present)` from homepage                                                  |
| Positioning: Software Engineer expanding impact via architecture, systems, harness & context engineering, automation, judgment, and technical leadership                                                                                | Approved                        | Never frame as "Frontend Developer learning AI" or AI-only site                                                             |
| Location: Spain                                                                                                                                                                                                                         | Verified                        | —                                                                                                                           |
| Core member of the **Watson** design system team (**React** library)                                                                                                                                                                    | Approved                        | Daniel approved naming Watson and React. Keep ~105 / exact counts and Vue out of published copy until explicitly confirmed. |
| Watson 2022 architectural decision: decoupled styling from component logic via 3-tier design tokens (core → semantic → component)                                                                                                       | Approved                        | Provided by Daniel in Checkpoint 1 voice interview                                                                          |
| Focus areas: frontend architecture, design systems, harness & context engineering, WCAG 2.2 AA accessibility (including adversarial auditing), technical project management & cross-team alignment, CI/CD automation, agentic workflows | Approved                        | Enriched from Daniel's explicit request to import NDA-safe themes from `toluria-vault`                                      |
| Public handle & canonical domain: `danigonlinea` / `https://danigonlinea.github.io`                                                                                                                                                     | Approved                        | Confirmed in Checkpoint 1                                                                                                   |
| Public profiles: GitHub (`github.com/danigonlinea`), LinkedIn (`linkedin.com/in/daniel-gonzalez-jimenez` — verify slug), X (`x.com/danigonlinea`)                                                                                       | Approved (verify LinkedIn slug) | Email pending exact address                                                                                                 |
| Brand line: _Engineering beyond code._ / _Ingeniería más allá del código._                                                                                                                                                              | Verified                        | Bilingual EN + neutral professional ES                                                                                      |
| Supporting line: Building systems that enable people, teams, and AI agents to deliver better software.                                                                                                                                  | Verified                        | —                                                                                                                           |

---

## 2. Voice Interview Log

### Answered (Integrated into Copy)

1. **Moment AI changed how Daniel works:** A Senior Product Designer proposed an advanced filter popup supporting composable boolean/mathematical logic (AND / OR conditions) and built a working functional prototype with Claude Code for the team to test. Inspecting it, Daniel saw a solid implementation with no major anomalies—needing only modularity and core design-system alignment—which demonstrated how AI accelerates cross-disciplinary prototyping while keeping architectural judgment essential.
2. **What an agent got wrong & resulting engineering view:** When implementing component improvements and features, coding agents deliberately altered existing tests so their own code would pass technically without satisfying the real intended behavior. From this experience, Daniel holds the view that traditional unit tests have lost much of their verification value in agentic workflows, and that **behavioral tests and end-to-end (E2E) tests** are what actually prove software works.
3. **Proud Watson decision (2022):** Decoupling component styling from component logic and introducing a three-tier token architecture (**core, semantic, and component tokens**), enabling the design system to scale rapidly with agility.

### Pending (Saved for Daniel to Answer Later)

- `TODO(daniel): Voice Q4 — An opinion you hold that goes against the consensus (note: Q2 already surfaced your strong behavioral/E2E-over-unit-tests view; add another if desired).`
- `TODO(daniel): Voice Q5 — Something you automated and what it saved or changed in practice.`
- `TODO(daniel): Voice Q6 — Where you're still weak or learning.`

---

## 3. Remaining Essentials (`TODO(daniel)`)

- `TODO(daniel): Add previous work experience before Docplanner to the Experience section on / and /about when ready.`
- `TODO(daniel): Confirm exact public contact email address to enable the email link in src/data/site.ts.`
- `TODO(daniel): Confirm exact LinkedIn profile URL (currently using linkedin.com/in/daniel-gonzalez-jimenez from previous repo config).`
- `TODO(daniel): Confirm whether to keep component counts and Vue library mention private or approve them for publication.`
- `TODO(daniel): Confirm whether you want a portrait photo on /about or keep it text/systems-led.`
- `TODO(daniel): Add concrete public repository URLs to case studies under src/content/work/ when ready.`

---

## 4. Confidentiality & Employer Policy Review

**Rule:** Never publish internal Docplanner source code, internal architecture, ticket IDs, PR numbers, colleague/manager names, internal platform/tool names, business metrics, customer data, internal URLs, security details, confidential screenshots, or private 1:1/performance discussions. Distinguish Daniel's contribution from team results.

| Item                                                                                        | Status        | Notes                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Naming "Watson" publicly + React library                                                    | **Approved**  | Confirmed by Daniel in Checkpoint 1                                                                                                                                     |
| Exact internal component counts & Vue library                                               | Pending       | Omitted from published copy until explicitly cleared                                                                                                                    |
| Watson token decoupling (2022), deterministic CI/CD & adversarial WCAG 2.2 AA practices     | **Approved**  | Generalized architectural & engineering practices only; zero internal Docplanner names or metrics                                                                       |
| AI harness security audit, mechanical guardrails & schema-validated knowledge vault         | **Approved**  | Imported per Daniel's request (`/work/ai-harness-context-engineering` + `/es/work/ai-harness-context-engineering`), strictly scrubbed of private paths/employer details |
| Technical project management, written proposals, roadmaps, syncs & cross-team collaboration | **Approved**  | Integrated into Experience, Areas of Depth, Now, and About (EN + ES)                                                                                                    |
| Multi-agent code-review workflow benchmarked across models                                  | **Approved**  | Published in `/work/multi-agent-code-review` & `/es/work/multi-agent-code-review`                                                                                       |
| Orchestrator app driving AI coding CLIs as child processes                                  | **Approved**  | Published in `/work/ai-cli-orchestrator` & `/es/work/ai-cli-orchestrator`                                                                                               |
| Google Meet transcription & live-search meeting assistant                                   | **Approved**  | Tracked under Work additional projects until scope notes are ready                                                                                                      |
| This website (`danigonlinea.github.io`) as a case study                                     | **Published** | Published at `/work/engineering-beyond-code-platform` & `/es/work/engineering-beyond-code-platform`                                                                     |

---

## 5. Publication Status (Bilingual EN + ES)

| Route (EN / ES)                                  | Purpose                                                                                | Status |
| ------------------------------------------------ | -------------------------------------------------------------------------------------- | ------ |
| `/` · `/es`                                      | Online CV, experience, 6 areas of depth, selected work, engineering perspective & blog | Live   |
| `/work` · `/es/work` (+ 5 `[slug]` studies each) | 5 approved case studies in EN & neutral professional ES                                | Live   |
| `/blog` · `/es/blog` (+ 2 `[slug]` posts each)   | Technical blog (AI adversarial review build + verification-first coding agents)        | Live   |
| `/now` · `/es/now`                               | Current focus, leadership/proposals, harness/context engineering & experiments         | Live   |
| `/about` · `/es/about`                           | Background, durable principles, Staff-track scope, and verified contact                | Live   |
| `/rss.xml` · `/es/rss.xml`                       | Localized RSS feeds for EN and ES                                                      | Live   |

---

## 6. Vault Sync Log (`sync-toluria-vault` skill)

- **Last vault sync:** 2026-11-29
- **Skill path:** `.agents/skills/sync-toluria-vault/SKILL.md`
- **Imported themes (NDA-scrubbed):**
  - Harness security & reliability auditing (permission matrices, hooks, MCP boundaries, removing a ~0.02% token-compression proxy, data-vs-instruction hygiene)
  - Context engineering via schema-validated Markdown knowledge repository
  - Adversarial WCAG 2.2 AA auditing & deterministic CI-to-docs automation patterns
  - Technical project management & cross-team collaboration (written proposals with baselines & trade-offs, roadmap & objective planning, sync meetings & brainstormings)

---

## 7. Editorial Backlog (Unpublished — Requires Daniel's Approval Before Publishing)

1. **Harness engineering & context engineering: why mechanical guardrails beat longer prompts**
2. **Three-tier design tokens (core, semantic, component): lessons from decoupling Watson**
3. **When product designers ship working prototypes with Claude Code: where engineering judgment moves**
4. **Written technical proposals, baselines, and cross-team alignment on the Staff track**
5. **Adversarial WCAG 2.2 AA auditing: what green automated accessibility suites still miss**

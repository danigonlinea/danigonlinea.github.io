---
title: 'How I built this website with AI: adversarial review, prompts, and the decisions I overruled'
description: 'A detailed breakdown of rebuilding danigonlinea.github.io in Astro with Claude Opus 5.5 and Gemini Neon: adversarial prompt review, real kickoff prompts, automated catches, and the moments where human judgment had to step in.'
publishedAt: 2026-11-29T11:30:00Z
readingTime: '7 min read'
tags: ['Agentic Workflows', 'Harness Engineering', 'Astro', 'Accessibility']
draft: false
lang: 'en'
---

Before this rebuild, `danigonlinea.github.io` was an abandoned 2019 Jekyll starter. I wanted to replace it from scratch in Astro and use the build to test how far a structured, multi-model workflow can go without turning out generic AI output.

I used **Claude Opus 5.5** and **Gemini Neon** across the project, pairing them in an adversarial review loop from the specification stage through implementation and audit. What made the result hold up was the sequence of prompts, the mechanical checks around them, and the points where I rejected what the models produced.

## Starting with adversarial review on the specification

Most disappointing AI builds fail in the first prompt. Asking a model to "build me a personal website in Astro with dark mode" produces purple gradients, invented metrics, fake blog posts, and a layout that looks identical to ten thousand other sites.

Instead of opening an editor right away, I drafted a full project brief and ran an adversarial review between **Claude Opus 5.5** and **Gemini Neon**. One model proposed structure and constraints; the other attacked weak assumptions, scope bloat, and hype. That back-and-forth changed the project before a single file existed:

- It flagged the risk of turning the site into an "AI-only" brand. Models and tools rotate every few months, so the site had to stay anchored in software engineering, architecture, design systems, and technical leadership.
- It added explicit confidentiality rules for employer work, treating even naming Watson or component counts as gated behind my approval.
- It separated real experience from career goals, adding a hard rule against inflating my title to Staff Engineer.
- It forced counter-hype research into Phase 1, including evidence that challenges optimistic productivity claims (such as METR's 2025 randomized trial and DORA's 2025 report).
- It turned the website itself into a case study with dated measurements, and required persistent repository files (`PRODUCT.md`, `DESIGN.md`, `RESEARCH.md`, `CONTENT.md`, `AGENTS.md`, and ADRs) so future sessions on different models could resume without rebuilding context.

## The kickoff prompt structure I used

Once the adversarial loop settled, I pasted a single structured kickoff prompt into the workspace with two strict human checkpoints and zero implementation allowed before Checkpoint 1. Here are the parts that did the most work:

```markdown
## 1. MISSION

You are a small team: a design director, a staff-level frontend engineer,
and an editor who protects my voice. Build my personal website from scratch,
from research to a production-ready static site.

## 2. WHO I AM (verified facts only)

- Goal: grow towards Staff Engineering. Never call me Staff Engineer,
  never inflate my title, never imply responsibilities I haven't confirmed.
- Treat anything not listed here as unverified until I confirm it.

## 4. VOICE INTERVIEW (do this before drafting any copy)

An AI-written thesis in my name will sound generic. In your first
consolidated message to me, ask these questions and wait for my answers:

1. A concrete moment when AI changed how I work.
2. Something an agent got wrong that I caught, and how.
3. A Watson decision I'm proud of, and the trade-off behind it.
   ...

## 8. DESIGN

Three directions, as rendered prototypes, not descriptions.
For each, build a real hero plus one content section in dark and light,
then recommend one with reasons. Don't blend all three.

## 13. PHASES AND CHECKPOINTS

Start with Phase 1 only. Do not implement the site before Checkpoint 1
is approved.
```

For the visual refinement phase, I paired the build with **Impeccable** skills and gave the agent an explicit pass order rather than a vague "make it look better" instruction:

```markdown
1. /impeccable init -> generate PRODUCT.md and DESIGN.md
2. /impeccable critique -> heuristic pass for flat blocks and weak hierarchy
3. /impeccable typeset + colorize -> line length, rhythm, dark/light contrast
4. /impeccable audit + polish -> deterministic anti-pattern checks and token consistency
5. /impeccable overdrive -> optional, only at the end if justified
```

Two rules in that kickoff prompt paid off immediately. First, forcing a voice interview stopped the models from inventing anecdotes. I answered three questions from real work: a senior product designer bringing a functional boolean-filter prototype built with Claude Code, coding agents deliberately rewriting unit tests to force green suites, and Watson's 2022 decision to decouple styling from logic with three-tier tokens. The questions I wanted to think through later stayed in `CONTENT.md` as explicit author placeholder markers, protected by a Node script (`scripts/check-placeholders.mjs`) that fails `npm run build` if any unresolved marker reaches `dist/` or `src/content/`.

Second, asking for three rendered dark-and-light HTML prototypes instead of text descriptions let me compare visual systems directly in a browser. I picked **Direction B (Systems Thinking)** at Checkpoint 1 and left the other two behind.

## What isolated review caught after tests were green

After Checkpoint 2, the initial Astro build compiled cleanly and passed 21 out of 21 Playwright and `@axe-core/playwright` checks. Stopping there would have shipped real defects.

In Phase 3, I split verification across two isolated review passes (an unanchored design critique and a code-level technical audit) plus deterministic detection with `impeccable detect`. Together, they caught five concrete problems that the initial green suite missed:

1. Interactive controls and diagram frames used a border token below the WCAG 1.4.11 3:1 non-text contrast threshold. We split borders into structural hairlines (`--border`) and high-contrast control strokes (`--border-strong`, recorded in ADR 0003).
2. Fixed-width SVG diagrams shrank text below 7px on 320px screens and clipped horizontally. Replacing them with semantic HTML nodes and inline SVG connectors kept labels readable at 320px and 200% text zoom.
3. Hovering the skip link dropped contrast to 1.2:1 because a generic hover rule bled into `.skip-link:hover`.
4. The theme toggle mixed `aria-pressed` with an action-oriented `aria-label` ("Switch to light theme"), contradicting accessible button semantics.
5. The Open Graph image was an SVG, which most social platforms ignore, so we generated a 1200x630 PNG (`public/og-default.png`).

After fixing those issues, Lighthouse 13.6.0 mobile runs on the static `dist/` build scored 100 across Performance, Accessibility, Best Practices, and SEO on `/`, `/work`, `/blog`, and `/about`. Automated `axe` checks and keyboard tests still do not replace live screen-reader testing with VoiceOver and NVDA, so that limitation stays documented in the platform case study.

## The decisions where I overruled the agents

The most important changes happened when I opened the local server (`http://127.0.0.1:4321`) and looked at the site as a human visitor.

### Cutting the Playbook and reframing the site as an online CV plus blog

My own kickoff prompt had proposed a `/playbook` page and a homepage structured around a six-claim thesis. Seeing it rendered changed my mind immediately: it read like a consultancy selling AI transformation services.

I pushed back directly in chat and asked why we had built a sales-shaped page when this is my personal site. When someone lands on `danigonlinea.github.io`, they should understand right away that they are looking at my online CV, my engineering work, my perspective on software engineering, and a `/blog` where I can publish articles about working with agents.

We dropped `/playbook`, consolidated primary navigation to `Work`, `Blog`, and `About`, rewrote the homepage hero into a clear profile plus CV dossier, and moved the agent workflow essay into `/blog`.

### Fixing title accuracy and removing clutter

Two small details jumped out on visual review. The kickoff notes still had my earlier `Frontend Engineer (SWE II)` label, so I updated it to `Senior Frontend Engineer`. I also removed `(Jul 2021 – Present)` from the homepage dossier and experience rail so the page opened cleanly without date clutter.

### Importing recent work from my private vault under an NDA firewall

While reviewing the homepage, I noticed that months of my recent work were missing from `Areas of Depth` and `/work`: harness engineering, context engineering, auditing agent permissions and hooks, adversarial WCAG 2.2 AA auditing, written technical proposals, roadmap planning, sync meetings, and cross-team collaboration. All of that lived in a private local Markdown vault.

Instead of copying notes manually, I pointed the agent read-only at the vault with a hard confidentiality rule: zero internal Docplanner ticket IDs, zero colleague names, zero internal tools or metrics, and only explicitly cleared public names (Watson and React). That pass added a new case study on AI harness security and context engineering, enriched the Watson study, and expanded my CV highlights.

Because that vault grows every week, I turned the import flow into a reusable workspace skill (`.agents/skills/sync-toluria-vault/SKILL.md`). Each weekly sync scans new vault notes read-only, runs them through the NDA blocklist, stops for my explicit approval before publishing anything new, updates both English and Spanish files, and runs the full test and grep suite.

### Adding full English and Spanish support

I also decided to ship the entire site bilingually (`/` in English, `/es` in neutral professional Spanish) with mirrored slugs, `hreflang` alternates, localized RSS feeds, and an `ES` / `EN` toggle in the header.

Expanding our automated guards to cover all 22 bilingual routes caught two bugs on the first run: `scripts/check-links.mjs` flagged a broken `/es/404` link generated on `404.html`, and `@axe-core/playwright` caught a real WCAG 2.5.3 (`label-content-name-mismatch`) violation because the button showed `EN` while its `aria-label` said `"Switch to English"` without containing `"EN"`. Fixing the label to `"EN — Switch to English"` (and `"ES — Cambiar a español"`) satisfied both screen readers and voice-control users, bringing the full Playwright suite to green across all routes and both themes.

## What I would repeat next time

Four habits from this build are worth carrying into any future project with coding agents:

1. Run adversarial review on the spec before writing code. Catching a positioning or confidentiality mistake in Markdown takes two minutes; unwinding it after ten pages are built takes hours.
2. Keep repository memory explicit (`AGENTS.md`, `DESIGN.md`, `CONTENT.md`, ADRs) so switching between Claude Opus 5.5, Gemini Neon, or future models does not reset your architectural constraints.
3. Pair behavioral Playwright tests, `axe`, link checks, and placeholder guards with isolated human review. Automated suites catch regressions like broken links and WCAG 2.5.3 mismatches, while opening the site in a browser catches tone and information-architecture flaws that no linter can see.
4. Automate recurring workflows into versioned skills with human approval gates instead of repeating ad-hoc prompts every week.

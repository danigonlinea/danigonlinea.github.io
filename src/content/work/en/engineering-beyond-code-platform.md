---
title: 'Engineering Beyond Code: Building danigonlinea.github.io with Verification-First Agentic Workflows'
summary: 'Rebuilding my personal platform from scratch in Astro using persistent repository specs, human checkpoints, independent multi-agent critique and audit, bilingual EN/ES routing, and automated WCAG 2.2 AA and Lighthouse verification.'
period: '2026'
scope: 'Static Astro architecture, bilingual EN/ES i18n, dual-theme design system, WCAG 2.2 AA gates, Playwright & axe testing, GitHub Actions CI'
role: 'Product owner, voice author, design approver, and technical reviewer'
teamContext: 'Human-directed, multi-agent assisted build (research, implementation, independent critique, and technical audit separated across isolated agent runs)'
category: 'agentic-workflows'
practiceStatus: 'established'
outcomeLabel: 'measured'
outcomeSummary: 'Production-ready bilingual static Astro platform verified with independent dual-agent critique, WCAG 2.2 AA gates, and dated Lighthouse benchmarks documented inside this case study.'
order: 5
published: true
lang: 'en'
---

## Context and problem

My previous repository (`danigonlinea.github.io`) was an obsolete 2019 Jekyll starter. Rather than patching a legacy résumé template, I rebuilt the site from scratch as a long-term bilingual (English and Spanish) professional platform—and treated the build itself as a concrete test of verification-first agentic engineering.

**Repository:** [github.com/danigonlinea/danigonlinea.github.io](https://github.com/danigonlinea/danigonlinea.github.io)

## Constraints

- **No empty shells or fabricated evidence:** Ship only routes with real substance, label all outcomes explicitly, and fail production builds if any unresolved author placeholder marker reaches `dist/` or `src/content/`.
- **Strict confidentiality:** Zero internal Docplanner source code, metrics, or unapproved details; explicit review of every employer-adjacent mention.
- **WCAG 2.2 AA non-negotiable:** Dual-theme contrast (text ≥ 4.5:1, non-text UI boundaries ≥ 3:1), full keyboard navigation, skip link, focus management, accessible diagrams, and 320px–1920px + 200% text-zoom reflow across both languages.
- **Zero third-party font or tracking requests:** Self-hosted variable WOFF2 subsets only, eliminating consent banners.

## My role vs. agent execution

The workflow was structured so human judgment owned positioning, voice, trade-offs, and publication gates while agents executed bounded research, prototyping, implementation, and isolated review:

- **Checkpoint 1 (Human gate):** Reviewed 13 verified primary sources (`RESEARCH.md`), completed the voice interview (providing real anecdotes on designer Claude Code prototypes, agents rewriting unit tests, and Watson's 2022 token decoupling), approved confidentiality boundaries, and selected **Direction B — Systems Thinking** from three rendered dark/light prototypes.
- **Checkpoint 2 (Human gate):** Reviewed the running Astro build, desktop/mobile dark & light screenshots, and initial Playwright + axe results before authorizing Phase 3 refinement.
- **Phase 3 (Independent dual-agent review):** Separated unanchored Design Critique (Assessment A) from code-level Technical Audit (Assessment B) and deterministic pattern detection (`impeccable detect`), then fixed verified defects before final measurement.

## Approach and alternatives considered

- **Astro static output + strict TypeScript + semantic CSS custom properties** instead of a heavy client-side React SPA: keeps runtime JS near zero while preserving Content Collections with Zod schema validation (`src/content.config.ts`), static EN/ES i18n routing with `hreflang` alternates, and native browser history.
- **Persistent repository memory (`PRODUCT.md`, `DESIGN.md`, `RESEARCH.md`, `CONTENT.md`, `AGENTS.md`, `docs/adr/`):** Records architectural, visual, and confidentiality decisions in version control so future sessions or different agents inherit constraints cleanly.
- **Semantic HTML + inline SVG-connector diagrams** instead of fixed-width SVG text blocks: initial Phase 2 SVGs shrank below 7px on 320px viewports and clipped horizontally; replacing them with fluid HTML nodes and inline SVG connectors keeps labels ≥ 12px at 320px and 200% zoom.

## Key decisions and trade-offs

- **Behavioral/E2E verification over unit tests (ADR 0002):** Playwright verifies actual rendered HTML, theme persistence, language switching, `back_forward` scroll restoration, keyboard skip-link focus transfer, 200% zoom reflow, and `@axe-core/playwright` WCAG 2.2 AA checks on `dist/`. Trade-off: takes a few seconds in CI compared to millisecond unit tests, in exchange for testing real user behavior that agents cannot silently mock away.
- **Two-stroke border system (ADR 0003):** Structural hairlines (`--border`) stay quiet for visual rhythm, while all interactive controls and meaningful diagram frames use `--border-strong` (≥ 3.3:1 dark / ≥ 3.9:1 light) to satisfy WCAG 1.4.11 non-text contrast.
- **Intentional reduced-motion handling:** Instead of a wildcard `* { transition-duration: 0.01ms !important }` override, `prefers-reduced-motion: reduce` disables smooth scroll, view transitions, and transition timing via `--dur-fast: 0ms` while keeping crisp state changes intact.

## Verification & measured outcomes

### 1. Dated Lighthouse Results `[Measured]`

- **Date:** 2026-11-29
- **Tooling & conditions:** Lighthouse `13.6.0`, Headless Chrome `158.0.0.0` (macOS arm64), default mobile form-factor emulation and throttling, served from production static `dist/` via `scripts/serve-dist.mjs` (`127.0.0.1`).
- **`/`:** Performance **100** · Accessibility **100** · Best Practices **100** · SEO **100** (`FCP 1.1 s`, `LCP 1.1 s`, `TBT 0 ms`, `CLS 0`)
- **`/work`:** Performance **100** · Accessibility **100** · Best Practices **100** · SEO **100** (`FCP 0.9 s`, `LCP 0.9 s`, `TBT 0 ms`, `CLS 0`)
- **`/blog`:** Performance **100** · Accessibility **100** · Best Practices **100** · SEO **100** (`FCP 0.9 s`, `LCP 0.9 s`, `TBT 0 ms`, `CLS 0`)
- **`/about`:** Performance **100** · Accessibility **100** · Best Practices **100** · SEO **100** (`FCP 0.9 s`, `LCP 0.9 s`, `TBT 0 ms`, `CLS 0`)

### 2. Automated Quality & Accessibility Gates `[Measured]`

- **Playwright + `@axe-core/playwright`:** 0 WCAG 2.2 AA (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) violations across all English and Spanish routes in both dark and light themes (desktop + mobile `375×812`).
- **Reflow & zoom:** 0px horizontal overflow verified across `320`, `375`, `390`, `768`, `1024`, `1440`, and `1920px`, across all routes at `320px`, and at `200%` text scaling (`1280px`).
- **Deterministic design & build guards:** `astro check` (0 errors/warnings), ESLint (0 errors), Prettier check, internal broken-link check, placeholder guard (0 unresolved author placeholders in `dist/`), and `impeccable detect` (0 contrast or anti-pattern defects after fixing `.skip-link:hover`).

### 3. Documented Accessibility Limitations (Honest Scope)

- Automated `axe` checks, programmatic keyboard tests, and visual screenshot inspections do **not** equal full human screen-reader sign-off. Live manual verification with VoiceOver (macOS/iOS) and NVDA (Windows) remains a manual follow-up step before claiming full end-to-end screen-reader verification.

## Lessons and what I would change

- **Independent critique catches real regressions that passing tests miss:** Even with 21/21 green Playwright + axe tests in Phase 2, isolated design and technical review caught WCAG 1.4.11 non-text border contrast below 3:1, mobile SVG text scaling below 7px, a `.skip-link:hover` contrast bug (1.2:1), an `aria-pressed` + action-label mismatch on the theme toggle, and an SVG `og:image` that social platforms ignore.
- **Persistent docs pay off across sessions:** Keeping `PRODUCT.md`, `DESIGN.md`, `CONTENT.md`, and ADRs synchronized made resuming across separate days and isolated subagents seamless.

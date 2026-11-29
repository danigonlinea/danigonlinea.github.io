---
name: Daniel González — Engineering Beyond Code
description: Architectural systems-thinking design system with calibrated dark carbon primary and light paper themes, self-hosted variable typography, and WCAG 2.2 AA rigor.
colors:
  surgical-brass-dark: '#e5a93b'
  surgical-brass-hover-dark: '#f0bc58'
  surgical-brass-ink-dark: '#120e05'
  surgical-brass-light: '#945600'
  surgical-brass-hover-light: '#754300'
  surgical-brass-ink-light: '#ffffff'
  signal-emerald-dark: '#5bc49f'
  signal-emerald-light: '#0f6845'
  carbon-ground: '#090b0d'
  carbon-panel: '#13171c'
  carbon-subtle: '#1a2027'
  carbon-hover: '#212830'
  carbon-fg: '#eef1f3'
  carbon-fg-secondary: '#cdd5dc'
  carbon-fg-muted: '#9aa5b0'
  carbon-hairline: '#252c34'
  carbon-stroke: '#5d6a79'
  paper-ground: '#f5f6f7'
  paper-panel: '#ffffff'
  paper-subtle: '#eceff2'
  paper-hover: '#e3e8ed'
  paper-fg: '#101418'
  paper-fg-secondary: '#2c353f'
  paper-fg-muted: '#4b5662'
  paper-hairline: '#d4dae0'
  paper-stroke: '#6d7a88'
typography:
  display:
    fontFamily: 'Schibsted Grotesk, system-ui, -apple-system, sans-serif'
    fontSize: 'clamp(2.25rem, 5vw, 4.4rem)'
    fontWeight: 700
    lineHeight: 1.03
    letterSpacing: '-0.035em'
  headline:
    fontFamily: 'Schibsted Grotesk, system-ui, -apple-system, sans-serif'
    fontSize: 'clamp(1.65rem, 2.8vw, 2.45rem)'
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: '-0.028em'
  title:
    fontFamily: 'Schibsted Grotesk, system-ui, -apple-system, sans-serif'
    fontSize: 'clamp(1.2rem, 1.8vw, 1.45rem)'
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: '-0.02em'
  body:
    fontFamily: 'Public Sans, system-ui, -apple-system, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: '0em'
  label:
    fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace'
    fontSize: '0.75rem'
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: '0.06em'
rounded:
  sm: '3px'
spacing:
  pad-x: 'clamp(1rem, 3.2vw, 2.5rem)'
  pad-section: 'clamp(3rem, 6.5vw, 5.25rem)'
  frame-max: '82rem'
components:
  button-primary:
    backgroundColor: '{colors.surgical-brass-dark}'
    textColor: '{colors.surgical-brass-ink-dark}'
    rounded: '{rounded.sm}'
    padding: '13.6px 21.6px'
    height: '44px'
  button-primary-hover:
    backgroundColor: '{colors.surgical-brass-hover-dark}'
    textColor: '{colors.surgical-brass-ink-dark}'
  button-secondary:
    backgroundColor: 'transparent'
    textColor: '{colors.carbon-fg}'
    rounded: '{rounded.sm}'
    padding: '13.6px 21.6px'
    height: '44px'
  tag-established:
    textColor: '{colors.signal-emerald-dark}'
    rounded: '{rounded.sm}'
    padding: '4px 8.8px'
  tag-experimental:
    textColor: '{colors.surgical-brass-dark}'
    rounded: '{rounded.sm}'
    padding: '4px 8.8px'
---

# Design System: Daniel González — Engineering Beyond Code

## Overview

**Creative North Star: "The Architectural Spec Sheet"**

This visual system expresses systems thinking through exposed structure, disciplined typography, and verifiable precision. Rather than decorating content with gradients, shadows, or floating cards, the entire site sits inside a calm Swiss-influenced architectural grid where 1px hairlines, tonal surface bands, and theme-adaptive flow schematics carry the hierarchy.

Dark mode (Carbon Ground) is the primary identity; light mode (Architectural Paper) is a first-class calibrated surface rather than a mechanical inversion. Both themes are engineered to exceed WCAG 2.2 AA contrast thresholds for text (≥ 4.5:1) and non-text UI boundaries (≥ 3:1). All fonts are self-hosted WOFF2 variable subsets so the site ships zero third-party font requests.

**Key Characteristics:**

- Exposed 1px architectural hairlines separating asymmetrical 7/5 hero splits, 6/6 section headers, and weighted data rows.
- Restrained Surgical Brass accent reserved exclusively for primary actions, verification gates, active nav indicators, and focus rings.
- Fluid, semantic HTML + inline SVG-connector diagrams that adapt instantaneously to dark/light themes and remain legible at 320px and 200% text scaling.
- Zero drop shadows, zero eyebrow kickers above headings, zero decorative AI imagery, and zero card-inside-card nesting.

## Colors

A restrained architectural neutral system in dark carbon and light paper paired with one primary action/verification accent (Surgical Brass) and one semantic pass signal (Signal Emerald).

### Primary

- **Surgical Brass (Dark)** (`surgical-brass-dark`): Primary CTA fills, active navigation indicator, verification-gate highlights, and keyboard focus rings on dark carbon surfaces (9.5:1 on Carbon Ground).
- **Surgical Brass Hover (Dark)** (`surgical-brass-hover-dark`): Interactive hover state for primary buttons and links on dark surfaces.
- **Surgical Brass Ink (Dark)** (`surgical-brass-ink-dark`): High-contrast dark ink on brass buttons and selection highlights (9.2:1 on Surgical Brass).
- **Surgical Brass (Light)** (`surgical-brass-light`): Darkened amber-brass calibrated specifically for light architectural paper so body links, accents, and buttons clear WCAG AA (5.4:1 on Paper Ground, 5.85:1 on Paper Panel).
- **Surgical Brass Hover (Light)** (`surgical-brass-hover-light`): Deepened hover state on light surfaces.
- **Surgical Brass Ink (Light)** (`surgical-brass-ink-light`): Pure white text over darkened brass buttons and selection highlights.

### Secondary

- **Signal Emerald (Dark / Light)** (`signal-emerald-dark`, `signal-emerald-light`): Reserved exclusively for verified pass outcomes and `Established` practice status tags (9.3:1 dark / 6.3:1 light).

### Neutral

- **Carbon Ground / Panel / Subtle / Hover** (`carbon-ground`, `carbon-panel`, `carbon-subtle`, `carbon-hover`): Four calibrated dark surface steps creating clear band alternation without shadows.
- **Carbon Foreground / Secondary / Muted** (`carbon-fg`, `carbon-fg-secondary`, `carbon-fg-muted`): Three-level reading hierarchy where even muted metadata exceeds 6.7:1 contrast on elevated dark panels.
- **Carbon Hairline / Stroke** (`carbon-hairline`, `carbon-stroke`): Structural 1px grid hairlines separated cleanly from ≥ 3.3:1 interactive and diagram strokes (`carbon-stroke`, WCAG 1.4.11).
- **Paper Ground / Panel / Subtle / Hover** (`paper-ground`, `paper-panel`, `paper-subtle`, `paper-hover`): Crisp cool architectural paper surfaces for first-class light mode.
- **Paper Foreground / Secondary / Muted** (`paper-fg`, `paper-fg-secondary`, `paper-fg-muted`): High-legibility dark slate inks (≥ 6.9:1 for muted metadata).
- **Paper Hairline / Stroke** (`paper-hairline`, `paper-stroke`): Hairline grid dividers separated from ≥ 3.9:1 interactive/diagram strokes (`paper-stroke`, WCAG 1.4.11).

### Named Rules

**The Verification Signal Rule.** Surgical Brass marks only primary actions, focus indicators, and human-verification bottlenecks; Signal Emerald marks only verified pass states and established practices. Neither color is used decoratively.

**The Two-Stroke Boundary Rule.** Hairline borders (`--border`) divide layout sections structurally; every interactive control and meaningful diagram node uses `--border-strong` (≥ 3:1 non-text contrast in both themes).

## Typography

**Display Font:** Schibsted Grotesk (with `system-ui, -apple-system, sans-serif` fallback)
**Body Font:** Public Sans (with `system-ui, -apple-system, sans-serif` fallback)
**Label/Mono Font:** JetBrains Mono (with `ui-monospace, SFMono-Regular, Menlo, monospace` fallback)

**Character:** Tight-tracked Swiss neo-grotesk headlines paired with USWDS-grade humanist body legibility and tabular monospace metadata for coordinates, specs, and system statuses.

### Hierarchy

- **Display** (`700`, `clamp(2.25rem, 5vw, 4.4rem)`, line-height `1.03`, tracking `-0.035em`): Single `h1` per page; balanced line wrapping (`text-wrap: balance`).
- **Headline** (`700`, `clamp(1.65rem, 2.8vw, 2.45rem)`, line-height `1.1`, tracking `-0.028em`): Section `h2` headings in asymmetric band headers.
- **Title** (`700`, `clamp(1.2rem, 1.8vw, 1.45rem)`, line-height `1.22`, tracking `-0.02em`): Subsection `h3` headings for case studies, workflow stages, and capabilities.
- **Body** (`400` / `600` strong, `1rem`, line-height `1.65`): Primary reading copy capped at `68ch`–`70ch` with `text-wrap: pretty`.
- **Label** (`400`, `0.75rem`, tracking `0.06em`, `tabular-nums`): Monospace metadata keys, periods, status tags, and diagram captions.

### Named Rules

**The Zero-Kicker Rule.** Never place small tracked uppercase eyebrow labels above headings. Every heading carries its own weight.

**The No-Synthetic-Bold Rule.** Keep `strong` and `b` at weight `600` to match the self-hosted `Public Sans` variable weight range (`400–600`) without browser faux-bolding.

## Layout

All pages live inside a centered architectural frame (`max-width: 82rem`, flanked by 1px vertical hairlines on viewports `>= 82rem`) with fluid horizontal padding (`clamp(1rem, 3.2vw, 2.5rem)`) and section rhythm (`clamp(3rem, 6.5vw, 5.25rem)`).

- **Profile hero & Perspective split:** Asymmetric `7fr 5fr` desktop split (`>= 60rem`), stacking vertically below `60rem` with a 1px horizontal divider.
- **Band headers:** `6fr 6fr` bottom-aligned desktop split (`>= 56rem`) pairing concise headline left with framing context right.
- **CV, Work & Blog rows:** Left metadata rail (`14rem`–`15rem`) paired with a wide main reading column on desktop, collapsing into a compact metadata strip above the title on mobile.
- **Reflow:** Pages should fit from `320px` to `1920px`. The browser suite checks representative pages at `320px` and both homepages at wider viewports and `200%` text size.

## Elevation & Depth

This system uses **zero drop shadows**. Depth and hierarchy are conveyed strictly through calibrated tonal surface steps (`--bg` → `--bg-panel` → `--bg-subtle`) separated by 1px structural hairlines (`--border`) and 1px–1.5px interactive boundaries (`--border-strong`, `--accent`).

### Named Rules

**The Flat-By-Architecture Rule.** Surfaces stay flat at rest and on hover; interactive feedback communicates through crisp border color, tonal fill shift (`--bg-hover`), and high-contrast 2px `:focus-visible` outlines (`3px` offset).

## Shapes

Restrained technical geometry: subtle crisp corners (`3px` radius on buttons, tags, schematic nodes, and link rows) with full-bleed square intersections on outer structural grid cells. Never use pill radii (`9999px`) on structural containers or cards.

## Components

### Buttons

Crisp, high-contrast rectangular actions with 44px minimum touch height (`min-height: 2.75rem`).

- **Shape:** Crisp micro-radius (`3px`).
- **Primary:** Surgical Brass fill with dark ink (dark mode) or white ink (light mode), `padding: 0.85rem 1.35rem`, `font-weight: 600`.
- **Secondary:** Transparent surface with `--border-strong` 1px border (≥ 3:1 contrast) and `--fg` label; hover shifts border and text to `--accent`.
- **Hover / Focus:** `150ms cubic-bezier(0.22, 1, 0.36, 1)` color/border shift; `2px solid var(--focus-ring)` with `3px` offset on `:focus-visible`; full-width stacking below `28rem`.

### Status Tags

Compact monospace pills signaling evidence maturity (`Established` vs. `Experimental`) or outcome labeling (`Estimated`, `Expected`, `Measured`).

- **Style:** `3px` radius, `1px` border, subtle tinted fill, `text-transform: capitalize`, `0.75rem` monospace.
- **Variants:** `Established` uses Signal Emerald border/text/tint; `Experimental` uses Surgical Brass border/text/tint; neutral outcome labels use `--border-strong` and `--bg-subtle`.

### Navigation

Sticky top bar (`position: sticky; top: 0`) inside the architectural frame.

- **Desktop (`>= 48rem`):** Single 64px row — brand wordmark with square brass mark left, three primary routes (`Work`, `Blog`, `About` / `Proyectos`, `Blog`, `Sobre mí`) center-right with 2px bottom brass bar on `aria-current="page"`, and language switch (`ES` / `EN`, WCAG 2.5.3 Label-in-Name compliant) + theme toggle right.
- **Mobile (`< 48rem`):** Two-row architectural bar (brand + 44px language switch & theme toggle on row 1; primary routes evenly distributed across row 2) requiring zero JavaScript drawer overlays.

### Code Blocks

Markdown fenced code blocks use Astro Shiki dual high-contrast themes (`github-dark-high-contrast` and `github-light-high-contrast`) mapped to `data-theme="dark"` / `data-theme="light"` on `--bg-panel` with `--border-strong` borders so syntax tokens maintain ≥ 4.5:1 contrast in both themes.

### Architectural Flow Diagrams

Signature component (`SystemLoopDiagram`) built with semantic HTML lists and crisp inline SVG connectors.

- **Behavior:** Text uses CSS font tokens and stays ≥ 12px at `320px` and `200%` text scaling across dark and light themes.

### Social Link Rows

Reusable `SocialLinksList` rows pairing platform label left with monospace handle right inside `44px` minimum height `--border-strong` bordered rows, including screen-reader `(opens in a new tab)` cues and `--bg-hover` hover state.

## Do's and Don'ts

### Do:

- **Do** use semantic CSS custom properties (`--bg`, `--bg-panel`, `--fg`, `--fg-secondary`, `--border-strong`, `--accent`, `--signal-ok`) across HTML and SVGs so dark and light themes remain synchronized.
- **Do** alternate `--bg` and `--bg-panel` bands to preserve architectural rhythm across long vertical pages.
- **Do** keep interactive borders at `--border-strong` (≥ 3:1 non-text contrast) and touch targets at `>= 44px` (`2.75rem`) on mobile.
- **Do** gate non-essential motion with `prefers-reduced-motion: reduce` by zeroing `--dur-fast` and `scroll-behavior: auto` rather than a wildcard `!important` kill.
- **Do** verify every visual change across both dark and light themes at `320px`–`1920px` with automated axe checks and screenshot inspection.

### Don't:

- **Don't** place eyebrow kickers above headings or decorative section numbers where sequence is not functional.
- **Don't** use drop shadows, purple-blue gradients, glowing orbs, decorative AI/robot imagery, nested cards, fake terminals, logo walls, or skill bars.
- **Don't** scale dense SVG text inside narrow viewports where rendered size drops below `12px`—use semantic HTML nodes with inline SVG connectors instead.
- **Don't** publish `TODO(daniel):` placeholders, unapproved employer details, or invented metrics.

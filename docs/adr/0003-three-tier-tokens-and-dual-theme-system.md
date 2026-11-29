# ADR 0003: Three-Tier Design Tokens and Dual-Theme Strategy (Dark Primary, Light First-Class)

- **Status:** Accepted
- **Date:** 2026-11-29

## Context

The platform establishes Daniel González's identity around systems thinking and design-system craft. Dark mode is the primary visual identity, while light mode must be a first-class architectural surface (never a mechanical color inversion). Theme selection must respect `prefers-color-scheme` on first visit with dark as fallback, persist manual overrides, avoid flash of wrong theme (FOUC), and keep all vector diagrams legible and WCAG 2.2 AA compliant in both themes.

## Decision

1. **Semantic CSS custom properties (`src/styles/tokens.css`):** Define explicit, independently calibrated color tokens for `:root[data-theme="dark"]` (Carbon `#0B0D0E` / `#111417` / `#161A1E` with Surgical Brass `#E5A93B` and Signal Emerald `#5BC49F`) and `:root[data-theme="light"]` (Architectural Paper `#F5F6F7` / `#FFFFFF` / `#ECEFF2` with darkened Brass `#945600` and Signal Emerald `#0F6845` to exceed 4.5:1 body contrast).
2. **Theme-adaptive SVGs:** All diagrams (`SystemLoopDiagram.astro`, `AutomationLifecycleDiagram.astro`, inline comparison bars) reference CSS custom properties (`var(--fg)`, `var(--bg-panel)`, `var(--accent)`, `var(--border-strong)`, `var(--signal-ok)`) rather than hardcoded hex colors, so diagrams adapt instantaneously across both themes.
3. **Zero-FOUC initialization:** A tiny synchronous inline script in `<head>` reads `localStorage.getItem('dg-theme')`, falls back to `window.matchMedia('(prefers-color-scheme: light)')`, and defaults to `dark` before first paint.
4. **Self-hosted variable fonts only:** Ship `Schibsted Grotesk`, `Public Sans`, and `JetBrains Mono` as local WOFF2 subsets under `public/fonts/` with zero third-party font requests and zero consent banners required.

## Consequences

- **Positive:** Zero FOUC, zero external font requests, verified WCAG 2.2 AA contrast in both themes, and consistent token usage across HTML and inline SVGs.
- **Trade-offs:** Any new color role must be explicitly calibrated and contrast-checked for both dark and light themes rather than relying on opacity/filter shortcuts.

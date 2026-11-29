# ADR 0001: Static Astro Architecture with Strict TypeScript and Zero-Third-Party Fonts

- **Status:** Accepted (approved at Checkpoint 1)
- **Date:** 2026-11-29

## Context

Daniel González's personal engineering platform (_Engineering beyond code_) needs to achieve Lighthouse 95+ across all four categories, strict WCAG 2.2 AA accessibility, zero third-party tracking/consent banners, strong SEO, and long-term maintainability over five years with minimal JavaScript.

## Decision

1. Use **Astro** in static output mode with **strict TypeScript** and **Content Collections** (Markdown/MDX) for structured case studies and articles.
2. Use **semantic CSS custom properties** for dark (primary) and light (first-class) themes, with an inline `<head>` script for zero-flash theme initialization.
3. **Self-host all variable fonts (WOFF2)** under `public/fonts/` to eliminate third-party font requests and consent banners.
4. Use **React islands only** when an interactive component genuinely needs client-side state; keep all core content and navigation as static semantic HTML.
5. Structure content schemas and folder conventions in English first so Spanish localization can be added later without building i18n infrastructure in v1.

## Consequences

- **Positive:** Near-zero client JS, predictable Core Web Vitals, static HTML crawlability, strict compile-time content validation, and full control over accessibility semantics.
- **Trade-offs:** Any future dynamic features (e.g., search or interactive sandboxes) will be added selectively as isolated islands rather than via a client-side SPA router.

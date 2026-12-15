# ADR 0006 — Consent-gated audience measurement

## Context

Daniel requested Google Analytics to understand site traffic. The site is a static bilingual build on GitHub Pages and previously had no analytics or consent control.

## Decision

Load Google Analytics 4 directly via `gtag.js` using measurement ID `G-RPLLFYRWRR` in production builds (omitted in local development and builds without `PUBLIC_GA_MEASUREMENT_ID`), gated at runtime to the canonical production hostname (`danigonlinea.github.io`) so local previews, Playwright, and Lighthouse CI runs never pollute production metrics. Tracking starts immediately on page load in `<head>` for new and accepting visitors, while keeping the bilingual cookie panel and footer control visible so visitors can opt out at any time. Both choices have the same prominence, expire after 180 days, and can be changed from the footer. Rejection disables GA collection (`ga-disable-*`), prevents `gtag.js` from loading on subsequent visits, and deletes GA cookies on this host. Keep Google signals and ad personalization disabled.

## Consequences

GA4 receives page views from the first visit without requiring a prior modal click, and Google's tag verifier can detect `gtag.js` directly. Because analytics cookies are set before explicit opt-in, this operates as opt-out rather than strict EU/AEPD opt-in; revisiting strict opt-in or Advanced Consent Mode (`analytics_storage: 'denied'` by default) remains a single-component change. Self-hosted fonts still require no requests to Google.

See the [Google consent mode documentation](https://developers.google.com/tag-platform/security/concepts/consent-mode) and the [AEPD cookie guide](https://www.aepd.es/guias/guia-cookies.pdf).

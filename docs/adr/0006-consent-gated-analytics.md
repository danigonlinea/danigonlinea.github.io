# ADR 0006 — Consent-gated audience measurement

## Context

Daniel requested Google Analytics to understand site traffic. The site is a static bilingual build on GitHub Pages and previously had no analytics or consent control.

## Decision

Production builds with `PUBLIC_GA_MEASUREMENT_ID` load Google Analytics 4 directly via `gtag.js` after the visitor accepts analytics cookies. Both choices have the same prominence, expire after 180 days, and can be changed from the footer. When there is no valid acceptance, the site disables GA collection (`ga-disable-*`), skips loading the tag, and deletes GA cookies on this host. Google signals and ad personalization are disabled.

## Consequences

GA4 reports cover visitors who accepted analytics cookies. To verify the tag on a new browser session, accept analytics cookies and check GA4 Realtime. Search Console ownership verification uses the HTML verification file, independently of the analytics tag.

See the [Google consent mode documentation](https://developers.google.com/tag-platform/security/concepts/consent-mode) and the [AEPD cookie guide](https://www.aepd.es/guias/guia-cookies.pdf).

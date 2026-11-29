# ADR 0006 — Consent-gated audience measurement

## Context

Daniel requested Google Analytics to understand site traffic. The site is a static bilingual build on GitHub Pages and previously had no analytics or consent control.

## Decision

Use GTM container `GTM-NTN4KSWH` with GA4 measurement ID `G-RPLLFYRWRR` in basic consent mode. Astro includes the bilingual choice only in production builds with a measurement ID. The browser loads the GTM container only after acceptance. Both choices have the same prominence, expire after 180 days, and can be changed from the footer. Withdrawal disables GA collection and deletes its cookies on this host. Keep advertising consent and Google signals off.

## Consequences

GA4 reports reflect consenting browsers. Local development and production builds without a measurement ID omit the consent control. This supersedes ADR 0001's assumption that the site would never include third-party tracking. Self-hosted fonts still require no requests to Google.

See the [Google consent mode documentation](https://developers.google.com/tag-platform/security/concepts/consent-mode) and the [AEPD cookie guide](https://www.aepd.es/guias/guia-cookies.pdf).

---
title: 'Connecting GA4 and Google Search Console APIs with gcloud: a practical setup'
seoTitle: 'GA4 and Search Console APIs with gcloud'
description: 'A step-by-step guide to pulling Google Analytics 4, Search Console and URL Inspection data with gcloud and Node.js, avoiding common auth traps.'
publishedAt: 2026-12-15
tags: ['Google Analytics', 'Search Console', 'gcloud', 'SEO', 'Automation']
draft: false
lang: 'en'
---

Opening Google Analytics 4 (GA4) and Google Search Console in a browser works for a quick check. It falls short when you want to trust your numbers.

Two common problems stay hidden in the web dashboards. Local previews or CI jobs can silently inflate your GA4 traffic. Pages listed in your sitemap can sit unindexed for weeks while you focus on writing more content.

Pulling the raw data from both APIs through `gcloud` solves both problems. You can compare GA4, Search Console, and your sitemap in one local command. You also keep private metrics out of your public repository.

I tested every command in this guide against the live Google APIs using Node.js 22+ and `gcloud`. The setup needs no third-party SDKs.

## 1. Create a separate Google Cloud project

Start with a clean project in Google Cloud. That keeps your API limits and credentials separate from your other work.

Pass `--project` in each command so you do not change your default `gcloud` settings:

```bash
gcloud projects create <YOUR_PROJECT_ID> --name="<YOUR_PROJECT_ID>"

gcloud services enable \
  analyticsdata.googleapis.com \
  analyticsadmin.googleapis.com \
  searchconsole.googleapis.com \
  --project=<YOUR_PROJECT_ID>
```

You need `analyticsdata` for GA4 reports and `searchconsole` for search and indexing data. Adding `analyticsadmin` lets your script look up your numeric GA4 Property ID automatically.

## 2. Avoid the two authentication traps

Connecting a script to Google APIs sounds simple on paper. In practice, the two standard guides often fail on a new setup.

First, Google blocks Analytics scopes on the default `gcloud` OAuth client. If you request `analytics.readonly` without your own client ID, the login screen shows an "app blocked" error. Google explains this limit in its [ADC troubleshooting guide](https://cloud.google.com/docs/authentication/troubleshoot-adc).

Second, brand-new service accounts (`*.iam.gserviceaccount.com`) can fail validation in GA4 and Search Console with an "email not found" error. Search Console also has no API endpoint for adding users.

The reliable fix is to create a Desktop OAuth client inside your own Google Cloud project:

1. Open Google Cloud Console and go to **Google Auth Platform -> Overview** for `<YOUR_PROJECT_ID>`.
2. Configure the OAuth consent screen as **External**.
3. Open **Audience -> Test users** and add the Google account that owns your GA4 and Search Console properties.
4. Open **Clients -> Create client**, choose **Desktop app**, and download the JSON file.
5. Move that file outside your repository and lock its permissions:

```bash
mkdir -p ~/.config/site-analytics
mv ~/Downloads/client_secret_*.json ~/.config/site-analytics/oauth-client.json
chmod 600 ~/.config/site-analytics/oauth-client.json
```

Now sign in once with read-only permissions for both platforms:

```bash
gcloud auth application-default login \
  --client-id-file=~/.config/site-analytics/oauth-client.json \
  --scopes="https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/webmasters.readonly"
```

Because your app is in **Testing** mode, Google shows an unverified-app warning before you click continue. Per [Google's OAuth 2.0 expiration rules](https://developers.google.com/identity/protocols/oauth2), refresh tokens in Testing mode expire after 7 days. Re-running the login command refreshes access in seconds.

## 3. Query the APIs with native Node.js

Once logged in, `gcloud` can print a short-lived access token on demand. You can pass that token straight to `fetch` in Node.js.

Always send the `x-goog-user-project` header with `<YOUR_PROJECT_ID>`. That tells Google which project owns the API quota:

```js
import { execFileSync } from 'node:child_process';

const QUOTA_PROJECT = '<YOUR_PROJECT_ID>';

function getAccessToken() {
  return execFileSync('gcloud', ['auth', 'application-default', 'print-access-token'], {
    encoding: 'utf8',
  }).trim();
}

async function apiPost(url, token, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'x-goog-user-project': QUOTA_PROJECT,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
}
```

Three endpoints give you the full weekly picture of your site.

### Check real traffic vs. noise in GA4

Include `hostName` in your GA4 report. Without it, hits from `localhost`, preview domains, or CI audits mix into your real visitor count:

```js
const ga4 = await apiPost(
  `https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY_ID}:runReport`,
  token,
  {
    dateRanges: [{ startDate: '28daysAgo', endDate: 'today' }],
    dimensions: [
      { name: 'date' },
      { name: 'hostName' },
      { name: 'pagePath' },
      { name: 'sessionSourceMedium' },
    ],
    metrics: [
      { name: 'activeUsers' },
      { name: 'sessions' },
      { name: 'screenPageViews' },
      { name: 'engagedSessions' },
    ],
    limit: 500,
  },
);
```

### Pull search impressions without losing low-volume pages

Request page totals and search queries in two separate calls. On smaller sites, Search Console hides rare queries for privacy. A single request that always asks for `query` can return zero rows even when your pages had impressions.

```js
const site = encodeURIComponent('https://example.com/');

const gscPages = await apiPost(
  `https://searchconsole.googleapis.com/webmasters/v3/sites/${site}/searchAnalytics/query`,
  token,
  {
    startDate: '2026-11-15',
    endDate: '2026-12-13',
    dimensions: ['page'],
    rowLimit: 100,
  },
);
```

### Verify indexing for every URL in your sitemap

Read the URLs from your compiled `sitemap-0.xml` and inspect each one with the URL Inspection API. Run 3 or 4 requests in parallel to stay fast and polite to the API:

```js
const inspection = await apiPost(
  'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
  token,
  {
    inspectionUrl: 'https://example.com/blog/example-post/',
    siteUrl: 'https://example.com/',
  },
);
```

Each response shows whether the page is indexed (`verdict`), why (`coverageState`), and when Google last crawled it. It also confirms whether Google accepted your canonical URL. On a 20-page static site, inspecting every URL takes about 35 to 40 seconds.

## 4. Keep metrics private and verify your numbers

If your website lives in a public repository, add a local folder like `.analytics/` to `.gitignore`. Commit the scripts, and keep the raw snapshots private on your machine.

A dependable weekly workflow needs three habits:

1. Save one raw JSON file per date (`.analytics/snapshots/YYYY-MM-DD.json`) so re-running the script updates that day without duplicates.
2. Generate your Markdown dashboard directly from those JSON files, splitting production host sessions from non-production noise.
3. Run a small verification script that checks your sums against the raw GA4 totals and confirms empty reports never produce `NaN`.

Wait for real sample size before acting on SEO advice. On a new site, fix data leaks and indexing first, then optimize titles and content once queries have real impressions.

## 5. What this caught on day one

Running this pipeline on a live static site immediately exposed two issues that the web dashboards obscured.

First, almost every session in GA4 came from `localhost`. A Lighthouse CI job was auditing the production build before deploy and firing real analytics events. Restricting `gtag.js` to run only when `window.location.hostname` matches the production domain stopped the leak.

Second, URL Inspection showed that Google had crawled the homepage without indexing it, while the remaining pages were still unknown. That shifted the immediate focus from rewriting headlines to submitting the direct sitemap, requesting indexing, and sharing direct links to articles.

## References

- [Google Analytics Data API v1 overview](https://developers.google.com/analytics/devguides/reporting/data/v1)
- [Google Analytics Data API `properties.runReport` REST reference](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport)
- [Google Search Console `searchanalytics.query` reference](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)
- [Google Search Console URL Inspection API (`urlInspection.index.inspect`)](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect)
- [Google Cloud `gcloud auth application-default login` reference](https://cloud.google.com/sdk/gcloud/reference/auth/application-default/login)
- [Troubleshoot Application Default Credentials](https://cloud.google.com/docs/authentication/troubleshoot-adc)
- [Using OAuth 2.0 to access Google APIs](https://developers.google.com/identity/protocols/oauth2)

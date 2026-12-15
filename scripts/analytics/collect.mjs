import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const GA4_PROPERTY_ID = process.env.GA4_PROPERTY_ID?.trim() || '566183754';
const GSC_SITE_URL = process.env.GSC_SITE_URL?.trim() || 'https://danigonlinea.github.io/';
const CANONICAL_HOST = new URL(GSC_SITE_URL).hostname;
const QUOTA_PROJECT = process.env.GCLOUD_QUOTA_PROJECT?.trim() || 'danigonlinea-analytics';
const SNAPSHOTS_DIR = path.resolve(process.env.ANALYTICS_DIR?.trim() || '.analytics', 'snapshots');

const args = process.argv.slice(2);
const skipInspect = args.includes('--skip-inspect');
const daysArgIdx = args.indexOf('--days');
const parsedDays = daysArgIdx >= 0 ? Number(args[daysArgIdx + 1]) : 28;
const DAYS = Number.isInteger(parsedDays) && parsedDays > 0 ? parsedDays : 28;
const dateArgIdx = args.indexOf('--date');
const snapshotDate =
  dateArgIdx >= 0 && /^\d{4}-\d{2}-\d{2}$/.test(args[dateArgIdx + 1] ?? '')
    ? args[dateArgIdx + 1]
    : new Date().toISOString().slice(0, 10);

function getAccessToken() {
  try {
    return execFileSync('gcloud', ['auth', 'application-default', 'print-access-token'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch {
    console.error(
      [
        'Failed to obtain a Google ADC access token.',
        'Refresh credentials with:',
        '  gcloud auth application-default login \\',
        '    --client-id-file=~/.config/danigonlinea-analytics/oauth-client.json \\',
        '    --scopes="https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/webmasters.readonly"',
      ].join('\n'),
    );
    process.exit(1);
  }
}

async function apiJson(url, token, { method = 'GET', body } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'x-goog-user-project': QUOTA_PROJECT,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`${method} ${url} -> ${res.status}: ${text}`);
  }
  return text ? JSON.parse(text) : {};
}

function isoDateDaysAgo(daysAgo) {
  const d = new Date(`${snapshotDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

async function loadSitemapUrls() {
  const localSitemap = path.resolve('dist/sitemap-0.xml');
  let xml = '';
  let source = 'dist/sitemap-0.xml';
  if (existsSync(localSitemap)) {
    xml = readFileSync(localSitemap, 'utf8');
  } else {
    source = `${GSC_SITE_URL}sitemap-0.xml`;
    const res = await fetch(source);
    if (!res.ok) {
      throw new Error(`Could not load sitemap from dist/sitemap-0.xml or ${source}`);
    }
    xml = await res.text();
  }
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  return { source, urls };
}

function getRepoContext() {
  try {
    const head = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
    const rawLog = execFileSync('git', ['log', '-n', '10', '--format=%h|%cs|%s'], {
      encoding: 'utf8',
    }).trim();
    const recentCommits = rawLog
      ? rawLog.split('\n').map((line) => {
          const [hash, date, ...subject] = line.split('|');
          return { hash, date, subject: subject.join('|') };
        })
      : [];
    return { head, recentCommits };
  } catch {
    return { head: null, recentCommits: [] };
  }
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function runGa4(token, body) {
  return apiJson(
    `https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY_ID}:runReport`,
    token,
    { method: 'POST', body },
  );
}

function runGsc(token, body) {
  const encoded = encodeURIComponent(GSC_SITE_URL);
  return apiJson(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encoded}/searchAnalytics/query`,
    token,
    { method: 'POST', body },
  );
}

async function inspectUrls(token, urls) {
  if (skipInspect) {
    return { skipped: true, totalMs: 0, results: [] };
  }
  const startedAll = Date.now();
  const results = await mapWithConcurrency(urls, 4, async (url) => {
    const started = Date.now();
    try {
      const data = await apiJson(
        'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
        token,
        { method: 'POST', body: { inspectionUrl: url, siteUrl: GSC_SITE_URL } },
      );
      const idx = data.inspectionResult?.indexStatusResult ?? {};
      return {
        url,
        ok: true,
        ms: Date.now() - started,
        verdict: idx.verdict ?? 'VERDICT_UNSPECIFIED',
        coverageState: idx.coverageState ?? 'Unknown',
        robotsTxtState: idx.robotsTxtState ?? 'ROBOTS_TXT_STATE_UNSPECIFIED',
        indexingState: idx.indexingState ?? 'INDEXING_STATE_UNSPECIFIED',
        lastCrawlTime: idx.lastCrawlTime ?? null,
        googleCanonical: idx.googleCanonical ?? null,
        userCanonical: idx.userCanonical ?? null,
        referringUrls: idx.referringUrls ?? [],
      };
    } catch (err) {
      return {
        url,
        ok: false,
        ms: Date.now() - started,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });
  return { skipped: false, totalMs: Date.now() - startedAll, results };
}

async function main() {
  const token = getAccessToken();
  const sitemap = await loadSitemapUrls();
  const gscStart = isoDateDaysAgo(DAYS + 2);
  const gscEnd = isoDateDaysAgo(2);

  const [
    ga4Totals,
    ga4ByHostPageSource,
    ga4ProdCountries,
    ga4ProdPageGeo,
    ga4ProdDevices,
    gscSitemaps,
    gscTotals,
    gscPages,
    gscPageQueries,
    gscCountries,
    gscDevices,
    urlInspection,
  ] = await Promise.all([
    runGa4(token, {
      dateRanges: [{ startDate: `${DAYS}daysAgo`, endDate: 'today' }],
      metrics: [
        { name: 'activeUsers' },
        { name: 'newUsers' },
        { name: 'sessions' },
        { name: 'screenPageViews' },
        { name: 'engagedSessions' },
        { name: 'engagementRate' },
        { name: 'averageSessionDuration' },
      ],
    }),
    runGa4(token, {
      dateRanges: [{ startDate: `${DAYS}daysAgo`, endDate: 'today' }],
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
        { name: 'averageSessionDuration' },
      ],
      limit: 500,
    }),
    runGa4(token, {
      dateRanges: [{ startDate: `${DAYS}daysAgo`, endDate: 'today' }],
      dimensionFilter: {
        filter: { fieldName: 'hostName', stringFilter: { value: CANONICAL_HOST } },
      },
      dimensions: [{ name: 'country' }],
      metrics: [{ name: 'activeUsers' }, { name: 'sessions' }],
      orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
      limit: 20,
    }),
    runGa4(token, {
      dateRanges: [{ startDate: `${DAYS}daysAgo`, endDate: 'today' }],
      dimensionFilter: {
        filter: { fieldName: 'hostName', stringFilter: { value: CANONICAL_HOST } },
      },
      dimensions: [{ name: 'pagePath' }, { name: 'country' }, { name: 'city' }],
      metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }],
      orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
      limit: 200,
    }),
    runGa4(token, {
      dateRanges: [{ startDate: `${DAYS}daysAgo`, endDate: 'today' }],
      dimensionFilter: {
        filter: { fieldName: 'hostName', stringFilter: { value: CANONICAL_HOST } },
      },
      dimensions: [{ name: 'deviceCategory' }],
      metrics: [{ name: 'activeUsers' }, { name: 'sessions' }],
    }),
    apiJson(
      `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_SITE_URL)}/sitemaps`,
      token,
    ),
    runGsc(token, { startDate: gscStart, endDate: gscEnd }),
    runGsc(token, {
      startDate: gscStart,
      endDate: gscEnd,
      dimensions: ['page'],
      rowLimit: 100,
    }),
    runGsc(token, {
      startDate: gscStart,
      endDate: gscEnd,
      dimensions: ['page', 'query'],
      rowLimit: 250,
    }),
    runGsc(token, {
      startDate: gscStart,
      endDate: gscEnd,
      dimensions: ['country'],
      rowLimit: 20,
    }),
    runGsc(token, {
      startDate: gscStart,
      endDate: gscEnd,
      dimensions: ['device'],
      rowLimit: 5,
    }),
    inspectUrls(token, sitemap.urls),
  ]);

  const snapshot = {
    schemaVersion: 1,
    snapshotDate,
    fetchedAt: new Date().toISOString(),
    windowDays: DAYS,
    canonicalHost: CANONICAL_HOST,
    siteUrl: GSC_SITE_URL,
    ga4PropertyId: GA4_PROPERTY_ID,
    repo: getRepoContext(),
    sitemap,
    ga4: {
      totals: ga4Totals,
      byHostPageSource: ga4ByHostPageSource,
      prodCountries: ga4ProdCountries,
      prodPageGeo: ga4ProdPageGeo,
      prodDevices: ga4ProdDevices,
    },
    gsc: {
      dateRange: { startDate: gscStart, endDate: gscEnd },
      sitemaps: gscSitemaps,
      totals: gscTotals,
      pages: gscPages,
      pageQueries: gscPageQueries,
      countries: gscCountries,
      devices: gscDevices,
      urlInspection,
    },
  };

  mkdirSync(SNAPSHOTS_DIR, { recursive: true });
  const targetPath = path.join(SNAPSHOTS_DIR, `${snapshotDate}.json`);
  const tmpPath = `${targetPath}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  renameSync(tmpPath, targetPath);

  console.log(
    `Saved snapshot ${snapshotDate} (${sitemap.urls.length} sitemap URLs, inspection ${urlInspection.skipped ? 'skipped' : `${(urlInspection.totalMs / 1000).toFixed(1)}s`}) -> ${targetPath}`,
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});

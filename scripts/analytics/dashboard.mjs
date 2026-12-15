import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const THRESHOLDS = {
  minSeoImpressions: 50,
  opportunityPositionMin: 8,
  opportunityPositionMax: 20,
  minPageSessionsForEngagement: 20,
  lowEngagementRate: 0.35,
  staleCrawlDays: 14,
};

function num(value) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function pct(value) {
  return `${(num(value) * 100).toFixed(1)}%`;
}

function isSpanishPath(urlOrPath) {
  try {
    const pathname = urlOrPath.startsWith('http') ? new URL(urlOrPath).pathname : urlOrPath;
    return pathname === '/es' || pathname.startsWith('/es/');
  } catch {
    return false;
  }
}

export function analyzeSnapshot(snapshot) {
  const canonicalHost = snapshot.canonicalHost || 'danigonlinea.github.io';
  const rows = snapshot.ga4?.byHostPageSource?.rows ?? [];

  let prodSessions = 0;
  let prodViews = 0;
  let prodEngaged = 0;
  let nonProdSessions = 0;
  let nonProdViews = 0;
  const nonProdHosts = new Map();
  const prodPages = new Map();
  const prodSources = new Map();
  const langViews = { en: 0, es: 0 };

  for (const row of rows) {
    const host = row.dimensionValues?.[1]?.value ?? '(unknown)';
    const pagePath = row.dimensionValues?.[2]?.value ?? '/';
    const source = row.dimensionValues?.[3]?.value ?? '(direct) / (none)';
    const sessions = num(row.metricValues?.[1]?.value);
    const views = num(row.metricValues?.[2]?.value);
    const engaged = num(row.metricValues?.[3]?.value);

    if (host === canonicalHost) {
      prodSessions += sessions;
      prodViews += views;
      prodEngaged += engaged;
      langViews[isSpanishPath(pagePath) ? 'es' : 'en'] += views;

      const prevPage = prodPages.get(pagePath) ?? { sessions: 0, views: 0, engaged: 0 };
      prodPages.set(pagePath, {
        sessions: prevPage.sessions + sessions,
        views: prevPage.views + views,
        engaged: prevPage.engaged + engaged,
      });

      const prevSource = prodSources.get(source) ?? { sessions: 0, engaged: 0 };
      prodSources.set(source, {
        sessions: prevSource.sessions + sessions,
        engaged: prevSource.engaged + engaged,
      });
    } else {
      nonProdSessions += sessions;
      nonProdViews += views;
      nonProdHosts.set(host, (nonProdHosts.get(host) ?? 0) + sessions);
    }
  }

  const totalSessions = prodSessions + nonProdSessions;
  const prodEngagementRate = prodSessions > 0 ? prodEngaged / prodSessions : 0;
  const nonProdShare = totalSessions > 0 ? nonProdSessions / totalSessions : 0;

  const gscTotalRow = snapshot.gsc?.totals?.rows?.[0];
  const gscClicks = num(gscTotalRow?.clicks);
  const gscImpressions = num(gscTotalRow?.impressions);
  const gscCtr = gscTotalRow ? num(gscTotalRow.ctr) : 0;
  const gscPosition = gscTotalRow ? num(gscTotalRow.position) : null;

  const sitemaps = (snapshot.gsc?.sitemaps?.sitemap ?? []).map((s) => ({
    path: s.path,
    isPending: Boolean(s.isPending),
    errors: num(s.errors),
    warnings: num(s.warnings),
    lastSubmitted: s.lastSubmitted ?? null,
  }));

  const inspections = snapshot.gsc?.urlInspection?.results ?? [];
  const totalSitemapUrls = snapshot.sitemap?.urls?.length ?? inspections.length;
  let indexedCount = 0;
  let crawledNotIndexedCount = 0;
  let unknownToGoogleCount = 0;
  let inspectionErrorCount = 0;
  const canonicalMismatches = [];
  const staleCrawls = [];
  const indexedByLang = { en: 0, es: 0 };

  const refDateMs = Date.parse(`${snapshot.snapshotDate}T00:00:00Z`);
  for (const item of inspections) {
    if (!item.ok) {
      inspectionErrorCount += 1;
      continue;
    }
    if (item.verdict === 'PASS') {
      indexedCount += 1;
      indexedByLang[isSpanishPath(item.url) ? 'es' : 'en'] += 1;
    } else if (item.coverageState === 'Crawled - currently not indexed') {
      crawledNotIndexedCount += 1;
    } else if (item.coverageState === 'URL is unknown to Google') {
      unknownToGoogleCount += 1;
    }

    if (item.googleCanonical && item.userCanonical && item.googleCanonical !== item.userCanonical) {
      canonicalMismatches.push({
        url: item.url,
        userCanonical: item.userCanonical,
        googleCanonical: item.googleCanonical,
      });
    }

    if (item.lastCrawlTime && Number.isFinite(refDateMs)) {
      const ageDays = (refDateMs - Date.parse(item.lastCrawlTime)) / (1000 * 60 * 60 * 24);
      if (ageDays > THRESHOLDS.staleCrawlDays) {
        staleCrawls.push({ url: item.url, lastCrawlTime: item.lastCrawlTime, ageDays });
      }
    }
  }

  const queryRows = (snapshot.gsc?.pageQueries?.rows ?? []).map((r) => ({
    page: r.keys[0],
    query: r.keys[1],
    clicks: num(r.clicks),
    impressions: num(r.impressions),
    ctr: num(r.ctr),
    position: num(r.position),
  }));

  const seoOpportunities = queryRows
    .filter(
      (q) =>
        q.impressions >= THRESHOLDS.minSeoImpressions &&
        q.position >= THRESHOLDS.opportunityPositionMin &&
        q.position <= THRESHOLDS.opportunityPositionMax,
    )
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 10);

  const lowEngagementPages = [...prodPages.entries()]
    .filter(
      ([, stats]) =>
        stats.sessions >= THRESHOLDS.minPageSessionsForEngagement &&
        stats.engaged / stats.sessions < THRESHOLDS.lowEngagementRate,
    )
    .map(([pagePath, stats]) => ({
      pagePath,
      sessions: stats.sessions,
      engagementRate: stats.engaged / stats.sessions,
    }))
    .sort((a, b) => b.sessions - a.sessions);

  const actions = [];

  if (nonProdSessions > 0) {
    const hostsList = [...nonProdHosts.entries()].map(([h, c]) => `\`${h}\` (${c})`).join(', ');
    actions.push({
      priority: 'P0',
      category: 'Data Integrity',
      summary: `Non-production traffic in GA4: ${nonProdSessions}/${totalSessions} sessions (${pct(nonProdShare)}) from ${hostsList}.`,
      recommendation:
        'Verify the production hostname guard is deployed on main and confirm non-prod sessions drop to 0 in the next 14-day window.',
    });
  }

  const pendingSitemaps = sitemaps.filter((s) => s.isPending);
  if (pendingSitemaps.length > 0) {
    actions.push({
      priority: 'P1',
      category: 'Indexing',
      summary: `Sitemap still pending in Search Console: ${pendingSitemaps.map((s) => `\`${s.path}\``).join(', ')}.`,
      recommendation:
        'Submit `https://danigonlinea.github.io/sitemap-0.xml` directly in Search Console and request indexing on `/`, `/es/`, `/blog/`, `/es/blog/`, and top articles.',
    });
  }

  if (canonicalMismatches.length > 0) {
    actions.push({
      priority: 'P1',
      category: 'Technical SEO',
      summary: `${canonicalMismatches.length} URL(s) have a Google-selected canonical different from the declared canonical.`,
      recommendation:
        'Inspect canonical tags, hreflang reciprocity, and internal links on the mismatched URLs.',
    });
  }

  if (!snapshot.gsc?.urlInspection?.skipped && indexedCount < totalSitemapUrls) {
    actions.push({
      priority: 'P1',
      category: 'Indexing',
      summary: `Only ${indexedCount}/${totalSitemapUrls} sitemap URLs are indexed (${crawledNotIndexedCount} crawled-not-indexed, ${unknownToGoogleCount} unknown to Google).`,
      recommendation:
        'Prioritize indexing coverage before optimizing copy: strengthen internal links, link key articles from GitHub/LinkedIn, and track weekly transitions to PASS.',
    });
  }

  for (const opp of seoOpportunities) {
    actions.push({
      priority: 'P2',
      category: 'SEO Opportunity',
      summary: `Query "${opp.query}" on \`${opp.page}\` ranks at pos ${opp.position.toFixed(1)} with ${opp.impressions} impressions (CTR ${pct(opp.ctr)}).`,
      recommendation:
        'Tighten `<title>`, `<meta description>`, and opening section to match search intent and measure CTR/position after 14-28 days.',
    });
  }

  for (const page of lowEngagementPages) {
    actions.push({
      priority: 'P2',
      category: 'Content Engagement',
      summary: `\`${page.pagePath}\` has ${page.sessions} production sessions with ${pct(page.engagementRate)} engagement rate.`,
      recommendation:
        'Review above-the-fold clarity, internal links to related articles/work, and mobile readability.',
    });
  }

  const signalStatus =
    seoOpportunities.length === 0 && lowEngagementPages.length === 0
      ? `Below SEO/engagement action thresholds (need >= ${THRESHOLDS.minSeoImpressions} impressions/query or >= ${THRESHOLDS.minPageSessionsForEngagement} production sessions/page) — no speculative copy/SEO tweaks generated.`
      : 'Statistical thresholds met for P2 recommendations.';

  return {
    snapshotDate: snapshot.snapshotDate,
    windowDays: snapshot.windowDays ?? 28,
    canonicalHost,
    repoHead: snapshot.repo?.head ?? 'unknown',
    ga4: {
      prodSessions,
      prodViews,
      prodEngaged,
      prodEngagementRate,
      nonProdSessions,
      nonProdViews,
      nonProdShare,
      nonProdHosts: Object.fromEntries(nonProdHosts),
      langViews,
      topProdPages: [...prodPages.entries()]
        .map(([pagePath, stats]) => ({
          pagePath,
          ...stats,
          engagementRate: stats.sessions > 0 ? stats.engaged / stats.sessions : 0,
        }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 15),
      topProdSources: [...prodSources.entries()]
        .map(([source, stats]) => ({
          source,
          ...stats,
          engagementRate: stats.sessions > 0 ? stats.engaged / stats.sessions : 0,
        }))
        .sort((a, b) => b.sessions - a.sessions)
        .slice(0, 10),
      prodPageGeo: (snapshot.ga4?.prodPageGeo?.rows ?? [])
        .map((r) => ({
          pagePath: r.dimensionValues?.[0]?.value ?? '/',
          country: r.dimensionValues?.[1]?.value ?? '(not set)',
          city: r.dimensionValues?.[2]?.value ?? '(not set)',
          users: num(r.metricValues?.[0]?.value),
          sessions: num(r.metricValues?.[1]?.value),
          views: num(r.metricValues?.[2]?.value),
        }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 30),
    },
    gsc: {
      clicks: gscClicks,
      impressions: gscImpressions,
      ctr: gscCtr,
      position: gscPosition,
      sitemaps,
      totalSitemapUrls,
      inspectionSkipped: Boolean(snapshot.gsc?.urlInspection?.skipped),
      indexedCount,
      crawledNotIndexedCount,
      unknownToGoogleCount,
      inspectionErrorCount,
      indexedByLang,
      canonicalMismatches,
      staleCrawls,
      topPages: (snapshot.gsc?.pages?.rows ?? []).slice(0, 15).map((r) => ({
        page: r.keys[0],
        clicks: num(r.clicks),
        impressions: num(r.impressions),
        ctr: num(r.ctr),
        position: num(r.position),
      })),
      topQueries: queryRows.sort((a, b) => b.impressions - a.impressions).slice(0, 15),
      inspections,
    },
    actions,
    signalStatus,
  };
}

export function buildDashboardMarkdown(snapshots) {
  const analyses = snapshots.map(analyzeSnapshot);
  const latest = analyses[analyses.length - 1];

  const lines = [
    '# Local Analytics & Search Console Dashboard',
    '',
    '> Auto-generated from `.analytics/snapshots/*.json`. Do not edit this file manually.',
    '> Track hypothesis -> commit -> measured outcomes in `.analytics/experiments.md`.',
    '',
    `- **Latest snapshot:** \`${latest.snapshotDate}\` (window: ${latest.windowDays}d, git HEAD: \`${latest.repoHead}\`)`,
    `- **Production host:** \`${latest.canonicalHost}\``,
    `- **Data integrity:** ${latest.ga4.prodSessions} production sessions · ${latest.ga4.nonProdSessions} non-prod sessions (${pct(latest.ga4.nonProdShare)} contamination)`,
    `- **Indexing health:** ${latest.gsc.inspectionSkipped ? 'inspection skipped' : `${latest.gsc.indexedCount}/${latest.gsc.totalSitemapUrls} indexed (EN: ${latest.gsc.indexedByLang.en}, ES: ${latest.gsc.indexedByLang.es})`}`,
    `- **Search performance:** ${latest.gsc.clicks} clicks · ${latest.gsc.impressions} impressions · CTR ${pct(latest.gsc.ctr)} · Avg pos ${latest.gsc.position === null ? '—' : latest.gsc.position.toFixed(1)}`,
    '',
    '## Weekly Historical Trend',
    '',
    '| Snapshot | Prod Sessions | Non-Prod Sessions | Prod Views | GSC Clicks | GSC Impressions | Indexed URLs |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...analyses.map((a) => {
      const idxCell = a.gsc.inspectionSkipped
        ? 'skipped'
        : `${a.gsc.indexedCount}/${a.gsc.totalSitemapUrls}`;
      return `| ${a.snapshotDate} | ${a.ga4.prodSessions} | ${a.ga4.nonProdSessions} | ${a.ga4.prodViews} | ${a.gsc.clicks} | ${a.gsc.impressions} | ${idxCell} |`;
    }),
    '',
    '## Evidence-Gated Action Items',
    '',
    `_${latest.signalStatus}_`,
    '',
    ...(latest.actions.length > 0
      ? latest.actions.map(
          (item) =>
            `- **[${item.priority} · ${item.category}]** ${item.summary} **Next:** ${item.recommendation}`,
        )
      : ['- No open anomalies or threshold-qualified actions.']),
    '',
    '## Indexing & Canonical Status (Latest Snapshot)',
    '',
    ...(latest.gsc.sitemaps.length > 0
      ? latest.gsc.sitemaps.map(
          (s) =>
            `- Sitemap \`${s.path}\`: pending=\`${s.isPending}\`, errors=${s.errors}, warnings=${s.warnings}`,
        )
      : ['- No sitemaps reported by Search Console.']),
    '',
    '| URL | Verdict | Coverage State | Last Crawl | Canonical Match |',
    '| --- | --- | --- | --- | --- |',
    ...(latest.gsc.inspections.length > 0
      ? latest.gsc.inspections.map((i) => {
          if (!i.ok) return `| \`${i.url}\` | ERROR | ${i.error} | — | — |`;
          const match =
            i.googleCanonical && i.userCanonical
              ? i.googleCanonical === i.userCanonical
                ? 'yes'
                : `mismatch (\`${i.googleCanonical}\`)`
              : '—';
          const crawl = i.lastCrawlTime ? i.lastCrawlTime.slice(0, 10) : 'never';
          return `| \`${i.url}\` | ${i.verdict} | ${i.coverageState} | ${crawl} | ${match} |`;
        })
      : ['| _(inspection skipped)_ | — | — | — | — |']),
    '',
    '## Production GA4 Breakdown (Canonical Host Only)',
    '',
    `- **Language split (views):** EN ${latest.ga4.langViews.en} · ES ${latest.ga4.langViews.es}`,
    '',
    '| Page | Views | Sessions | Engagement |',
    '| --- | ---: | ---: | ---: |',
    ...(latest.ga4.topProdPages.length > 0
      ? latest.ga4.topProdPages.map(
          (p) => `| \`${p.pagePath}\` | ${p.views} | ${p.sessions} | ${pct(p.engagementRate)} |`,
        )
      : ['| _(no production sessions in window)_ | 0 | 0 | 0.0% |']),
    '',
    '| Source / Medium | Sessions | Engagement |',
    '| --- | ---: | ---: |',
    ...(latest.ga4.topProdSources.length > 0
      ? latest.ga4.topProdSources.map(
          (s) => `| ${s.source} | ${s.sessions} | ${pct(s.engagementRate)} |`,
        )
      : ['| _(no production sources in window)_ | 0 | 0.0% |']),
    '',
    '| Page | Country | City | Users | Views | Sessions |',
    '| --- | --- | --- | ---: | ---: | ---: |',
    ...(latest.ga4.prodPageGeo.length > 0
      ? latest.ga4.prodPageGeo.map(
          (g) =>
            `| \`${g.pagePath}\` | ${g.country} | ${g.city} | ${g.users} | ${g.views} | ${g.sessions} |`,
        )
      : ['| _(no production geo data in window)_ | — | — | 0 | 0 | 0 |']),
    '',
    '## Search Console Breakdown (Latest Snapshot)',
    '',
    '| Page | Clicks | Impressions | CTR | Position |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...(latest.gsc.topPages.length > 0
      ? latest.gsc.topPages.map(
          (p) =>
            `| \`${p.page}\` | ${p.clicks} | ${p.impressions} | ${pct(p.ctr)} | ${p.position.toFixed(1)} |`,
        )
      : ['| _(no pages with impressions yet)_ | 0 | 0 | 0.0% | — |']),
    '',
    '| Query | Page | Clicks | Impressions | CTR | Position |',
    '| --- | --- | ---: | ---: | ---: | ---: |',
    ...(latest.gsc.topQueries.length > 0
      ? latest.gsc.topQueries.map(
          (q) =>
            `| ${q.query} | \`${q.page}\` | ${q.clicks} | ${q.impressions} | ${pct(q.ctr)} | ${q.position.toFixed(1)} |`,
        )
      : ['| _(no queries above privacy threshold yet)_ | — | 0 | 0 | 0.0% | — |']),
    '',
  ];

  return lines.join('\n');
}

function ensureExperimentsLog(baseDir) {
  const expPath = path.join(baseDir, 'experiments.md');
  if (existsSync(expPath)) return;
  const seed = [
    '# Analytics & SEO Experiments Log',
    '',
    'Track every change against a measurable hypothesis and verify after 14-28 days.',
    '',
    '| Date | Commit | Hypothesis | Action | Target Metric | Check Date | Measured Result |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    '| 2026-12-15 | pending | Restricting GA4 to `danigonlinea.github.io` eliminates Lighthouse CI / localhost pollution (was 97.3%). | Guard `gtag.js` by hostname in `BaseLayout.astro` and `AnalyticsConsent.astro`. | Non-prod GA4 sessions = 0 | 2026-12-29 | pending deploy |',
    '| 2026-12-15 | manual | Submitting `sitemap-0.xml` and requesting indexing on key EN/ES pages accelerates discovery beyond 0/20 indexed. | Submit `sitemap-0.xml` + URL Inspection requests in Search Console. | Indexed sitemap URLs > 0 / 20 | 2026-12-29 | pending action |',
    '',
  ].join('\n');
  writeFileSync(expPath, seed, 'utf8');
}

export function loadSnapshots(baseDir) {
  const snapshotsDir = path.join(baseDir, 'snapshots');
  if (!existsSync(snapshotsDir)) return [];
  return readdirSync(snapshotsDir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort()
    .map((f) => JSON.parse(readFileSync(path.join(snapshotsDir, f), 'utf8')));
}

export function generateDashboard(
  baseDir = path.resolve(process.env.ANALYTICS_DIR?.trim() || '.analytics'),
) {
  mkdirSync(baseDir, { recursive: true });
  const snapshots = loadSnapshots(baseDir);
  if (snapshots.length === 0) {
    throw new Error(
      `No snapshots found in ${path.join(baseDir, 'snapshots')}. Run collect.mjs first.`,
    );
  }
  const markdown = buildDashboardMarkdown(snapshots);
  const dashboardPath = path.join(baseDir, 'DASHBOARD.md');
  writeFileSync(dashboardPath, markdown, 'utf8');
  ensureExperimentsLog(baseDir);
  return { dashboardPath, markdown, snapshotCount: snapshots.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = generateDashboard();
  console.log(`Generated ${result.dashboardPath} from ${result.snapshotCount} snapshot(s).`);
}

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  analyzeSnapshot,
  buildDashboardMarkdown,
  loadSnapshots,
  THRESHOLDS,
} from './dashboard.mjs';

function verifyEmptyAndThresholdFixtures() {
  const emptySnapshot = {
    schemaVersion: 1,
    snapshotDate: '2026-01-01',
    windowDays: 28,
    canonicalHost: 'danigonlinea.github.io',
    sitemap: { urls: ['https://danigonlinea.github.io/'] },
    ga4: { byHostPageSource: { rows: [] } },
    gsc: {
      sitemaps: { sitemap: [] },
      totals: { rows: [] },
      pages: { rows: [] },
      pageQueries: { rows: [] },
      urlInspection: { skipped: true, results: [] },
    },
  };

  const emptyAnalysis = analyzeSnapshot(emptySnapshot);
  assert.equal(emptyAnalysis.ga4.prodSessions, 0);
  assert.equal(emptyAnalysis.ga4.nonProdSessions, 0);
  assert.equal(emptyAnalysis.ga4.prodEngagementRate, 0);
  assert.equal(emptyAnalysis.gsc.clicks, 0);
  assert.equal(emptyAnalysis.gsc.impressions, 0);
  assert.equal(emptyAnalysis.actions.length, 0);

  const emptyMd = buildDashboardMarkdown([emptySnapshot]);
  assert.ok(!emptyMd.includes('NaN'), 'Dashboard output must never contain NaN');
  assert.ok(!emptyMd.includes('Infinity'), 'Dashboard output must never contain Infinity');

  const highSignalSnapshot = {
    ...emptySnapshot,
    snapshotDate: '2026-01-08',
    ga4: {
      byHostPageSource: {
        rows: [
          {
            dimensionValues: [
              { value: '20260108' },
              { value: 'danigonlinea.github.io' },
              { value: '/blog/test/' },
              { value: 'google / organic' },
            ],
            metricValues: [
              { value: String(THRESHOLDS.minPageSessionsForEngagement) },
              { value: String(THRESHOLDS.minPageSessionsForEngagement) },
              { value: '25' },
              { value: '4' },
              { value: '12' },
            ],
          },
        ],
      },
    },
    gsc: {
      sitemaps: { sitemap: [] },
      totals: { rows: [{ clicks: 3, impressions: 80, ctr: 0.0375, position: 12.4 }] },
      pages: { rows: [] },
      pageQueries: {
        rows: [
          {
            keys: ['https://danigonlinea.github.io/blog/test/', 'astro design tokens'],
            clicks: 3,
            impressions: THRESHOLDS.minSeoImpressions,
            ctr: 0.06,
            position: 11.2,
          },
        ],
      },
      urlInspection: { skipped: true, results: [] },
    },
  };

  const highAnalysis = analyzeSnapshot(highSignalSnapshot);
  assert.ok(
    highAnalysis.actions.some((a) => a.priority === 'P2' && a.category === 'SEO Opportunity'),
    'Expected P2 SEO Opportunity when impressions and position cross thresholds',
  );
  assert.ok(
    highAnalysis.actions.some((a) => a.priority === 'P2' && a.category === 'Content Engagement'),
    'Expected P2 Content Engagement when production sessions cross threshold with low engagement',
  );
}

function verifyLocalReconciliation(baseDir) {
  const snapshots = loadSnapshots(baseDir);
  if (snapshots.length === 0) {
    console.log('No local snapshots in .analytics/snapshots yet; fixture checks passed.');
    return;
  }

  const dashboardPath = path.join(baseDir, 'DASHBOARD.md');
  assert.ok(existsSync(dashboardPath), `Expected ${dashboardPath} to exist`);
  const diskMd = readFileSync(dashboardPath, 'utf8');
  const regeneratedMd = buildDashboardMarkdown(snapshots);

  // Idempotency: regenerating from the same raw JSON produces byte-for-byte identical output.
  assert.equal(diskMd, regeneratedMd, 'DASHBOARD.md is not idempotent with raw snapshots');
  assert.ok(!diskMd.includes('NaN'), 'DASHBOARD.md must not contain NaN');

  // Reconciliation: every snapshot row in the trend table must match raw JSON sums.
  for (const snap of snapshots) {
    const a = analyzeSnapshot(snap);
    const idxCell = a.gsc.inspectionSkipped
      ? 'skipped'
      : `${a.gsc.indexedCount}/${a.gsc.totalSitemapUrls}`;
    const expectedRow = `| ${a.snapshotDate} | ${a.ga4.prodSessions} | ${a.ga4.nonProdSessions} | ${a.ga4.prodViews} | ${a.gsc.clicks} | ${a.gsc.impressions} | ${idxCell} |`;
    assert.ok(
      diskMd.includes(expectedRow),
      `Reconciliation failed for ${a.snapshotDate}: missing trend row "${expectedRow}"`,
    );

    // Also reconcile GA4 total sessions against GA4 totals report when both exist.
    const rawTotalSessions = Number(snap.ga4?.totals?.rows?.[0]?.metricValues?.[2]?.value ?? 0);
    const summedSessions = a.ga4.prodSessions + a.ga4.nonProdSessions;
    assert.equal(
      summedSessions,
      rawTotalSessions,
      `GA4 session reconciliation mismatch on ${a.snapshotDate}: granular sum ${summedSessions} != totals ${rawTotalSessions}`,
    );
  }

  console.log(
    `Verified ${snapshots.length} snapshot(s): reconciliation, idempotency, and threshold fixtures passed.`,
  );
}

verifyEmptyAndThresholdFixtures();
verifyLocalReconciliation(path.resolve(process.env.ANALYTICS_DIR?.trim() || '.analytics'));

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://danigonlinea.github.io/';
const HOST = new URL(SITE_URL).hostname;
const INDEXNOW_KEY = 'a4f8c2d9e1b7403695f2c8d1e4a7b309';
const KEY_LOCATION = `${SITE_URL}${INDEXNOW_KEY}.txt`;
const dryRun = process.argv.includes('--dry-run');

async function loadSitemapUrls() {
  const localSitemap = path.resolve('dist/sitemap-0.xml');
  let xml = '';
  let source = 'dist/sitemap-0.xml';
  if (existsSync(localSitemap)) {
    xml = readFileSync(localSitemap, 'utf8');
  } else {
    source = `${SITE_URL}sitemap-0.xml`;
    const res = await fetch(source);
    if (!res.ok) {
      throw new Error(`Could not load sitemap from dist/sitemap-0.xml or ${source}`);
    }
    xml = await res.text();
  }
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  return { source, urlList };
}

async function main() {
  const { source, urlList } = await loadSitemapUrls();
  if (urlList.length === 0) {
    throw new Error(`No URLs found in ${source}`);
  }

  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  if (dryRun) {
    console.log(`IndexNow dry-run (${urlList.length} URLs from ${source}):`);
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok && res.status !== 202) {
    throw new Error(`IndexNow submission failed (${res.status}): ${text}`);
  }
  console.log(`IndexNow accepted ${urlList.length} URLs (HTTP ${res.status}).`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});

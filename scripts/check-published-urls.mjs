const site = new URL(process.argv[2] ?? 'https://danigonlinea.github.io/');

function locations(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, href]) => new URL(href));
}

async function get(url) {
  // Use a fresh cache key after publishing to avoid checking the previous release.
  if (process.env.GITHUB_SHA) url.searchParams.set('verify', process.env.GITHUB_SHA);
  const response = await fetch(url, {
    redirect: 'manual',
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status !== 200) {
    throw new Error(`${url} returned ${response.status} (expected a direct HTTP 200)`);
  }
  return response.text();
}

const index = locations(await get(new URL('sitemap-index.xml', site)));
if (index.length === 0) throw new Error('No sitemaps found in the index');

let checked = 0;
for (const sitemap of index) {
  const pages = locations(await get(new URL(sitemap.pathname, site)));
  if (pages.length === 0) throw new Error(`No pages found in ${sitemap.href}`);
  for (const page of pages) {
    const html = await get(new URL(page.pathname, site));
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (canonical !== page.href) {
      throw new Error(`${page.href} declares canonical ${canonical ?? '(missing)'}`);
    }
    checked += 1;
  }
}
console.log(`${checked} published sitemap URLs served directly with matching canonical URLs.`);

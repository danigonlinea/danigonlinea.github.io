import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const DIST_DIR = 'dist';

async function walkHtml(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkHtml(full)));
    } else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

const htmlFiles = await walkHtml(DIST_DIR);
const broken = [];
const redirects = [];
const hrefRegex = /href="(\/[^"#?]*)/g;

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  for (const match of html.matchAll(hrefRegex)) {
    const route = match[1];
    if (!route || route === '/') continue;

    const clean = route.replace(/\/$/, '');
    if (!route.endsWith('/') && (await exists(path.join(DIST_DIR, clean, 'index.html')))) {
      redirects.push({ file, route });
    }
    const candidates = [
      path.join(DIST_DIR, clean),
      path.join(DIST_DIR, clean, 'index.html'),
      path.join(DIST_DIR, `${clean}.html`),
    ];

    let found = false;
    for (const candidate of candidates) {
      if (await exists(candidate)) {
        found = true;
        break;
      }
    }

    if (!found) {
      broken.push({ file, route });
    }
  }
}

if (broken.length > 0) {
  console.error('ERROR: Broken internal links detected in dist/:');
  for (const item of broken) {
    console.error(`  - ${item.route} (referenced in ${item.file})`);
  }
  process.exit(1);
}

if (redirects.length > 0) {
  console.error('ERROR: Directory links in dist/ must end with a slash for GitHub Pages:');
  for (const { file, route } of redirects) {
    console.error(`  - ${route} (referenced in ${file})`);
  }
  process.exit(1);
}

console.log(`Internal link check passed across ${htmlFiles.length} built HTML pages.`);

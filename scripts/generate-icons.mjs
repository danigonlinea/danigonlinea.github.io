// Renders public/favicon.svg into the PWA icons declared in public/manifest.webmanifest.
// Usage: node scripts/generate-icons.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const svg = await readFile(path.join(ROOT, 'public/favicon.svg'), 'utf8');
await mkdir(path.join(ROOT, 'public/icons'), { recursive: true });
const browser = await chromium.launch();

for (const size of [192, 512]) {
  const page = await browser.newPage({
    viewport: { width: size, height: size },
    deviceScaleFactor: 1,
  });
  await page.setContent(
    `<!doctype html><html><body style="margin:0;background:#0B0D0E;display:grid;place-items:center;width:${size}px;height:${size}px">
      <div style="width:${Math.round(size * 0.72)}px;height:${Math.round(size * 0.72)}px">${svg.replace(
        '<svg ',
        '<svg style="width:100%;height:100%;display:block" ',
      )}</div>
    </body></html>`,
  );
  const png = await page.screenshot({ type: 'png' });
  await writeFile(path.join(ROOT, `public/icons/icon-${size}.png`), png);
  await page.close();
  console.log(`wrote public/icons/icon-${size}.png (${png.byteLength} bytes)`);
}

await browser.close();

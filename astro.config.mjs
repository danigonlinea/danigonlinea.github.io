import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

function buildBlogLastmodMap() {
  const map = new Map();
  let latestEn = null;
  let latestEs = null;

  for (const lang of ['en', 'es']) {
    const dir = path.resolve('src/content/blog', lang);
    if (!existsSync(dir)) continue;

    for (const file of readdirSync(dir)) {
      if (!file.endsWith('.md')) continue;
      const content = readFileSync(path.join(dir, file), 'utf8');
      const fm = content.match(/^---\n([\s\S]*?)\n---/);
      if (!fm) continue;
      const draftMatch = fm[1].match(/^draft:\s*true$/m);
      if (draftMatch) continue;

      const updated = fm[1].match(/^updatedAt:\s*['"]?([^\n'"]+)['"]?$/m)?.[1]?.trim();
      const published = fm[1].match(/^publishedAt:\s*['"]?([^\n'"]+)['"]?$/m)?.[1]?.trim();
      const rawDate = updated || published;
      if (!rawDate) continue;

      const parsed = new Date(rawDate);
      if (Number.isNaN(parsed.valueOf())) continue;
      const iso = parsed.toISOString();
      const slug = file.replace(/\.md$/, '');
      const route = lang === 'en' ? `/blog/${slug}/` : `/es/blog/${slug}/`;
      map.set(route, iso);

      if (lang === 'en' && (!latestEn || iso > latestEn)) latestEn = iso;
      if (lang === 'es' && (!latestEs || iso > latestEs)) latestEs = iso;
    }
  }

  if (latestEn) {
    map.set('/', latestEn);
    map.set('/blog/', latestEn);
  }
  if (latestEs) {
    map.set('/es/', latestEs);
    map.set('/es/blog/', latestEs);
  }

  return map;
}

const blogLastmod = buildBlogLastmodMap();

function buildWorkLastmodMap() {
  const map = new Map();

  for (const lang of ['en', 'es']) {
    const dir = path.resolve('src/content/work', lang);
    if (!existsSync(dir)) continue;

    for (const file of readdirSync(dir)) {
      if (!file.endsWith('.md')) continue;
      const content = readFileSync(path.join(dir, file), 'utf8');
      const fm = content.match(/^---\n([\s\S]*?)\n---/);
      if (!fm) continue;
      const publishedMatch = fm[1].match(/^published:\s*false$/m);
      if (publishedMatch) continue;

      const updated = fm[1].match(/^updatedAt:\s*['\"]?([^\n'\"]+)['\"]?$/m)?.[1]?.trim();
      const published = fm[1].match(/^publishedAt:\s*['\"]?([^\n'\"]+)['\"]?$/m)?.[1]?.trim();
      const rawDate = updated || published;
      if (!rawDate) continue;

      const parsed = new Date(rawDate);
      if (Number.isNaN(parsed.valueOf())) continue;
      const slug = file.replace(/\.md$/, '');
      const route = lang === 'en' ? `/work/${slug}/` : `/es/work/${slug}/`;
      map.set(route, parsed.toISOString());
    }
  }

  return map;
}

const workLastmod = buildWorkLastmodMap();

export default defineConfig({
  site: 'https://danigonlinea.github.io',
  output: 'static',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light-high-contrast',
        dark: 'github-dark-high-contrast',
      },
      defaultColor: false,
    },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          es: 'es',
        },
      },
      serialize(item) {
        const lastmod =
          blogLastmod.get(new URL(item.url).pathname) ??
          workLastmod.get(new URL(item.url).pathname);
        if (lastmod) {
          item.lastmod = lastmod;
        }
        return item;
      },
    }),
  ],
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
});

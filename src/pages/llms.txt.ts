import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, SOCIAL_LINKS } from '../data/site';
import { stripLangFromId } from '../i18n/ui';

export const GET: APIRoute = async () => {
  const [enPosts, esPosts, enWork, esWork] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft && data.lang === 'en'),
    getCollection('blog', ({ data }) => !data.draft && data.lang === 'es'),
    getCollection('work', ({ data }) => data.published && data.lang === 'en'),
    getCollection('work', ({ data }) => data.published && data.lang === 'es'),
  ]);

  enPosts.sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
  esPosts.sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
  enWork.sort((a, b) => a.data.order - b.data.order);
  esWork.sort((a, b) => a.data.order - b.data.order);

  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.brandLine} ${SITE.supportingLine}`,
    '',
    `${SITE.role} based in ${SITE.location}. Bilingual engineering site (English and Spanish) covering software architecture, design systems, Spec-Driven Development, web accessibility, verification, and AI harness engineering.`,
    '',
    '## Main Pages',
    '',
    `- [Home (EN)](${SITE.url}/)`,
    `- [Inicio (ES)](${SITE.url}/es/)`,
    `- [Blog (EN)](${SITE.url}/blog/)`,
    `- [Blog (ES)](${SITE.url}/es/blog/)`,
    `- [RSS Feed (EN)](${SITE.url}/rss.xml)`,
    `- [RSS Feed (ES)](${SITE.url}/es/rss.xml)`,
    `- [Sitemap](${SITE.url}/sitemap-index.xml)`,
    '',
    '## Articles (EN)',
    '',
    ...enPosts.map(
      (post) =>
        `- [${post.data.title}](${SITE.url}/blog/${stripLangFromId(post.id)}/): ${post.data.description}`,
    ),
    '',
    '## Artículos (ES)',
    '',
    ...esPosts.map(
      (post) =>
        `- [${post.data.title}](${SITE.url}/es/blog/${stripLangFromId(post.id)}/): ${post.data.description}`,
    ),
    '',
    '## Selected Work (EN)',
    '',
    ...enWork.map(
      (entry) =>
        `- [${entry.data.title}](${SITE.url}/work/${stripLangFromId(entry.id)}/): ${entry.data.summary}`,
    ),
    '',
    '## Proyectos destacados (ES)',
    '',
    ...esWork.map(
      (entry) =>
        `- [${entry.data.title}](${SITE.url}/es/work/${stripLangFromId(entry.id)}/): ${entry.data.summary}`,
    ),
    '',
    '## Profiles',
    '',
    ...SOCIAL_LINKS.map((link) => `- [${link.label}](${link.href})`),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};

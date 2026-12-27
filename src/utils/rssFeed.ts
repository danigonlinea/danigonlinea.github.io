import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';
import { getLocalizedPath, stripLangFromId, UI, type Lang } from '../i18n/ui';
import { renderEntriesToHtml } from './rssContent';

const FEED_COPY: Record<Lang, { caseStudy: string; language: string }> = {
  en: { caseStudy: 'Case Study', language: 'en-us' },
  es: { caseStudy: 'Caso de estudio', language: 'es-es' },
  de: { caseStudy: 'Fallstudie', language: 'de-de' },
};

/** Builds the RSS feed for a locale; add a FEED_COPY entry and a route file for each new language. */
export async function createRssFeed(lang: Lang, context: APIContext) {
  const workEntries = (
    await getCollection('work', ({ data }) => data.published && data.lang === lang)
  ).sort((a, b) => a.data.order - b.data.order);
  const blogPosts = (
    await getCollection('blog', ({ data }) => !data.draft && data.lang === lang)
  ).sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
  const htmlByPost = await renderEntriesToHtml(blogPosts);
  const htmlByWork = await renderEntriesToHtml(workEntries);
  const prefix = lang === 'en' ? '' : `/${lang}`;
  const feedCopy = FEED_COPY[lang];

  const items = [
    ...blogPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedAt,
      categories: post.data.tags,
      link: `${prefix}/blog/${stripLangFromId(post.id)}`,
      content: htmlByPost.get(post.id),
    })),
    ...workEntries.map((study) => ({
      title: `${feedCopy.caseStudy}: ${study.data.title}`,
      description: study.data.summary,
      pubDate: study.data.publishedAt,
      link: `${prefix}/work/${stripLangFromId(study.id)}`,
      content: htmlByWork.get(study.id),
    })),
  ];

  return rss({
    title: UI[lang].rssTitle,
    description: UI[lang].defaultDescription,
    site: new URL(getLocalizedPath('/', lang), context.site ?? SITE.url),
    items,
    customData: `<language>${feedCopy.language}</language>`,
  });
}

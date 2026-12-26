import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';
import { stripLangFromId, UI } from '../i18n/ui';

export async function GET(context: APIContext) {
  const workEntries = (
    await getCollection('work', ({ data }) => data.published && data.lang === 'en')
  ).sort((a, b) => a.data.order - b.data.order);
  const blogPosts = (
    await getCollection('blog', ({ data }) => !data.draft && data.lang === 'en')
  ).sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());

  const items = [
    ...blogPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedAt,
      categories: post.data.tags,
      link: `/blog/${stripLangFromId(post.id)}`,
    })),
    ...workEntries.map((study) => ({
      title: `Case Study: ${study.data.title}`,
      description: study.data.summary,
      pubDate: study.data.publishedAt,
      link: `/work/${stripLangFromId(study.id)}`,
    })),
  ];

  return rss({
    title: UI.en.rssTitle,
    description: UI.en.defaultDescription,
    site: context.site ?? SITE.url,
    items,
    customData: '<language>en-us</language>',
  });
}

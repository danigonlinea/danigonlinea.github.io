import { defineCollection } from 'astro:content';
import { LANGUAGES } from './i18n/ui';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    summary: z.string(),
    period: z.string(),
    role: z.string(),
    teamContext: z.string(),
    category: z.enum(['design-systems', 'harness-context', 'agentic-workflows', 'automation']),
    practiceStatus: z.enum(['established', 'experimental']),
    order: z.number().int(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    published: z.boolean().default(true),
    lang: z.enum(LANGUAGES).default('en'),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    lang: z.enum(LANGUAGES).default('en'),
  }),
});

export const collections = { work, blog };

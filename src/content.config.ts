import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    period: z.string(),
    scope: z.string(),
    role: z.string(),
    teamContext: z.string(),
    category: z.enum(['design-systems', 'harness-context', 'agentic-workflows', 'automation']),
    practiceStatus: z.enum(['established', 'experimental']),
    outcomeLabel: z.enum(['measured', 'estimated', 'expected']),
    outcomeSummary: z.string(),
    order: z.number().int(),
    published: z.boolean().default(true),
    lang: z.enum(['en', 'es']).default('en'),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    readingTime: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    lang: z.enum(['en', 'es']).default('en'),
  }),
});

export const collections = { work, blog };

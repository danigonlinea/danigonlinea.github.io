import type { CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui';

const WORDS_PER_MINUTE = 200;

export function countWords(body: string | undefined): number {
  return (body ?? '').trim().split(/\s+/).filter(Boolean).length;
}

/** Derives reading time from the entry body so it stays accurate after edits. */
export function getReadingTime(entry: CollectionEntry<'blog'>, lang: Lang): string {
  const minutes = Math.max(1, Math.round(countWords(entry.body) / WORDS_PER_MINUTE));
  if (lang === 'es') return `${minutes} min de lectura`;
  if (lang === 'de') return `${minutes} Min. Lesezeit`;
  return `${minutes} min read`;
}

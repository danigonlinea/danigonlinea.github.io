import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render, type CollectionEntry } from 'astro:content';

/** Renders Markdown entries to HTML for RSS `content:encoded`. */
export async function renderEntriesToHtml<C extends 'blog' | 'work'>(
  entries: CollectionEntry<C>[],
): Promise<Map<string, string>> {
  const container = await AstroContainer.create();
  const html = new Map<string, string>();
  for (const entry of entries) {
    const { Content } = await render(entry);
    html.set(entry.id, await container.renderToString(Content));
  }
  return html;
}

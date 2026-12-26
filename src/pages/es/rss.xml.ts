import type { APIContext } from 'astro';
import { createRssFeed } from '../../utils/rssFeed';

export async function GET(context: APIContext) {
  return createRssFeed('es', context);
}

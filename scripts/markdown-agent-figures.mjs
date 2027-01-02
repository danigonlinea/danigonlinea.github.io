// Sätteri markdown plugin: replaces `<!-- figure:<id> -->` markers in blog
// markdown with the SVG figure produced by scripts/figures/agent-memory.mjs.
//
// The language comes from the content path (`src/content/blog/<lang>/...`).
// Figures are rendered once at build time, so pages ship static SVG and zero
// runtime JavaScript.

import { FIGURE_IDS, renderFigure } from './figures/agent-memory.mjs';

const MARKER = /^<!--\s*figure:([a-z-]+)\s*-->$/;

function languageFromUrl(fileUrl) {
  if (!fileUrl) return null;
  const match = decodeURIComponent(fileUrl.pathname).match(/\/blog\/(en|es|de)\//);
  return match ? match[1] : null;
}

export default {
  name: 'agent-memory-figures',
  html(node, ctx) {
    const match = node.value.trim().match(MARKER);
    if (!match) return undefined;
    const lang = languageFromUrl(ctx.fileURL);
    if (!lang) return undefined;
    const figureId = match[1];
    if (!FIGURE_IDS.includes(figureId)) {
      throw new Error(`Unknown figure "${figureId}" in ${ctx.fileURL?.pathname}`);
    }
    // Raw string with mdxExpressions off keeps the generated SVG literal.
    return { raw: renderFigure(figureId, lang), mdxExpressions: false };
  },
};

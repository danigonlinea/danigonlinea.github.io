// Small SVG primitives for build-time article figures.
// The figures are static markup: they inherit every colour and font from the
// site's semantic tokens through CSS custom properties, so dark and light
// themes stay in sync without shipping any runtime JavaScript.

const NARROW = new Set([
  'i',
  'l',
  'j',
  't',
  'f',
  'r',
  'I',
  '1',
  '.',
  ',',
  ':',
  ';',
  "'",
  '|',
  '!',
  '(',
  ')',
  '[',
  ']',
  '-',
  '/',
]);
const WIDE = new Set(['m', 'w', 'M', 'W', '@', '—', '–']);
const UPPER = /[A-ZÁÉÍÓÚÑÄÖÜ]/;
const DIGIT = /[0-9]/;

/** Approximate advance width in user units. Used to keep text inside its box. */
export function estimateTextWidth(value, size, { mono = false, weight = 400 } = {}) {
  let em = 0;
  for (const ch of String(value)) {
    if (mono) {
      em += 0.6;
      continue;
    }
    if (ch === ' ') em += 0.28;
    else if (NARROW.has(ch)) em += 0.3;
    else if (WIDE.has(ch)) em += 0.82;
    else if (UPPER.test(ch)) em += 0.66;
    else if (DIGIT.test(ch)) em += 0.58;
    else em += 0.52;
  }
  const bold = weight >= 600 && !mono ? 1.04 : 1;
  return em * size * bold;
}

const warnings = [];

export function collectWarnings() {
  const list = [...warnings];
  warnings.length = 0;
  return list;
}

export function noteOverflow(label, value, available) {
  warnings.push(
    `${label}: "${value}" needs ~${Math.round(available.actual)} units, box has ${Math.round(available.limit)}`,
  );
}

export const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const num = (value) => {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
};

export function text({
  x,
  y,
  s,
  size = 26,
  weight = 400,
  fill = 'var(--fg)',
  anchor = 'start',
  mono = false,
  maxWidth,
  letterSpacing,
}) {
  const width = estimateTextWidth(s, size, { mono, weight });
  if (maxWidth !== undefined && width > maxWidth) {
    noteOverflow('text', s, { actual: width, limit: maxWidth });
  }
  const attrs = [
    `x="${num(x)}"`,
    `y="${num(y)}"`,
    `font-size="${size}"`,
    weight !== 400 ? `font-weight="${weight}"` : '',
    `fill="${fill}"`,
    anchor !== 'start' ? `text-anchor="${anchor}"` : '',
    mono ? 'class="mono"' : '',
    letterSpacing ? `letter-spacing="${letterSpacing}"` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<text ${attrs}>${esc(s)}</text>`;
}

export function rect({
  x,
  y,
  w,
  h,
  fill = 'var(--bg-panel)',
  stroke = 'var(--border-strong)',
  sw = 1.5,
  rx = 3,
  dash,
  opacity,
}) {
  const attrs = [
    `x="${num(x)}"`,
    `y="${num(y)}"`,
    `width="${num(w)}"`,
    `height="${num(h)}"`,
    rx ? `rx="${rx}"` : '',
    `fill="${fill}"`,
    stroke ? `stroke="${stroke}"` : 'stroke="none"',
    stroke ? `stroke-width="${sw}"` : '',
    dash ? `stroke-dasharray="${dash}"` : '',
    opacity !== undefined ? `opacity="${opacity}"` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<rect ${attrs} />`;
}

export function line({
  x1,
  y1,
  x2,
  y2,
  stroke = 'var(--border-strong)',
  sw = 1.5,
  dash,
  markerStart,
  markerEnd,
}) {
  const attrs = [
    `x1="${num(x1)}"`,
    `y1="${num(y1)}"`,
    `x2="${num(x2)}"`,
    `y2="${num(y2)}"`,
    `stroke="${stroke}"`,
    `stroke-width="${sw}"`,
    dash ? `stroke-dasharray="${dash}"` : '',
    markerStart ? `marker-start="url(#${markerStart})"` : '',
    markerEnd ? `marker-end="url(#${markerEnd})"` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<line ${attrs} />`;
}

export function path({
  d,
  stroke = 'var(--border-strong)',
  fill = 'none',
  sw = 1.5,
  dash,
  markerEnd,
}) {
  const attrs = [
    `d="${d}"`,
    `fill="${fill}"`,
    `stroke="${stroke}"`,
    `stroke-width="${sw}"`,
    dash ? `stroke-dasharray="${dash}"` : '',
    markerEnd ? `marker-end="url(#${markerEnd})"` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<path ${attrs} />`;
}

export function circle({ cx, cy, r, fill = 'var(--bg-panel)', stroke, sw = 1.5 }) {
  const attrs = [
    `cx="${num(cx)}"`,
    `cy="${num(cy)}"`,
    `r="${r}"`,
    `fill="${fill}"`,
    stroke ? `stroke="${stroke}"` : 'stroke="none"',
    stroke ? `stroke-width="${sw}"` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<circle ${attrs} />`;
}

/** Arrowhead marker that inherits a token colour. */
export function arrowMarker(id, fill = 'var(--border-strong)') {
  return `<marker id="${id}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${fill}" /></marker>`;
}

/** Cubic curve that leaves a point vertically and arrives vertically. */
export function verticalSpline(x1, y1, x2, y2) {
  const mid = (y1 + y2) / 2;
  return `M${num(x1)},${num(y1)} C${num(x1)},${num(mid)} ${num(x2)},${num(mid)} ${num(x2)},${num(y2)}`;
}

/** Cubic curve that leaves a point horizontally and arrives horizontally. */
export function horizontalSpline(x1, y1, x2, y2) {
  const mid = (x1 + x2) / 2;
  return `M${num(x1)},${num(y1)} C${num(mid)},${num(y1)} ${num(mid)},${num(y2)} ${num(x2)},${num(y2)}`;
}

export function figure({
  id,
  lang,
  width,
  height,
  title,
  desc,
  caption,
  defs = '',
  body,
  extraClass = '',
}) {
  const titleId = `am-${lang}-${id}-title`;
  const descId = `am-${lang}-${id}-desc`;
  return [
    `<figure class="am-figure${extraClass ? ` ${extraClass}` : ''}">`,
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${titleId} ${descId}" focusable="false">`,
    `<title id="${titleId}">${esc(title)}</title>`,
    `<desc id="${descId}">${desc}</desc>`,
    defs ? `<defs>${defs}</defs>` : '',
    body,
    '</svg>',
    `<figcaption>${esc(caption)}</figcaption>`,
    '</figure>',
  ]
    .filter(Boolean)
    .join('\n');
}

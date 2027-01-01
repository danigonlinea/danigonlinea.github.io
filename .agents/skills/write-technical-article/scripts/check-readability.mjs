import { readFileSync } from 'node:fs';

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('Usage: node check-readability.mjs <file1.md> [file2.md ...]');
  process.exit(1);
}

const PRIVACY_PATTERN =
  /danigonlinea@gmail|566183754|G-RPLLFYRWRR|513454498486|\/Users\/danielgonzalez|Docplanner|Watson/i;

function analyze(file) {
  const raw = readFileSync(file, 'utf8');
  const isEs = file.includes('/es/');
  const avgLimit = isEs ? 20 : 18;
  const body = raw.replace(/^---[\s\S]*?---\n/, '').replace(/```[\s\S]*?```/g, '');
  // Raw HTML blocks (inline SVG figures and their captions) are visuals, not prose.
  const paras = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(
      (p) =>
        p && !p.startsWith('#') && !p.startsWith('- ') && !/^\d+\./.test(p) && !p.startsWith('<'),
    );

  const sentences = paras
    .flatMap((p) => p.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').split(/(?<=[.!?])\s+/))
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3);

  const wordCounts = sentences.map((s) => s.split(/\s+/).length);
  const avg = wordCounts.reduce((a, b) => a + b, 0) / (wordCounts.length || 1);
  const over25 = wordCounts.filter((n) => n > 25).length;
  const maxParaWords = Math.max(0, ...paras.map((p) => p.split(/\s+/).length));
  const emDashes = (body.match(/[—–]/g) ?? []).length;
  const privacyHit = PRIVACY_PATTERN.test(raw);

  const failures = [];
  if (avg > avgLimit) failures.push(`avgWords ${avg.toFixed(1)} > ${avgLimit}`);
  if (over25 > 0) failures.push(`${over25} sentence(s) > 25 words`);
  if (maxParaWords > 55) failures.push(`maxParaWords ${maxParaWords} > 55`);
  if (emDashes > 0) failures.push(`${emDashes} em/en dash(es)`);
  if (privacyHit) failures.push('private/confidential token detected');

  return {
    file,
    sentences: sentences.length,
    avgWords: Number(avg.toFixed(1)),
    over25,
    maxParaWords,
    emDashes,
    ok: failures.length === 0,
    failures,
  };
}

const results = files.map(analyze);
console.table(
  results.map(({ file, sentences, avgWords, over25, maxParaWords, emDashes, ok }) => ({
    file,
    sentences,
    avgWords,
    over25,
    maxParaWords,
    emDashes,
    ok,
  })),
);

const failed = results.filter((r) => !r.ok);
if (failed.length > 0) {
  for (const r of failed) {
    console.error(`FAIL ${r.file}: ${r.failures.join(', ')}`);
  }
  process.exit(1);
}

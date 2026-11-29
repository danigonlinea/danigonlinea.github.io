import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const MARKER = 'TODO(daniel):';
const TARGET_DIRS = ['dist', 'src/content'];
const TEXT_EXTENSIONS = new Set(['.html', '.xml', '.txt', '.md', '.mdx', '.json', '.js', '.css']);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(fullPath)));
    } else if (TEXT_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

const matches = [];
for (const dir of TARGET_DIRS) {
  const files = await walk(dir);
  for (const file of files) {
    const content = await readFile(file, 'utf8');
    if (content.includes(MARKER)) {
      matches.push(file);
    }
  }
}

if (matches.length > 0) {
  console.error(`ERROR: Unresolved "${MARKER}" placeholder found in production output/content:`);
  for (const file of matches) {
    console.error(`  - ${file}`);
  }
  process.exit(1);
}

console.log(
  'Placeholder guard passed: zero TODO(daniel): markers found in dist/ and src/content/.',
);

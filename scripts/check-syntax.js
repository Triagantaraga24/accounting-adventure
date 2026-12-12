// Syntax-check every JS file with `node --check`. No bundling, no dependencies.
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const skip = new Set(['node_modules', '.git']);
const files = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (skip.has(entry)) continue;
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full);
    else if (entry.endsWith('.js')) files.push(full);
  }
}

walk(root);

let failed = 0;
for (const file of files) {
  const res = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (res.status !== 0) {
    failed += 1;
    console.log(`FAIL ${relative(root, file)}`);
    if (res.stderr) console.log(res.stderr.trim());
  }
}

console.log(`${files.length - failed}/${files.length} files OK`);
process.exit(failed > 0 ? 1 : 0);

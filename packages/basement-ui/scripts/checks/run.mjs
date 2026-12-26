#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const steps = [
  ['css', 'css.mjs'],
  ['pages', 'pages.mjs'],
  ['behavior', 'behavior.mjs'],
];

const started = Date.now();
for (const [name, file] of steps) {
  console.log(`\n== ${name} ==`);
  const result = spawnSync(process.execPath, [join(dir, file)], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`\nAll checks passed in ${((Date.now() - started) / 1000).toFixed(1)}s.`);

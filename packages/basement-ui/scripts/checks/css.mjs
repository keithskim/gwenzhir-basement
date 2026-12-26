#!/usr/bin/env node
// Fail when a CSS file cannot be parsed: stray braces, missing braces, and
// other syntax errors. Uses Lightning CSS, a development-only parser.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { transform } from 'lightningcss';
import { repoRoot } from './paths.mjs';

function cssFiles(dir, found = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) cssFiles(path, found);
    else if (name.endsWith('.css')) found.push(path);
  }
  return found;
}

const files = cssFiles(repoRoot);
const failures = [];

for (const file of files) {
  const filename = relative(repoRoot, file);
  try {
    transform({
      filename,
      code: readFileSync(file),
      errorRecovery: false,
    });
  } catch (error) {
    const loc = error.loc || error.source || {};
    const line = loc.line ?? loc.start?.line;
    const column = loc.column ?? loc.start?.column;
    const where = line != null ? `${filename}:${line}:${column ?? 0}` : filename;
    failures.push(`${where}: ${error.message}`);
  }
}

if (failures.length) {
  console.error(`CSS check failed (${failures.length} of ${files.length} files):\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  if (failures.some(failure => failure.includes('typography/typography.css'))) {
    console.error('\nKnown issue: packages/basement-ui/src/typography/typography.css has an extra `}` near line 73.');
  }
  process.exit(1);
}

console.log(`CSS check passed: ${files.length} files parsed.`);

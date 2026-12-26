#!/usr/bin/env node
// Fail when a CSS file cannot be parsed, or when braces are stray or missing.
// Lightning CSS catches syntax errors. A brace scan catches an unclosed block
// at the end of a file, which some parsers accept.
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

function braceProblem(css) {
  let depth = 0;
  let line = 1;
  let i = 0;
  while (i < css.length) {
    const c = css[i];
    const next = css[i + 1];
    if (c === '\n') {
      line += 1;
      i += 1;
      continue;
    }
    if (c === '/' && next === '*') {
      i += 2;
      while (i < css.length && !(css[i] === '*' && css[i + 1] === '/')) {
        if (css[i] === '\n') line += 1;
        i += 1;
      }
      i += 2;
      continue;
    }
    if (c === '"' || c === "'") {
      const quote = c;
      i += 1;
      while (i < css.length && css[i] !== quote) {
        if (css[i] === '\\') i += 1;
        if (css[i] === '\n') line += 1;
        i += 1;
      }
      i += 1;
      continue;
    }
    if (c === '{') depth += 1;
    if (c === '}') {
      depth -= 1;
      if (depth < 0) return `stray closing brace on line ${line}`;
    }
    i += 1;
  }
  if (depth > 0) return `missing closing brace (${depth} still open)`;
  return null;
}

const files = cssFiles(repoRoot);
const failures = [];

for (const file of files) {
  const filename = relative(repoRoot, file);
  const css = readFileSync(file);
  const braces = braceProblem(css.toString('utf8'));
  if (braces) failures.push(`${filename}: ${braces}`);
  try {
    transform({
      filename,
      code: css,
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
  console.error(`CSS check failed (${failures.length} problems in ${files.length} files):\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  if (failures.some(failure => failure.includes('typography/typography.css'))) {
    console.error('\nKnown issue: packages/basement-ui/src/typography/typography.css has an extra `}` near line 73.');
  }
  process.exit(1);
}

console.log(`CSS check passed: ${files.length} files parsed.`);

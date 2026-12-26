#!/usr/bin/env node
/**
 * Generate Solar CSS masks and SVG files from scripts/icon-map.json.
 *
 * Linear stroke-width 1.5 is rewritten to 1.8. Bold is used as published.
 * Missing mapped names fail the run.
 *
 *   node scripts/generate-icons.mjs
 *   node scripts/generate-icons.mjs --embed "ph ph-house" "ph-fill ph-chat-circle"
 */

import { createRequire } from 'module';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const MAP_PATH = join(__dirname, 'icon-map.json');
const SOLAR_DIR = join(ROOT, 'vendor/solar');
const SVG_DIR = join(SOLAR_DIR, 'svg');
const CSS_PATH = join(SOLAR_DIR, 'solar.css');
const NOTICE_PATH = join(SOLAR_DIR, 'NOTICE');

const LINEAR_STROKE = '1.8';

const collection = require('@iconify-json/solar/icons.json');

function resolveIcon(name, seen = new Set()) {
  if (seen.has(name)) return null;
  seen.add(name);
  if (collection.icons[name]) return { name, icon: collection.icons[name] };
  const alias = collection.aliases?.[name];
  if (alias?.parent) {
    const parent = resolveIcon(alias.parent, seen);
    if (!parent) return null;
    return { name, icon: { ...parent.icon, ...alias } };
  }
  return null;
}

function toSvg(icon, { strokeWidth } = {}) {
  const width = icon.width || collection.width || 24;
  const height = icon.height || collection.height || 24;
  let body = icon.body;
  if (strokeWidth) {
    body = body.replace(/stroke-width="1\.5"/g, `stroke-width="${strokeWidth}"`);
    body = body.replace(/stroke-width='1\.5'/g, `stroke-width="${strokeWidth}"`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>\n`;
}

function parseClassList(value) {
  const classes = String(value).trim().split(/\s+/).filter(Boolean);
  const fill = classes.includes('ph-fill');
  const name = classes
    .map(c => (c.startsWith('ph-') && c !== 'ph-fill' ? c.slice(3) : null))
    .find(Boolean);
  return { fill, name };
}

function loadMap() {
  return JSON.parse(readFileSync(MAP_PATH, 'utf8'));
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function embedSvgs(classLists, map) {
  for (const list of classLists) {
    const { fill, name } = parseClassList(list);
    if (!name) fail(`No icon name in class list: ${list}`);
    const entry = map.icons[name];
    if (!entry) fail(`Unmapped icon name: ${name}`);
    const style = fill ? 'bold' : 'linear';
    if (!entry.styles.includes(style)) fail(`${name} does not support ${style}`);
    const solarName = `${entry.solar}-${style}`;
    const resolved = resolveIcon(solarName);
    if (!resolved) fail(`Missing Solar icon ${solarName} for ${name}`);
    const svg = toSvg(resolved.icon, style === 'linear' ? { strokeWidth: map.strokeWidth } : {});
    process.stdout.write(`<!-- ${list} → ${solarName} -->\n${svg}`);
  }
}

function cssUrl(file) {
  return `url("svg/${file}")`;
}

function buildCss(map, files) {
  const lines = [
    '/* Generated from scripts/icon-map.json. Do not edit by hand. */',
    '/* Solar Icons by 480 Design, CC BY 4.0. Linear stroke-width 1.5 → 1.8. */',
    '',
    '.ph,',
    '.ph-fill {',
    '  display: inline-block;',
    '  width: 1em;',
    '  height: 1em;',
    '  flex-shrink: 0;',
    '  background-color: currentColor;',
    '  -webkit-mask: var(--icon) no-repeat center / 1em 1em;',
    '  mask: var(--icon) no-repeat center / 1em 1em;',
    '}',
    '',
  ];

  for (const [ph, entry] of Object.entries(map.icons)) {
    const linear = files[`${ph}-linear`];
    const bold = files[`${ph}-bold`];
    if (linear) {
      lines.push(`.ph-${ph} { --icon: ${cssUrl(linear)}; }`);
    }
    if (bold) {
      lines.push(`.ph-fill.ph-${ph} { --icon: ${cssUrl(bold)}; }`);
    }
  }

  lines.push('');
  return lines.join('\n');
}

function notice(map) {
  return `Solar Icons
Copyright (c) 480 Design
License: CC BY 4.0
https://github.com/480-Design/Solar-Icon-Set
https://creativecommons.org/licenses/by/4.0/

Redistributed from ${map.package}.
Linear icons use stroke-width ${map.strokeWidth} in place of the original 1.5
on a 24×24 canvas. Bold icons are unchanged.
`;
}

function generate(map) {
  const files = {};
  const missing = [];

  rmSync(SVG_DIR, { recursive: true, force: true });
  mkdirSync(SVG_DIR, { recursive: true });

  for (const [ph, entry] of Object.entries(map.icons)) {
    for (const style of entry.styles) {
      const solarName = `${entry.solar}-${style}`;
      const resolved = resolveIcon(solarName);
      if (!resolved) {
        missing.push(`${ph} → ${solarName}`);
        continue;
      }
      const svg = toSvg(
        resolved.icon,
        style === 'linear' ? { strokeWidth: map.strokeWidth } : {}
      );
      const file = `${ph}-${style}.svg`;
      writeFileSync(join(SVG_DIR, file), svg);
      files[`${ph}-${style}`] = file;
    }
  }

  if (missing.length) {
    fail(`Missing Solar icons:\n${missing.map(item => `  ${item}`).join('\n')}`);
  }

  writeFileSync(CSS_PATH, buildCss(map, files));
  writeFileSync(NOTICE_PATH, notice(map));
  console.log(`Wrote ${Object.keys(files).length} SVGs and ${CSS_PATH}`);
}

const map = loadMap();
const embedAt = process.argv.indexOf('--embed');
if (embedAt !== -1) {
  const lists = process.argv.slice(embedAt + 1);
  if (!lists.length) fail('Pass one or more class lists after --embed');
  embedSvgs(lists, map);
} else {
  generate(map);
}

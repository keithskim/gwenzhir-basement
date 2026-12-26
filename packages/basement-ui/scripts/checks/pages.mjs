#!/usr/bin/env node
// Open every reference page the way GitHub Pages serves this repo, then the
// way `npm run dev` serves the package at the domain root.
import { appPath } from './paths.mjs';
import {
  assertAssetsLoaded,
  assertAvatarPage,
  assertIconsPage,
  assertSectionVisible,
  disableCache,
  freePort,
  launchBrowser,
  pageUrl,
  referencePages,
  startDevServer,
  watchPage,
} from './browser.mjs';
import { startPagesServer } from './pages-server.mjs';

async function openOne(page, watch, { origin, basePath, label, pagesFallback, sectionId }) {
  const url = pageUrl(origin, basePath, sectionId);
  watch.reset();
  try {
    const response = await page.goto(url, { waitUntil: 'load', timeout: 20000 });
    if (!response) throw new Error('no response');
    if (pagesFallback) {
      // Home is a real index.html. Other page URLs are not files, so Pages returns 404.html.
      const expected = sectionId === 'home' ? 200 : 404;
      if (response.status() !== expected) {
        throw new Error(`expected HTTP ${expected} from Pages-style serving, got ${response.status()}`);
      }
    } else if (!response.ok()) {
      throw new Error(`HTTP ${response.status()}`);
    }
    await assertSectionVisible(page, sectionId);
    await assertAssetsLoaded(page);
    if (sectionId !== 'home') {
      const path = new URL(page.url()).pathname.replace(/\/$/, '');
      if (!path.endsWith(`/${sectionId}`)) {
        throw new Error(`/${sectionId} did not stay on that page URL: ${page.url()}`);
      }
    }
    if (sectionId === 'avatar') await assertAvatarPage(page);
    if (sectionId === 'icons') await assertIconsPage(page);
    if (['foundation', 'basics', 'controls', 'navigation', 'overlay', 'feedback', 'chat', 'data', 'patterns'].includes(sectionId)) {
      const cards = await page.locator(`#${sectionId} .home-card`).count();
      if (cards < 1) throw new Error(`/${sectionId} should list its pages`);
      const level = await page.locator('#appSidebar').getAttribute('data-level');
      if (level !== '2') throw new Error(`/${sectionId} should open the second sidebar list`);
    }
    if (watch.problems.length) throw new Error(watch.problems.join('\n    '));
    process.stdout.write('.');
    return null;
  } catch (error) {
    const extra = watch.problems.length ? `\n    ${watch.problems.join('\n    ')}` : '';
    process.stdout.write('F');
    return `${label} ${url}\n    ${error.message}${extra}`;
  }
}

async function openPages(browser, options) {
  const pages = referencePages();
  const failures = [];
  const context = await browser.newContext();
  const workers = 4;
  let next = 0;

  async function worker() {
    const page = await context.newPage();
    await disableCache(page);
    const watch = watchPage(page, { pagesFallback: options.pagesFallback });
    while (next < pages.length) {
      const sectionId = pages[next++];
      const failure = await openOne(page, watch, { ...options, sectionId });
      if (failure) failures.push(failure);
    }
  }

  await Promise.all(Array.from({ length: workers }, worker));
  await context.close();
  process.stdout.write('\n');
  return failures;
}

const started = Date.now();
const browser = await launchBrowser();
const pagesServer = await startPagesServer();
const devPort = await freePort();
const devServer = await startDevServer(devPort);
const failures = [];

try {
  console.log(`Pages-style serving at ${pagesServer.origin}${appPath}/`);
  failures.push(...await openPages(browser, {
    origin: pagesServer.origin,
    basePath: appPath,
    label: 'pages',
    pagesFallback: true,
  }));

  console.log(`Dev-style serving at ${devServer.origin}/`);
  failures.push(...await openPages(browser, {
    origin: devServer.origin,
    basePath: '',
    label: 'dev',
    pagesFallback: false,
  }));
} finally {
  await browser.close();
  await pagesServer.close();
  devServer.close();
}

const seconds = ((Date.now() - started) / 1000).toFixed(1);
if (failures.length) {
  console.error(`\nPage check failed (${failures.length}):\n`);
  for (const failure of failures) console.error(`  ${failure}\n`);
  process.exit(1);
}

console.log(`Page check passed: ${referencePages().length} pages on Pages-style and dev-style serving (${seconds}s).`);

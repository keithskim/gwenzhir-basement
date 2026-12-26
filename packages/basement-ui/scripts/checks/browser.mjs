import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { packageRoot } from './paths.mjs';

export function referencePages() {
  const html = readFileSync(join(packageRoot, 'index.html'), 'utf8');
  const ids = [...html.matchAll(/<section class="section[^"]*" id="([^"]+)"/g)].map(match => match[1]);
  if (!ids.includes('home')) ids.unshift('home');
  // /avatar and /icons are real page URLs, even if a section id changes.
  for (const id of ['avatar', 'icons']) {
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

export function pageUrl(origin, basePath, sectionId) {
  const root = `${origin}${basePath}`.replace(/\/$/, '');
  return sectionId === 'home' ? `${root}/` : `${root}/${sectionId}`;
}

export async function launchBrowser() {
  return chromium.launch({ headless: true });
}

export function watchPage(page, { pagesFallback = false } = {}) {
  const problems = [];
  const expectedDocument404 = url => {
    if (!pagesFallback) return false;
    try {
      const path = new URL(url).pathname;
      return path.includes('/packages/basement-ui/') && !path.split('/').pop().includes('.');
    } catch {
      return false;
    }
  };
  // Avatar's failed-image sample requests this file on purpose so initials show.
  const expectedAvatarFallback = url => {
    try {
      return new URL(url).pathname.endsWith('/reference/photos/missing-avatar.jpg');
    } catch {
      return false;
    }
  };

  page.on('pageerror', error => problems.push(`script error: ${error.message}`));
  page.on('console', message => {
    if (message.type() !== 'error') return;
    const url = message.location()?.url || '';
    // Chrome reports the Pages 404 document as a console error even though 404.html renders the app.
    if (expectedDocument404(url) && message.text().includes('404')) return;
    if (expectedAvatarFallback(url)) return;
    if (url.endsWith('/favicon.ico')) return;
    problems.push(`console error: ${message.text()}${url ? ` (${url})` : ''}`);
  });
  page.on('requestfailed', request => {
    const reason = request.failure()?.errorText || 'failed';
    // Chromium reports net::ERR_ABORTED when a later navigation cancels an in-flight font.
    if (reason === 'net::ERR_ABORTED') return;
    problems.push(`failed request: ${request.url()} (${reason})`);
  });
  page.on('response', response => {
    const url = response.url();
    const status = response.status();
    const type = response.request().resourceType();
    const contentType = response.headers()['content-type'] || '';
    // `serve --single` answers a missing file with index.html and status 200.
    if ((type === 'stylesheet' || type === 'script') && contentType.includes('text/html')) {
      problems.push(`missing ${type}: ${url}`);
      return;
    }
    if (status < 400) return;
    // GitHub Pages answers a page URL with 404.html; the body is still the app.
    if (type === 'document' && status === 404) return;
    if (expectedAvatarFallback(url)) return;
    // Browsers request /favicon.ico on their own.
    if (new URL(url).pathname.endsWith('/favicon.ico')) return;
    problems.push(`HTTP ${status}: ${url}`);
  });
  return {
    problems,
    reset() { problems.length = 0; },
  };
}

export async function assertSectionVisible(page, sectionId) {
  const section = page.locator(`#${sectionId}.section.is-active`);
  await section.waitFor({ state: 'visible', timeout: 10000 });
  const heading = section.locator(':scope > .section-label, :scope > h1, :scope > h2').first();
  if (await heading.count()) {
    await heading.waitFor({ state: 'visible', timeout: 5000 });
  }
}

export async function disableCache(page) {
  const session = await page.context().newCDPSession(page);
  await session.send('Network.setCacheDisabled', { cacheDisabled: true });
}

export async function assertAssetsLoaded(page) {
  const missing = await page.evaluate(() => {
    const sheets = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .filter(link => !link.sheet)
      .map(link => link.href);
    const scripts = ['BasementPanel', 'BasementSheet', 'BasementSidebarLevels', 'BasementAvatar']
      .filter(name => typeof window[name] === 'undefined');
    const token = getComputedStyle(document.documentElement).getPropertyValue('--theme-bg').trim();
    return { sheets, scripts, token };
  });
  if (missing.sheets.length) {
    throw new Error(`stylesheets did not load: ${missing.sheets.join(', ')}`);
  }
  if (missing.scripts.length) {
    throw new Error(`scripts did not load: ${missing.scripts.join(', ')}`);
  }
  if (!missing.token) {
    throw new Error('library CSS did not apply');
  }
}

export async function assertAvatarPage(page) {
  await page.locator('#avatar .avatar--squircle').first().waitFor({ state: 'visible' });
  await page.locator('#avatar .avatar--2xl').first().waitFor({ state: 'visible' });
  await page.locator('#avatar .avatar-image').first().waitFor({ state: 'visible' });
  const failed = page.locator('#avatar img[src$="missing-avatar.jpg"]');
  await failed.waitFor({ state: 'attached' });
  await page.waitForFunction(() => {
    const img = document.querySelector('#avatar img[src$="missing-avatar.jpg"]');
    const fallback = img?.closest('.avatar')?.querySelector('.avatar-fallback');
    return Boolean(img?.hidden && fallback && fallback.getBoundingClientRect().width > 0);
  });
}

export async function assertIconsPage(page) {
  const names = page.locator('#icons .token-name').filter({ hasText: /^ph-/ });
  const count = await names.count();
  if (count < 200) {
    throw new Error(`/icons gallery showed ${count} class names`);
  }
  await page.locator('#icons .token-name', { hasText: 'ph-funnel' }).first().waitFor({ state: 'visible' });
  await page.locator('#icons .icon-face .ph-funnel').first().waitFor({ state: 'visible' });
}

export function startDevServer(port) {
  const child = spawn(
    process.execPath,
    [join(packageRoot, 'node_modules/serve/build/main.js'), packageRoot, '-p', String(port), '-s', '--no-clipboard'],
    { cwd: packageRoot, stdio: ['ignore', 'pipe', 'pipe'] },
  );

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Dev server did not start on port ${port}`)), 15000);
    const onData = chunk => {
      if (!String(chunk).includes('Accepting connections')) return;
      clearTimeout(timer);
      child.stdout?.off('data', onData);
      resolve({
        origin: `http://127.0.0.1:${port}`,
        close: () => {
          child.kill('SIGTERM');
        },
      });
    };
    child.stdout?.on('data', onData);
    child.stderr?.on('data', onData);
    child.on('error', error => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('exit', code => {
      if (code) {
        clearTimeout(timer);
        reject(new Error(`Dev server exited with ${code}`));
      }
    });
  });
}

export async function freePort() {
  const { createServer } = await import('node:net');
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(err => (err ? reject(err) : resolve(port)));
    });
    server.on('error', reject);
  });
}

#!/usr/bin/env node
// Assert key reference-page behavior in Chromium. No screenshots.
import {
  assertSectionVisible,
  freePort,
  launchBrowser,
  startDevServer,
  watchPage,
} from './browser.mjs';

function fail(message) {
  throw new Error(message);
}

async function panelMode(page, selector) {
  return page.locator(selector).evaluate(el => getComputedStyle(el).getPropertyValue('--panel-mode').trim());
}

async function footerBox(page) {
  return page.locator('[data-sidebar-demo] .sidebar-footer').evaluate(el => {
    const box = el.getBoundingClientRect();
    return { top: box.top, bottom: box.bottom, left: box.left };
  });
}

async function run(page, origin) {
  const problems = watchPage(page);

  // Sidebar hide and show, on the two-level demo while it is docked.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${origin}/sidebar`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'sidebar');
  const demo = page.locator('[data-sidebar-demo]');
  await demo.scrollIntoViewIfNeeded();
  const levels = page.locator('#sidebarLevelsDemo');
  if (await panelMode(page, '#sidebarLevelsDemo') !== 'docked') fail('sidebar demo should start docked on a wide host');
  await levels.locator('.panel-close').click();
  await page.waitForFunction(() => document.getElementById('sidebarLevelsDemo')?.classList.contains('is-collapsed'));
  await page.locator('[data-panel-toggle="sidebarLevelsDemo"]').click();
  await page.waitForFunction(() => !document.getElementById('sidebarLevelsDemo')?.classList.contains('is-collapsed'));
  if (!(await levels.isVisible())) fail('sidebar did not show again');

  // Two levels, with the footer staying put.
  const footerBefore = await footerBox(page);
  await levels.locator('[data-sidebar-drill="projects"]').click();
  await page.waitForFunction(() => document.getElementById('sidebarLevelsDemo')?.getAttribute('data-level') === '2');
  if (!(await levels.locator('[data-sidebar-list="projects"]').isVisible())) fail('projects list did not open');
  const footerAfter = await footerBox(page);
  if (Math.abs(footerAfter.top - footerBefore.top) > 1 || Math.abs(footerAfter.bottom - footerBefore.bottom) > 1) {
    fail(`sidebar footer moved: ${JSON.stringify({ footerBefore, footerAfter })}`);
  }
  await levels.locator('[data-sidebar-back]').click();
  await page.waitForFunction(() => document.getElementById('sidebarLevelsDemo')?.getAttribute('data-level') === '1');
  const focused = await page.evaluate(() => document.activeElement?.getAttribute('data-sidebar-drill'));
  if (focused !== 'projects') fail(`Back should restore focus to Projects, focused ${focused}`);

  // Panel docked hide/show, then drawer mode on a narrow host.
  await page.goto(`${origin}/panel`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'panel');
  const docked = page.locator('#panelCollapseDemo');
  await docked.scrollIntoViewIfNeeded();
  if (await panelMode(page, '#panelCollapseDemo') !== 'docked') fail('panel hide/show example should be docked on a wide host');
  await docked.locator('.panel-close').click();
  await page.waitForFunction(() => document.getElementById('panelCollapseDemo')?.classList.contains('is-collapsed'));
  const showMail = page.locator('[data-panel-toggle="panelCollapseDemo"]');
  if (await page.evaluate(() => document.activeElement?.getAttribute('data-panel-toggle')) !== 'panelCollapseDemo') {
    fail('hiding a docked panel should move focus to Show');
  }
  await showMail.click();
  await page.waitForFunction(() => !document.getElementById('panelCollapseDemo')?.classList.contains('is-collapsed'));

  const drawer = page.locator('#panelDrawerLeftDemo');
  await drawer.evaluate(el => {
    el.closest('.box--resizable').style.width = '20rem';
  });
  await drawer.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => getComputedStyle(document.getElementById('panelDrawerLeftDemo')).getPropertyValue('--panel-mode').trim() === 'drawer');
  if (await drawer.evaluate(el => el.classList.contains('is-open'))) fail('left drawer should start closed');
  await page.locator('[data-panel-toggle="panelDrawerLeftDemo"]').click();
  await page.waitForFunction(() => document.getElementById('panelDrawerLeftDemo')?.classList.contains('is-open'));
  await drawer.locator('.panel-close').click();
  await page.waitForFunction(() => !document.getElementById('panelDrawerLeftDemo')?.classList.contains('is-open'));

  // Sheets open and close, and focus returns to the opener.
  await page.goto(`${origin}/sheet`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'sheet');
  const openSheet = page.locator('[data-sheet-open="sheetLive"]');
  await openSheet.scrollIntoViewIfNeeded();
  await openSheet.click();
  await page.waitForFunction(() => document.getElementById('sheetLive')?.getAttribute('data-sheet-state') === 'open');
  if (!(await page.locator('#sheetLive .sheet').isVisible())) fail('sheet did not open');
  const sheetFocus = await page.evaluate(() => document.getElementById('sheetLive')?.contains(document.activeElement));
  if (!sheetFocus) fail('opening a sheet should move focus into it');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.getElementById('sheetLive')?.getAttribute('data-sheet-state') === 'closed');
  if (await page.evaluate(() => document.activeElement?.getAttribute('data-sheet-open')) !== 'sheetLive') {
    fail('closing a sheet should return focus to the button that opened it');
  }

  // Keyboard: Tab moves through the sample controls in order.
  await page.goto(`${origin}/keyboard`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'keyboard');
  const save = page.locator('#keyboard .btn', { hasText: 'Save' });
  await save.focus();
  await page.keyboard.press('Tab');
  const afterSave = await page.evaluate(() => document.activeElement?.classList.contains('toggle-switch'));
  if (!afterSave) fail('Tab from Save should move to the Notify switch');
  await page.keyboard.press('Tab');
  const afterToggle = await page.evaluate(() => document.activeElement?.classList.contains('link'));
  if (!afterToggle) fail('Tab from the switch should move to the Docs link');
  await page.locator('#keyboard .toggle-switch').focus();
  const before = await page.locator('#keyboard .toggle-switch').isChecked();
  await page.keyboard.press('Enter');
  const after = await page.locator('#keyboard .toggle-switch').isChecked();
  if (after === before) fail('Return should toggle a focused switch');

  // App sidebar: top-level sections, a section page, and a page in that section.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${origin}/`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'home');
  const appSidebar = page.locator('#appSidebar');
  if (await appSidebar.getAttribute('data-level') !== '1') fail('home should show the section list');
  if (!(await appSidebar.locator('[data-sidebar-list="root"]').isVisible())) fail('section list should be visible on home');
  const appFooter = appSidebar.locator('.sidebar-footer');
  const footerTopBefore = await appFooter.evaluate(el => el.getBoundingClientRect().top);

  await appSidebar.locator('[data-sidebar-drill="navigation"]').click();
  await assertSectionVisible(page, 'navigation');
  if (new URL(page.url()).pathname.replace(/\/$/, '').endsWith('/navigation') === false) {
    fail(`section click should open /navigation, got ${page.url()}`);
  }
  await page.waitForFunction(() => document.getElementById('appSidebar')?.getAttribute('data-level') === '2');
  if (!(await appSidebar.locator('[data-sidebar-list="navigation"]').isVisible())) fail('navigation pages did not open');
  if (!(await appSidebar.locator('[data-sidebar-list="navigation"] [data-section="tab-bar"]').isVisible())) {
    fail('tab bar should be in the navigation list');
  }
  const footerTopAfter = await appFooter.evaluate(el => el.getBoundingClientRect().top);
  if (Math.abs(footerTopAfter - footerTopBefore) > 1) fail('app sidebar footer moved between levels');

  await appSidebar.locator('[data-sidebar-list="navigation"] [data-section="tab-bar"]').click();
  await assertSectionVisible(page, 'tab-bar');
  if (await appSidebar.getAttribute('data-level') !== '2') fail('a page in a section should keep the second list');

  await appSidebar.locator('[data-sidebar-back]').click();
  await page.waitForFunction(() => document.getElementById('appSidebar')?.getAttribute('data-level') === '1');
  await assertSectionVisible(page, 'tab-bar');

  await page.goto(`${origin}/avatar`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'avatar');
  if (await appSidebar.getAttribute('data-level') !== '2') fail('/avatar should open the Basics list');
  if (!(await appSidebar.locator('[data-sidebar-list="basics"] [data-section="avatar"].is-active').count())) {
    fail('/avatar should mark Avatar in the Basics list');
  }

  await page.goto(`${origin}/keyboard`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'keyboard');
  if (!(await page.locator('#keyboard .section-label').filter({ hasText: 'Focus' }).count())) {
    fail('/keyboard should still open the Focus page');
  }

  await page.goto(`${origin}/base`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'basics');

  await page.goto(`${origin}/#tabs`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'tabs');

  // App sidebar hide and show on a narrow viewport.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${origin}/`, { waitUntil: 'load' });
  await assertSectionVisible(page, 'home');
  if (await appSidebar.evaluate(el => el.classList.contains('is-open'))) fail('narrow app sidebar should start closed');
  await page.locator('#sidebarToggle').click();
  await page.waitForFunction(() => document.getElementById('appSidebar')?.classList.contains('is-open'));
  await appSidebar.locator('[data-sidebar-drill="controls"]').click();
  await assertSectionVisible(page, 'controls');
  await page.locator('#sidebarToggle').click();
  await page.waitForFunction(() => document.getElementById('appSidebar')?.classList.contains('is-open'));
  if (!(await appSidebar.locator('[data-sidebar-list="controls"]').isVisible())) fail('narrow sidebar should show the open section');
  await page.locator('#sidebarToggle').click();
  await page.waitForFunction(() => !document.getElementById('appSidebar')?.classList.contains('is-open'));

  await page.waitForTimeout(100);
  if (problems.length) fail(problems.join('\n'));
}

const started = Date.now();
const browser = await launchBrowser();
const port = await freePort();
const server = await startDevServer(port);
const context = await browser.newContext();
const page = await context.newPage();

try {
  await run(page, server.origin);
} catch (error) {
  console.error(`Behavior check failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}

if (!process.exitCode) {
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`Behavior check passed (${seconds}s).`);
}

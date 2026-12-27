// Exercise the interactive parts of the site: mobile menu, theme toggle,
// the diagram lightbox, and the lazy-loaded diagram animation.
import { launch, BASE } from './browser.mjs';

const OUT = process.env.SHOT_DIR || '/tmp';

const browser = await launch();
const results = [];
const fail = (m) => {
  results.push('FAIL ' + m);
  console.log('  FAIL', m);
};
const pass = (m) => {
  results.push('ok   ' + m);
  console.log('  ok  ', m);
};

// ---------------------------------------------------------------- mobile ---
{
  console.log('\n== mobile 390px ==');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await page.goto(BASE, { waitUntil: 'networkidle' });

  // The menu button must be visible on mobile.
  const menuBtn = page.locator('#menu-toggle');
  (await menuBtn.isVisible()) ? pass('menu button visible') : fail('menu button hidden on mobile');

  // The mobile nav must start hidden.
  const nav = page.locator('#mobile-nav');
  (await nav.isVisible())
    ? fail('mobile nav visible before toggle')
    : pass('mobile nav hidden initially');

  // Open it.
  await menuBtn.click();
  await page.waitForTimeout(200);
  (await nav.isVisible()) ? pass('mobile nav opens') : fail('mobile nav did not open');
  const expanded = await menuBtn.getAttribute('aria-expanded');
  expanded === 'true' ? pass('aria-expanded=true') : fail(`aria-expanded=${expanded}`);

  await page.screenshot({ path: `${OUT}/mobile-menu-open.png` });

  // Clicking a nav link should close the menu and jump to the section.
  await nav.locator('a[href="#projects"]').click();
  await page.waitForTimeout(700);
  (await nav.isVisible())
    ? fail('mobile nav stayed open after link click')
    : pass('mobile nav closes on link click');
  const atProjects = await page.evaluate(() => {
    const r = document.getElementById('projects').getBoundingClientRect();
    return r.top > -50 && r.top < 300;
  });
  atProjects ? pass('navigated to #projects') : fail('did not scroll to #projects');

  await ctx.close();
  if (errors.length) fail('console errors: ' + errors.join(' | '));
  else pass('no console errors');
}

// ---------------------------------------------------------------- desktop ---
{
  console.log('\n== desktop 1440px ==');
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await page.goto(BASE, { waitUntil: 'networkidle' });

  // Menu button must be hidden on desktop.
  (await page.locator('#menu-toggle').isVisible())
    ? fail('menu button visible on desktop')
    : pass('menu button hidden on desktop');

  // Theme toggle flips the class and persists.
  const before = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  await page.locator('#theme-toggle').click();
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  before !== after ? pass('theme toggle flips theme') : fail('theme toggle did nothing');
  const stored = await page.evaluate(() => localStorage.getItem('theme'));
  stored ? pass('theme persisted to localStorage') : fail('theme not persisted');

  // Scrolling a diagram into view draws the live SVG over the poster. The
  // image stays the poster — the enlarged view is the same live SVG, not a
  // raster of it, so nothing is fetched on demand.
  const firstBtn = page.locator('[data-diagram]').first();
  const srcBefore = await firstBtn.locator('img').first().getAttribute('src');
  await firstBtn.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const srcAfter = await firstBtn.locator('img').first().getAttribute('src');
  srcBefore === srcAfter && srcAfter.includes('-poster.png')
    ? pass('the poster stays as the image src')
    : fail(`the image src changed (${srcBefore} -> ${srcAfter})`);

  const overlay = page.locator('[data-live-diagram]').first();
  const liveOpacity = await overlay.evaluate((el) => getComputedStyle(el).opacity);
  Number(liveOpacity) > 0.9
    ? pass('the live diagram fades in over the poster')
    : fail(`the live diagram did not fade in (opacity ${liveOpacity})`);

  // Click opens the lightbox with the right diagram and caption.
  await firstBtn.click();
  await page.waitForTimeout(600);
  const dlgOpen = await page.evaluate(() => document.getElementById('diagram-lightbox').open);
  dlgOpen ? pass('lightbox opens') : fail('lightbox did not open');

  const lbAlt = await page.getAttribute('[data-lightbox-diagram]', 'aria-label');
  const lbCap = await page.textContent('#lightbox-caption');
  lbAlt && lbAlt.length > 20 ? pass('lightbox diagram has alt text') : fail('lightbox missing alt');
  lbCap && lbCap.length > 10 ? pass('lightbox caption set') : fail('lightbox caption empty');

  // The enlarged diagram is drawn, not rasterised: an SVG scales to any zoom
  // without blurring, which is the whole point of enlarging it.
  const lbSvg = await page.evaluate(() => {
    const el = document.querySelector('[data-lightbox-diagram] svg');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      nodes: el.querySelectorAll('[data-node]').length,
      edges: el.querySelectorAll('[data-edge]').length,
      rasters: document.querySelectorAll('[data-lightbox-diagram] img').length,
      top: r.top,
      bottom: r.bottom,
      viewport: window.innerHeight,
    };
  });
  lbSvg && lbSvg.nodes >= 8 && lbSvg.edges >= 8
    ? pass(`lightbox draws the live SVG (${lbSvg.nodes} nodes, ${lbSvg.edges} edges)`)
    : fail('lightbox does not draw a live SVG');
  lbSvg && lbSvg.rasters === 0
    ? pass('lightbox holds no raster image')
    : fail('lightbox contains a raster image');
  lbSvg && lbSvg.top >= 0 && lbSvg.bottom <= lbSvg.viewport + 0.5
    ? pass('the enlarged diagram fits the window')
    : fail(`the enlarged diagram is cut off (${JSON.stringify(lbSvg)})`);

  await page.screenshot({ path: `${OUT}/desktop-lightbox.png` });

  // Escape closes it.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const dlgClosed = await page.evaluate(() => !document.getElementById('diagram-lightbox').open);
  dlgClosed ? pass('Escape closes lightbox') : fail('Escape did not close lightbox');

  // Keyboard: Tab should reach the diagram button.
  await page.evaluate(() => document.body.focus());
  let reached = false;
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const isBtn = await page.evaluate(() => {
      const el = document.activeElement;
      return !!(el && el.hasAttribute && el.hasAttribute('data-diagram'));
    });
    if (isBtn) {
      reached = true;
      break;
    }
  }
  reached ? pass('diagram reachable by keyboard') : fail('diagram not reachable by Tab');

  await ctx.close();
  if (errors.length) fail('console errors: ' + errors.join(' | '));
  else pass('no console errors');
}

await browser.close();

console.log('\n=== SUMMARY ===');
const failed = results.filter((r) => r.startsWith('FAIL'));
console.log(`${results.length - failed.length}/${results.length} passed`);
if (failed.length) {
  failed.forEach((f) => console.log(f));
  process.exit(1);
}

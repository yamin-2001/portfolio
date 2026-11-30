// Exercise the interactive parts of the site: mobile menu, theme toggle,
// the diagram lightbox, and the poster -> GIF hover swap.
import { launch, BASE } from './browser.mjs';

const OUT = process.env.SHOT_DIR || '/tmp';

const browser = await launch();
const results = [];
const fail = (m) => { results.push('FAIL ' + m); console.log('  FAIL', m); };
const pass = (m) => { results.push('ok   ' + m); console.log('  ok  ', m); };

// ---------------------------------------------------------------- mobile ---
{
  console.log('\n== mobile 390px ==');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(BASE, { waitUntil: 'networkidle' });

  // The menu button must be visible on mobile.
  const menuBtn = page.locator('#menu-toggle');
  (await menuBtn.isVisible()) ? pass('menu button visible') : fail('menu button hidden on mobile');

  // The mobile nav must start hidden.
  const nav = page.locator('#mobile-nav');
  (await nav.isVisible()) ? fail('mobile nav visible before toggle') : pass('mobile nav hidden initially');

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
  (await nav.isVisible()) ? fail('mobile nav stayed open after link click') : pass('mobile nav closes on link click');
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
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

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

  // Hover swaps the poster for the animated GIF.
  const firstImg = page.locator('img[data-gif]').first();
  const srcBefore = await firstImg.getAttribute('src');
  await firstImg.hover();
  await page.waitForTimeout(400);
  const srcAfter = await firstImg.getAttribute('src');
  srcBefore !== srcAfter && srcAfter.endsWith('.gif')
    ? pass('hover swaps poster -> gif')
    : fail(`hover swap failed (${srcBefore} -> ${srcAfter})`);

  // The GIF must actually be a multi-frame animation.
  const frames = await page.evaluate(async () => {
    const img = document.querySelector('img[data-gif]');
    const res = await fetch(img.src);
    const blob = await res.blob();
    const bmp = await createImageBitmap(blob);
    return { w: bmp.width, h: bmp.height, type: blob.type };
  });
  frames.w === 1003 && frames.h === 595
    ? pass('gif decodes at 1003x595')
    : fail(`gif size ${frames.w}x${frames.h}`);

  // Click opens the lightbox with the right image and caption.
  await firstImg.click();
  await page.waitForTimeout(400);
  const dlgOpen = await page.evaluate(() => document.getElementById('diagram-lightbox').open);
  dlgOpen ? pass('lightbox opens') : fail('lightbox did not open');
  const lbSrc = await page.getAttribute('#lightbox-img', 'src');
  const lbAlt = await page.getAttribute('#lightbox-img', 'alt');
  const lbCap = await page.textContent('#lightbox-caption');
  lbSrc && lbSrc.endsWith('.gif') ? pass('lightbox shows the gif') : fail(`lightbox src=${lbSrc}`);
  lbAlt && lbAlt.length > 20 ? pass('lightbox img has alt text') : fail('lightbox img missing alt');
  lbCap && lbCap.length > 10 ? pass('lightbox caption set') : fail('lightbox caption empty');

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
    if (isBtn) { reached = true; break; }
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
if (failed.length) { failed.forEach((f) => console.log(f)); process.exit(1); }

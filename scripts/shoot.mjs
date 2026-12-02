// Screenshot the portfolio at several widths and in both themes.
import { launch, BASE } from './browser.mjs';

const OUT = process.env.SHOT_DIR || '/tmp';

const shots = [
  { name: 'desktop-dark', width: 1440, height: 900, theme: 'dark', full: false },
  { name: 'desktop-dark-full', width: 1440, height: 900, theme: 'dark', full: true },
  { name: 'desktop-light', width: 1440, height: 900, theme: 'light', full: false },
  { name: 'desktop-light-full', width: 1440, height: 900, theme: 'light', full: true },
  { name: 'mobile-dark', width: 390, height: 844, theme: 'dark', full: false },
  { name: 'mobile-dark-full', width: 390, height: 844, theme: 'dark', full: true },
  { name: 'mobile-light', width: 390, height: 844, theme: 'light', full: false },
  { name: 'tablet-dark', width: 820, height: 1180, theme: 'dark', full: false },
];

const browser = await launch();
const errors = [];

for (const s of shots) {
  const ctx = await browser.newContext({
    viewport: { width: s.width, height: s.height },
    deviceScaleFactor: 1,
    colorScheme: s.theme,
  });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`[${s.name}] console: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`[${s.name}] pageerror: ${e.message}`));
  page.on('requestfailed', (r) =>
    errors.push(`[${s.name}] failed: ${r.url()} ${r.failure()?.errorText}`),
  );

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${s.name}.png`, fullPage: s.full });
  console.log('shot', s.name);
  await ctx.close();
}

await browser.close();

if (errors.length) {
  console.log('\n=== ERRORS ===');
  errors.forEach((e) => console.log(e));
} else {
  console.log('\nNo console/page/network errors.');
}

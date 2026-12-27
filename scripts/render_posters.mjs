// Render each live architecture diagram to its poster PNG.
//
// The poster is the first-paint image and it carries the alt text, so it has
// to be the same picture the live SVG draws over it — otherwise the hand-over
// is visible and the two disagree. It is taken from the real component, not
// redrawn, so the two cannot drift.
//
// It is rendered at 2x, because the poster is shown at whatever width the
// shell gives it, and on a wide screen that is more pixels than 1x would
// supply. Nothing else quantises it: a flat-colour PNG that has been reduced
// to 64 colours loses the crispness the 2x render exists to provide.
//
//   node scripts/render_posters.mjs <baseUrl> [specId ...]
//
// The base URL has to be a server that is already serving the built site, e.g.
// `npm run build && npx vite preview --port 4321`.
import { launch } from './browser.mjs';
import { mkdirSync } from 'node:fs';

const BASE = process.argv[2];
const PUBLIC = 'public/diagrams';
const ids = process.argv.slice(3);

const SLUGS = {
  banking: 'banking-microservices',
  testimonial: 'testimonial-platform',
  ekyc: 'ekyc-platform',
};

if (!BASE || ids.length === 0) {
  console.error('usage: node scripts/render_posters.mjs <baseUrl> <specId...>');
  process.exit(1);
}

for (const id of ids) {
  if (!SLUGS[id]) {
    console.error(`unknown spec "${id}" — expected one of ${Object.keys(SLUGS).join(', ')}`);
    process.exit(1);
  }
}

mkdirSync(PUBLIC, { recursive: true });

const browser = await launch();
const ctx = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  deviceScaleFactor: 2,
});
const page = await ctx.newPage();
await page.goto(BASE, { waitUntil: 'networkidle' });

for (const id of ids) {
  const fig = page.locator(`figure:has([data-live-diagram="${id}"])`);
  await fig.locator('[data-diagram]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.fonts.ready);

  // Detach the SVG into a stage sized to the spec's own aspect ratio, with
  // every animation frozen, so the poster is one clean frame.
  const size = await page.evaluate((specId) => {
    document.getElementById('shot')?.remove();
    document.getElementById('shot-style')?.remove();

    const src = document.querySelector(`[data-live-diagram="${specId}"] svg`);
    if (!src) throw new Error(`no live diagram for "${specId}"`);

    const vb = src.getAttribute('viewBox').split(/\s+/).map(Number);
    const w = vb[2];
    const h = vb[3];

    const stage = document.createElement('div');
    stage.id = 'shot';
    stage.className = 'diagram-panel';
    stage.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:2147483647;overflow:hidden;`;
    const svg = src.cloneNode(true);
    svg.style.cssText = `display:block;width:${w}px;height:${h}px;`;
    stage.appendChild(svg);

    const style = document.createElement('style');
    style.id = 'shot-style';
    style.textContent = `
      #shot .diagram-node { animation: none !important; opacity: 1 !important; }
      #shot .edge-trace   { display: none !important; }
    `;
    document.head.appendChild(style);
    document.body.appendChild(stage);
    return { w, h };
  }, id);

  await page.waitForTimeout(300);
  const out = `${PUBLIC}/${SLUGS[id]}-poster.png`;
  await page.locator('#shot').screenshot({ path: out });
  console.log(`${id}: ${size.w}x${size.h} @2x -> ${out}`);
}

await browser.close();

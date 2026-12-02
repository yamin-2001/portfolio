// Check that the architecture diagrams behave correctly.
//
// For every featured project:
//   - the poster is the first image in the DOM, and it is what loads
//   - the live SVG is drawn over the poster once the diagram scrolls into view
//   - the SVG has its nodes and its edges
//   - clicking opens the lightbox, and the animated GIF is fetched only then
//
// The last point is the strict one: the GIF is not fetched on scroll any more,
// it is fetched when the visitor asks to see it. A network request for a .gif
// before the click is a failure.
import { launch, BASE } from './browser.mjs';

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const gifRequests = [];
page.on('request', (r) => {
  if (r.url().endsWith('.gif')) gifRequests.push(r.url());
});

await page.goto(BASE, { waitUntil: 'networkidle' });

const figures = page.locator('figure:has([data-live-diagram])');
const count = await figures.count();
console.log(`found ${count} diagrams\n`);

let failures = 0;

for (let i = 0; i < count; i++) {
  // Reload for each diagram. Once the lightbox has been opened its GIF
  // stays in the cache, so a fresh load is the only way to observe the
  // on-demand fetch.
  await page.goto(BASE, { waitUntil: 'networkidle' });

  const figure = page.locator('figure:has([data-live-diagram])').nth(i);
  const button = figure.locator('[data-diagram]');
  const name = await button.getAttribute('data-diagram');
  const slug = name.split('/').pop();

  // The poster is the first image, and it is the one that loads.
  const img = figure.locator('img').first();
  const posterSrc = await img.getAttribute('src');
  const posterFirst = posterSrc?.includes('-poster.png') ?? false;

  // Nothing has asked for a GIF yet.
  const gifsBefore = gifRequests.length;

  // Scroll it into view. The live SVG fades in over the poster.
  await button.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);

  const overlay = figure.locator('[data-live-diagram]');
  const overlayOpacity = await overlay.evaluate((el) => getComputedStyle(el).opacity);
  const svg = overlay.locator('svg');
  const nodeCount = await svg.locator('[data-node]').count();
  const edgeCount = await svg.locator('[data-edge]').count();

  const liveShown = Number(overlayOpacity) > 0.9;
  const hasNodes = nodeCount >= 8;
  const hasEdges = edgeCount >= 8;

  // The trace animation is running.
  const traces = await svg.locator('.edge-trace').count();
  const traceAnimating = await svg
    .locator('.edge-trace')
    .first()
    .evaluate((el) => {
      const style = getComputedStyle(el);
      return style.animationName !== 'none' && style.animationDuration !== '0s';
    })
    .catch(() => false);

  // Scrolling must not have fetched the GIF.
  const noGifOnScroll = gifRequests.length === gifsBefore;

  // Clicking opens the lightbox, and that is what fetches the GIF.
  await button.click();
  await page.waitForTimeout(900);

  const lightboxOpen = await page.locator('#diagram-lightbox[open]').count();
  const lightboxSrc = await page.locator('#lightbox-img').getAttribute('src');
  const gifFetched = gifRequests.length > gifsBefore;

  const gifInLightbox = lightboxSrc?.endsWith('.gif') ?? false;

  const ok =
    posterFirst &&
    liveShown &&
    hasNodes &&
    hasEdges &&
    traceAnimating &&
    noGifOnScroll &&
    lightboxOpen > 0 &&
    gifInLightbox &&
    gifFetched;

  if (!ok) failures++;

  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${slug.padEnd(34)} poster-first=${posterFirst} ` +
      `live=${liveShown} nodes=${nodeCount} edges=${edgeCount} trace=${traceAnimating} ` +
      `no-gif-on-scroll=${noGifOnScroll} lightbox=${lightboxOpen > 0} gif-fetched=${gifFetched}`,
  );

  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
}

await ctx.close();
await browser.close();

console.log(
  failures === 0
    ? `\nPASS: all ${count} diagrams render live and fetch their GIF only on demand`
    : `\nFAIL: ${failures} of ${count} diagrams did not behave correctly`,
);
process.exit(failures === 0 ? 0 : 1);

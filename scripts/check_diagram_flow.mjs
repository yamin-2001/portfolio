// Check that the architecture diagrams behave correctly.
//
// For every featured project:
//   - the poster is the first image in the DOM, and it is what loads
//   - the live SVG is drawn over the poster once the diagram scrolls into view
//   - the SVG has its nodes and its edges
//   - the trace animation is running
//   - clicking opens the lightbox, and the enlarged diagram is the same live
//     SVG rather than a raster image of it
//   - the enlarged diagram fits inside the window without being cut off
//   - the enlarged diagram is large enough to read
//
// The inline figure is deliberately small: it shares a row with the prose, so
// it is a preview of the diagram rather than the reading copy. The lightbox is
// where the type is read, which is why the readability bar is applied there and
// the enlargement ratio is asserted rather than the inline size.
//
// The strict one is the raster check: an enlarged diagram is only worth
// enlarging if it is sharper enlarged. A .gif or a .png in the lightbox has a
// fixed number of pixels, so it blurs exactly when the visitor zooms in, and
// any request for one is a failure.
import { launch, BASE } from './browser.mjs';

/** How many SVG user units the small text in the diagrams is set at. */
const SMALL_TEXT_UNITS = 11;

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const rasterRequests = [];
page.on('request', (r) => {
  if (/\.(gif|png|jpe?g|webp|avif)(\?|$)/i.test(r.url())) rasterRequests.push(r.url());
});

await page.goto(BASE, { waitUntil: 'networkidle' });

const figures = page.locator('figure:has([data-live-diagram])');
const count = await figures.count();
console.log(`found ${count} diagrams\n`);

let failures = 0;

for (let i = 0; i < count; i++) {
  await page.goto(BASE, { waitUntil: 'networkidle' });

  const figure = page.locator('figure:has([data-live-diagram])').nth(i);
  const button = figure.locator('[data-diagram]');
  const name = await button.getAttribute('data-diagram');

  // The poster is the first image in the figure, so it is what a screen
  // reader reaches first and what paints before anything else loads.
  const img = figure.locator('img').first();
  const posterSrc = await img.getAttribute('src');
  const posterFirst = posterSrc?.includes('-poster.png') ?? false;

  // Where the diagram sits before it is enlarged: the first frame the visitor
  // sees, which is the inline diagram at the size the layout gave it.
  await figure.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(900);

  // It is lazy, so it can only be checked once it has been scrolled to.
  const posterLoaded = await img.evaluate((el) => el.complete && el.naturalWidth > 0);

  const overlay = figure.locator('[data-live-diagram]');
  const overlayOpacity = await overlay.evaluate((el) => getComputedStyle(el).opacity);
  const svg = overlay.locator('svg');
  const nodeCount = await svg.locator('[data-node]').count();
  const edgeCount = await svg.locator('[data-edge]').count();

  const liveShown = Number(overlayOpacity) > 0.9;
  const hasNodes = nodeCount >= 8;
  const hasEdges = edgeCount >= 8;

  // Nothing has been asked for beyond the poster yet. The poster is lazy, so
  // it may arrive on scroll; nothing else may.
  const rastersAfterScroll = rasterRequests.length;

  // The inline figure is a preview, not the reading copy: it shares a row with
  // the prose, so at seven columns of a twelve-column rail it draws at about
  // 0.46 of its own units. The connector labels are the smallest text, so they
  // are the worst case, and they are what the lightbox exists to make legible.
  // The number is printed so a regression in the inline size stays visible.
  const inlineText = await page.evaluate(
    ([id, units]) => {
      const el = document.querySelector(`[data-live-diagram="${id}"] svg`);
      if (!el) return 0;
      const vb = el.getAttribute('viewBox').split(/\s+/).map(Number);
      return (units * el.getBoundingClientRect().width) / vb[2];
    },
    [name, SMALL_TEXT_UNITS],
  );
  const inlineDrawn = inlineText > 0;

  // The trace animation is running.
  const traceAnimating = await svg
    .locator('.edge-trace')
    .first()
    .evaluate((el) => {
      const style = getComputedStyle(el);
      return style.animationName !== 'none' && style.animationDuration !== '0s';
    })
    .catch(() => false);

  // No diagram raster other than the poster is ever requested.
  const noGifEver = rasterRequests.every((u) => !/\.gif(\?|$)/i.test(u));

  // Clicking opens the lightbox, and what it shows is a live SVG.
  await button.click();
  await page.waitForTimeout(900);

  const lightboxOpen = (await page.locator('#diagram-lightbox[open]').count()) > 0;
  const panel = page.locator('[data-lightbox-diagram]');
  const lbSvg = panel.locator('svg');
  const lbNodes = await lbSvg.locator('[data-node]').count();
  const lbEdges = await lbSvg.locator('[data-edge]').count();
  const lbRaster = await panel.locator('img').count();

  const svgInLightbox = (await lbSvg.count()) > 0 && lbNodes >= 8 && lbEdges >= 8;
  const noRasterInLightbox = lbRaster === 0;
  const noRasterFetched = rasterRequests.length === rastersAfterScroll;

  // The whole enlarged picture is on screen, and nothing of it is cut off.
  const fits = await page.evaluate(() => {
    const el = document.querySelector('[data-lightbox-diagram] svg');
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight + 0.5;
  });

  // Enlarging has to give the visitor more pixels per character than the
  // inline diagram did, or the button does nothing — and it has to give them
  // enough to actually read. How much more is bounded by the window, not by
  // the component: a tall diagram on a short window is fitted by its height, so
  // the gain there is small. Both numbers are printed so a regression is
  // visible even when the check still passes.
  const enlargedText = await page.evaluate((units) => {
    const el = document.querySelector('[data-lightbox-diagram] svg');
    if (!el) return 0;
    const vb = el.getAttribute('viewBox').split(/\s+/).map(Number);
    return (units * el.getBoundingClientRect().width) / vb[2];
  }, SMALL_TEXT_UNITS);
  const enlarges = enlargedText > inlineText;
  const enlargedReadable = enlargedText >= 8;

  const ok =
    posterFirst &&
    posterLoaded &&
    liveShown &&
    hasNodes &&
    hasEdges &&
    traceAnimating &&
    inlineDrawn &&
    noGifEver &&
    lightboxOpen &&
    svgInLightbox &&
    noRasterInLightbox &&
    noRasterFetched &&
    fits &&
    enlarges &&
    enlargedReadable;

  if (!ok) failures++;

  console.log(
    `${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(12)} poster=${posterFirst} loaded=${posterLoaded} ` +
      `live=${liveShown} nodes=${nodeCount} edges=${edgeCount} trace=${traceAnimating} ` +
      `no-gif-ever=${noGifEver} lightbox=${lightboxOpen} ` +
      `svg-in-lightbox=${svgInLightbox} no-raster-in-lightbox=${noRasterInLightbox} ` +
      `no-raster-fetched=${noRasterFetched} fits=${fits} enlarges=${enlarges} ` +
      `readable=${enlargedReadable} ` +
      `text=${inlineText.toFixed(1)}px->${enlargedText.toFixed(1)}px`,
  );

  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
}

await ctx.close();
await browser.close();

console.log(
  failures === 0
    ? `\nPASS: all ${count} diagrams render live and enlarge as live SVG`
    : `\nFAIL: ${failures} of ${count} diagrams did not behave correctly`,
);
process.exit(failures === 0 ? 0 : 1);

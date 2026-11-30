// Measure the full page weight after scrolling (everything lazy-loaded).
import { launch, BASE } from './browser.mjs';

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const requests = [];
page.on('response', async (r) => {
  let size = 0;
  try {
    size = (await r.body()).length;
  } catch {
    size = 0;
  }
  requests.push({ url: r.url(), type: r.request().resourceType(), size });
});

await page.goto(BASE, { waitUntil: 'networkidle' });

// Scroll the whole page so every lazy image loads.
const height = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < height; y += 600) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(120);
}
await page.waitForTimeout(1500);

const total = requests.reduce((s, r) => s + r.size, 0);
const images = requests.filter((r) => r.type === 'image');

console.log('=== after full scroll ===');
console.log(`  requests: ${requests.length}`);
console.log(`  total:    ${(total / 1024).toFixed(1)} KB`);
console.log(`  images:   ${images.length}  (${(images.reduce((s, r) => s + r.size, 0) / 1024).toFixed(1)} KB)`);
console.log('\n  per image:');
for (const r of images.sort((a, b) => b.size - a.size)) {
  console.log(`    ${(r.size / 1024).toFixed(1).padStart(8)} KB  ${r.url.replace(BASE, '/')}`);
}

const gifRequests = requests.filter((r) => r.url.endsWith('.gif'));
console.log(`\n  gifs fetched: ${gifRequests.length} (should be 0 — gifs load on hover only)`);

await browser.close();

// Measure real page weight and load timing.
import { launch, BASE } from './browser.mjs';

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const requests = [];
page.on('response', async (r) => {
  const req = r.request();
  let size = 0;
  try {
    const buf = await r.body();
    size = buf.length;
  } catch {
    size = 0;
  }
  requests.push({ url: r.url(), type: req.resourceType(), status: r.status(), size });
});

await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);

const metrics = await page.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const paints = Object.fromEntries(
    performance.getEntriesByType('paint').map((p) => [p.name, Math.round(p.startTime)]),
  );
  return {
    domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
    loadEvent: Math.round(nav.loadEventEnd),
    firstPaint: paints['first-paint'],
    firstContentfulPaint: paints['first-contentful-paint'],
    transferSize: nav.transferSize,
  };
});

const byType = {};
for (const r of requests) {
  byType[r.type] = byType[r.type] || { count: 0, bytes: 0 };
  byType[r.type].count++;
  byType[r.type].bytes += r.size;
}

const total = requests.reduce((s, r) => s + r.size, 0);

console.log('=== timings (ms) ===');
console.log(`  first paint            ${metrics.firstPaint}`);
console.log(`  first contentful paint ${metrics.firstContentfulPaint}`);
console.log(`  DOMContentLoaded       ${metrics.domContentLoaded}`);
console.log(`  load                   ${metrics.loadEvent}`);

console.log('\n=== requests by type ===');
for (const [type, v] of Object.entries(byType).sort((a, b) => b[1].bytes - a[1].bytes)) {
  console.log(
    `  ${type.padEnd(12)} ${String(v.count).padStart(3)} req  ${(v.bytes / 1024).toFixed(1).padStart(9)} KB`,
  );
}
console.log(
  `  ${'TOTAL'.padEnd(12)} ${String(requests.length).padStart(3)} req  ${(total / 1024).toFixed(1).padStart(9)} KB`,
);

console.log('\n=== all requests ===');
for (const r of requests.sort((a, b) => b.size - a.size)) {
  const path = r.url.replace(BASE, '/').replace(/^https?:\/\/[^/]+/, '');
  console.log(
    `  ${(r.size / 1024).toFixed(1).padStart(8)} KB  ${r.type.padEnd(10)} ${r.status}  ${path.slice(0, 70)}`,
  );
}

// How much JS is actually shipped?
const scripts = await page.evaluate(() =>
  [...document.querySelectorAll('script')].map((s) => ({
    src: s.src || '(inline)',
    type: s.type,
    bytes: s.src ? 0 : s.textContent.length,
  })),
);
console.log('\n=== scripts ===');
for (const s of scripts) {
  console.log(
    `  ${s.src.startsWith('(inline)') ? `${s.bytes} bytes inline` : s.src}  type="${s.type}"`,
  );
}

await browser.close();

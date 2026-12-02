#!/usr/bin/env node
// Run a Lighthouse audit against the running preview server.
//   node scripts/check_lighthouse.mjs [url]
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { chromePath, BASE } from './browser.mjs';

const url = process.argv[2] || BASE;

const chrome = await chromeLauncher.launch({
  ...(chromePath() ? { chromePath: chromePath() } : {}),
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});

try {
  const runnerResult = await lighthouse(
    url,
    { port: chrome.port, output: 'json', logLevel: 'error' },
    {
      extends: 'lighthouse:default',
      settings: {
        formFactor: 'desktop',
        screenEmulation: {
          mobile: false,
          width: 1350,
          height: 940,
          deviceScaleFactor: 1,
          disabled: false,
        },
        throttlingMethod: 'simulate',
        emulatedUserAgent: false,
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      },
    },
  );

  const lhr = runnerResult.lhr;
  const cats = lhr.categories;
  console.log('=== Lighthouse ===');
  console.log(`  URL: ${url}`);
  console.log('');
  for (const key of Object.keys(cats)) {
    const c = cats[key];
    console.log(`  ${c.title.padEnd(16)} ${Math.round(c.score * 100)}`);
  }

  console.log('\n=== key metrics ===');
  const audits = lhr.audits;
  for (const id of [
    'first-contentful-paint',
    'largest-contentful-paint',
    'total-blocking-time',
    'cumulative-layout-shift',
    'speed-index',
    'interactive',
  ]) {
    const a = audits[id];
    if (a && a.displayValue) console.log(`  ${a.title.padEnd(28)} ${a.displayValue}`);
  }

  console.log('\n=== opportunities / failures ===');
  const flagged = Object.values(audits).filter(
    (a) =>
      a.score !== null &&
      a.score < 0.9 &&
      a.scoreDisplayMode !== 'informative' &&
      a.scoreDisplayMode !== 'notApplicable' &&
      a.scoreDisplayMode !== 'manual',
  );
  for (const a of flagged) {
    console.log(`  [${a.score}] ${a.title}${a.displayValue ? ' — ' + a.displayValue : ''}`);
  }
  if (!flagged.length) console.log('  None.');

  const failed = Object.values(audits).filter(
    (a) => a.score === 0 && a.scoreDisplayMode === 'binary',
  );
  if (failed.length) {
    console.log('\n=== failing audits ===');
    for (const a of failed) console.log(`  ${a.title}`);
  }
} finally {
  await chrome.kill();
}

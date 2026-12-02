#!/usr/bin/env node
// Lighthouse at mobile form factor.
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { chromePath, BASE } from './browser.mjs';

const url = BASE;

const chrome = await chromeLauncher.launch({
  ...(chromePath() ? { chromePath: chromePath() } : {}),
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});

try {
  const runner = await lighthouse(
    url,
    { port: chrome.port, output: 'json', logLevel: 'error' },
    {
      extends: 'lighthouse:default',
      settings: {
        formFactor: 'mobile',
        screenEmulation: {
          mobile: true,
          width: 390,
          height: 844,
          deviceScaleFactor: 2,
          disabled: false,
        },
        throttlingMethod: 'simulate',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      },
    },
  );

  const lhr = runner.lhr;
  console.log('=== Lighthouse (mobile) ===');
  for (const [key, c] of Object.entries(lhr.categories)) {
    console.log(`  ${c.title.padEnd(16)} ${Math.round(c.score * 100)}`);
  }

  console.log('\n=== key metrics ===');
  for (const id of [
    'first-contentful-paint',
    'largest-contentful-paint',
    'total-blocking-time',
    'cumulative-layout-shift',
    'speed-index',
    'interactive',
  ]) {
    const a = lhr.audits[id];
    if (a?.displayValue) console.log(`  ${a.title.padEnd(28)} ${a.displayValue}`);
  }
} finally {
  await chrome.kill();
}

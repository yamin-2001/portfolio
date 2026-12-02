#!/usr/bin/env node
// Detail the Lighthouse target-size failures at mobile width.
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
        onlyCategories: ['accessibility'],
        screenEmulation: {
          mobile: true,
          width: 390,
          height: 844,
          deviceScaleFactor: 2,
          disabled: false,
        },
        throttlingMethod: 'simulate',
      },
    },
  );

  const audits = runner.lhr.audits;
  console.log('=== category score ===');
  console.log('  accessibility:', Math.round(runner.lhr.categories.accessibility.score * 100));

  console.log('\n=== audits below 1.0 ===');
  for (const a of Object.values(audits)) {
    if (a.score !== null && a.score < 1 && a.scoreDisplayMode === 'binary') {
      console.log(`\n  [${a.score}] ${a.id} — ${a.title}`);
      for (const item of a.details?.items || []) {
        console.log(`    node:    ${item.node?.snippet?.replace(/\s+/g, ' ').slice(0, 170)}`);
        console.log(`    selector:${item.node?.selector}`);
        console.log(`    label:   ${item.node?.nodeLabel}`);
        if (item.size) console.log(`    size:    ${JSON.stringify(item.size)}`);
        if (item.overlappingTarget?.length) {
          console.log('    overlaps with:');
          for (const o of item.overlappingTarget) {
            console.log(`      - ${o?.snippet?.replace(/\s+/g, ' ').slice(0, 120)}`);
          }
        }
        if (item.explanation) console.log(`    why:     ${item.explanation}`);
      }
    }
  }
} finally {
  await chrome.kill();
}

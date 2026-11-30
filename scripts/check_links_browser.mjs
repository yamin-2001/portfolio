// Verify the Codeforces / LeetCode profile links actually load in a real
// browser (they block plain HTTP clients with 403, so a script check is
// not representative of what a visitor sees).
import { launch } from './browser.mjs';

const URLS = [
  'https://codeforces.com/profile/Yamin_',
  'https://leetcode.com/u/yamin200185',
];

const browser = await launch();
const ctx = await browser.newContext({
  userAgent:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
});
const page = await ctx.newPage();

for (const url of URLS) {
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const status = resp?.status();
    const title = await page.title();
    const text = await page.evaluate(() => document.body.innerText.slice(0, 300));
    console.log(`--- ${url}`);
    console.log(`    status: ${status}`);
    console.log(`    title:  ${title}`);
    console.log(`    body:   ${text.replace(/\n+/g, ' | ').slice(0, 220)}`);
  } catch (e) {
    console.log(`--- ${url}\n    ERROR ${e.message}`);
  }
}

await browser.close();

// Accessibility audit with axe-core.
// Runs against the built site in both themes and at desktop + mobile widths.
import { readFileSync } from 'node:fs';
import { launch, BASE } from './browser.mjs';

// Resolve axe-core relative to this file so the script runs from any cwd.
const AXE_PATH = new URL('../node_modules/axe-core/axe.min.js', import.meta.url);
const axeSource = readFileSync(AXE_PATH, 'utf8');

const cases = [
  { name: 'desktop dark', width: 1440, height: 900, theme: 'dark' },
  { name: 'desktop light', width: 1440, height: 900, theme: 'light' },
  { name: 'mobile dark', width: 390, height: 844, theme: 'dark' },
];

const browser = await launch();
let totalViolations = 0;

for (const c of cases) {
  const ctx = await browser.newContext({
    viewport: { width: c.width, height: c.height },
    colorScheme: c.theme,
  });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);

  await page.addScriptTag({ content: axeSource });
  const results = await page.evaluate(async () => {
    // @ts-ignore - axe is injected above
    return await window.axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
      },
    });
  });

  console.log(`\n=== ${c.name} ===`);
  console.log(
    `  passes: ${results.passes.length}  violations: ${results.violations.length}  incomplete: ${results.incomplete.length}`
  );

  for (const v of results.violations) {
    totalViolations++;
    console.log(`\n  [${v.impact}] ${v.id} — ${v.help}`);
    console.log(`    ${v.description}`);
    for (const node of v.nodes.slice(0, 5)) {
      console.log(`      target: ${node.target.join(' ')}`);
      const msg = (node.failureSummary || '')
        .split('\n')
        .filter(Boolean)
        .slice(1, 4);
      msg.forEach((m) => console.log(`        ${m.trim()}`));
    }
    if (v.nodes.length > 5) console.log(`      ... and ${v.nodes.length - 5} more`);
  }

  if (results.violations.length === 0) console.log('  No violations.');

  await ctx.close();
}

await browser.close();

console.log(`\n=== TOTAL VIOLATIONS: ${totalViolations} ===`);
process.exit(totalViolations > 0 ? 1 : 0);

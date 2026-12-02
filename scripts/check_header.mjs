// Check the header layout across many widths: nothing may overflow, wrap
// unexpectedly, or overlap.
import { launch, BASE } from './browser.mjs';

const WIDTHS = [320, 360, 390, 414, 480, 540, 640, 768, 820, 900, 1024, 1180, 1280, 1440, 1920];

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

console.log('=== header layout across widths ===');
let failures = 0;

for (const w of WIDTHS) {
  await page.setViewportSize({ width: w, height: 900 });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(150);

  const r = await page.evaluate(() => {
    const header = document.querySelector('header');
    const bar = header.firstElementChild;
    const logo = header.querySelector('a[href="#top"]');
    const name = logo.querySelector('span:last-child');
    const nav = header.querySelector('nav[aria-label="Sections"]');
    const menu = document.getElementById('menu-toggle');
    const cv = header.querySelector('a[download]');

    const vis = (el) => {
      if (!el) return false;
      const s = getComputedStyle(el);
      return (
        s.display !== 'none' && s.visibility !== 'hidden' && el.getBoundingClientRect().width > 0
      );
    };

    // Does the header bar exceed the viewport?
    const barBox = bar.getBoundingClientRect();

    // Is the logo name wrapping onto more than one line?
    // Compare the element's height against a single line box built from its
    // own font metrics, rather than the computed line-height (which is
    // 'normal' for many elements and gives a bogus number).
    let nameLines = 0;
    if (vis(name)) {
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;';
      const cs = getComputedStyle(name);
      probe.style.font = cs.font;
      probe.textContent = 'Ag';
      document.body.appendChild(probe);
      const lineBox = probe.getBoundingClientRect().height;
      probe.remove();
      nameLines = Math.round(name.getBoundingClientRect().height / lineBox);
    }

    // Do the header's direct children overlap each other?
    const kids = [...bar.children]
      .filter((el) => vis(el))
      .map((el) => ({ el, box: el.getBoundingClientRect() }));
    let overlaps = 0;
    for (let i = 0; i < kids.length; i++) {
      for (let j = i + 1; j < kids.length; j++) {
        const a = kids[i].box;
        const b = kids[j].box;
        if (
          a.right > b.left + 1 &&
          b.right > a.left + 1 &&
          a.bottom > b.top + 1 &&
          b.bottom > a.top + 1
        ) {
          overlaps++;
        }
      }
    }

    // Any nav item wrapping onto two lines?
    let navWraps = 0;
    if (vis(nav)) {
      for (const a of nav.querySelectorAll('a')) {
        const range = document.createRange();
        range.selectNodeContents(a);
        const rects = range.getClientRects();
        const distinct = new Set([...rects].map((x) => Math.round(x.top)));
        if (distinct.size > 1) navWraps++;
      }
    }

    return {
      overflow: Math.round(barBox.right - document.documentElement.clientWidth),
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
      nameLines,
      navWraps,
      overlaps,
      hasMenu: vis(menu),
      hasNav: vis(nav),
      hasCv: vis(cv),
    };
  });

  const hScroll = r.scrollW > r.clientW + 1;
  const bad = hScroll || r.nameLines > 1 || r.navWraps > 0 || r.overlaps > 0;
  if (bad) failures++;

  console.log(
    `  ${String(w).padStart(4)}px  ${bad ? 'FAIL' : 'ok  '}  ` +
      `hscroll=${hScroll ? 'YES' : 'no '}  nameLines=${r.nameLines}  navWraps=${r.navWraps}  ` +
      `overlaps=${r.overlaps}  [nav=${r.hasNav ? 'y' : 'n'} menu=${r.hasMenu ? 'y' : 'n'} cv=${r.hasCv ? 'y' : 'n'}]`,
  );
}

await browser.close();
console.log(`\n${WIDTHS.length - failures}/${WIDTHS.length} widths clean`);
process.exit(failures > 0 ? 1 : 0);

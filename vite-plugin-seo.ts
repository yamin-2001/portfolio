import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

/**
 * Build-time SEO and metadata generation.
 *
 * A React SPA ships an empty <body> and fills it in at runtime, which means
 * crawlers and link previews need the metadata to be present in the HTML
 * itself. This plugin rewrites `index.html` at build time with the canonical
 * URL, Open Graph and Twitter card tags, and writes `robots.txt` and
 * `sitemap.xml` next to the bundle.
 *
 * The site URL and base path come from the same environment variables the
 * build reads, so a build for a different host needs no code changes.
 */

const SITE = process.env.SITE ?? 'https://yamin-2001.github.io';

const TITLE = 'Md. Ashabul Yamin — Backend and Distributed Systems';
const DESCRIPTION =
  'Portfolio of Md. Ashabul Yamin: backend and distributed systems engineer, and competitive programmer. Projects in Java, Spring Boot, Kafka and event-driven architecture.';

/**
 * The web fonts, self-hosted.
 *
 * The @font-face block is injected into the HTML rather than written into the
 * stylesheet because the font files live in `public/`, so their URLs have to
 * carry the base path — a stylesheet written by hand would hardcode `/fonts/`
 * and break under a sub-path deployment.
 *
 * The files are variable fonts, so one file covers every weight.
 * `font-display: swap` keeps the text readable while the font loads.
 */
function fontFaces(base: string) {
  return `
<style>
@font-face {
  font-family: 'Fraunces';
  font-weight: 100 900;
  font-display: swap;
  src: url('${base}/fonts/fraunces-latin.woff2') format('woff2-variations');
}
@font-face {
  font-family: 'Inter Tight';
  font-weight: 100 900;
  font-display: swap;
  src: url('${base}/fonts/inter-tight-latin.woff2') format('woff2-variations');
}
@font-face {
  font-family: 'JetBrains Mono';
  font-weight: 100 800;
  font-display: swap;
  src: url('${base}/fonts/jetbrains-mono-latin.woff2') format('woff2-variations');
}
</style>`;
}

/**
 * The font files, preloaded.
 *
 * Without this the browser only discovers the fonts after it has parsed the
 * CSS and the HTML, which puts them behind the stylesheet in the network
 * queue. The preload hints let them start downloading immediately.
 *
 * The display face is first because it carries the largest contentful
 * paint — the headline in the hero.
 */
function fontPreloads(base: string) {
  return [
    { file: 'fraunces-latin.woff2', type: 'font/woff2' },
    { file: 'inter-tight-latin.woff2', type: 'font/woff2' },
    { file: 'jetbrains-mono-latin.woff2', type: 'font/woff2' },
  ]
    .map(
      (f) =>
        `<link rel="preload" href="${base}/fonts/${f.file}" as="font" type="${f.type}" crossorigin />`,
    )
    .join('\n    ');
}

export function seoPlugin(): Plugin {
  let outDir = resolve(process.cwd(), 'dist');
  let base = (process.env.BASE ?? '/').replace(/\/$/, '');

  return {
    name: 'portfolio-seo',
    apply: 'build',
    configResolved(config) {
      // The resolved outDir, rather than a hardcoded `dist` — the build can
      // be pointed elsewhere (a sub-path build, for instance). The base path
      // comes from the same resolved config, so the metadata, the font URLs
      // and the sitemap all agree with the bundle.
      outDir = resolve(config.root, config.build.outDir);
      base = config.base.replace(/\/$/, '');
    },
    async closeBundle() {
      // ---------------------------------------------------------------
      // Rewrite index.html with the metadata tags.
      // ---------------------------------------------------------------
      const indexPath = resolve(outDir, 'index.html');
      let html = await readFile(indexPath);

      const canonical = new URL(`${base || ''}/`, SITE).href;
      const ogImage = new URL(`${base}/og.png`, SITE).href;

      const tags = [
        `<link rel="canonical" href="${canonical}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:url" content="${canonical}" />`,
        `<meta property="og:title" content="${TITLE}" />`,
        `<meta property="og:description" content="${DESCRIPTION}" />`,
        `<meta property="og:image" content="${ogImage}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="Md. Ashabul Yamin — backend and distributed systems engineer" />`,
        `<meta property="og:locale" content="en_US" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${TITLE}" />`,
        `<meta name="twitter:description" content="${DESCRIPTION}" />`,
        `<meta name="twitter:image" content="${ogImage}" />`,
        `<link rel="sitemap" href="${base}/sitemap.xml" />`,
      ].join('\n    ');

      html = html.replace(
        '</head>',
        `    ${tags}\n    ${fontPreloads(base)}\n    ${fontFaces(base)}\n  </head>`,
      );
      await writeFile(indexPath, html, 'utf8');

      // ---------------------------------------------------------------
      // robots.txt
      // ---------------------------------------------------------------
      const sitemapUrl = new URL(`${base}/sitemap.xml`, SITE).href;
      await writeFile(
        resolve(outDir, 'robots.txt'),
        `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`,
        'utf8',
      );

      // ---------------------------------------------------------------
      // sitemap.xml
      // ---------------------------------------------------------------
      await writeFile(
        resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          `  <url>\n    <loc>${canonical}</loc>\n  </url>\n` +
          `</urlset>\n`,
        'utf8',
      );
    },
  };
}

async function readFile(path: string): Promise<string> {
  const { readFile: rf } = await import('node:fs/promises');
  return rf(path, 'utf8');
}

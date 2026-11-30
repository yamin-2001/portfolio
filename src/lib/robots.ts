import type { AstroIntegration } from 'astro';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/**
 * Write `robots.txt` into the build output.
 *
 * The sitemap URL has to be absolute, and it depends on both `site` and
 * `base` from the config. Keeping it in `public/` means it goes stale the
 * moment either changes, so it is generated during the build instead.
 */
export function robots(): AstroIntegration {
  let site = 'https://yamin-2001.github.io';
  let base = '/';

  return {
    name: 'robots-txt',
    hooks: {
      'astro:config:done': ({ config }) => {
        if (config.site) site = String(config.site).replace(/\/$/, '');
        base = config.base;
      },
      'astro:build:done': async ({ dir, logger }) => {
        // The sitemap plugin writes sitemap-index.xml, which points at the
        // real sitemap-0.xml. Point robots.txt at the index so the path
        // stays right if the number of sitemap files changes.
        const prefix = `${site}${base.replace(/\/$/, '')}`;
        const sitemap = `${prefix}/sitemap-index.xml`;
        const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`;
        const target = fileURLToPath(new URL('robots.txt', dir));
        await writeFile(target, body, 'utf8');
        logger.info(`Wrote robots.txt (sitemap: ${sitemap})`);
      },
    },
  };
}

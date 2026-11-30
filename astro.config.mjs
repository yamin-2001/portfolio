// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import { robots } from './src/lib/robots.ts';

// Where the site is served from.
//
// A repository named <user>.github.io is a *user site* and is served from
// the domain root. A repository with any other name is a *project site*
// and is served from a sub-path — https://yamin-2001.github.io/portfolio/
// for a repo called "portfolio".
//
// Both are supported. SITE is the origin, BASE is the path under it.
// Override them at build time if the repo moves:
//
//   SITE=https://example.com BASE=/ npm run build
const SITE = process.env.SITE ?? 'https://yamin-2001.github.io';
const BASE = process.env.BASE ?? '/portfolio/';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  integrations: [sitemap(), robots()],
  vite: {
    plugins: [tailwindcss()],
  },
});

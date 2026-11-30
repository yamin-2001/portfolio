// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import { robots } from './src/lib/robots.ts';

// https://astro.build/config
export default defineConfig({
  site: 'https://yamin-2001.github.io',
  // Set to '/portfolio/' if the site is served from a sub-path instead of a
  // custom domain.
  base: '/',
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

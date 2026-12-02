import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { seoPlugin } from './vite-plugin-seo';
import { ssrPlugin } from './vite-plugin-ssr';

/**
 * The site is served from the domain root when built locally, and from a
 * sub-path on GitHub Pages (a repo named anything other than
 * `<user>.github.io` is a project site).
 *
 * `BASE` is the path under the origin, `SITE` is the origin itself. Both are
 * read from the environment so the same source can be built for either.
 */
const BASE = process.env.BASE ?? '/';

export default defineConfig(({ mode }) => ({
  base: BASE,
  plugins: [react(), tailwindcss(), ssrPlugin(), seoPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: mode !== 'production',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
  server: {
    port: 4321,
    strictPort: false,
  },
  preview: {
    port: 4322,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
}));

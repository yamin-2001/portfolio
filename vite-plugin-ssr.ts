import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import type { Plugin } from 'vite';

/**
 * Build-time server rendering.
 *
 * The site was a pure client-rendered SPA: `index.html` shipped an empty
 * `<div id="root">` and React filled it in once the 256 KB bundle had
 * downloaded and run. The hero paragraph is the largest contentful paint on
 * the page, so the LCP could not land until the JavaScript had arrived —
 * 2.6 s under Lighthouse's throttling, which is the difference between a
 * green and a red performance score.
 *
 * This plugin renders the app to HTML at build time and writes the result
 * into `index.html`. The client then hydrates that markup instead of
 * rendering from scratch, so the paint happens from the document and the
 * bundle only has to attach behaviour to markup that is already on screen.
 *
 * The render runs as its own Vite SSR build, so it uses exactly the same
 * source as the client bundle — there is no second copy of the markup to keep
 * in step, and the CSS import is stubbed out because the stylesheet is
 * delivered as a separate file.
 */

export function ssrPlugin(): Plugin {
  let isBuild = false;
  let root = process.cwd();
  let base = '/';

  return {
    name: 'portfolio-ssr',
    apply: 'build',
    enforce: 'post',

    configResolved(config) {
      isBuild = config.command === 'build';
      root = config.root;
      base = config.base;
    },

    /**
     * The HTML is rewritten here rather than in `closeBundle`, because
     * `closeBundle` for the client build runs before Vite has finished
     * writing `index.html` to disk in some configurations — the rewrite then
     * reads a stale file.
     *
     * `generateBundle` runs before any file is written, so the rewritten
     * HTML is the one that lands on disk.
     */
    async generateBundle(_options, bundle) {
      if (!isBuild) return;

      const htmlAsset = Object.values(bundle).find(
        (chunk) => chunk.type === 'asset' && chunk.fileName === 'index.html',
      );
      if (!htmlAsset || htmlAsset.type !== 'asset') {
        this.warn('index.html is not in the bundle — skipping SSR.');
        return;
      }

      const appHtml = await renderApp(root, base);
      this.info(`SSR produced ${appHtml.length} bytes of markup.`);

      // ------------------------------------------------------- inject it ---
      // The rendered markup replaces the placeholder element in the source
      // `index.html`. It is an element rather than a comment because Vite
      // strips HTML comments in development builds.
      const OUTLET = '<div id="ssr-outlet"></div>';
      const html = htmlAsset.source as string;
      if (!html.includes(OUTLET)) {
        this.warn('The ssr-outlet placeholder is missing from index.html — skipping SSR.');
        return;
      }

      htmlAsset.source = html.replace(OUTLET, appHtml);
    },
  };
}

/**
 * Run a one-off SSR build of the app entry and render it to a string.
 *
 * The bundle is written to a temporary directory outside `dist/` so it never
 * ends up in the published site.
 */
async function renderApp(root: string, base: string): Promise<string> {
  const outDir = resolve(root, 'node_modules/.cache/portfolio-ssr');

  await build({
    root,
    base,
    configFile: false,
    logLevel: 'error',
    build: {
      outDir,
      emptyOutDir: true,
      ssr: resolve(root, 'src/entry-server.tsx'),
      cssCodeSplit: false,
      // The stylesheet is delivered as its own file; the render does not need
      // it, and pulling it in would only slow the build down.
      rollupOptions: {
        external: ['react', 'react-dom', 'react-dom/server', 'react/jsx-runtime'],
      },
    },
    plugins: [
      {
        name: 'portfolio-ssr-css-stub',
        // The entry imports `./styles/global.css` for the client build. The
        // server build has no use for it, so it is stubbed out.
        load(id) {
          if (id.endsWith('.css')) return 'export default {};';
          return null;
        },
      },
    ],
  });

  const entry = resolve(outDir, 'entry-server.js');
  // The query string busts Node's module cache, so a second build in the
  // same process picks up the freshly written bundle rather than the one it
  // imported the first time round.
  const mod = (await import(`${pathToFileURL(entry).href}?t=${Date.now()}`)) as {
    render: () => string;
  };
  return mod.render();
}

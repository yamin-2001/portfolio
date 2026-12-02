import { renderToString } from 'react-dom/server';
import App from './App';

/**
 * The build-time render entry point.
 *
 * `vite-plugin-ssr.ts` imports this module through Vite's SSR pipeline and
 * calls `render()` to produce the markup that ends up in `index.html`.
 *
 * Only the server renderer is imported here — `react-dom/client` is not, so
 * none of the browser-only code is pulled into the build.
 */
export function render(): string {
  return renderToString(<App />);
}

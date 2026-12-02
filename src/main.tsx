import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

/**
 * Hydrate, not render.
 *
 * The build renders the page to static HTML (see `vite-plugin-ssr.ts`), so
 * the content is on screen from the document itself. `hydrateRoot` attaches
 * React to that markup instead of throwing it away and rebuilding it, which
 * is what keeps the paint from being delayed by the bundle download.
 */
hydrateRoot(
  container,
  <StrictMode>
    <App />
  </StrictMode>,
);

/**
 * Paths to files in `public/`.
 *
 * Astro's `base` only rewrites the paths it generates itself (the hashed
 * `/_astro/*` bundle URLs and the sitemap). Anything under `public/` is
 * copied to the site root untouched, so a hardcoded `/diagrams/...` would
 * break the moment the site is served from a sub-path.
 *
 * `import.meta.env.BASE_URL` is the configured base, always with a trailing
 * slash, so joining it here keeps every public asset correct whether the
 * site is served from the domain root or from `/portfolio/`.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** A path to a file in `public/`, respecting the configured base path. */
export function publicPath(path: string): string {
  return `${BASE}/${path.replace(/^\//, '')}`;
}

# Portfolio

Static site for **Md. Ashabul Yamin** — backend and distributed systems engineer, and competitive programmer.

Built with [Astro](https://astro.build) and Tailwind CSS v4. No backend, no client framework, no
runtime dependencies. The built output is plain HTML, one CSS file and a handful of small inline
scripts.

---

## Quick start

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # -> dist/
npm run preview    # serve dist/ locally
```

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Dev server with hot reload on `localhost:4321` |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run check:links` | Verify every link in the built site resolves |
| `npm run check:a11y` | axe-core accessibility audit, both themes, desktop + mobile |
| `npm run check:interactions` | Drive the mobile menu, theme toggle, lightbox and hover swap |
| `npm run check:header` | Check the header layout at 15 viewport widths |
| `npm run check:perf` | Report page weight, request count and load timings |
| `npm run check:lighthouse` | Lighthouse audit (`check:lighthouse:mobile` for mobile) |
| `npm run check:paths` | Confirm every asset path works at the domain root and under a sub-path |
| `python3 scripts/serve_subpath.py` | Serve `dist/` under `/portfolio` and check every referenced path resolves |
| `python3 scripts/show_meta.py` | Print the canonical URL, og:image, asset paths, sitemap and robots.txt |

The check scripts need the site running — `npm run preview` in another terminal, or point them
elsewhere with `BASE=https://your-site npm run check:links`.

---

## Adding a project

**Everything about a project lives in one file: `src/data/projects.ts`.** Add an entry to the
`projects` array and the card appears in the Projects section.

```ts
{
  slug: 'my-new-service',              // must match the diagram filenames
  title: 'My New Service',
  summary: 'One line describing what it does.',
  accent: 'cyan',                       // 'cyan' | 'violet' | 'amber'
  tech: ['Java 21', 'Spring Boot', 'Kafka'],
  highlights: [
    'First strongest point, taken from the code.',
    'Second strongest point, with a number.',
    'Third strongest point.',
  ],
  github: 'https://github.com/yamin-2001/my-new-service',
  demo: 'https://optional-demo-url',    // omit the key entirely if there is none
  diagramAlt: 'Describe the diagram for screen readers.',
  diagramCaption: 'Short caption under the diagram.',
}
```

Then drop the two diagram files into `public/diagrams/`:

| File | Purpose |
| :-- | :-- |
| `my-new-service.gif` | The animated diagram. Loaded on hover and in the lightbox. |
| `my-new-service-poster.png` | The static first frame. This is what the page loads. |

The `<img>` inside the card is a **poster**, not the GIF, so the page stays light. The animated GIF
is only fetched when the visitor hovers the diagram or opens the lightbox.

The poster does not have to be made by hand — it is just frame 0 of the GIF. Copy the GIF in and
run:

```sh
python3 scripts/optimize_posters.py
```

That rebuilds every poster from its GIF and quantises it to an indexed PNG, which is visually
identical but about a third of the size. The five posters come to ~71 KB in total.

### Generating a diagram

Each repository ships its own generator, so the diagram lives with the code it describes. See
`docs/README.md` in the repo — the pattern is:

```sh
pip install Pillow
python3 docs/generate_architecture.py    # writes docs/architecture.gif
```

The renderer is a single Pillow script per project. To make a new one, copy the closest existing
script and adjust the nodes and edges.

All five projects share one renderer, `docs/archkit.py`, so the diagrams read as one system. It
holds the canvas, the palette, the node and edge primitives and the GIF encoder; the per-project
`docs/generate_architecture.py` only holds the nodes, the edges and the labels. If you change the
shared renderer, copy it to the other four repos to keep them consistent — the diagrams are
committed byte-for-byte and `optimize_posters.py` expects the GIFs to be in step with their
generators.

### Other sections

| Section | File |
| :-- | :-- |
| Hero, About, Experience, Education | `src/data/site.ts` → `profile`, `about`, `experience`, `education` |
| Competitive Programming | `src/data/site.ts` → `competitive` |
| Skills | `src/data/site.ts` → `skillGroups` |
| Contact links | `src/data/site.ts` → `profile.links` |

---

## Project layout

```text
portfolio/
├── public/
│   ├── cv/CV.pdf              # the downloadable CV
│   ├── diagrams/              # <slug>.gif + <slug>-poster.png
│   ├── og.png                 # Open Graph image (1200x630)
│   ├── favicon.svg / .ico
├── scripts/
│   ├── generate_og.py         # regenerates public/og.png
│   ├── optimize_posters.py    # quantises the poster PNGs
│   ├── check_links.py         # link check
│   ├── check_a11y.mjs         # axe-core audit
│   ├── check_interactions.mjs # interaction tests
│   ├── check_performance*.mjs # page weight
│   ├── check_lighthouse*.mjs  # Lighthouse
│   ├── check_paths.py         # asset paths at the root and under a sub-path
│   ├── serve_subpath.py       # serve dist/ under /portfolio and check every path
│   └── show_meta.py           # print canonical, og:image, sitemap, robots.txt
├── src/
│   ├── components/            # one .astro file per section
│   ├── data/
│   │   ├── projects.ts        # <- the projects
│   │   └── site.ts            # <- everything else
│   ├── lib/
│   │   ├── paths.ts           # publicPath() — assets in public/, base-aware
│   │   └── robots.ts          # writes robots.txt at build time
│   ├── layouts/Layout.astro   # <head>, header, footer, lightbox, scripts
│   ├── pages/index.astro
│   └── styles/global.css      # theme tokens and component classes
```

---

## Theming

Colours are CSS custom properties in `src/styles/global.css`, exposed to Tailwind through
`@theme inline`. Two sets are defined:

- `:root` — light theme
- `.dark` — dark theme

The `.dark` class is toggled on `<html>` by a small inline script that runs before paint, so there
is no flash of the wrong theme on load. The choice is stored in `localStorage` under `theme`; if
storage is blocked the script falls back to the OS preference.

The accent colours are lifted from the architecture diagrams, so the site and the diagrams read as
one system. `--accent-on` is the text colour used on top of an accent fill — it differs per theme
so the buttons stay above the 4.5:1 contrast ratio.

---

## Accessibility

- Skip-to-content link, and the theme is applied before paint so it never flashes.
- Every diagram has descriptive `alt` text; the lightbox copies it onto the enlarged image.
- The lightbox is a native `<dialog>`, so it traps focus and closes on `Escape`.
- Diagrams are reachable by keyboard and swap to the animated GIF on focus as well as hover.
- `prefers-reduced-motion` disables smooth scrolling and the poster → GIF swap.
- Text colours were tuned to clear WCAG AA (4.5:1) on every surface they appear on.

Lighthouse scores on the current build:

| | Performance | Accessibility | Best Practices | SEO |
| :-- | --: | --: | --: | --: |
| Desktop | 99 | 100 | 100 | 100 |
| Mobile | 100 | 100 | 100 | 100 |

---

## Performance

The whole page is **~160 KB** including all five diagrams, across 7 requests.

- Astro ships zero JavaScript by default. The only scripts are ~4.5 KB inline for the theme
  toggle, the mobile menu and the lightbox.
- Diagrams are lazy-loaded posters (70 KB for all five). The animated GIFs — which are far
  larger — load only on hover or in the lightbox.
- One CSS file, no web fonts, no icon library. The icons are inline SVG in
  `src/components/Icon.astro`.
- `dist/` is fully static, so it can be served from any CDN.

---

## Deploying

The site is a static build, so any of these work.

### GitHub Pages — `yamin-2001/portfolio` (the current target)

This repository is a **project site**: a repo named anything other than `<user>.github.io` is
served from a sub-path. So it lives at

```
https://yamin-2001.github.io/portfolio/
```

`astro.config.mjs` is set up for exactly that, and takes both values from the environment:

```js
const SITE = process.env.SITE ?? 'https://yamin-2001.github.io';
const BASE = process.env.BASE ?? '/portfolio/';
```

`SITE` is the origin and `BASE` is the path under it. To serve from the domain root instead
(a `<user>.github.io` repo, or a custom domain), build with `BASE=/`:

```sh
SITE=https://yamin-2001.github.io BASE=/ npm run build
```

To move the site, set both. Nothing else in the codebase hardcodes a path — files under
`public/` are referenced through `publicPath()` in `src/lib/paths.ts`, which joins them onto
`import.meta.env.BASE_URL`.

**Publishing it:**

```sh
git remote add origin https://github.com/yamin-2001/portfolio.git
git push -u origin main
```

Then in the repository settings, set **Settings → Pages → Source** to **GitHub Actions**. The
first push publishes the site; later pushes redeploy it.

`.github/workflows/deploy.yml` builds the site and publishes `dist/`. It needs the
`pages: write` and `id-token: write` permissions, which the workflow already requests.

**Checking a sub-path build locally.** `astro preview` always serves from the root, so it cannot
catch a path that is wrong under a sub-path. `scripts/serve_subpath.py` does:

```sh
npm run build
python3 scripts/serve_subpath.py 4400 /portfolio
```

It mounts `dist/` under `/portfolio` the way GitHub Pages does and checks that every path the
page references — the stylesheet, the CV, the five diagram posters, the favicons, the sitemap
and `robots.txt` — actually resolves. `--offline` runs the same check against the filesystem
without binding a socket.

### Other hosts

**Vercel / Netlify** — build command `npm run build`, output directory `dist`. Set `BASE` to
`/` unless the host serves the site from a sub-path.

**Cloudflare Pages** — same as Vercel: build command `npm run build`, output `dist`.

---

## Content to double-check

These are unverified and should be confirmed before the site goes live:

- **`competitive.codeforces.problemsSolved`** is `null`. The combined total across Codeforces,
  AtCoder, CodeChef, LightOJ, CSES, Toph and LeetCode has not been verified. While it is `null`
  the site omits the number rather than publishing a guess; a TODO marker shows in `npm run dev`
  only. Set it to a number and the total is displayed.
- The CV says "2,675 problems solved" with the same TODO. The CV PDF still needs recompiling with
  LaTeX (`pdflatex CV.tex && pdflatex CV.tex`) — no LaTeX toolchain was available when the site
  was built. Until it is recompiled, `public/cv/CV.pdf` is the older build. The master source
  lives in the CV repository; rebuild it there and copy the result back into `public/cv/`.
- The Codeforces numbers are current as of the build: max rating 1626 (peak rank Expert), current
  rating 1224 (rank pupil).

Claims in the project cards that were checked against the code:

| Claim | Checked | Result |
| :-- | :-- | :-- |
| Testimonial: "269 backend tests" | 271 `@Test` methods across 31 files | Close; count depends on what is counted |
| Testimonial: "67 browser end-to-end tests" | 67 `test()` calls in 6 Playwright specs | Matches |
| CPLab: "41 integration tests" | 42 `test()` calls in one file | Off by one |
| CPLab: "4 headless-Chrome end-to-end scripts" | 4 `e2e-*-check.mjs` scripts | Matches |

Two claims in the **source repositories** are not backed by code and should be corrected there:

- `banking-microservices/README.md` says "Java 17 (Kotlin in `fund-transfer-service`)". That module
  has the Kotlin Maven plugin and the `kotlin-stdlib` dependency, but **no `.kt` files** — it is 117
  Java files. Either add Kotlin or drop the claim.
- `ExpenseTracker` declares `recharts` in `frontend/package.json` but never imports it, and
  `frontend/src/context/AuthContext.jsx` hardcodes `http://localhost:5000`, so the deployed app
  cannot reach the API. Both are worth a cleanup.
- The banking test suite is close to empty: 11 test files across the whole repo, most of them the
  generated `*ApplicationTests` context-load check. No test count is claimed for it in the cards,
  and it would be better not to add one until the suite is real.

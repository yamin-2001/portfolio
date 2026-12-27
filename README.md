# Portfolio

Static site for **Md. Ashabul Yamin** — backend and distributed systems engineer, and
competitive programmer.

Built with [React](https://react.dev), [Vite](https://vite.dev), [TypeScript](https://www.typescriptlang.org),
[Tailwind CSS v4](https://tailwindcss.com) and [daisyUI](https://daisyui.com). No backend. The build output
is plain HTML, one CSS file and two small JavaScript bundles.

[Live site](https://yamin-2001.github.io/portfolio/) · ![Lighthouse](https://img.shields.io/badge/lighthouse-98%20%2F%20100%20%2F%20100%20%2F%20100-4c1f6f)

---

## Quick start

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # -> dist/
npm run preview    # serve dist/ locally on :4322
```

Node 22.23.4 or newer is required.

| Command                      | What it does                                                           |
| :--------------------------- | :--------------------------------------------------------------------- |
| `npm run dev`                | Dev server with hot reload on `localhost:4321`                         |
| `npm run build`              | Typecheck, then production build into `dist/`                          |
| `npm run preview`            | Serve the built `dist/` locally                                        |
| `npm run lint`               | ESLint over the whole project                                          |
| `npm run format`             | Format with Prettier (`format:check` to verify)                        |
| `npm run typecheck`          | TypeScript in strict mode, no emit                                     |
| `npm test`                   | Vitest unit and component tests (`test:watch`, `test:coverage`)        |
| `npm run check:links`        | Verify every link in the built site resolves                           |
| `npm run check:a11y`         | axe-core accessibility audit, both themes, desktop + mobile            |
| `npm run check:interactions` | Drive the mobile menu, theme toggle and lightbox                       |
| `npm run check:diagrams`     | Confirm the live diagrams draw and fetch their GIF only on demand      |
| `npm run check:header`       | Check the header layout at 15 viewport widths                          |
| `npm run check:perf`         | Report page weight, request count and load timings                     |
| `npm run check:lighthouse`   | Lighthouse audit (`check:lighthouse:mobile` for mobile)                |
| `npm run check:paths`        | Confirm every asset path works at the domain root and under a sub-path |
| `npm run fonts:fetch`        | Re-download the self-hosted web fonts                                  |
| `npm run fix:gifs`           | Re-encode the diagram GIFs so they animate in a browser                |
| `npm run assets:og`          | Regenerate `public/og.png`                                             |
| `npm run assets:posters`     | Rebuild the diagram posters from the GIFs                              |

The browser checks need the site running — `npm run preview` in another terminal, or point them
elsewhere with `BASE=http://localhost:4322/ npm run check:links`.

---

## The design

The site is an editorial, technical-document layout rather than a stack of cards. Hairline rules
replace boxes, a sticky section-number rail replaces repeated headings, and the type does the
work.

| Piece             | What it is                                                                        |
| :---------------- | :-------------------------------------------------------------------------------- |
| `.grid-shell`     | The 12-column shell every section sits in                                         |
| `.rail`           | A narrow marginal column for the section number and label, sticky while scrolling |
| `.link-underline` | A link whose rule draws itself in from the left                                   |
| `.action`         | A square-cornered button — the site has no filled pills                           |
| `.eyebrow`        | Small-caps mono label, one per section                                            |
| `.measure`        | A 62-character measure for body copy                                              |

**Motion.** Four small moves, all of them CSS and all of them switched off under
`prefers-reduced-motion`:

| Piece            | What it is                                                                     |
| :--------------- | :----------------------------------------------------------------------------- |
| `.reveal`        | Fades and lifts its children into place the first time they reach the viewport |
| `.hero-line`     | Each line of the name rises out of its own mask, one after the other           |
| `.progress-rule` | A 1px rule along the header's bottom edge, scaled by reading progress          |
| `.burger`        | Three rules that fold into an X when the mobile menu opens                     |

The hidden state of `.reveal` is scoped to `.js`, a class the pre-paint script in `index.html` adds
to `<html>`. A page whose bundle never arrives still shows everything — the markup is
server-rendered and is meant to stand on its own. The progress rule is drawn from a CSS custom
property that `useScrollProgress` updates on `requestAnimationFrame`, so scrolling only ever
touches `transform`.

The header starts transparent, so the hero is not boxed in at the top of the page, and takes a
frosted background once the reader has scrolled past it.

**Type.** Three self-hosted variable fonts, in `public/fonts/`:

| Face           | Use                   | File                         |
| :------------- | :-------------------- | :--------------------------- |
| Fraunces       | Display — headlines   | `fraunces-latin.woff2`       |
| Inter Tight    | Body                  | `inter-tight-latin.woff2`    |
| JetBrains Mono | Labels, figures, code | `jetbrains-mono-latin.woff2` |

They are the latin subset of each variable font, so one file covers every weight. The
`@font-face` block is injected into the built HTML by `vite-plugin-seo.ts` rather than written
into the stylesheet, because the files live in `public/` and their URLs have to carry the base
path.

**daisyUI** is used for its theme variables only. The component library is excluded in full — the
site draws its own buttons, cards and menus — which keeps roughly 40 KB of unused CSS out of the
render-blocking stylesheet.

**Colour.** Warm paper rather than pure white. The three project accents (`--palette-cyan`,
`--palette-violet`, `--palette-amber`) are lifted from the architecture diagrams, so the site and
the diagrams read as one system. `src/styles/global.css` holds the whole palette.

---

## The architecture diagrams

Three projects get a diagram: **banking-microservices**, **testimonial-platform** and
**ekyc-platform**. The other three are compact index entries.

The diagrams are **live animated SVG**, drawn from a spec and themed with CSS variables — so they
recolour with the theme, scale to any width, and cost about 10 KB instead of 568 KB.

```
src/diagrams/
├── types.ts               # DiagramSpec, DiagramNode, DiagramEdge
├── specs.ts               # the three specs — the data
├── ArchitectureDiagram.tsx # renders a spec
├── DiagramNode.tsx        # one node
├── DiagramEdge.tsx        # one edge and its travelling trace
└── routing.ts             # orthogonal edge routing
```

Each spec has a fixed `viewBox` with explicit coordinates, so the drawing is predictable rather
than the output of a layout algorithm. The three specs use **different grammars** on purpose —
banking is a wide fan-out with the Kafka→Saga path dropping below the main axis, testimonial is
a layered stack with the third-party services underneath, eKYC is a four-column staged pipeline —
so the page does not look like one drawing three times.

Three CSS-driven layers make it move:

1. A bright dash travelling along each edge, staggered so the flow reads as a sequence.
2. Nodes fading and scaling in on a stagger.
3. Hovering a node dims the rest and lights its edges.

`prefers-reduced-motion` hides the trace outright and shows the nodes fully drawn, rather than
freezing them mid-animation.

**The poster is still the first paint.** The poster PNG stays first in the DOM and the SVG is
layered over it once the figure scrolls into view. The SVG is `aria-hidden`, because the poster
carries the alt text and a screen reader should hear the diagram once, not twice. A `Diagram as
text` block underneath spells the same architecture out in words.

**The lightbox draws the same live SVG.** Enlarging a diagram is only worth doing if it gets
sharper, and a raster image cannot do that: a GIF or a PNG has a fixed number of pixels, so
scaling it past that number blurs exactly the text and the connector edges the visitor enlarged
it to read. The SVG has no such limit, it follows the theme, and the request flow keeps moving
while it is enlarged. `npm run check:diagrams` asserts that the lightbox holds **no** raster
image at all.

**The whole picture always fits.** The inline figure is locked to the spec's own aspect ratio, so
the SVG can never letterbox against the poster underneath it. The lightbox is sized from the
same ratio — as wide as the window allows, or as wide as its height allows, whichever is
smaller — so a tall diagram shrinks to fit a short window instead of being cut off at the
bottom.

### Adding a diagram

Everything about a project lives in one file: `src/data/projects.ts`. Add an entry to the
`projects` array.

```ts
{
  slug: 'my-new-service',
  title: 'My New Service',
  summary: 'One line describing what it does.',
  kind: 'Full-stack · MERN',     // the short label on an index entry
  accent: 'cyan',                // 'cyan' | 'violet' | 'amber'
  tech: ['Java 21', 'Spring Boot', 'Kafka'],
  highlights: [
    'First strongest point, taken from the code.',
    'Second strongest point, with a number.',
  ],
  github: 'https://github.com/yamin-2001/my-new-service',
  demo: 'https://optional-demo-url',   // omit the key entirely if there is none
  diagram: {
    alt: 'Describe the diagram for screen readers.',   // more than 20 characters
    caption: 'Short caption under the diagram.',
    spec: 'my-service',                               // a key in src/diagrams/specs.ts
  },
}
```

The `diagram` key is what makes a project _featured_. Without it, the project renders as a
compact index entry and needs no images at all.

For a featured project, write a spec in `src/diagrams/specs.ts` and add one image to
`public/diagrams/`:

| File                        | Purpose                                                 |
| :-------------------------- | :------------------------------------------------------ |
| `my-new-service-poster.png` | The first paint, drawn before the SVG is drawn over it. |

The poster is not drawn by hand — it is a screenshot of the live SVG, taken at 2× so it stays
sharp on a wide screen. Serve the built site and render it:

```sh
npm run build && npx vite preview --port 4321 &
node scripts/render_posters.mjs http://localhost:4321/ my-service
```

Because the poster is taken from the component rather than redrawn, the two cannot drift.

> **Keep the spec and the project in step.** The node labels, the connections and the footer
> figures in `specs.ts` are copied verbatim from the project's own source. If a project's
> architecture changes, the spec here has to change with it. `src/test/diagrams.test.ts` catches
> the drawing mistakes a type checker cannot: a node outside its viewBox, a connector across a
> box it does not belong to, a label wider than the box it sits in.

### The reference GIFs have to survive a browser

`docs/diagrams` still holds a GIF for each of the three index-entry projects. They are not shipped
— they document those architectures — but a GIF that looks right in an image viewer can still
render wrong in a browser, and both failure modes here were silent: the picture simply looked
static, or had a black block over it.

**Frame delay.** Chromium and Firefox clamp a frame delay below 10 ms to zero, so the animation
never advances: the browser paints the first frame and stops. The diagrams are written with a
60 ms delay.

**Partial frames.** The generator stores frame 0 as the full canvas and every later frame as a
small rectangle holding only the moving element, with its own local colour table. Chromium
composites a frame against the canvas using that frame's own palette, so the rectangle is drawn
as a black block over the diagram. Every disposal method (1, 2 and 3) shows the block — the
problem is the palette, not the disposal.

`scripts/fix_gif_delays.py` fixes both by re-encoding each diagram from its decoded frames: every
frame carries the whole picture, so there is nothing to composite and nothing to mis-colour.

```sh
python3 scripts/fix_gif_delays.py                  # repair every reference diagram
python3 scripts/fix_gif_delays.py --delay 80       # a different frame delay
python3 scripts/fix_gif_delays.py --colors 128     # a larger palette
```

Pillow's GIF writer takes `duration` in milliseconds and divides by ten itself before writing the
16-bit centisecond field, so `--delay 60` is passed straight through. The frames are quantised to
64 colours first, which is visually identical for these flat-colour diagrams and keeps the files
small.

### Other sections

| Section                                        | File                                                                             |
| :--------------------------------------------- | :------------------------------------------------------------------------------- |
| Hero, About, Experience, Education, Leadership | `src/data/site.ts` → `profile`, `about`, `experience`, `education`, `leadership` |
| Competitive Programming                        | `src/data/site.ts` → `competitive`                                               |
| Skills                                         | `src/data/site.ts` → `skillGroups`                                               |
| Contact links                                  | `src/data/site.ts` → `profile.links`                                             |
| Header navigation                              | `src/data/site.ts` → `nav`                                                       |
| Endorsement                                    | `src/data/site.ts` → `endorsements`                                              |

`endorsements` ships **empty**, and `Endorsements` renders nothing at all while it is empty rather
than showing a placeholder that could be mistaken for a real quote. Append an entry with the words
exactly as they were said and the section appears between Skills and Contact.

---

## Project layout

```text
portfolio/
├── public/
│   ├── cv/CV.pdf              # the downloadable CV
│   ├── diagrams/              # <slug>-poster.png, for the three featured projects
│   ├── fonts/                 # the three self-hosted variable fonts
│   ├── og.png                 # Open Graph image (1200x630)
│   ├── favicon.svg / .ico
├── docs/diagrams/             # the other three diagrams, kept as reference and not shipped
├── scripts/
│   ├── fetch_fonts.sh         # downloads the web fonts
│   ├── fix_gif_delays.py      # re-encodes the reference GIFs for the browser
│   ├── generate_og.py         # regenerates public/og.png
│   ├── render_posters.mjs     # screenshots the live SVG into the poster PNGs
│   ├── optimize_posters.py    # quantises the reference poster PNGs
│   ├── check_links.py         # link check
│   ├── check_a11y.mjs         # axe-core audit
│   ├── check_interactions.mjs # interaction tests
│   ├── check_diagram_flow.mjs # the diagrams draw live and enlarge as live SVG
│   ├── check_header.mjs       # header layout at 15 widths
│   ├── check_performance*.mjs # page weight
│   ├── check_lighthouse*.mjs  # Lighthouse
│   ├── check_paths.py         # asset paths at the root and under a sub-path
│   ├── serve_subpath.py       # serve dist/ under /portfolio and check every path
│   └── show_meta.py           # print canonical, og:image, sitemap, robots.txt
├── src/
│   ├── components/            # one React component per section
│   ├── data/
│   │   ├── projects.ts        # <- the projects
│   │   └── site.ts            # <- everything else
│   ├── diagrams/              # the live SVG diagram specs and renderer
│   ├── hooks/                 # useTheme, useInView, useActiveSection, useScrollProgress
│   ├── lib/paths.ts           # publicPath() — assets in public/, base-aware
│   ├── styles/global.css      # Tailwind v4 + the daisyUI theme + the design system
│   ├── test/                  # Vitest setup and tests
│   ├── App.tsx                # page composition
│   ├── entry-server.tsx       # the build-time render
│   └── main.tsx               # the client entry — hydrates
├── vite.config.ts
├── vite-plugin-seo.ts         # canonical, og:, robots.txt, sitemap and the font faces
└── vite-plugin-ssr.ts         # renders the page into index.html at build time
```

---

## Rendering

The page is **server-rendered at build time** and hydrated on the client.

`vite-plugin-ssr.ts` runs the app through `react-dom/server` during the build and writes the
markup into `index.html`. `src/main.tsx` then calls `hydrateRoot` instead of `createRoot`, so the
content is painted from the document and the bundle only has to attach behaviour to markup that
is already on screen.

This matters for the largest contentful paint. As a client-rendered SPA the page shipped an
empty `<div id="root">` and nothing could paint until the 256 KB bundle had downloaded and run —
the LCP could not land before 2.6 s. With the markup in the document it lands at 0.9 s, the same
as the first contentful paint.

Two details make the hydration clean:

- **The theme is CSS, not React state.** The server cannot know the reader's stored preference,
  so it emits both theme icons and the stylesheet picks one from the `.dark` class on `<html>`.
- **`useInView` starts `false` everywhere.** It used to start `true` wherever
  `IntersectionObserver` was missing — which is every server — and the server rendered the
  diagrams as visible while the browser rendered them hidden. React threw the tree away and
  rebuilt it; the browser console carried a hydration error.

---

## Theming

daisyUI 5 reads its theme from CSS custom properties, so the two themes are defined with
`@plugin 'daisyui/theme'` blocks in `src/styles/global.css`:

- `light` — the default
- `dark` — follows the OS preference

The `.dark` class is toggled on `<html>` by a small inline script in `index.html` that runs before
paint, so there is no flash of the wrong theme on load. The choice is stored in `localStorage` under
`theme`; if storage is blocked the script falls back to the OS preference.

---

## Accessibility

- Skip-to-content link, and the theme is applied before paint so it never flashes.
- Every diagram has descriptive `alt` text; the lightbox copies it onto the enlarged image.
- The live SVG is `aria-hidden`, and the architecture is also given in words underneath it.
- The lightbox is a native `<dialog>`, so it traps focus and closes on `Escape`.
- Diagrams are reachable by keyboard and animate when they scroll into view.
- `prefers-reduced-motion` disables smooth scrolling, all transitions, and the diagram trace.
- Text colours were tuned to clear WCAG AA (4.5:1) on every surface they appear on.

`npm run check:a11y` reports **0 violations** across both themes at desktop and mobile widths.

Lighthouse scores on the current build:

|         | Performance | Accessibility | Best Practices | SEO |
| :------ | ----------: | ------------: | -------------: | --: |
| Desktop |          98 |           100 |            100 | 100 |
| Mobile  |          99 |           100 |            100 | 100 |

---

## Performance

The initial page is **~250 KB** across 8 requests.

- The page is rendered into the HTML at build time, so the content paints from the document
  rather than after the bundle downloads.
- The live diagrams are inline SVG — about 10 KB, theme-aware and no extra request. The animated
  GIFs are only fetched when the lightbox opens, so the page never pays for a megabyte of GIF
  until someone asks to see one.
- daisyUI's component styles are excluded, which keeps ~40 KB of unused CSS out of the
  render-blocking stylesheet.
- React is split into its own chunk, so the vendor code caches independently of the app code.
- No icon library. The icons are inline SVG in `src/components/Icon.tsx`.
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

`vite.config.ts` takes the base path from the environment:

```sh
SITE=https://yamin-2001.github.io BASE=/portfolio/ npm run build
```

`SITE` is the origin and `BASE` is the path under it. To serve from the domain root instead
(a `<user>.github.io` repo, or a custom domain), build with `BASE=/`:

```sh
SITE=https://yamin-2001.github.io BASE=/ npm run build
```

To move the site, set both. Nothing else in the codebase hardcodes a path — files under `public/`
are referenced through `publicPath()` in `src/lib/paths.ts`, which joins them onto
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

> **The one-time step.** A repository has to have Pages enabled before a deployment can exist,
> and creating that first Pages site can only be done in the repository settings — the API
> cannot create one from nothing, so `actions/configure-pages` fails with "Get Pages site
> failed" until it exists. That step is therefore marked `continue-on-error`, so it never
> blocks the build; the deploy job is what reports whether Pages is really enabled, and it
> says so plainly when it is not.

**Checking a sub-path build locally.** `vite preview` always serves from the root, so it cannot
catch a path that is wrong under a sub-path. `scripts/serve_subpath.py` does:

```sh
npm run build
python3 scripts/serve_subpath.py 4400 /portfolio
```

It mounts `dist/` under `/portfolio` the way GitHub Pages does and checks that every path the
page references actually resolves. `--offline` runs the same check against the filesystem
without binding a socket.

### Other hosts

**Vercel / Netlify** — build command `npm run build`, output directory `dist`. Set `BASE` to
`/` unless the host serves the site from a sub-path.

**Cloudflare Pages** — same as Vercel: build command `npm run build`, output `dist`.

---

## Testing

Unit and component tests run on Vitest with Testing Library:

```sh
npm test
npm run test:watch
npm run test:coverage
```

`src/test/site.test.ts` covers the content — it asserts the published figures (2,675 problems
solved, the Codeforces peak rating) and that no stale fields are still in the data.

`src/test/components.test.tsx` covers the components — it checks that the competitive section shows
the peak rating and the problem count, that the LeetCode card and the current rating are gone, and
that the live diagram renders over its poster.

`src/test/diagrams.test.ts` covers the specs — every edge points at a real node, every node sits
inside the viewBox, no two nodes overlap, and the three featured projects are exactly the three the
page expects.

The browser-driven checks in `scripts/` cover what a unit test cannot: real layout, real
accessibility, real animation.

---

## Content to double-check

These are unverified and should be confirmed before the site goes live:

- The CV says "2,675 problems solved". The CV PDF still needs recompiling with LaTeX
  (`pdflatex CV.tex && pdflatex CV.tex`) — no LaTeX toolchain was available when the site was
  built. Until it is recompiled, `public/cv/CV.pdf` is the older build. The master source lives in
  the CV repository; rebuild it there and copy the result back into `public/cv/`.
- The Codeforces numbers are current as of the build: max rating 1626 (peak rank Expert).

Claims in the project cards that were checked against the code:

| Claim                                         | Checked                                 | Result                                  |
| :-------------------------------------------- | :-------------------------------------- | :-------------------------------------- |
| Testimonial: "269 backend tests"              | 271 `@Test` methods across 31 files     | Close; count depends on what is counted |
| Testimonial: "67 browser end-to-end tests"    | 67 `test()` calls in 6 Playwright specs | Matches                                 |
| CPLab: "41 integration tests"                 | 42 `test()` calls in one file           | Off by one                              |
| CPLab: "4 headless-Chrome end-to-end scripts" | 4 `e2e-*-check.mjs` scripts             | Matches                                 |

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

---

## License

MIT — see [LICENSE](LICENSE).

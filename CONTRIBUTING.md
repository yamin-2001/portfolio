# Contributing

Thanks for taking the time to contribute. This is a personal portfolio site, so
the scope is small — but the bar for the code is the same as for any other
project.

## Getting set up

```sh
npm install
npm run dev          # http://localhost:4321
```

Node 22.23.4 or newer is required.

## Before you open a pull request

```sh
npm run lint         # ESLint
npm run format:check # Prettier
npm run typecheck    # tsc, no emit
npm test              # Vitest
npm run build         # tsc -b && vite build
```

All five must pass. CI runs the same commands.

## Project layout

```text
src/
├── components/     # one React component per section
├── data/           # the content — site.ts and projects.ts
├── hooks/          # useTheme, useInView
├── lib/paths.ts    # publicPath() — base-aware asset URLs
├── styles/         # Tailwind v4 + daisyUI theme
├── test/           # Vitest setup and tests
├── App.tsx         # page composition
└── main.tsx        # entry point
```

## Adding a project

Everything about a project lives in one file: `src/data/projects.ts`. Append an
entry to the `projects` array and the card appears in the Projects section.

```ts
{
  slug: 'my-new-service',              // must match the poster filename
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
  diagram: {
    alt: 'Describe the diagram for screen readers.',
    caption: 'Short caption under the diagram.',
    spec: 'my-service',                 // a key in src/diagrams/specs.ts
  },
}
```

The `diagram` key is what makes a project _featured_. Without it the project
renders as a compact index entry and needs no image at all.

### Regenerating the posters

A featured project needs one image in `public/diagrams/`:
`my-new-service-poster.png`. It is not drawn by hand — it is a screenshot of the
live SVG, taken at 2× so it stays sharp on a wide screen. Serve the built site
and render it:

```sh
npm run build && npx vite preview --port 4321 &
node scripts/render_posters.mjs http://localhost:4321/ my-service
```

Because the poster is taken from the component rather than redrawn, the two
cannot drift. `npm run check:diagrams` then confirms the hand-over is invisible
and that the lightbox draws the same live SVG rather than a raster image.

### The reference GIFs have to survive a browser

`docs/diagrams` still holds a GIF for each of the three index-entry projects.
They are not shipped — they document those architectures — but two problems show
up only in the browser, and both look the same: a static poster.

**Frame delay.** Chromium and Firefox clamp a delay below 10 ms to zero, so
the animation never advances. The diagrams are written with a 60 ms delay.

**Partial frames.** The generator stores frame 0 as the full canvas and later
frames as small rectangles with their own local colour table. Chromium
composites a frame against the canvas using that frame's own palette, so the
rectangle appears as a black block. Every disposal method shows it — the
problem is the palette, not the disposal.

After regenerating one of those, run:

```sh
python3 scripts/fix_gif_delays.py
```

That re-encodes the GIF from its decoded frames so every frame carries the
whole picture.

### Generating a diagram

The reference diagrams are generated in the repositories that own them, so each
one lives with the code it describes. See `docs/README.md` in the relevant repo —
the pattern is:

```sh
pip install Pillow
python3 docs/generate_architecture.py    # writes docs/architecture.gif
```

## Other sections

| Section                                        | File                                                                             |
| :--------------------------------------------- | :------------------------------------------------------------------------------- |
| Hero, About, Experience, Education, Leadership | `src/data/site.ts` → `profile`, `about`, `experience`, `education`, `leadership` |
| Competitive Programming                        | `src/data/site.ts` → `competitive`                                               |
| Skills                                         | `src/data/site.ts` → `skillGroups`                                               |
| Contact links                                  | `src/data/site.ts` → `profile.links`                                             |
| Header navigation                              | `src/data/site.ts` → `nav`                                                       |

## Conventions

- TypeScript in strict mode. No `any`.
- Tailwind utilities and daisyUI components for styling; only genuinely
  shared primitives go in `src/styles/global.css`.
- Data lives in `src/data/`, not in components.
- Every asset path goes through `publicPath()` so the site works at the
  domain root and under a sub-path.

## Checks

| Command                      | What it does                                                    |
| :--------------------------- | :-------------------------------------------------------------- |
| `npm run check:links`        | Verify every link in the built site resolves                    |
| `npm run check:a11y`         | axe-core audit, both themes, desktop + mobile                   |
| `npm run check:interactions` | Drive the mobile menu, theme toggle and lightbox                |
| `npm run check:diagrams`     | Confirm every diagram draws live and enlarges as live SVG       |
| `npm run check:header`       | Check the header layout at 15 viewport widths                   |
| `npm run check:perf`         | Report page weight, request count and load timings              |
| `npm run check:lighthouse`   | Lighthouse audit (`check:lighthouse:mobile` for mobile)         |
| `npm run check:paths`        | Confirm every asset path works at the root and under a sub-path |

The browser checks need the site running — `npm run preview` in another
terminal, or point them elsewhere with `BASE=http://localhost:4322/`.

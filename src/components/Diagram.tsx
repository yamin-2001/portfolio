import { useInView } from '../hooks/useInView';
import { publicPath } from '../lib/paths';
import { ArchitectureDiagram } from '../diagrams/ArchitectureDiagram';
import { getSpec } from '../diagrams/specs';

type Props = {
  /** Slug used for the poster filename. */
  slug: string;
  /** Alt text describing the diagram for screen readers. */
  alt: string;
  /** Caption shown under the diagram. */
  caption: string;
  /** Title of the project the diagram belongs to. */
  title: string;
  /** The key of the diagram spec to render. */
  spec: string;
  /** Opens the diagram in the lightbox when clicked. */
  onOpen?: (spec: string, alt: string, caption: string) => void;
};

/**
 * An architecture diagram.
 *
 * Two things are layered here. The poster PNG is the first-paint image: it is
 * small, it is already in the HTML, and it means the figure never shows an
 * empty box. Once the figure scrolls into view, a live SVG is drawn over it —
 * theme-aware, scalable, and animated with the request flow running through
 * it.
 *
 * The two are locked to the same box by the spec's own aspect ratio, so the
 * SVG never letterboxes against the poster underneath it and the hand-over
 * cannot be seen.
 *
 * The SVG is aria-hidden because the poster carries the alt text; a screen
 * reader should hear the diagram once, not twice. The text underneath spells
 * the same thing out for anyone who cannot see the picture at all.
 */
export function Diagram({ slug, alt, caption, title, spec: specId, onOpen }: Props) {
  const { ref, inView } = useInView<HTMLButtonElement>();

  const poster = publicPath(`diagrams/${slug}-poster.png`);
  const spec = getSpec(specId);

  return (
    <figure className="mt-6">
      <button
        ref={ref}
        type="button"
        data-diagram={specId}
        data-diagram-alt={alt}
        data-diagram-caption={`${title} — ${caption}`}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[2px] border border-line"
        style={spec ? { aspectRatio: `${spec.width} / ${spec.height}` } : undefined}
        onClick={() => onOpen?.(specId, alt, `${title} — ${caption}`)}
        aria-label={`Enlarge the ${title} architecture diagram`}
      >
        {/* The poster is first in the DOM so it is the first image a screen
            reader reaches, and so it paints before anything else loads. */}
        <img
          src={poster}
          alt={alt}
          width={spec?.width ?? 1280}
          height={spec?.height ?? 830}
          loading="lazy"
          decoding="async"
          data-poster={poster}
          className="block h-full w-full"
        />

        {/* The live diagram, drawn over the poster once it is in view. */}
        {spec && (
          <div
            className="diagram-panel absolute inset-0 transition-opacity duration-300"
            data-live-diagram={spec.id}
            aria-hidden="true"
            style={{ opacity: inView ? 1 : 0 }}
          >
            <ArchitectureDiagram spec={spec} animate={inView} />
          </div>
        )}

        <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 bg-black/70 px-2 py-1 font-mono text-[10px] tracking-[0.08em] text-white uppercase opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          Enlarge
        </span>
      </button>

      <figcaption className="mt-2.5 text-xs leading-relaxed text-faint">{caption}</figcaption>

      {/* The same architecture, in words. */}
      {spec && (
        <details className="mt-3 group/details">
          <summary className="cursor-pointer list-none font-mono text-[10px] tracking-[0.1em] text-faint uppercase transition-colors hover:text-base-content">
            <span className="group-open/details:hidden">Diagram as text</span>
            <span className="hidden group-open/details:inline">Hide diagram text</span>
          </summary>

          <div className="mt-3 border-t hairline pt-3">
            <p className="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">Nodes</p>
            <ul className="mt-2 space-y-1">
              {spec.nodes.map((node) => (
                <li key={node.id} className="text-xs leading-relaxed text-muted">
                  <span className="text-base-content">{node.label}</span>
                  {node.sub && <span className="text-faint"> — {node.sub}</span>}
                </li>
              ))}
            </ul>

            <p className="mt-4 font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Connections
            </p>
            <ul className="mt-2 space-y-1">
              {spec.edges.map((edge) => {
                const from = spec.nodes.find((n) => n.id === edge.from);
                const to = spec.nodes.find((n) => n.id === edge.to);
                return (
                  <li
                    key={`${edge.from}-${edge.to}`}
                    className="text-xs leading-relaxed text-muted"
                  >
                    <span className="text-base-content">{from?.label}</span>
                    <span className="text-faint"> → </span>
                    <span className="text-base-content">{to?.label}</span>
                    {edge.label && <span className="text-faint"> ({edge.label})</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        </details>
      )}
    </figure>
  );
}

import { useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { ArchitectureDiagram } from '../diagrams/ArchitectureDiagram';
import { getSpec } from '../diagrams/specs';

export type LightboxContent = {
  /** The key of the diagram spec to draw. */
  spec: string;
  alt: string;
  caption: string;
};

type Props = {
  content: LightboxContent | null;
  onClose: () => void;
};

/**
 * A native <dialog> used to enlarge an architecture diagram.
 *
 * <dialog> traps focus and closes on Escape for free, which is why it is used
 * instead of a hand-rolled overlay.
 *
 * The enlarged diagram is the same live SVG as the inline one, not a raster
 * image of it. A GIF or a PNG has a fixed number of pixels, so enlarging it
 * past that number blurs the text and the connector edges — which is exactly
 * what an enlarged diagram is for. The SVG has no such limit: it is as sharp
 * at any zoom as the display can show, it follows the theme, and the request
 * flow keeps animating while it is enlarged.
 *
 * The width is what makes the whole picture fit. It is the smallest of three
 * limits — the window's width, a sensible maximum, and the height the window
 * can spare once the caption and the margins are taken out, converted to a
 * width at the diagram's own aspect ratio. Whichever binds, the panel is
 * exactly the diagram's shape and the SVG fills it, so a tall diagram shrinks
 * to fit instead of being cut off at the bottom.
 */
export function DiagramLightbox({ content, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (content && !dlg.open) dlg.showModal();
    if (!content && dlg.open) dlg.close();
  }, [content]);

  const spec = content ? getSpec(content.spec) : undefined;
  const ratio = spec ? spec.width / spec.height : 1;
  const width = `min(96vw, 1400px, (100dvh - 6rem) * ${ratio})`;

  return (
    <dialog
      ref={ref}
      id="diagram-lightbox"
      className="m-auto max-h-[calc(100dvh-1.5rem)] max-w-none rounded-xl border border-line bg-base-100 p-0 shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      style={{ width }}
      aria-label="Architecture diagram"
      onClose={onClose}
    >
      <div className="relative">
        {content && spec && (
          <div
            className="diagram-panel w-full"
            style={{ aspectRatio: `${spec.width} / ${spec.height}` }}
            data-lightbox-diagram={spec.id}
            role="img"
            aria-label={content.alt}
          >
            <ArchitectureDiagram spec={spec} animate />
          </div>
        )}
        <button
          type="button"
          id="lightbox-close"
          onClick={onClose}
          className="absolute top-3 right-3 grid h-10 w-10 place-items-center rounded-lg bg-black/60 text-white transition-colors hover:bg-black/80"
          aria-label="Close diagram"
        >
          <Icon name="close" className="h-5 w-5" />
        </button>
      </div>
      <p id="lightbox-caption" className="border-t border-line px-4 py-3 text-sm text-muted">
        {content?.caption}
      </p>
    </dialog>
  );
}

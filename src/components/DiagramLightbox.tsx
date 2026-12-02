import { useEffect, useRef } from 'react';
import { Icon } from './Icon';

export type LightboxContent = {
  src: string;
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
 */
export function DiagramLightbox({ content, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (content && !dlg.open) dlg.showModal();
    if (!content && dlg.open) dlg.close();
  }, [content]);

  return (
    <dialog
      ref={ref}
      id="diagram-lightbox"
      className="m-auto w-[min(96vw,1100px)] max-w-none rounded-xl border border-line bg-base-100 p-0 shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      aria-label="Architecture diagram"
      onClose={onClose}
    >
      <div className="relative">
        {content && (
          <img
            id="lightbox-img"
            src={content.src}
            alt={content.alt}
            className="w-full rounded-xl"
          />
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

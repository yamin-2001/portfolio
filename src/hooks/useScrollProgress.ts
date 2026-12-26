import { useEffect, useState } from 'react';

/**
 * How far through the document the reader has scrolled, 0 to 1.
 *
 * The header draws a hairline that fills with this, so the reader can see how
 * much of the page is left. It is written to a CSS custom property rather
 * than to a width: changing `width` forces layout on every scroll frame, while
 * `--scroll-progress` only ever feeds a `transform`, which the compositor
 * handles on its own.
 *
 * The initial value is 0, which is what the server renders too — a reader who
 * has not scrolled is at the top, and a page restored halfway down corrects
 * itself on the first scroll frame.
 */
export function useScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };

    const onScroll = () => {
      // Coalesce to one measurement per frame. A wheel or touch scroll fires
      // far more often than the display can paint.
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return progress;
}

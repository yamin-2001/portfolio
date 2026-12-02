import { useEffect, useRef, useState } from 'react';

/**
 * Track whether an element is in the viewport.
 *
 * Used to defer drawing the animated architecture diagrams until the visitor
 * actually scrolls to them, so the initial page weight stays low.
 *
 * The initial value is always `false`, on the server as much as in the
 * browser. The page is server-rendered, so the first client render has to
 * match the markup the server produced exactly — starting out as `true`
 * wherever `IntersectionObserver` is missing would make the server render
 * the diagram as visible and the browser render it as hidden, and React
 * would throw the tree away and rebuild it.
 */
export function useInView<T extends Element>(options?: IntersectionObserverInit) {
  const ref = useRef<T | null>(null);

  const [inView, setInView] = useState(false);

  // The options are destructured into primitives, because an inline object
  // literal would otherwise be a new dependency on every render and would
  // tear down and rebuild the observer each time.
  const { rootMargin, threshold, root } = options ?? {};

  useEffect(() => {
    const el = ref.current;

    // Browsers without IntersectionObserver get the content straight away
    // rather than never. The update is deferred to a microtask so it does
    // not happen synchronously inside the effect body.
    if (typeof IntersectionObserver === 'undefined') {
      queueMicrotask(() => setInView(true));
      return;
    }

    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: rootMargin ?? '200px 0px', threshold: threshold ?? 0, root: root ?? null },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, threshold, root]);

  return { ref, inView };
}

import { useEffect, useState } from 'react';

/**
 * Track which section is currently in view.
 *
 * The header marks the active navigation item with an underline. The section
 * whose top edge is closest to the top of the viewport wins, which is more
 * stable than "the last one that intersected" when sections are taller than
 * the viewport.
 */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Of everything on screen, take the one nearest the top.
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActive(visible[0]!.target.id);
        }
      },
      {
        // A band across the top third of the viewport: a section becomes
        // active when it reaches it, and stops when it leaves.
        rootMargin: '-72px 0px -66% 0px',
        threshold: 0,
      },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [ids]);

  return active;
}

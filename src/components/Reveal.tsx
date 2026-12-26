import type { ReactNode } from 'react';
import { useInView } from '../hooks/useInView';

type Props = {
  children: ReactNode;
  /** Extra classes on the wrapper — a grid, spacing, and so on. */
  className?: string;
  /** Milliseconds to wait before this element starts moving. */
  delay?: number;
};

/**
 * Fades its children up into place the first time they reach the viewport.
 *
 * `useInView` always starts out `false`, on the server as much as in the
 * browser, so the server renders the element in its hidden state and the
 * browser hydrates into exactly the same markup.
 *
 * The hidden state itself lives in CSS rather than in an inline style, for two
 * reasons: the stylesheet can scope it to `.js`, so a page whose bundle never
 * arrives still shows everything, and `prefers-reduced-motion` can switch it
 * off without any JavaScript running at all.
 */
export function Reveal({ children, className = '', delay = 0 }: Props) {
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: '0px 0px -12% 0px' });

  return (
    <div
      ref={ref}
      data-reveal={inView ? 'in' : 'out'}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal ${className}`}
    >
      {children}
    </div>
  );
}

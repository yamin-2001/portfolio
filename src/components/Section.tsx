import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

type Props = {
  /** The section id — the header navigation links to it. */
  id: string;
  /** Two-digit section number, shown in the rail. */
  number: string;
  /** Short uppercase label, shown in the rail. */
  label: string;
  /**
   * An optional visible heading. Most sections drop it — the rail label is
   * enough — and the absence of seven identical eyebrow-plus-heading pairs
   * is what keeps the page from reading as a template.
   *
   * The heading is always rendered as an <h2>, either visibly or visually
   * hidden, so that the sub-headings inside a section can be <h3> without
   * skipping a level.
   */
  title?: string;
  /**
   * Set when the section supplies its own heading in its content, in which
   * case this shell does not render one at all.
   */
  hasOwnHeading?: boolean;
  /** Vertical rhythm. Each section gets a different one on purpose. */
  className?: string;
  children: ReactNode;
};

/**
 * The shell every section sits in.
 *
 * A section is a hairline rule with a number and a label in the margin, and
 * its content beside it. The label sticks while the section scrolls past.
 */
export function Section({
  id,
  number,
  label,
  title,
  hasOwnHeading = false,
  className = '',
  children,
}: Props) {
  return (
    <section id={id} className={`scroll-mt-24 ${className}`}>
      <div className="grid-shell border-t hairline pt-10">
        <div className="rail">
          <Reveal className="rail-label">
            <p className="rail-number">{number}</p>
            <p className="mt-1.5 eyebrow">{label}</p>
            {/* Every section has an <h2> so the sub-headings inside it can
                be <h3>. When the heading is not shown it is hidden from
                sight but not from a screen reader, which still announces
                the section it is in. */}
            {!hasOwnHeading &&
              (title ? (
                <h2 className="mt-3 font-display text-h2 leading-[1.1] font-normal tracking-[-0.015em]">
                  {title}
                </h2>
              ) : (
                <h2 className="sr-only">{label}</h2>
              ))}
          </Reveal>

          {/* The content is the second column of the rail, and it is itself a
              12-column grid — so a child can span columns of the page
              shell rather than being trapped in one full-width cell.

              The column gap has to stay small: twelve columns of gaps are
              added up, and a wide gap would push the grid past the
              viewport on a narrow screen.

              The reveal wraps the grid rather than each child, so a section
              arrives as one piece. The rail label above is revealed
              separately, a beat earlier, which is what makes the two read as
              number-then-content rather than as one block. */}
          <Reveal className="grid grid-cols-12 gap-x-3 gap-y-8 lg:gap-x-8" delay={90}>
            {children}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

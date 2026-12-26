import { endorsements } from '../data/site';
import { Reveal } from './Reveal';

/**
 * One featured quote, set large.
 *
 * Not a marquee. The site's grammar is rules and type, and a wall of scrolling
 * cards is the loudest thing that could be put in the middle of it — a single
 * pull-quote is the editorial version of the same idea.
 *
 * It deliberately does not use the `Section` shell. A quote is not a numbered
 * chapter of the document, so it gets no rail number and no navigation entry;
 * giving it one would have meant renumbering Skills and Contact, and the rail
 * would then have had a gap in it for as long as this array stayed empty.
 *
 * Renders nothing while `endorsements` is empty. A section that says nothing is
 * better than one carrying a placeholder, because a placeholder on a portfolio
 * reads as an endorsement that someone actually gave.
 */
export function Endorsements() {
  const [first] = endorsements;
  if (!first) return null;

  return (
    <section aria-label="Endorsement" className="pb-20">
      <div className="grid-shell border-t hairline pt-10">
        <Reveal className="col-span-12 lg:col-span-9">
          <p className="eyebrow">Endorsement</p>

          <figure className="mt-6">
            <blockquote className="font-display text-[clamp(1.5rem,1.1rem+1.8vw,2.25rem)] leading-[1.25] font-normal tracking-[-0.02em] text-pretty">
              {first.quote}
            </blockquote>

            <figcaption className="mt-6 border-t hairline pt-4">
              <p className="text-sm font-medium leading-snug">{first.name}</p>
              <p className="mt-1 font-mono text-[11px] tracking-[0.08em] text-faint uppercase">
                {[first.role, first.org].filter(Boolean).join(' · ')}
              </p>
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}

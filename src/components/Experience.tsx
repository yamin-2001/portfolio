import { Section } from './Section';
import { experience } from '../data/site';

export function Experience() {
  return (
    <Section id="experience" number="02" label="Experience" className="pb-24">
      {/* The timeline is defined by a vertical rule, not by boxes. Each entry
          hangs off the rule: the period in the gutter, the detail beside it. */}
      <ol className="relative col-span-12 border-l hairline pl-8 sm:pl-12">
        {experience.map((job) => (
          <li key={job.role} className="relative pb-10 last:pb-0">
            {/* The marker on the rule. */}
            <span
              aria-hidden="true"
              className="absolute top-1.5 -left-[4.5px] h-2 w-2 rounded-full bg-ink sm:-left-[1.65rem]"
            />

            <div className="grid gap-x-8 lg:grid-cols-[7.5rem_minmax(0,1fr)]">
              <p className="font-mono text-[11px] leading-relaxed text-faint lg:pt-1">
                {job.period}
              </p>

              <div>
                <h3 className="font-display text-h3 leading-snug font-normal tracking-[-0.01em]">
                  {job.role}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {job.org} · {job.location}
                </p>

                <ul className="mt-5 space-y-3">
                  {job.points.map((point) => (
                    <li key={point} className="flex gap-3.5 text-sm leading-relaxed text-muted">
                      <span className="mt-[0.55rem] h-px w-3 shrink-0 bg-ink" aria-hidden="true" />
                      <span className="text-pretty">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

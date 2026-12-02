import { Section } from './Section';
import { about, education, leadership } from '../data/site';

export function About() {
  return (
    <Section id="about" number="01" label="About" className="pb-20">
      {/* The prose. The first paragraph is the lead — full contrast, larger —
          and the rest sit below it in the muted tone. */}
      <div className="col-span-12 lg:col-span-8">
        <div className="measure">
          <p className="text-lead leading-relaxed text-pretty">{about[0]}</p>

          {about.slice(1).map((para) => (
            <p key={para} className="mt-5 leading-relaxed text-muted text-pretty">
              {para}
            </p>
          ))}
        </div>

        {/* Education and leadership, hanging below the prose as hairline
            rows rather than as two more boxes. */}
        <div className="mt-12 grid gap-10 border-t hairline pt-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <h3 className="eyebrow">Education</h3>
            <dl className="mt-5 divide-y divide-line">
              {education.map((e) => (
                <div key={e.degree} className="py-4 first:pt-0">
                  <dt className="text-sm font-medium leading-snug">{e.degree}</dt>
                  <dd className="mt-1 text-sm leading-snug text-muted">{e.org}</dd>
                  <dd className="mt-1.5 font-mono text-[11px] text-faint">
                    {e.period} · {e.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h3 className="eyebrow">Leadership</h3>
            <dl className="mt-5 divide-y divide-line">
              {leadership.map((l) => (
                <div key={l.role} className="py-4 first:pt-0">
                  <dt className="text-sm font-medium leading-snug">{l.role}</dt>
                  <dd className="mt-1 text-sm leading-snug text-muted">{l.org}</dd>
                  <dd className="mt-1.5 font-mono text-[11px] text-faint">{l.period}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Section>
  );
}

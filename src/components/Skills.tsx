import { Section } from './Section';
import { skillGroups } from '../data/site';

export function Skills() {
  return (
    <Section id="skills" number="05" label="Skills" className="pb-20">
      {/* Each group hangs a mono label in the gutter and runs the items as a
          paragraph. No chips — a chip grid is the single loudest tell of a
          generated page. */}
      <dl className="col-span-12 divide-y hairline border-t hairline">
        {skillGroups.map((group) => (
          <div
            key={group.group}
            className="grid gap-x-8 gap-y-2 py-5 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-y-0"
          >
            <dt className="font-mono text-[11px] tracking-[0.12em] text-faint uppercase lg:pt-1">
              {group.group}
            </dt>
            <dd className="text-[0.9375rem] leading-relaxed text-muted">
              {group.items.map((item, i) => (
                <span key={item}>
                  {i > 0 && <span className="text-faint">, </span>}
                  <span className="text-pretty">{item}</span>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

import { Section } from './Section';
import { competitive } from '../data/site';

const cf = competitive.codeforces;

export function Competitive() {
  return (
    <Section id="competitive" number="04" label="Competitive" className="pb-20">
      {/* The scoreboard: four figures across, separated by rules, with no
          boxes around them. */}
      <dl className="col-span-12 grid grid-cols-2 border-t hairline lg:grid-cols-4">
        <div className="border-b hairline py-6 pr-6 lg:border-b-0 lg:border-r lg:pr-8">
          <dt className="eyebrow">Max rating</dt>
          <dd className="mt-3 font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] leading-none font-normal tabular-nums tracking-[-0.02em]">
            {cf.maxRating}
          </dd>
          <dd className="mt-2 text-sm text-muted">{cf.peakRank} peak</dd>
        </div>

        <div className="border-b hairline py-6 lg:border-b-0 lg:border-r lg:px-8">
          <dt className="eyebrow">Problems solved</dt>
          <dd className="mt-3 font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] leading-none font-normal tabular-nums tracking-[-0.02em]">
            {cf.problemsSolved.toLocaleString('en-US')}
          </dd>
          <dd className="mt-2 text-sm text-muted">across all platforms</dd>
        </div>

        <div className="border-r hairline py-6 pr-6 lg:px-8">
          <dt className="eyebrow">Handle</dt>
          <dd className="mt-3 font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] leading-none font-normal tracking-[-0.02em]">
            {cf.handle}
          </dd>
          <dd className="mt-2 text-sm text-muted">
            <a
              href={cf.href}
              target="_blank"
              rel="me noopener noreferrer"
              className="link-underline"
            >
              Codeforces profile
            </a>
          </dd>
        </div>

        <div className="py-6 lg:pl-8">
          <dt className="eyebrow">Platforms</dt>
          <dd className="mt-3 font-mono text-sm leading-relaxed text-muted">
            {cf.platforms.join(' · ')}
          </dd>
          <dd className="mt-2 text-sm text-muted">{cf.problemsSolvedNote}</dd>
        </div>
      </dl>

      {/* The contest results, as a table — because that is what they are. */}
      <div className="col-span-12 mt-14">
        <h3 className="font-display text-h3 font-normal tracking-[-0.01em]">Contest results</h3>

        <table className="mt-6 w-full border-collapse text-left">
          <caption className="sr-only">Team contest results, most recent first</caption>
          <thead>
            <tr className="border-b hairline-strong">
              <th scope="col" className="eyebrow pb-2 font-normal">
                Contest
              </th>
              <th scope="col" className="eyebrow pb-2 text-right font-normal">
                Result
              </th>
            </tr>
          </thead>
          <tbody>
            {competitive.contests.map((c) => (
              <tr key={c.name} className="border-b hairline">
                <th scope="row" className="py-3.5 pr-4 text-sm font-normal leading-snug">
                  {c.name}
                </th>
                <td className="py-3.5 text-right font-mono text-[11px] whitespace-nowrap text-muted">
                  {c.result}
                  {c.detail && <span className="text-faint"> {c.detail}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

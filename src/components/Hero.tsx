import { Icon } from './Icon';
import { profile } from '../data/site';
import { socialIcon } from '../lib/socialIcons';

export function Hero() {
  return (
    <section id="top" className="pt-10 pb-24 sm:pt-16">
      <div className="grid-shell">
        {/* The name and the positioning, on the left. */}
        <div className="col-span-12 lg:col-span-8">
          <p className="eyebrow">Portfolio</p>

          <h1 className="mt-5 font-display text-display leading-[0.95] font-normal tracking-[-0.03em]">
            {/* Each line rises out of its own mask, one after the other. The
                lines are separate elements rather than a <br /> so that the
                mask has something to clip. */}
            <span className="hero-line">
              <span>Md. Ashabul</span>
            </span>
            <span className="hero-line">
              <span>Yamin</span>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lead leading-relaxed text-muted">
            Backend and distributed systems engineer. I build event-driven services that hold up
            under failure — idempotent consumers, saga compensation, and the security boundaries
            between them.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href={profile.resume} download className="action action-primary">
              <Icon name="download" className="h-4 w-4" />
              {profile.resumeLabel}
            </a>

            <a href={`mailto:${profile.email}`} className="action action-ghost">
              <Icon name="mail" className="h-4 w-4" />
              Email
            </a>
          </div>
        </div>

        {/* The "now" card, in the margin. */}
        <aside className="col-span-12 lg:col-span-4 lg:col-start-9">
          <div className="border-t hairline pt-4">
            <p className="eyebrow">Now</p>
            <dl className="mt-4 space-y-3.5">
              <div>
                <dt className="text-meta text-faint">Role</dt>
                <dd className="mt-0.5 text-sm leading-snug">Software Engineering Trainee</dd>
              </div>
              <div>
                <dt className="text-meta text-faint">Organisation</dt>
                <dd className="mt-0.5 text-sm leading-snug">Brain Station 23 PLC</dd>
              </div>
              <div>
                <dt className="text-meta text-faint">Based in</dt>
                <dd className="mt-0.5 text-sm leading-snug">{profile.location}</dd>
              </div>
              <div>
                <dt className="text-meta text-faint">Codeforces</dt>
                <dd className="mt-0.5 text-sm leading-snug">
                  <span className="font-mono tabular-nums">1626</span>{' '}
                  <span className="text-muted">peak, Expert</span>
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        {/* The social links, as a hairline-divided strip rather than a
            wrapped list of pills. */}
        <div className="col-span-12 mt-14">
          <ul className="grid grid-cols-2 border-t hairline sm:grid-cols-4">
            {profile.links.map((link) => (
              <li key={link.label} className="border-b hairline sm:border-b-0 sm:border-r">
                <a
                  href={link.href}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="group flex items-center gap-2.5 px-0 py-4 sm:px-4 sm:last:border-r-0"
                >
                  <Icon name={socialIcon[link.label]} className="h-4 w-4 shrink-0 text-muted" />
                  <span className="text-sm">{link.label}</span>
                  <span className="ml-auto hidden font-mono text-[11px] text-faint lg:inline">
                    {link.handle}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

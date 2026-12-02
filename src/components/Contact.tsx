import { Icon } from './Icon';
import { Section } from './Section';
import { profile } from '../data/site';
import { socialIcon } from '../lib/socialIcons';

export function Contact() {
  return (
    <Section id="contact" number="06" label="Contact" hasOwnHeading className="pb-28">
      {/* The closing statement. The email is the call to action — it is set
          large and underlined rather than wrapped in a button. */}
      <div className="col-span-12 lg:col-span-8">
        <h2 className="font-display text-[clamp(2rem,1.4rem+2.6vw,3.5rem)] leading-[1.08] font-normal tracking-[-0.025em]">
          I am looking for a backend or distributed-systems role.
        </h2>

        <p className="measure mt-6 leading-relaxed text-muted">
          Open to internships and full-time work. The fastest way to reach me is email — I read
          every message, and I usually reply within a day.
        </p>

        <a
          href={`mailto:${profile.email}`}
          className="link-underline mt-8 inline-block font-display text-[clamp(1.25rem,1rem+1vw,1.75rem)] tracking-[-0.01em]"
        >
          {profile.email}
        </a>

        <p className="mt-6 font-mono text-[11px] text-faint">
          {profile.location} · {profile.phone}
        </p>
      </div>

      {/* The other ways to reach me, as a 2×2 hairline grid. */}
      <div className="col-span-12 lg:col-span-4">
        <p className="eyebrow">Elsewhere</p>
        <ul className="mt-4 grid grid-cols-2 border-t hairline border-l hairline">
          {profile.links.map((link) => (
            <li key={link.label} className="border-r hairline border-b hairline">
              <a
                href={link.href}
                target="_blank"
                rel="me noopener noreferrer"
                className="group flex min-h-16 flex-col justify-center gap-1.5 p-4"
              >
                <span className="flex items-center gap-2 text-sm">
                  <Icon name={socialIcon[link.label]} className="h-4 w-4 text-muted" />
                  {link.label}
                </span>
                <span className="font-mono text-[11px] text-faint">{link.handle}</span>
              </a>
            </li>
          ))}
          <li className="col-span-2 border-r hairline border-b hairline">
            <a
              href={profile.resume}
              download
              className="group flex min-h-16 flex-col justify-center gap-1.5 p-4"
            >
              <span className="flex items-center gap-2 text-sm">
                <Icon name="download" className="h-4 w-4 text-muted" />
                Download CV
              </span>
              <span className="font-mono text-[11px] text-faint">PDF</span>
            </a>
          </li>
        </ul>
      </div>
    </Section>
  );
}

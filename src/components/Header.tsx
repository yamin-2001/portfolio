import { useEffect, useMemo, useState } from 'react';
import { Icon } from './Icon';
import { nav, profile } from '../data/site';
import { useActiveSection } from '../hooks/useActiveSection';

type Props = {
  onToggleTheme: () => void;
};

/**
 * The sticky site header: brand, section navigation, CV link and the theme
 * toggle. On narrow screens the navigation collapses into a menu.
 */
export function Header({ onToggleTheme }: Props) {
  const [open, setOpen] = useState(false);

  const ids = useMemo(() => nav.map((item) => item.href.slice(1)), []);
  const active = useActiveSection(ids);

  // Close the menu once the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-base-200/85 backdrop-blur-md supports-[backdrop-filter]:bg-base-200/75">
      <div className="grid-shell flex h-16 items-center justify-between gap-4">
        <a href="#top" className="group flex shrink-0 items-center gap-2.5">
          <span className="font-display text-lg leading-none font-medium tracking-[-0.02em]">
            AY
          </span>
          <span className="hidden text-sm font-medium tracking-tight whitespace-nowrap lg:block">
            {profile.name}
          </span>
        </a>

        <nav aria-label="Sections" className="hidden items-center md:flex">
          {nav.map((item) => {
            const id = item.href.slice(1);
            const isActive = active === id;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'true' : undefined}
                className={`relative px-3 py-2 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors ${
                  isActive ? 'text-base-content' : 'text-faint hover:text-base-content'
                }`}
              >
                {item.short ?? item.label}
                {isActive && (
                  <span aria-hidden="true" className="absolute inset-x-3 bottom-0.5 h-px bg-ink" />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={profile.resume}
            download
            className="action action-ghost hidden !px-3 !py-1.5 !text-xs md:inline-flex"
          >
            <Icon name="download" className="h-3.5 w-3.5" />
            CV
          </a>

          <button
            type="button"
            id="theme-toggle"
            onClick={onToggleTheme}
            className="grid h-8 w-8 place-items-center rounded-[2px] border border-line-strong transition-colors hover:border-base-content"
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            {/* Both icons are rendered; the stylesheet shows the one that
                matches the current theme. The server cannot know the
                reader's stored preference, so it emits the same markup the
                browser will hydrate. */}
            <Icon name="sun" className="theme-icon-sun h-4 w-4" />
            <Icon name="moon" className="theme-icon-moon h-4 w-4" />
          </button>

          <button
            type="button"
            id="menu-toggle"
            onClick={() => setOpen((o) => !o)}
            className="grid h-8 w-8 place-items-center rounded-[2px] border border-line-strong transition-colors hover:border-base-content md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <Icon name="menu" className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Sections" className="border-t border-line md:hidden">
          <ul className="grid-shell flex flex-col py-2">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="block py-2.5 font-mono text-[11px] tracking-[0.08em] text-muted uppercase"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={profile.resume}
                download
                className="flex items-center gap-2 py-2.5 font-mono text-[11px] tracking-[0.08em] text-muted uppercase"
              >
                <Icon name="download" className="h-3.5 w-3.5" />
                Download CV
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

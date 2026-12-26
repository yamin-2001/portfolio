import { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Competitive } from './components/Competitive';
import { Skills } from './components/Skills';
import { Endorsements } from './components/Endorsements';
import { Contact } from './components/Contact';
import { DiagramLightbox, type LightboxContent } from './components/DiagramLightbox';
import { useTheme } from './hooks/useTheme';
import { profile } from './data/site';

export default function App() {
  const { toggle } = useTheme();
  const [lightbox, setLightbox] = useState<LightboxContent | null>(null);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[2px] focus:bg-base-100 focus:px-4 focus:py-2 focus:text-sm focus:shadow-lg"
      >
        Skip to content
      </a>

      <Header onToggleTheme={toggle} />

      <main id="main">
        <Hero />
        <About />
        <Experience />
        <Projects onOpenDiagram={setLightbox} />
        <Competitive />
        <Skills />
        <Endorsements />
        <Contact />
      </main>

      <footer className="border-t hairline py-10">
        <div className="grid-shell flex flex-col items-start justify-between gap-3 text-[11px] text-faint sm:flex-row sm:items-center">
          <p className="font-mono">
            {profile.name} · {profile.location}
          </p>
          <p className="font-mono">Built with React, Vite and Tailwind CSS</p>
        </div>
      </footer>

      <DiagramLightbox content={lightbox} onClose={() => setLightbox(null)} />
    </>
  );
}

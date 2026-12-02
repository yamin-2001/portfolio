import { ProjectFeature } from './ProjectFeature';
import { ProjectIndexEntry } from './ProjectIndexEntry';
import { Section } from './Section';
import type { LightboxContent } from './DiagramLightbox';
import { featuredProjects, otherProjects } from '../data/projects';

type Props = {
  onOpenDiagram: (content: LightboxContent) => void;
};

export function Projects({ onOpenDiagram }: Props) {
  return (
    <Section id="projects" number="03" label="Projects" className="pb-28">
      <p className="col-span-12 measure leading-relaxed text-muted">
        Two of these are drawn out in full — the architecture is taken from the source, and the
        diagram animates the request flow. The rest are listed underneath.
      </p>

      {/* The featured pair. */}
      <div className="col-span-12 mt-12">
        {featuredProjects.map((project, i) => (
          <ProjectFeature
            key={project.slug}
            project={project}
            flip={i % 2 === 1}
            onOpenDiagram={onOpenDiagram}
          />
        ))}
      </div>

      {/* The index. */}
      <div className="col-span-12 mt-14 border-t hairline pt-2">
        <p className="eyebrow">Also</p>
        <div className="mt-6 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {otherProjects.map((project) => (
            <ProjectIndexEntry key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </Section>
  );
}

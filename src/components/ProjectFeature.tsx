import { Diagram } from './Diagram';
import { Icon } from './Icon';
import type { LightboxContent } from './DiagramLightbox';
import type { Project } from '../data/projects';

type Props = {
  project: Project;
  /** Which side the prose sits on. The two features alternate. */
  flip: boolean;
  onOpenDiagram: (content: LightboxContent) => void;
};

/**
 * A featured project.
 *
 * The diagram spans seven columns and the prose five, and the two features
 * alternate sides so the page reads as a zig-zag rather than two identical
 * rows. There is no card around it — a hairline rule above is enough.
 *
 * The diagram is a live SVG, so its resolution does not depend on the width it
 * is given: at seven columns it is a preview of itself, drawn from the same
 * vectors that the lightbox draws at full size. The type is set in the diagram's
 * own units, so it stays crisp at any panel width.
 */
export function ProjectFeature({ project, flip, onOpenDiagram }: Props) {
  const prose = (
    <div className="lg:col-span-5">
      <p className="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
        {project.kind ?? project.accent}
      </p>

      <h3 className="mt-3 font-display text-h3 leading-[1.15] font-normal tracking-[-0.015em]">
        {project.title}
      </h3>

      <p className="mt-3 leading-relaxed text-muted text-pretty">{project.summary}</p>

      <ul className="mt-6 space-y-3.5">
        {project.highlights.map((point) => (
          <li key={point} className="flex gap-3.5 text-sm leading-relaxed text-muted">
            <span
              className={`mt-[0.55rem] h-px w-3 shrink-0 accent-${project.accent} bg-accent`}
              aria-hidden="true"
            />
            <span className="text-pretty">{point}</span>
          </li>
        ))}
      </ul>

      {/* The tech stack, as a running line rather than a row of chips. */}
      <p className="mt-6 font-mono text-[11px] leading-relaxed text-faint">
        {project.tech.join(' · ')}
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-5">
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline inline-flex items-center gap-1.5 text-sm"
        >
          <Icon name="github" className="h-4 w-4" />
          Source
          <Icon name="external" className="h-3 w-3 text-faint" />
        </a>

        {project.demo && (
          <a
            href={project.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline inline-flex items-center gap-1.5 text-sm"
          >
            <Icon name="external" className="h-4 w-4" />
            Live demo
          </a>
        )}
      </div>
    </div>
  );

  const diagram = (
    <div className="lg:col-span-7">
      {project.diagram && (
        <Diagram
          slug={project.slug}
          alt={project.diagram.alt}
          caption={project.diagram.caption}
          title={project.title}
          spec={project.diagram.spec}
          onOpen={(spec, alt, caption) => onOpenDiagram({ spec, alt, caption })}
        />
      )}
    </div>
  );

  return (
    <article className="border-t hairline py-14 first:border-t-0 first:pt-0">
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        {flip ? (
          <>
            {diagram}
            {prose}
          </>
        ) : (
          <>
            {prose}
            {diagram}
          </>
        )}
      </div>
    </article>
  );
}

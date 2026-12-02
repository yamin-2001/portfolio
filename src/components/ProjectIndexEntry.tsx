import { Icon } from './Icon';
import type { Project } from '../data/projects';

type Props = {
  project: Project;
};

/**
 * A project listed in the index below the featured ones.
 *
 * The cells are divided by hairlines rather than each having a border of its
 * own — the point is a table of contents, not a set of boxes.
 */
export function ProjectIndexEntry({ project }: Props) {
  return (
    <article className="flex flex-col py-6">
      <p className="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">{project.kind}</p>

      <h3 className="mt-2.5 font-display text-h3 leading-[1.15] font-normal tracking-[-0.015em]">
        {project.title}
      </h3>

      <p className="mt-2.5 text-sm leading-relaxed text-muted text-pretty">{project.summary}</p>

      <p className="mt-4 font-mono text-[11px] leading-relaxed text-faint">
        {project.tech.join(' · ')}
      </p>

      <div className="mt-5 flex items-center gap-5 pt-1">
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
    </article>
  );
}

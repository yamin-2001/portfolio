import { useState } from 'react';
import { DiagramEdge } from './DiagramEdge';
import { DiagramNode } from './DiagramNode';
import type { DiagramSpec } from './types';

type Props = {
  spec: DiagramSpec;
  /** Whether the animation is running. */
  animate: boolean;
};

/**
 * Render a diagram spec as an SVG.
 *
 * The diagram is a live SVG rather than an image, so it is theme-aware, it
 * scales to any width, and it is a few kilobytes instead of a few hundred
 * kilobytes. Hovering or focusing a node lights the edges connected to it
 * and dims the rest.
 */
export function ArchitectureDiagram({ spec, animate }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);

  const byId = new Map(spec.nodes.map((n) => [n.id, n]));
  const focused = hovered !== null;

  /** Is this edge connected to the hovered node? */
  const isLit = (edge: { from: string; to: string }) =>
    hovered !== null && (edge.from === hovered || edge.to === hovered);

  return (
    <svg
      viewBox={spec.viewBox}
      className={`block h-full w-full ${focused ? 'diagram-focused' : ''}`}
      role="presentation"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* The title block. */}
      <text className="diagram-title" x={24} y={34}>
        {spec.title}
      </text>
      <text className="diagram-node-sub" x={24} y={58}>
        {spec.subtitle}
      </text>

      {/* The legend. The stride has to clear the longest label — 'async /
          event' at 12px mono is about 108 units wide — or the next swatch is
          drawn on top of it. */}
      <g transform={`translate(${spec.width - 470}, 32)`}>
        {spec.legend.map((item, i) => {
          const colors: Record<string, string> = {
            service: 'var(--diagram-cyan)',
            queue: 'var(--diagram-violet)',
            store: 'var(--diagram-amber)',
            client: 'var(--diagram-dim)',
            external: 'var(--diagram-violet)',
          };
          return (
            <g key={item.label} transform={`translate(${i * 152}, 0)`}>
              <rect
                x={0}
                y={-11}
                width={24}
                height={6}
                rx={1}
                fill={colors[item.kind] ?? 'var(--diagram-dim)'}
              />
              <text className="diagram-legend-label" x={34} y={-3}>
                {item.label}
              </text>
            </g>
          );
        })}
      </g>

      {/* The labelled regions, behind everything else. */}
      {spec.groups?.map((group) => (
        <g key={group.label} className="diagram-group">
          <rect x={group.x} y={group.y} width={group.w} height={group.h} rx={4} />
          <text x={group.x + 14} y={group.y + 24}>
            {group.label}
          </text>
        </g>
      ))}

      {/* The connectors, under the boxes. */}
      <g>
        {spec.edges.map((edge) => {
          const from = byId.get(edge.from);
          const to = byId.get(edge.to);
          if (!from || !to) return null;
          return (
            <DiagramEdge
              key={`${edge.from}-${edge.to}`}
              edge={edge}
              from={from}
              to={to}
              lit={isLit(edge)}
              animate={animate}
            />
          );
        })}
      </g>

      {/* The boxes. */}
      <g>
        {spec.nodes.map((node, i) => (
          <DiagramNode
            key={node.id}
            node={node}
            active={hovered === node.id}
            delay={i * 60}
            onHover={setHovered}
          />
        ))}
      </g>

      {/* The footer. */}
      <text
        className="diagram-legend-label"
        x={spec.width / 2}
        y={spec.height - 20}
        textAnchor="middle"
      >
        {spec.footer}
      </text>
    </svg>
  );
}

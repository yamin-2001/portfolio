import { edgeLabel, edgePath } from './routing';
import type { DiagramEdge as Edge, DiagramNode } from './types';

type Props = {
  edge: Edge;
  from: DiagramNode;
  to: DiagramNode;
  /** Whether this edge is connected to the hovered node. */
  lit: boolean;
  /** Whether the trace animation is running. */
  animate: boolean;
};

/** The colour an edge is drawn in, by kind. */
const edgeColor: Record<Edge['kind'], string> = {
  sync: 'var(--diagram-cyan)',
  async: 'var(--diagram-violet)',
  store: 'var(--diagram-amber)',
};

export function DiagramEdge({ edge, from, to, lit, animate }: Props) {
  const d = edgePath(from, to, edge);
  const label = edgeLabel(from, to, edge);

  return (
    <g data-edge={`${edge.from}-${edge.to}`} data-lit={lit ? 'true' : 'false'}>
      <path
        className="diagram-edge"
        d={d}
        strokeDasharray={edge.kind === 'async' ? '5 5' : undefined}
      />

      {/* The travelling dash. It rides the same path as the edge, so the two
          always line up no matter how the route bends. */}
      {animate && (
        <path
          className="edge-trace"
          d={d}
          stroke={edgeColor[edge.kind]}
          style={{ animationDelay: `${edge.order * 220}ms` }}
        />
      )}

      {edge.label && (
        <text className="diagram-edge-label" x={label.x} y={label.y} textAnchor={label.anchor}>
          {edge.label}
        </text>
      )}
    </g>
  );
}

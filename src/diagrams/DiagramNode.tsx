import type { DiagramNode as Node } from './types';

type Props = {
  node: Node;
  /** Whether this node is the one being hovered or focused. */
  active: boolean;
  /** The stagger of the arrival animation. */
  delay: number;
  onHover: (id: string | null) => void;
};

/** The fill and stroke a node of each kind gets. */
const kindStyle: Record<Node['kind'], { fill: string; stroke: string }> = {
  client: { fill: 'var(--diagram-bg)', stroke: 'var(--diagram-dim)' },
  service: { fill: 'var(--diagram-bg)', stroke: 'var(--diagram-cyan)' },
  store: { fill: 'var(--diagram-bg)', stroke: 'var(--diagram-amber)' },
  queue: { fill: 'var(--diagram-bg)', stroke: 'var(--diagram-violet)' },
  external: { fill: 'var(--diagram-bg)', stroke: 'var(--diagram-violet)' },
};

export function DiagramNode({ node, active, delay, onHover }: Props) {
  const style = kindStyle[node.kind];
  const cx = node.x + node.w / 2;

  return (
    // The nodes are not focusable. The whole overlay is aria-hidden — the
    // poster image carries the alt text — so a focusable node inside it
    // would be a focus stop that leads nowhere.
    <g
      className="diagram-node"
      data-node={node.id}
      data-active={active ? 'true' : 'false'}
      style={{ animationDelay: `${delay}ms` }}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      role="presentation"
    >
      <rect
        x={node.x}
        y={node.y}
        width={node.w}
        height={node.h}
        rx={2}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={1.25}
      />

      {node.sub ? (
        <>
          <text
            className="diagram-node-label"
            x={cx}
            y={node.y + node.h / 2 - 3}
            textAnchor="middle"
          >
            {node.label}
          </text>
          <text
            className="diagram-node-sub"
            x={cx}
            y={node.y + node.h / 2 + 11}
            textAnchor="middle"
          >
            {node.sub}
          </text>
        </>
      ) : (
        <text className="diagram-node-label" x={cx} y={node.y + node.h / 2 + 4} textAnchor="middle">
          {node.label}
        </text>
      )}
    </g>
  );
}

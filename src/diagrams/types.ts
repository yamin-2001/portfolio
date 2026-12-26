/**
 * The types for the live architecture diagrams.
 *
 * A diagram is data — a set of boxes and the connections between them — and
 * the renderer turns it into SVG. Nothing about the layout is computed at
 * runtime: every node has explicit coordinates, so the result is predictable
 * and reviewable.
 */

/** What a node is. Drives its colour and its shape. */
export type NodeKind = 'client' | 'service' | 'store' | 'queue' | 'external';

export type DiagramNode = {
  id: string;
  label: string;
  /** The smaller second line, e.g. the port or the role. */
  sub?: string;
  kind: NodeKind;
  /** Position and size, in viewBox units. */
  x: number;
  y: number;
  w: number;
  h: number;
};

export type DiagramEdge = {
  from: string;
  to: string;
  /** A short label on the connector, e.g. 'JWT' or 'publish'. */
  label?: string;
  /** How the connection behaves — solid for sync, dashed for async. */
  kind: 'sync' | 'async' | 'store';
  /**
   * Where the vertical run of a forward edge sits, in viewBox units.
   *
   * Left out, the run goes halfway between the two boxes, which is right
   * almost always. It is wrong when a third box stands in between: the run
   * has to be pushed into a gap that is clear of every box instead.
   */
  bend?: number;
  /** The stagger of the trace animation, so the flow reads as a sequence. */
  order: number;
};

export type DiagramSpec = {
  id: string;
  title: string;
  subtitle: string;
  /** The SVG viewBox, e.g. '0 0 900 520'. */
  viewBox: string;
  width: number;
  height: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  legend: { kind: NodeKind; label: string }[];
  footer: string;
};

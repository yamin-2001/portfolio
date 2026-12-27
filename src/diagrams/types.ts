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

/** A point in viewBox units. */
export type Point = [number, number];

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
  /**
   * An explicit polyline, in viewBox units, replacing the automatic route.
   *
   * The automatic route always leaves a node's right-hand side and enters the
   * target's left-hand side, which is the shape an engineer expects and which
   * keeps a connector off every box it does not belong to. It cannot draw the
   * two cases a real architecture needs: a line that drops straight down from
   * a service to the database beneath it, and two back-links that would
   * otherwise share one vertical run. Those are written out by hand, and the
   * first and last point are the anchor points on the two boxes.
   */
  path?: Point[];
  /**
   * Where the label is drawn, in viewBox units. Only needed when the default
   * position — above the source's exit — would sit on a box or on another
   * label.
   */
  labelAt?: Point;
  /** The stagger of the trace animation, so the flow reads as a sequence. */
  order: number;
};

/**
 * A labelled region drawn behind the nodes.
 *
 * Some parts of an architecture are a *set* rather than a chain — the eight
 * capability modules inside one worker, the modules of one modular monolith.
 * Drawing eight separate arrows into eight boxes says "these are eight
 * services that call each other", which is a different claim. A group says
 * "these belong to one process", which is what is true.
 */
export type DiagramGroup = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type DiagramSpec = {
  id: string;
  title: string;
  subtitle: string;
  /** The SVG viewBox, e.g. '0 0 1100 680'. */
  viewBox: string;
  width: number;
  height: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  /** Optional labelled regions, drawn behind everything else. */
  groups?: DiagramGroup[];
  legend: { kind: NodeKind; label: string }[];
  footer: string;
};

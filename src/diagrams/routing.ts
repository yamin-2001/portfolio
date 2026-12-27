import type { DiagramEdge, DiagramNode, Point } from './types';

/** How far a back-link steps out past the source's right edge before turning. */
export const BACKLINK_OUT = 26;

/**
 * Is this edge a back-link — one whose target sits to the left of the
 * source's right edge, so the connector has to step out and double back?
 */
export function isBackLink(from: DiagramNode, to: DiagramNode): boolean {
  return to.x <= from.x + from.w;
}

/** The middle of a node's left-hand side. */
export const left = (n: DiagramNode): Point => [n.x, n.y + n.h / 2];
/** The middle of a node's right-hand side. */
export const right = (n: DiagramNode): Point => [n.x + n.w, n.y + n.h / 2];
/** The middle of a node's top side. */
export const top = (n: DiagramNode): Point => [n.x + n.w / 2, n.y];
/** The middle of a node's bottom side. */
export const bottom = (n: DiagramNode): Point => [n.x + n.w / 2, n.y + n.h];

/**
 * The automatic route, as a list of points.
 *
 * Out of the right-hand side of the source, across, then into the left-hand
 * side of the target. When the target sits to the left of the source the
 * elbow has to go out to the right first and then double back.
 */
export function routePoints(from: DiagramNode, to: DiagramNode, bend?: number): Point[] {
  const x1 = from.x + from.w;
  const y1 = from.y + from.h / 2;
  const x2 = to.x;
  const y2 = to.y + to.h / 2;

  if (x2 <= x1) {
    const out = x1 + BACKLINK_OUT;
    return [
      [x1, y1],
      [out, y1],
      [out, y2],
      [x2, y2],
    ];
  }

  const mx = bend ?? (x1 + x2) / 2;
  return [
    [x1, y1],
    [mx, y1],
    [mx, y2],
    [x2, y2],
  ];
}

/** The points an edge is drawn through — its own path when it has one. */
export function edgePoints(from: DiagramNode, to: DiagramNode, edge: DiagramEdge): Point[] {
  return edge.path ?? routePoints(from, to, edge.bend);
}

/** A polyline as an SVG path, using the H and V commands wherever it can. */
export function toPath(points: Point[]): string {
  const [first, ...rest] = points;
  if (!first) return '';
  let d = `M ${first[0]} ${first[1]}`;
  let prev = first;
  for (const p of rest) {
    if (p[1] === prev[1]) d += ` H ${p[0]}`;
    else if (p[0] === prev[0]) d += ` V ${p[1]}`;
    else d += ` L ${p[0]} ${p[1]}`;
    prev = p;
  }
  return d;
}

/** Route an edge as an orthogonal polyline. */
export function routeEdge(from: DiagramNode, to: DiagramNode, bend?: number): string {
  return toPath(routePoints(from, to, bend));
}

/** The path an edge is drawn along, honouring an explicit `path`. */
export function edgePath(from: DiagramNode, to: DiagramNode, edge: DiagramEdge): string {
  return toPath(edgePoints(from, to, edge));
}

/**
 * Where an edge's label sits, and how it is anchored.
 *
 * A forward edge's label rides above the gap between the two boxes. A
 * back-link's label runs to the right of its elbow, so it has to clear the
 * next box along. An edge with its own path has no such gap to sit in, so it
 * takes the middle of its longest run — or `labelAt`, when the longest run is
 * not where the label can be read.
 */
export function edgeLabel(
  from: DiagramNode,
  to: DiagramNode,
  edge: DiagramEdge,
): { x: number; y: number; anchor: 'start' | 'middle' } {
  if (edge.labelAt) return { x: edge.labelAt[0], y: edge.labelAt[1], anchor: 'middle' };

  if (!edge.path) {
    if (isBackLink(from, to)) {
      return { x: from.x + from.w + BACKLINK_OUT / 2, y: from.y + from.h / 2 - 7, anchor: 'start' };
    }
    return { x: (from.x + from.w + to.x) / 2, y: from.y + from.h / 2 - 5, anchor: 'middle' };
  }

  // The longest segment, so the label sits on the run with the most room.
  let best: [Point, Point] = [edge.path[0]!, edge.path[1]!];
  let longest = -1;
  for (let i = 0; i < edge.path.length - 1; i++) {
    const a = edge.path[i]!;
    const b = edge.path[i + 1]!;
    const len = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
    if (len > longest) {
      longest = len;
      best = [a, b];
    }
  }
  const [a, b] = best;
  return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - 5, anchor: 'middle' };
}

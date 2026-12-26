import type { DiagramNode } from './types';

/** How far a back-link steps out past the source's right edge before turning. */
export const BACKLINK_OUT = 26;

/**
 * Is this edge a back-link — one whose target sits to the left of the
 * source's right edge, so the connector has to step out and double back?
 */
export function isBackLink(from: DiagramNode, to: DiagramNode): boolean {
  return to.x <= from.x + from.w;
}

/**
 * Route an edge as an orthogonal polyline.
 *
 * The elbow shape is what an engineer expects from a system diagram: out of
 * the right-hand side of the source, across, then into the left-hand side of
 * the target. It is also the cheapest way to draw a connector that never
 * crosses a box.
 */
export function routeEdge(from: DiagramNode, to: DiagramNode, bend?: number): string {
  const x1 = from.x + from.w;
  const y1 = from.y + from.h / 2;
  const x2 = to.x;
  const y2 = to.y + to.h / 2;

  // When the target sits to the left of the source — which happens for the
  // back-links in the event path — the elbow has to go out to the right
  // first, then back across.
  if (x2 <= x1) {
    const out = x1 + BACKLINK_OUT;
    return `M ${x1} ${y1} H ${out} V ${y2} H ${x2}`;
  }

  const mx = bend ?? (x1 + x2) / 2;
  return `M ${x1} ${y1} H ${mx} V ${y2} H ${x2}`;
}

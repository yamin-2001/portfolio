import { describe, expect, it } from 'vitest';
import { featuredProjects } from '../data/projects';
import { getSpec, specs } from '../diagrams/specs';
import { BACKLINK_OUT, routeEdge } from '../diagrams/routing';

/**
 * The diagrams are data, so they can be checked without rendering them.
 * A spec that points an edge at a node that does not exist, or that puts a
 * node outside its own viewBox, would render as a broken diagram that no
 * type checker would catch.
 */
describe('diagram specs', () => {
  const all = Object.values(specs);

  it('has a spec for every featured project', () => {
    for (const project of featuredProjects) {
      expect(project.diagram).toBeTruthy();
      expect(getSpec(project.diagram!.spec)).toBeTruthy();
    }
  });

  it('uses a unique node id in each diagram', () => {
    for (const spec of all) {
      const ids = spec.nodes.map((n) => n.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('points every edge at a node that exists', () => {
    for (const spec of all) {
      const ids = new Set(spec.nodes.map((n) => n.id));
      for (const edge of spec.edges) {
        expect(ids.has(edge.from), `${spec.id}: edge from "${edge.from}"`).toBe(true);
        expect(ids.has(edge.to), `${spec.id}: edge to "${edge.to}"`).toBe(true);
      }
    }
  });

  it('keeps every node inside the viewBox', () => {
    for (const spec of all) {
      for (const node of spec.nodes) {
        expect(node.x, `${spec.id}: ${node.id} x`).toBeGreaterThanOrEqual(0);
        expect(node.y, `${spec.id}: ${node.id} y`).toBeGreaterThanOrEqual(0);
        expect(node.x + node.w, `${spec.id}: ${node.id} right`).toBeLessThanOrEqual(spec.width);
        expect(node.y + node.h, `${spec.id}: ${node.id} bottom`).toBeLessThanOrEqual(spec.height);
      }
    }
  });

  it('gives every node a label and a kind', () => {
    for (const spec of all) {
      for (const node of spec.nodes) {
        expect(node.label).toBeTruthy();
        expect(['client', 'service', 'store', 'queue', 'external']).toContain(node.kind);
      }
    }
  });

  it('does not draw a node on top of another one', () => {
    for (const spec of all) {
      for (let i = 0; i < spec.nodes.length; i++) {
        for (let j = i + 1; j < spec.nodes.length; j++) {
          const a = spec.nodes[i]!;
          const b = spec.nodes[j]!;
          const overlaps = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
          expect(overlaps, `${spec.id}: ${a.id} overlaps ${b.id}`).toBe(false);
        }
      }
    }
  });

  it('gives every edge a distinct stagger order', () => {
    for (const spec of all) {
      const orders = spec.edges.map((e) => e.order);
      expect(new Set(orders).size).toBe(orders.length);
    }
  });

  it('keeps every routed connector inside the viewBox', () => {
    // A back-link steps out past the source's right edge before doubling
    // back, so a box that sits close to the right-hand edge pushes its own
    // connectors off the picture. Nodes were already checked against the
    // viewBox; this checks the lines between them, which is what caught the
    // last column of the eKYC diagram being cut off.
    for (const spec of all) {
      const byId = new Map(spec.nodes.map((n) => [n.id, n]));
      for (const edge of spec.edges) {
        const from = byId.get(edge.from)!;
        const to = byId.get(edge.to)!;
        const bend = edge.bend ?? (from.x + from.w + to.x) / 2;
        const reaches = to.x <= from.x + from.w ? from.x + from.w + BACKLINK_OUT : bend;
        expect(reaches, `${spec.id}: ${edge.from} -> ${edge.to}`).toBeLessThanOrEqual(spec.width);
      }
    }
  });

  it('draws no connector across a box it does not belong to', () => {
    for (const spec of all) {
      const byId = new Map(spec.nodes.map((n) => [n.id, n]));
      for (const edge of spec.edges) {
        const from = byId.get(edge.from)!;
        const to = byId.get(edge.to)!;

        const x1 = from.x + from.w;
        const y1 = from.y + from.h / 2;
        const x2 = to.x;
        const y2 = to.y + to.h / 2;
        const back = x2 <= x1;
        const bend = back ? x1 + BACKLINK_OUT : (edge.bend ?? (x1 + x2) / 2);
        // Both shapes are out, across, down, back — only the bend differs.
        const points: [number, number][] = [
          [x1, y1],
          [bend, y1],
          [bend, y2],
          [x2, y2],
        ];

        for (let i = 0; i < points.length - 1; i++) {
          const a = points[i]!;
          const b = points[i + 1]!;
          for (const node of spec.nodes) {
            if (node.id === edge.from || node.id === edge.to) continue;
            const eps = 0.5;
            const hits =
              Math.max(a[0], b[0]) > node.x + eps &&
              Math.min(a[0], b[0]) < node.x + node.w - eps &&
              Math.max(a[1], b[1]) > node.y + eps &&
              Math.min(a[1], b[1]) < node.y + node.h - eps;
            expect(hits, `${spec.id}: ${edge.from} -> ${edge.to} crosses "${node.id}"`).toBe(false);
          }
        }
      }
    }
  });

  it('routes every edge the same way the renderer does', () => {
    // Guards the two checks above against the renderer drifting away from
    // them: if routeEdge ever changes shape, this is the test that notices.
    const from = { id: 'a', label: 'a', kind: 'service' as const, x: 100, y: 100, w: 140, h: 40 };
    const to = { id: 'b', label: 'b', kind: 'service' as const, x: 400, y: 200, w: 140, h: 40 };
    expect(routeEdge(from, to)).toBe('M 240 120 H 320 V 220 H 400');
    expect(routeEdge(from, to, 300)).toBe('M 240 120 H 300 V 220 H 400');
  });
});

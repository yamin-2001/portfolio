import { describe, expect, it } from 'vitest';
import { featuredProjects } from '../data/projects';
import { getSpec, specs } from '../diagrams/specs';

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
});

import { describe, expect, it } from 'vitest';
import { featuredProjects } from '../data/projects';
import { getSpec, specs } from '../diagrams/specs';
import { edgeLabel, edgePath, edgePoints, routeEdge } from '../diagrams/routing';

/**
 * The diagrams are data, so they can be checked without rendering them.
 * A spec that points an edge at a node that does not exist, that puts a node
 * outside its own viewBox, or that draws a connector across a box it has
 * nothing to do with would render as a broken diagram that no type checker
 * would catch.
 *
 * Every geometric check below goes through `edgePoints`, which is what the
 * renderer itself uses, so an edge with a hand-laid `path` is checked exactly
 * as it will be drawn rather than against a model the renderer has left.
 */
describe('diagram specs', () => {
  const all = Object.values(specs);

  /** The band the title, the subtitle and the legend occupy. */
  const TITLE_BAND = 76;
  /** The band the footer occupies. */
  const footerBand = (spec: { height: number }) => spec.height - 44;

  /** Does the segment a-b pass through the box n? */
  const crosses = (a: number[], b: number[], n: { x: number; y: number; w: number; h: number }) => {
    const eps = 0.5;
    return (
      Math.max(a[0]!, b[0]!) > n.x + eps &&
      Math.min(a[0]!, b[0]!) < n.x + n.w - eps &&
      Math.max(a[1]!, b[1]!) > n.y + eps &&
      Math.min(a[1]!, b[1]!) < n.y + n.h - eps
    );
  };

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

  it('keeps every node clear of the title and the footer', () => {
    // The title, the subtitle, the legend and the footer are drawn text. A box
    // up there is drawn over them, which is how a diagram loses its own name.
    for (const spec of all) {
      for (const node of spec.nodes) {
        expect(node.y, `${spec.id}: ${node.id} in the title band`).toBeGreaterThanOrEqual(
          TITLE_BAND,
        );
        expect(node.y + node.h, `${spec.id}: ${node.id} in the footer band`).toBeLessThanOrEqual(
          footerBand(spec),
        );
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

  it('fits every label inside its own box', () => {
    // The text is centred on the box, so a label wider than the box spills out
    // of both sides — and off the canvas when the box sits on the edge. The
    // advance widths are JetBrains Mono measured at the sizes the stylesheet
    // sets: 16px for the label, 12px for the sub.
    for (const spec of all) {
      for (const node of spec.nodes) {
        const label = node.label.length * 9.6;
        expect(label, `${spec.id}: "${node.label}" in a ${node.w} box`).toBeLessThanOrEqual(
          node.w - 6,
        );
        if (node.sub) {
          const sub = node.sub.length * 7.2;
          expect(sub, `${spec.id}: "${node.sub}" in a ${node.w} box`).toBeLessThanOrEqual(
            node.w - 6,
          );
        }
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
    // A back-link steps out past the source's right edge before doubling back,
    // so a box that sits close to the right-hand edge pushes its own connector
    // off the picture. Nodes were already checked against the viewBox; this
    // checks the lines between them, which is what caught the last column of
    // the eKYC diagram being cut off.
    for (const spec of all) {
      const byId = new Map(spec.nodes.map((n) => [n.id, n]));
      for (const edge of spec.edges) {
        const points = edgePoints(byId.get(edge.from)!, byId.get(edge.to)!, edge);
        for (const [x, y] of points) {
          expect(x, `${spec.id}: ${edge.from} -> ${edge.to} x`).toBeGreaterThanOrEqual(0);
          expect(x, `${spec.id}: ${edge.from} -> ${edge.to} x`).toBeLessThanOrEqual(spec.width);
          expect(y, `${spec.id}: ${edge.from} -> ${edge.to} y`).toBeGreaterThanOrEqual(TITLE_BAND);
          expect(y, `${spec.id}: ${edge.from} -> ${edge.to} y`).toBeLessThanOrEqual(
            footerBand(spec),
          );
        }
      }
    }
  });

  it('draws no connector across a box it does not belong to', () => {
    for (const spec of all) {
      const byId = new Map(spec.nodes.map((n) => [n.id, n]));
      for (const edge of spec.edges) {
        const points = edgePoints(byId.get(edge.from)!, byId.get(edge.to)!, edge);
        for (let i = 0; i < points.length - 1; i++) {
          for (const node of spec.nodes) {
            if (node.id === edge.from || node.id === edge.to) continue;
            expect(
              crosses(points[i]!, points[i + 1]!, node),
              `${spec.id}: ${edge.from} -> ${edge.to} crosses "${node.id}"`,
            ).toBe(false);
          }
        }
      }
    }
  });

  it('draws no two unrelated connectors along the same run', () => {
    // Two edges that share a box are a fan-out and are drawn as one trunk on
    // purpose. Two edges that share nothing are two lines drawn on top of each
    // other, and the second one's colour hides the first.
    for (const spec of all) {
      const byId = new Map(spec.nodes.map((n) => [n.id, n]));
      const runs: { id: string; ends: Set<string>; a: number[]; b: number[] }[] = [];

      for (const edge of spec.edges) {
        const points = edgePoints(byId.get(edge.from)!, byId.get(edge.to)!, edge);
        for (let i = 0; i < points.length - 1; i++) {
          runs.push({
            id: `${edge.from} -> ${edge.to}`,
            ends: new Set([edge.from, edge.to]),
            a: points[i]!,
            b: points[i + 1]!,
          });
        }
      }

      for (let i = 0; i < runs.length; i++) {
        for (let j = i + 1; j < runs.length; j++) {
          const p = runs[i]!;
          const q = runs[j]!;
          if (p.id === q.id) continue;
          if ([...p.ends].some((e) => q.ends.has(e))) continue;

          const pHorizontal = p.a[1] === p.b[1];
          if (pHorizontal !== (q.a[1] === q.b[1])) continue;

          const length = (r: typeof p) => Math.abs(r.b[0]! - r.a[0]!) + Math.abs(r.b[1]! - r.a[1]!);
          if (length(p) < 12 || length(q) < 12) continue;

          const shared = pHorizontal
            ? p.a[1] === q.a[1] &&
              Math.min(Math.max(p.a[0]!, p.b[0]!), Math.max(q.a[0]!, q.b[0]!)) -
                Math.max(Math.min(p.a[0]!, p.b[0]!), Math.min(q.a[0]!, q.b[0]!)) >
                1
            : p.a[0] === q.a[0] &&
              Math.min(Math.max(p.a[1]!, p.b[1]!), Math.max(q.a[1]!, q.b[1]!)) -
                Math.max(Math.min(p.a[1]!, p.b[1]!), Math.min(q.a[1]!, q.b[1]!)) >
                1;

          expect(shared, `${spec.id}: ${p.id} and ${q.id} share a run`).toBe(false);
        }
      }
    }
  });

  it('keeps every group clear of the nodes it does not contain', () => {
    for (const spec of all) {
      for (const group of spec.groups ?? []) {
        for (const node of spec.nodes) {
          const inside =
            node.x >= group.x &&
            node.x + node.w <= group.x + group.w &&
            node.y >= group.y &&
            node.y + node.h <= group.y + group.h;
          const touches =
            node.x < group.x + group.w &&
            node.x + node.w > group.x &&
            node.y < group.y + group.h &&
            node.y + node.h > group.y;
          expect(
            touches && !inside,
            `${spec.id}: group "${group.label}" cuts through "${node.id}"`,
          ).toBe(false);
        }
        expect(group.y, `${spec.id}: group "${group.label}"`).toBeGreaterThanOrEqual(TITLE_BAND);
        expect(group.y + group.h, `${spec.id}: group "${group.label}"`).toBeLessThanOrEqual(
          footerBand(spec),
        );
        expect(group.x + group.w, `${spec.id}: group "${group.label}"`).toBeLessThanOrEqual(
          spec.width,
        );
      }
    }
  });

  it('paints no edge label over a box, over another label, or off the canvas', () => {
    for (const spec of all) {
      const byId = new Map(spec.nodes.map((n) => [n.id, n]));
      const placed = spec.edges
        .filter((e) => e.label)
        .map((e) => {
          const { x, y, anchor } = edgeLabel(byId.get(e.from)!, byId.get(e.to)!, e);
          const w = e.label!.length * 6.6;
          const left = anchor === 'start' ? x : x - w / 2;
          return { id: `${e.from} -> ${e.to}`, text: e.label!, x, y, left, right: left + w };
        });

      for (const label of placed) {
        expect(label.left, `${spec.id}: "${label.text}" left`).toBeGreaterThanOrEqual(8);
        expect(label.right, `${spec.id}: "${label.text}" right`).toBeLessThanOrEqual(
          spec.width - 8,
        );

        const box = { x: label.left, y: label.y - 11, w: label.right - label.left, h: 14 };
        for (const node of spec.nodes) {
          expect(
            crosses([box.x, box.y], [box.x + box.w, box.y + box.h], node),
            `${spec.id}: "${label.text}" (${label.id}) is painted over "${node.id}"`,
          ).toBe(false);
        }

        for (const other of placed) {
          if (other === label) continue;
          const hits =
            Math.max(label.left, other.left) < Math.min(label.right, other.right) &&
            Math.max(label.y - 11, other.y - 11) < Math.min(label.y + 3, other.y + 3);
          expect(
            hits,
            `${spec.id}: "${label.text}" (${label.id}) overlaps "${other.text}" (${other.id})`,
          ).toBe(false);
        }
      }
    }
  });

  it('paints no edge label over a connector', () => {
    // Labels are drawn on top of the lines, so a label that sits on a run has
    // a stroke through its letters — and reads as the label of whichever
    // connector it happens to be crossing rather than of its own. The one
    // thing a label is allowed to touch is the run it is naming.
    for (const spec of all) {
      const byId = new Map(spec.nodes.map((n) => [n.id, n]));

      for (const edge of spec.edges) {
        if (!edge.label) continue;
        const { x, y, anchor } = edgeLabel(byId.get(edge.from)!, byId.get(edge.to)!, edge);
        const w = edge.label.length * 6.6;
        const left = anchor === 'start' ? x : x - w / 2;
        const box = { x: left, y: y - 11, w, h: 14 };

        for (const other of spec.edges) {
          const points = edgePoints(byId.get(other.from)!, byId.get(other.to)!, other);
          const hit = points.some((p, i) => i > 0 && crosses(points[i - 1]!, p, box));
          expect(
            hit,
            `${spec.id}: "${edge.label}" (${edge.from} -> ${edge.to}) is painted over ` +
              `${other.from} -> ${other.to}`,
          ).toBe(false);
        }
      }
    }
  });

  it('keeps the subtitle clear of the legend and the footer on the canvas', () => {
    for (const spec of all) {
      const subtitleRight = 24 + spec.subtitle.length * 7.2;
      expect(subtitleRight, `${spec.id}: subtitle runs into the legend`).toBeLessThanOrEqual(
        spec.width - 470,
      );
      expect(
        spec.footer.length * 7.2,
        `${spec.id}: footer is wider than the canvas`,
      ).toBeLessThanOrEqual(spec.width - 40);
    }
  });

  it('routes every edge the same way the renderer does', () => {
    // Guards the checks above against the renderer drifting away from them:
    // if the routing ever changes shape, this is the test that notices.
    const from = { id: 'a', label: 'a', kind: 'service' as const, x: 100, y: 100, w: 140, h: 40 };
    const to = { id: 'b', label: 'b', kind: 'service' as const, x: 400, y: 200, w: 140, h: 40 };
    expect(routeEdge(from, to)).toBe('M 240 120 H 320 V 220 H 400');
    expect(routeEdge(from, to, 300)).toBe('M 240 120 H 300 V 220 H 400');

    // A hand-laid path wins over the automatic route, and is drawn as given.
    const edge = {
      from: 'a',
      to: 'b',
      kind: 'sync' as const,
      order: 0,
      path: [
        [240, 120],
        [240, 220],
      ] as [number, number][],
    };
    expect(edgePath(from, to, edge)).toBe('M 240 120 V 220');
  });
});

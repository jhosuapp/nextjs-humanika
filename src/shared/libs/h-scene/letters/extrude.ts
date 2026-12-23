import { lerp, normalize, type Vec2, type Vec3 } from '../math';
import { buildCore } from './core';
import { addStrip, addTriangle, addVertex, createMesh, type Mesh } from './mesh';
import { lookAround, opennessAt } from './openness';
import type { OutlinePoint } from './outline';
import { roomOf, softDistance } from './room';
import { triangulate } from './triangulate';

type ExtrudeOptions = {
  /** Half of the depth of the letter. */
  half: number;
  /** Rounded edge: how far it eats into the face and how deep it goes. */
  bevel: number;
  lift: number;
  /** Swells each stroke like a balloon instead of keeping a flat face. */
  isSoft: boolean;
  /** Rings of the rounded edge, rows of the straight wall and squares of the
   *  net that fills a soft face. */
  rings: number;
  rows: number;
  net: number;
};

type SurfacePoint = { p: Vec3; n: Vec3 };
/** Front side of the letter, from the face (angle 0) to the wall (90°). */
type Shape = (contour: number, index: number, angle: number) => SurfacePoint;

/** Spreads sudden changes along the outline, so a crisp edge never kinks. */
const relax = (points: OutlinePoint[], insets: number[]) => {
  const total = points.length;
  for (const direction of [1, -1]) {
    for (let step = 0; step < total * 2; step++) {
      const i = (((step * direction) % total) + total) % total;
      const from = (i - direction + total) % total;
      const gap = Math.hypot(points[i].x - points[from].x, points[i].y - points[from].y);
      insets[i] = Math.min(insets[i], insets[from] + gap * 0.6);
    }
  }
  return insets;
};

/** Flat face with a rounded edge, for type with a crisp cut. */
const crispShape = (contours: OutlinePoint[][], { half, bevel, lift }: ExtrudeOptions): Shape => {
  const insets = contours.map((points) =>
    relax(points, roomOf(contours, points).map((room) => Math.min(bevel, room * 0.94))),
  );
  return (contour, index, angle) => {
    const point = contours[contour][index];
    const reach = insets[contour][index];
    // Thin strokes keep the same round look with a shallower edge.
    const rise = lift * lerp(0.35, 1, reach / bevel);
    const inset = reach * (1 - Math.sin(angle));
    const [plane, z] = normalize([Math.sin(angle) / reach, Math.cos(angle) / rise, 0]);
    return {
      p: [point.x - point.nx * inset, point.y - point.ny * inset, half - rise * (1 - Math.cos(angle))],
      n: normalize([point.nx * plane, point.ny * plane, z]),
    };
  };
};

const NUDGE = 2e-3;

/** How deep the rings of a soft letter go before the net takes over. */
const reachOf = ({ net }: ExtrudeOptions) => net * 1.5;

/** Balloon: every stroke rises towards its middle and joints melt together. */
const swellAt = (contours: OutlinePoint[][], { half, bevel, lift }: ExtrudeOptions, x: number, y: number): SurfacePoint => {
  const distance = softDistance(contours, x, y);
  const left = 1 - Math.min(1, distance / bevel);
  if (!left) return { p: [x, y, half], n: [0, 0, 1] };
  const height = Math.sqrt(1 - left * left);
  const slope = (lift * left) / (bevel * Math.max(height, 1e-3) * NUDGE);
  return {
    p: [x, y, half - lift * (1 - height)],
    n: normalize([
      (distance - softDistance(contours, x + NUDGE, y)) * slope,
      (distance - softDistance(contours, x, y + NUDGE)) * slope,
      1,
    ]),
  };
};

/** The rings of a soft letter stop where its net begins, or right before
 *  meeting the ones that come from the other side of a thin stroke. */
const softShape = (contours: OutlinePoint[][], options: ExtrudeOptions): Shape => {
  const rooms = contours.map((points) => roomOf(contours, points).map((room) => Math.min(room * 0.92, reachOf(options))));
  return (contour, index, angle) => {
    const point = contours[contour][index];
    const inset = rooms[contour][index] * (1 - Math.sin(angle));
    if (inset < 1e-3) return { p: [point.x, point.y, options.half - options.lift], n: [point.nx, point.ny, 0] };
    return swellAt(contours, options, point.x - point.nx * inset, point.y - point.ny * inset);
  };
};

/** Solid letter from its outline: two faces, rounded edges and the wall. */
const extrude = (contours: OutlinePoint[][], options: ExtrudeOptions): Mesh => {
  const { half, isSoft, rings, rows, net } = options;
  const mesh = createMesh();
  const shape = (isSoft ? softShape : crispShape)(contours, options);
  const faces: Record<'front' | 'back', number[]> = { front: [], back: [] };
  const edges: Vec2[][] = [];

  contours.forEach((points, contour) => {
    const views = points.map((point) => lookAround(contours, point));
    const front = Array.from({ length: rings + 1 }, (_, ring) =>
      points.map((_, i) => shape(contour, i, (ring / rings) * (Math.PI / 2))),
    );

    const edgeRow = (ring: number, side: 1 | -1) =>
      front[ring].map(({ p, n }, i) => {
        const wall = opennessAt(points[i], views[i], p[2] * side, half);
        const plane = Math.hypot(n[0], n[1]);
        const normal: Vec3 = [n[0], n[1], n[2] * side];
        return addVertex(mesh, [p[0], p[1], p[2] * side], normal, lerp(1, wall.ao, plane * plane), normalize([
          lerp(normal[0], wall.bent[0], plane),
          lerp(normal[1], wall.bent[1], plane),
          lerp(normal[2], wall.bent[2], plane),
        ]));
      });
    const wallRow = (row: number) =>
      points.map((point, i) => {
        const z = front[rings][i].p[2] * (1 - (2 * row) / rows);
        const { ao, bent } = opennessAt(point, views[i], z, half);
        return addVertex(mesh, [point.x, point.y, z], [point.nx, point.ny, 0], ao, bent);
      });

    const strips: number[][] = [];
    for (let ring = 0; ring <= rings; ring++) strips.push(edgeRow(ring, 1));
    for (let row = 1; row < rows; row++) strips.push(wallRow(row));
    for (let ring = rings; ring >= 0; ring--) strips.push(edgeRow(ring, -1));
    for (let i = 1; i < strips.length; i++) addStrip(mesh, strips[i - 1], strips[i], true);

    faces.front.push(...strips[0]);
    faces.back.push(...strips[strips.length - 1]);
    edges.push(front[0].map(({ p }) => [p[0], p[1]]));
  });

  let triangles: number[];
  if (isSoft) {
    const core = buildCore(contours, net, reachOf(options) + net * 0.3);
    const first = faces.front.length;
    core.points.forEach(([x, y]) => {
      const { p, n } = swellAt(contours, options, x, y);
      faces.front.push(addVertex(mesh, p, n));
      faces.back.push(addVertex(mesh, [x, y, -p[2]], [n[0], n[1], -n[2]]));
    });
    // The band between the last ring and the net.
    const border = core.loops.flat();
    const band = triangulate([...edges, ...core.loops.map((loop) => loop.map((i) => core.points[i]))]);
    triangles = [
      ...core.triangles.map((i) => first + i),
      ...band.map((i) => (i < first ? i : first + border[i - first])),
    ];
  } else triangles = triangulate(edges);

  for (const face of [faces.front, faces.back]) {
    for (let i = 0; i < triangles.length; i += 3) {
      addTriangle(mesh, face[triangles[i]], face[triangles[i + 1]], face[triangles[i + 2]]);
    }
  }
  return mesh;
};

export { extrude };
export type { ExtrudeOptions };

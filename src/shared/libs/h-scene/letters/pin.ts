import { clamp01, lerp, normalize, type Vec3 } from '../math';
import { addStrip, addVertex, createMesh, type Mesh } from './mesh';

/**
 * Tubular "H": two drilled cylinders and a bar melted together. The surfaces
 * are pushed onto the smooth union of the three solids, so the joints read as
 * one piece of moulded plastic.
 */
const STEM = { x: 0.7, radius: 0.31, edge: 0.055 };
const BAR = { radius: 0.255 };
const HOLE = { radius: 0.12, depth: 0.34, lip: 0.03 };
const MELT = 0.26;

type Field = { distance: number; normal: Vec3 };

const toStem = (p: Vec3, x: number): Field => {
  const reach = Math.hypot(p[0] - x, p[2]) || 1e-6;
  return { distance: reach - STEM.radius, normal: [(p[0] - x) / reach, 0, p[2] / reach] };
};

const toBar = (p: Vec3): Field => {
  const end = STEM.x - 0.24;
  const x = Math.max(-end, Math.min(end, p[0]));
  const reach = Math.hypot(p[0] - x, p[1], p[2]) || 1e-6;
  return { distance: reach - BAR.radius, normal: [(p[0] - x) / reach, p[1] / reach, p[2] / reach] };
};

/** Smooth union: near a joint both surfaces swell into each other. */
const melt = (a: Field, b: Field): Field => {
  const mix = clamp01(0.5 + (0.5 * (b.distance - a.distance)) / MELT);
  return {
    distance: lerp(b.distance, a.distance, mix) - MELT * mix * (1 - mix),
    normal: normalize([
      lerp(b.normal[0], a.normal[0], mix),
      lerp(b.normal[1], a.normal[1], mix),
      lerp(b.normal[2], a.normal[2], mix),
    ]),
  };
};

const field = (p: Vec3) => {
  const stem = toStem(p, p[0] < 0 ? -STEM.x : STEM.x);
  return melt(stem, toBar(p));
};

/** Slides a point along the gradient until it sits on the melted surface. */
const settle = (start: Vec3): { p: Vec3; n: Vec3 } => {
  let p = start;
  for (let i = 0; i < 6; i++) {
    const { distance, normal } = field(p);
    p = [p[0] - normal[0] * distance, p[1] - normal[1] * distance, p[2] - normal[2] * distance];
  }
  return { p, n: field(p).normal };
};

/** Occlusion by sampling the solid a few steps away from the surface. */
const shade = (p: Vec3, n: Vec3) => {
  let hidden = 0;
  let bent: Vec3 = [...n];
  for (const step of [0.09, 0.2, 0.36, 0.6]) {
    const probe: Vec3 = [p[0] + n[0] * step, p[1] + n[1] * step, p[2] + n[2] * step];
    const { distance, normal } = field(probe);
    const covered = Math.max(0, step - distance) / step;
    hidden += covered * 0.3;
    bent = [bent[0] + normal[0] * covered, bent[1] + normal[1] * covered, bent[2] + normal[2] * covered];
  }
  return { ao: Math.max(0.12, 1 - hidden), bent: normalize(bent) };
};

type LatheRow = { radius: number; y: number; out: number; up: number; ao: number };

/** Profile of a drilled end, from the bottom of the hole to the outer edge. */
const endProfile = (rounding: number): LatheRow[] => {
  const rows: LatheRow[] = [
    { radius: 0.001, y: 1 - HOLE.depth, out: 0, up: 1, ao: 0.16 },
    { radius: HOLE.radius, y: 1 - HOLE.depth, out: 0, up: 1, ao: 0.1 },
    { radius: HOLE.radius, y: 1 - HOLE.depth, out: -1, up: 0, ao: 0.1 },
    { radius: HOLE.radius, y: 1 - HOLE.depth / 2, out: -1, up: 0, ao: 0.26 },
  ];
  for (let i = 0; i <= rounding; i++) {
    const angle = (i / rounding) * (Math.PI / 2);
    rows.push({
      radius: HOLE.radius + HOLE.lip * (1 - Math.cos(angle)),
      y: 1 - HOLE.lip * (1 - Math.sin(angle)),
      out: -Math.cos(angle),
      up: Math.sin(angle),
      ao: lerp(0.55, 1, Math.sin(angle)),
    });
  }
  for (let i = 0; i <= rounding; i++) {
    const angle = (i / rounding) * (Math.PI / 2);
    rows.push({
      radius: STEM.radius - STEM.edge * (1 - Math.sin(angle)),
      y: 1 - STEM.edge * (1 - Math.cos(angle)),
      out: Math.sin(angle),
      up: Math.cos(angle),
      ao: 1,
    });
  }
  return rows;
};

const buildPin = (segments: number, rounding: number): Mesh => {
  const mesh = createMesh();
  const around = Array.from({ length: segments }, (_, i) => (i / segments) * Math.PI * 2);

  for (const x of [-STEM.x, STEM.x]) {
    const rows: number[][] = [];
    const lathe = ({ radius, y, out, up, ao }: LatheRow, side: 1 | -1) =>
      around.map((angle) => {
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        const n: Vec3 = [c * out, up * side, s * out];
        return addVertex(mesh, [x + c * radius, y * side, s * radius], n, ao, normalize([n[0], n[1] + side * (1 - ao), n[2]]));
      });

    const end = endProfile(rounding);
    end.forEach((row) => rows.push(lathe(row, 1)));
    const heights = [0.8, 0.64, 0.54, 0.46, 0.38, 0.3, 0.22, 0.14, 0.05];
    for (const y of [...heights, ...heights.map((h) => -h).reverse()]) {
      rows.push(
        around.map((angle) => {
          const start: Vec3 = [x + Math.cos(angle) * STEM.radius, y, Math.sin(angle) * STEM.radius];
          // Points under the bar stay hidden inside it.
          const isCovered = toBar(start).distance < 0;
          const { p, n } = isCovered ? { p: start, n: toStem(start, x).normal } : settle(start);
          const { ao, bent } = shade(p, n);
          return addVertex(mesh, p, n, ao, bent);
        }),
      );
    }
    end.reverse().forEach((row) => rows.push(lathe(row, -1)));
    for (let i = 1; i < rows.length; i++) addStrip(mesh, rows[i - 1], rows[i], true);
  }

  // The bar opens like a trumpet over each stem, so both skins overlap there.
  const flares = [1.38, 1.24, 1.12];
  const steps = [1, 0.94, 0.86, 0.76, 0.62, 0.42, 0.2];
  const half = [...flares.map((flare) => ({ flare, step: 1 })), ...steps.map((step) => ({ flare: 1, step }))];
  const profile = [
    ...half.map((row) => ({ ...row, step: -row.step })),
    { flare: 1, step: 0 },
    ...[...half].reverse(),
  ];
  const bar = profile.map(({ flare, step }) =>
    around.map((angle) => {
      const y = Math.cos(angle) * BAR.radius * flare;
      const z = Math.min(0.96 * STEM.radius, Math.max(-0.96 * STEM.radius, Math.sin(angle) * BAR.radius * flare));
      // Both ends follow the curve where the bar meets the round stems.
      const reach = STEM.x - Math.sqrt(STEM.radius ** 2 - z ** 2);
      const { p, n } = settle([step * reach, y, z]);
      const { ao, bent } = shade(p, n);
      return addVertex(mesh, p, n, ao, bent);
    }),
  );
  for (let i = 1; i < bar.length; i++) addStrip(mesh, bar[i - 1], bar[i], true);
  return mesh;
};

export { buildPin };

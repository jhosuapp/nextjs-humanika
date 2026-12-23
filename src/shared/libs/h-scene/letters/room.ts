import type { OutlinePoint } from './outline';

const SAMPLE_GAP = 0.05;
const TOO_CLOSE = 0.02;

/**
 * Radius of the largest circle that fits inside the letter and touches each
 * point of the outline: how far an edge can travel inwards before it meets the
 * one in front.
 */
const roomOf = (contours: OutlinePoint[][], points: OutlinePoint[]) => {
  const samples: number[] = [];
  contours.forEach((contour) =>
    contour.forEach((point, i) => {
      const next = contour[(i + 1) % contour.length];
      const steps = Math.ceil(Math.hypot(next.x - point.x, next.y - point.y) / SAMPLE_GAP);
      for (let step = 0; step < steps; step++) {
        const t = step / steps;
        samples.push(point.x + (next.x - point.x) * t, point.y + (next.y - point.y) * t);
      }
    }),
  );
  return points.map(({ x, y, nx, ny, radius }) => {
    let room = radius;
    for (let i = 0; i < samples.length; i += 2) {
      const dx = samples[i] - x;
      const dy = samples[i + 1] - y;
      const into = -(dx * nx + dy * ny);
      const far = dx * dx + dy * dy;
      if (into > 1e-4 && far > TOO_CLOSE ** 2) room = Math.min(room, far / (2 * into));
    }
    return room;
  });
};

/**
 * Smooth stand-in for the distance to the outline (mean value normalisation).
 * It grows like the real distance next to an edge, but has no creases where two
 * edges are equally far, so a surface built on it melts at every joint.
 */
const softDistance = (contours: OutlinePoint[][], x: number, y: number) => {
  let sum = 0;
  for (const points of contours) {
    const last = points[points.length - 1];
    let ax = last.x - x;
    let ay = last.y - y;
    let ra = Math.sqrt(ax * ax + ay * ay) || 1e-9;
    for (const point of points) {
      const bx = point.x - x;
      const by = point.y - y;
      const rb = Math.sqrt(bx * bx + by * by) || 1e-9;
      // Tangent of half of the angle this stretch of outline is seen under.
      sum += ((1 / ra + 1 / rb) * (ax * by - ay * bx)) / (ra * rb + ax * bx + ay * by || 1e-9);
      ax = bx;
      ay = by;
      ra = rb;
    }
  }
  return sum > 1e-6 ? 2 / sum : 0;
};

export { roomOf, softDistance };

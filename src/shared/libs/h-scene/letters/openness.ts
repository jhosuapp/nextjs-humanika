import type { Vec3 } from '../math';
import type { OutlinePoint } from './outline';

/**
 * Baked ambient occlusion for extruded letters. Being an extrusion, what a wall
 * sees can be solved exactly: cast rays inside the drawing to find the wall in
 * front and integrate the part of the sky that wall covers.
 */
type Openness = { ao: number; bent: Vec3 };

const RAYS = 11;

/** Distance from (x, y) to the closest wall in the direction (dx, dy). */
const castRay = (contours: OutlinePoint[][], x: number, y: number, dx: number, dy: number) => {
  let nearest = Infinity;
  for (const points of contours) {
    let a = points[points.length - 1];
    for (const b of points) {
      const ex = b.x - a.x;
      const ey = b.y - a.y;
      const det = ex * dy - ey * dx;
      const ax = a.x - x;
      const ay = a.y - y;
      a = b;
      if (Math.abs(det) < 1e-9) continue;
      const along = (ex * ay - ey * ax) / det;
      if (along <= 1e-3 || along >= nearest) continue;
      const across = (dx * ay - dy * ax) / det;
      if (across >= 0 && across <= 1) nearest = along;
    }
  }
  return nearest;
};

const angleAt = (ray: number) => ((ray + 0.5) / RAYS - 0.5) * Math.PI;

/** What a wall point has in front, one distance per ray. */
const lookAround = (contours: OutlinePoint[][], point: OutlinePoint) => {
  const x = point.x + point.nx * 2e-3;
  const y = point.y + point.ny * 2e-3;
  return Array.from({ length: RAYS }, (_, ray) => {
    const c = Math.cos(angleAt(ray));
    const s = Math.sin(angleAt(ray));
    return castRay(contours, x, y, point.nx * c - point.ny * s, point.ny * c + point.nx * s);
  });
};

/** Openness of a wall point at height `z` of a letter `half` deep each way. */
const opennessAt = (point: OutlinePoint, view: number[], z: number, half: number): Openness => {
  let blocked = 0;
  let out = 0;
  let side = 0;
  let up = 0;
  view.forEach((distance, ray) => {
    const c = Math.cos(angleAt(ray));
    const s = Math.sin(angleAt(ray));
    const weight = (c * Math.PI) / RAYS;
    let openPlane = 4 / 3;
    if (distance < 6) {
      const low = Math.atan((-half - z) / distance);
      const high = Math.atan((half - z) / distance);
      blocked += weight * ((high - low) / 2 + (Math.sin(2 * high) - Math.sin(2 * low)) / 4);
      openPlane -= Math.sin(high) - Math.sin(high) ** 3 / 3 - Math.sin(low) + Math.sin(low) ** 3 / 3;
      up += (weight * (Math.cos(high) ** 3 - Math.cos(low) ** 3)) / 3;
    }
    out += weight * c * openPlane;
    side += weight * s * openPlane;
  });
  const bent: Vec3 = [point.nx * out - point.ny * side, point.ny * out + point.nx * side, up];
  const length = Math.hypot(...bent) || 1;
  return {
    ao: Math.max(0.04, 1 - blocked / Math.PI),
    bent: [bent[0] / length, bent[1] / length, bent[2] / length],
  };
};

export { lookAround, opennessAt };

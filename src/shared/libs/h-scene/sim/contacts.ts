import { clamp01 } from '../math';
import { BONE, pushAt, type Body } from './body';

/** Soft contacts: letters lean on each other and roll away, never cross. */
const STIFFNESS = 110;
const BOUNCE_DRAG = 8;
const FRICTION = 1.4;
/** Breathing room kept between two letters. */
const SKIN = 0.05;
/** Farthest any letter reaches from its centre, for a size of 1. */
const REACH = 1.45;

/** Closest points of two bones, as the fraction travelled along each one. */
const closest = (a: Float32Array, i: number, b: Float32Array, j: number): [number, number] => {
  const ux = a[i + 3] - a[i];
  const uy = a[i + 4] - a[i + 1];
  const uz = a[i + 5] - a[i + 2];
  const vx = b[j + 3] - b[j];
  const vy = b[j + 4] - b[j + 1];
  const vz = b[j + 5] - b[j + 2];
  const rx = a[i] - b[j];
  const ry = a[i + 1] - b[j + 1];
  const rz = a[i + 2] - b[j + 2];
  const uu = ux * ux + uy * uy + uz * uz;
  const vv = vx * vx + vy * vy + vz * vz;
  const uv = ux * vx + uy * vy + uz * vz;
  const ur = ux * rx + uy * ry + uz * rz;
  const vr = vx * rx + vy * ry + vz * rz;
  const spread = uu * vv - uv * uv;
  let s = spread > 1e-6 ? clamp01((uv * vr - ur * vv) / spread) : 0.5;
  const t = clamp01((uv * s + vr) / vv);
  s = clamp01((uv * t - ur) / uu);
  return [s, t];
};

const touchBones = (a: Body, i: number, b: Body, j: number, dt: number) => {
  const A = a.bones;
  const B = b.bones;
  const [s, t] = closest(A, i, B, j);
  const ax = A[i] + (A[i + 3] - A[i]) * s;
  const ay = A[i + 1] + (A[i + 4] - A[i + 1]) * s;
  const az = A[i + 2] + (A[i + 5] - A[i + 2]) * s;
  const bx = B[j] + (B[j + 3] - B[j]) * t;
  const by = B[j + 1] + (B[j + 4] - B[j + 1]) * t;
  const bz = B[j + 2] + (B[j + 5] - B[j + 2]) * t;
  const gap = Math.hypot(bx - ax, by - ay, bz - az) || 1e-4;
  const overlap = A[i + 6] + B[j + 6] + SKIN - gap;
  if (overlap <= 0) return;

  const nx = (bx - ax) / gap;
  const ny = (by - ay) / gap;
  const nz = (bz - az) / gap;
  const cx = (ax + bx) / 2;
  const cy = (ay + by) / 2;
  const cz = (az + bz) / 2;
  // Speed of b seen from a, at the point where they touch.
  const speed = (body: Body, k: number) => {
    const l = (k + 1) % 3;
    const m = (k + 2) % 3;
    const at = [cx - body.p[0], cy - body.p[1], cz - body.p[2]];
    return body.v[k] + body.w[l] * at[m] - body.w[m] * at[l];
  };
  const vx = speed(b, 0) - speed(a, 0);
  const vy = speed(b, 1) - speed(a, 1);
  const vz = speed(b, 2) - speed(a, 2);
  const closing = vx * nx + vy * ny + vz * nz;
  const mass = (a.mass * b.mass) / (a.mass + b.mass);
  const push = Math.max(0, STIFFNESS * overlap - BOUNCE_DRAG * closing) * mass;
  const rub = -FRICTION * mass;
  const fx = nx * push + (vx - nx * closing) * rub;
  const fy = ny * push + (vy - ny * closing) * rub;
  const fz = nz * push + (vz - nz * closing) * rub;
  pushAt(b, cx, cy, cz, fx, fy, fz, dt);
  pushAt(a, cx, cy, cz, -fx, -fy, -fz, dt);
};

const solveContacts = (bodies: Body[], dt: number) => {
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i];
      const b = bodies[j];
      const reach = (a.scale + b.scale) * REACH;
      const dx = a.p[0] - b.p[0];
      const dy = a.p[1] - b.p[1];
      const dz = a.p[2] - b.p[2];
      if (dx * dx + dy * dy + dz * dz > reach * reach) continue;
      for (let m = 0; m < 3; m++) for (let n = 0; n < 3; n++) touchBones(a, m * BONE, b, n * BONE, dt);
    }
  }
};

export { solveContacts };

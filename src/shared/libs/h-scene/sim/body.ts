import { LETTERS, type LetterName } from '../letters/letterforms';
import { fromEuler, multiply, rotate, type Quat, type Vec3 } from '../math';
import type { Finish } from '../render/finishes';

/** One floating letter: a rigid body made of three capsules (its bones). */
type Body = {
  letter: LetterName;
  finish: Finish;
  scale: number;
  mass: number;
  seed: number;
  p: Vec3;
  v: Vec3;
  q: Quat;
  /** Angular velocity, in world space. */
  w: Vec3;
  /** Where it lives and how it stands when nobody touches it. */
  home: Vec3;
  rest: Vec3;
  /** 0→1 while the pointer is upon it. */
  touch: number;
  /** World position of the bones: both ends and radius, seven numbers each. */
  bones: Float32Array;
  color: Vec3;
  second: Vec3;
  glow: number;
};

type BodyLook = Pick<Body, 'letter' | 'finish' | 'scale' | 'seed' | 'home' | 'rest' | 'p' | 'q' | 'color' | 'second'>;

const BONE = 7;
/** Rough inertia of an "H" of size 1, per unit of mass. */
const INERTIA = 0.55;

const createBody = (look: BodyLook): Body => ({
  ...look,
  mass: look.scale ** 2.4,
  v: [0, 0, 0],
  w: [0, 0, 0],
  touch: 0,
  bones: new Float32Array(BONE * 3),
  glow: 0,
});

const refreshBones = ({ letter, scale, p, q, bones }: Body) => {
  LETTERS[letter].bones.forEach(([ax, ay, bx, by, radius], i) => {
    const a = rotate([ax * scale, ay * scale, 0], q);
    const b = rotate([bx * scale, by * scale, 0], q);
    const at = i * BONE;
    for (let k = 0; k < 3; k++) {
      bones[at + k] = a[k] + p[k];
      bones[at + 3 + k] = b[k] + p[k];
    }
    bones[at + 6] = radius * scale;
  });
};

/** Force on a point of the letter: moves it and, off-centre, also spins it. */
const pushAt = (body: Body, x: number, y: number, z: number, fx: number, fy: number, fz: number, dt: number) => {
  const { p, v, w, mass, scale } = body;
  const move = dt / mass;
  const spin = move / (INERTIA * scale * scale);
  const rx = x - p[0];
  const ry = y - p[1];
  const rz = z - p[2];
  v[0] += fx * move;
  v[1] += fy * move;
  v[2] += fz * move;
  w[0] += (ry * fz - rz * fy) * spin;
  w[1] += (rz * fx - rx * fz) * spin;
  w[2] += (rx * fy - ry * fx) * spin;
};

/** Half turns that leave a symmetric "H" looking the same. */
const TWINS: Quat[] = [
  [0, 0, 0, 1],
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
];

/** Turns the letter back to a pose that can be read, by the shortest way. */
const springBack = (body: Body, pose: Vec3, stiffness: number, dt: number) => {
  const { q, w } = body;
  const upright = fromEuler(...pose);
  const twins = LETTERS[body.letter].isSymmetric ? TWINS : TWINS.slice(0, 1);
  let error: Quat = [0, 0, 0, 0];
  twins.forEach((twin) => {
    const goal = multiply(upright, twin);
    const candidate = multiply(goal, [-q[0], -q[1], -q[2], q[3]]);
    if (Math.abs(candidate[3]) > Math.abs(error[3])) error = candidate;
  });
  const side = error[3] < 0 ? -1 : 1;
  const sine = Math.hypot(error[0], error[1], error[2]);
  if (sine < 1e-5) return;
  const pull = ((2 * Math.asin(Math.min(1, sine))) / sine) * side * stiffness * dt;
  for (let k = 0; k < 3; k++) w[k] += error[k] * pull;
};

const integrate = (body: Body, drag: number, spinDrag: number, dt: number) => {
  const { p, v, w } = body;
  const keep = Math.exp(-drag * dt);
  const keepSpin = Math.exp(-spinDrag * dt);
  for (let k = 0; k < 3; k++) {
    v[k] *= keep;
    w[k] *= keepSpin;
    p[k] += v[k] * dt;
  }
  const turned = multiply([w[0] * dt * 0.5, w[1] * dt * 0.5, w[2] * dt * 0.5, 0], body.q);
  const next = body.q.map((value, k) => value + turned[k]) as Quat;
  const length = Math.hypot(...next);
  body.q = next.map((value) => value / length) as Quat;
};

export { BONE, createBody, integrate, pushAt, refreshBones, springBack };
export type { Body };

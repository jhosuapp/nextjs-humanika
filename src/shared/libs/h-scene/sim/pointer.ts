import { clamp, clamp01, cross, dot, ease, smooth, type Vec3 } from '../math';
import { BONE, pushAt, type Body } from './body';

/** Clearing that opens around the pointer… */
const CLEARING = 2.5;
const CLEARING_FORCE = 15;
/** …and what it hits when it runs into a letter. */
const FINGER = 0.34;
const FINGER_STIFFNESS = 85;
const FINGER_GRIP = 7;
const TOP_SPEED = 16;

/** The line of sight that goes through the pointer, in scene space. */
type Sight = { from: Vec3; to: Vec3 };

/**
 * Pointer with memory. Its strength builds up after coming in and fades where it
 * left, so nothing jumps; coming back somewhere else starts from zero there
 * instead of sweeping across the stage.
 */
const createPointer = () => {
  const state = { x: 0, y: 0, fromX: 0, fromY: 0, speedX: 0, speedY: 0, hold: 0 };
  let goalX = 0;
  let goalY = 0;
  let isInside = false;
  let isEntering = true;

  return {
    state,
    move: (x: number, y: number, inside: boolean) => {
      if (inside) {
        goalX = x;
        goalY = y;
        if (!isInside) isEntering = true;
      }
      isInside = inside;
    },
    /** Where the camera leans to: back to the centre when nobody is there. */
    lean: () => (isInside ? ([goalX, goalY] as const) : ([0, 0] as const)),
    update: (dt: number) => {
      if (isEntering && state.hold < 0.02) {
        state.x = goalX;
        state.y = goalY;
        isEntering = false;
      }
      const x = state.x + (goalX - state.x) * ease(11, dt);
      const y = state.y + (goalY - state.y) * ease(11, dt);
      if (dt) {
        state.speedX = (x - state.x) / dt;
        state.speedY = (y - state.y) / dt;
      }
      state.fromX = state.x;
      state.fromY = state.y;
      state.x = x;
      state.y = y;
      const isHolding = isInside && !isEntering;
      state.hold = clamp01(state.hold + (isHolding ? dt / 0.8 : -dt / 0.4));
    },
  };
};

type Pointer = ReturnType<typeof createPointer>;

/** Closest points between the line of sight and a bone. */
const sightToBone = ({ from, to }: Sight, bones: Float32Array, at: number) => {
  const a: Vec3 = [bones[at], bones[at + 1], bones[at + 2]];
  const ab: Vec3 = [bones[at + 3] - a[0], bones[at + 4] - a[1], bones[at + 5] - a[2]];
  const away: Vec3 = [a[0] - from[0], a[1] - from[1], a[2] - from[2]];
  const along = dot(ab, to);
  const flat = dot(ab, ab) - along * along;
  const h = clamp01(flat > 1e-5 ? (along * dot(away, to) - dot(ab, away)) / flat : 0.5);
  const on: Vec3 = [a[0] + ab[0] * h, a[1] + ab[1] * h, a[2] + ab[2] * h];
  const t = dot([on[0] - from[0], on[1] - from[1], on[2] - from[2]], to);
  return { on, off: [on[0] - from[0] - to[0] * t, on[1] - from[1] - to[1] * t, on[2] - from[2] - to[2] * t] as Vec3 };
};

/** Lets the pointer act on the letters. `drift` is its speed in the scene. */
const pushWithPointer = (bodies: Body[], sight: Sight, drift: Vec3, hold: number, dt: number) => {
  const strength = smooth(hold);
  bodies.forEach((body) => {
    const { p, bones, mass } = body;
    const gap: Vec3 = [p[0] - sight.from[0], p[1] - sight.from[1], p[2] - sight.from[2]];
    const along = dot(gap, sight.to);
    const off: Vec3 = [gap[0] - sight.to[0] * along, gap[1] - sight.to[1] * along, gap[2] - sight.to[2] * along];
    const distance = Math.hypot(...off) || 1;
    const radius = CLEARING + body.scale * 0.5;
    const near = smooth(clamp01(1 - distance / radius)) * strength;
    body.touch += (near - body.touch) * ease(5, dt);
    if (near < 1e-4) return;

    const force = (near * CLEARING_FORCE * dt) / distance;
    for (let k = 0; k < 3; k++) body.v[k] += off[k] * force + sight.to[k] * near * 4 * dt;

    for (let i = 0; i < 3; i++) {
      const at = i * BONE;
      const hit = sightToBone(sight, bones, at);
      const reach = Math.hypot(...hit.off) || 1e-4;
      const depth = bones[at + 6] + FINGER * strength - reach;
      if (depth <= 0) continue;
      const arm: Vec3 = [hit.on[0] - p[0], hit.on[1] - p[1], hit.on[2] - p[2]];
      const swing = cross(body.w, arm);
      const pushOut = (FINGER_STIFFNESS * depth * mass * strength) / reach;
      const grip = FINGER_GRIP * mass * strength;
      const f = [0, 1, 2].map(
        (k) => hit.off[k] * pushOut + clamp(drift[k] - body.v[k] - swing[k], -TOP_SPEED, TOP_SPEED) * grip,
      );
      pushAt(body, hit.on[0], hit.on[1], hit.on[2], f[0], f[1], f[2], dt);
    }
  });
};

export { createPointer, pushWithPointer };
export type { Pointer, Sight };

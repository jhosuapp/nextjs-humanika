import { clamp01, lerp, smooth, type Vec3 } from '../math';
import { integrate, refreshBones, springBack, type Body } from './body';
import { solveContacts } from './contacts';
import type { Formation, Layout } from './layout';
import { pushWithPointer, type Sight } from './pointer';

/** What surrounds the letters on each frame. */
type World = {
  time: number;
  /** Eased scroll progress and how much it is still behind. */
  progress: number;
  lag: number;
  /** Half of the box the letters spread over, in scene units. */
  reach: Vec3;
  sight: Sight;
  /** Speed of the pointer in the scene and its strength (0…1). */
  drift: Vec3;
  hold: number;
};

const MAX_STEP = 1 / 120;
/** How much letters turn to the viewer: 0 never, 1 always square to them. */
const FACING = 0.85;

/** Slow, never-repeating sway: letters are always turning a little. Those at
 *  the sides also turn towards the viewer, or they would be seen edge-on. */
const swayPose = ({ rest, seed, p }: Body, { time, sight }: World): Vec3 => {
  const phase = seed * 40;
  const [eyeX, eyeY, eyeZ] = sight.from;
  const depth = eyeZ - p[2];
  return [
    rest[0] + Math.sin(time * 0.31 + phase) * 0.2 - Math.atan2(eyeY - p[1], depth) * FACING,
    rest[1] + Math.sin(time * 0.23 + phase * 1.7) * 0.3 + Math.atan2(eyeX - p[0], depth) * FACING,
    rest[2] + Math.sin(time * 0.19 + phase * 2.3) * 0.16,
  ];
};

/** Letters spread over the whole stage; they float, lean on each other and
 *  make way for the pointer, but always come back to their spot. */
const floatStep = (bodies: Body[], world: World, dt: number) => {
  const { time, reach, lag } = world;
  bodies.forEach((body) => {
    refreshBones(body);
    const { home, p, v, seed, touch } = body;
    for (let k = 0; k < 3; k++) {
      const sway = Math.sin(time * 0.36 + seed * 50 + k * 2.1) * 0.24;
      v[k] += (home[k] * reach[k] + sway - p[k]) * 3 * dt;
    }
    // Scrolling drags them a little, the near ones more.
    v[1] += lag * (9 + p[2]) * dt;
    springBack(body, swayPose(body, world), 2.6 * (1 - touch * 0.85), dt);
  });
  pushWithPointer(bodies, world.sight, world.drift, world.hold, dt);
  solveContacts(bodies, dt);
  bodies.forEach((body) => integrate(body, 2.5, lerp(1.9, 1, body.touch), dt));
};

const arrival = (progress: number, delay: number) => smooth(clamp01((progress * 1.35 - delay) / 0.95));

const LOOSE_SIZE = 1.8;

/** Loose letters that lock one by one into the big "H". */
const lockStep = ({ bodies, slots, delays, sizes }: Layout, world: World, dt: number) => {
  const { time, progress } = world;
  bodies.forEach((body, i) => {
    const { home, p, v, seed } = body;
    const t = arrival(progress, delays[i]);
    body.scale = sizes[i] * lerp(LOOSE_SIZE, 1, t);
    refreshBones(body);
    for (let k = 0; k < 3; k++) {
      const sway = Math.sin(time * 0.4 + seed * 50 + k * 2) * 0.35 * (1 - t);
      v[k] += (lerp(home[k], slots[i][k], t) + sway - p[k]) * (6 + t * 26) * dt;
    }
    const pose = swayPose(body, world);
    springBack(body, [pose[0] * (1 - t), pose[1] * (1 - t), pose[2] * (1 - t)], 3 + t * 34, dt);
  });
  pushWithPointer(bodies, world.sight, world.drift, world.hold * lerp(1, 0.7, progress), dt);
  bodies.forEach((body, i) => {
    const t = arrival(progress, delays[i]);
    integrate(body, 5, lerp(2.4, 7, t), dt);
  });
};

const createSimulation = (formation: Formation, layout: Layout) => ({
  advance: (world: World, dt: number) => {
    const steps = Math.ceil(dt / MAX_STEP);
    for (let step = 0; step < steps; step++) {
      if (formation === 'assemble') lockStep(layout, world, dt / steps);
      else floatStep(layout.bodies, world, dt / steps);
    }
  },
});

export { createSimulation };
export type { World };

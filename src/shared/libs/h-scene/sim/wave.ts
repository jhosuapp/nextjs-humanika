import { clamp01, lerp, smooth, type Vec3 } from '../math';
import { PALETTES } from '../render/finishes';
import type { Body } from './body';

const SPEED = 13;
const KICK = 5.5;
const REPAINT = 0.45;
const LIFE = 4;

/** A click sends a wave through the letters: as it passes, each one gets a
 *  shove and turns to the next palette of the brand. */
const createWave = (bodies: Body[]) => {
  let palette = 0;
  let age = Infinity;
  let origin: Vec3 = [0, 0, 0];
  const before = bodies.map(({ color, second }) => ({ color, second }));
  const isWaiting = bodies.map(() => false);

  const kick = (body: Body, dx: number, dy: number, distance: number) => {
    const force = KICK * Math.exp(-distance * 0.16);
    const turn = body.seed > 0.5 ? 1 : -1;
    body.v[0] += (dx / distance) * force;
    body.v[1] += (dy / distance) * force;
    body.v[2] += force * 0.35;
    body.w[0] -= (dy / distance) * force * 0.7;
    body.w[1] += (dx / distance) * force * 0.7;
    body.w[2] += turn * force * 0.35;
  };

  return {
    start: (at: Vec3) => {
      palette = (palette + 1) % PALETTES.length;
      origin = at;
      age = 0;
      bodies.forEach(({ color, second }, i) => {
        before[i] = { color: [...color], second: [...second] };
        isWaiting[i] = true;
      });
    },
    /** The front of the wave: how far it is and how strong it still is. */
    front: () => (age > LIFE ? { radius: 0, strength: 0 } : { radius: age * SPEED, strength: Math.exp(-age * 4) }),
    update: (dt: number) => {
      if (age > LIFE) return;
      age += dt;
      bodies.forEach((body, i) => {
        const dx = body.p[0] - origin[0];
        const dy = body.p[1] - origin[1];
        const distance = Math.hypot(dx, dy) || 1;
        const since = age - distance / SPEED;
        if (since <= 0) return;
        if (isWaiting[i]) {
          isWaiting[i] = false;
          kick(body, dx, dy, distance);
        }
        const mix = smooth(clamp01(since / REPAINT));
        const color = PALETTES[palette][body.finish.tone];
        const { second } = PALETTES[palette];
        for (let k = 0; k < 3; k++) {
          body.color[k] = lerp(before[i].color[k], color[k], mix);
          body.second[k] = lerp(before[i].second[k], second[k], mix);
        }
        body.glow = clamp01(since / 0.1) * Math.exp(-since * 4.5);
      });
    },
  };
};

export { createWave };

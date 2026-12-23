import { clamp01, ease, multiply, rotate, smooth, type Quat, type Vec3 } from './math';
import { aimCamera, viewHalfAt, type Camera } from './render/camera';
import type { PieceLook } from './render/piece-buffer';
import { createRenderer, type Quality } from './render/renderer';
import { createLayout, type Formation } from './sim/layout';
import { createPointer, type Sight } from './sim/pointer';
import { createSimulation, type World } from './sim/simulate';
import { createWave } from './sim/wave';

/**
 * Stage of glossy 3D "H", each one in a different typeface. Everything is made
 * in the browser: the letters are modelled from their outlines (`letters`), move
 * as rigid bodies (`sim`) and are lit like in a photo studio (`render`).
 * Loaded with a dynamic import by <HumanikaScene>, never in the main bundle.
 */
type HSceneOptions = {
  formation: Formation;
  /** One static frame, no loop (prefers-reduced-motion). */
  isStatic?: boolean;
  /** Horizontal shift of the subject, in screen halves (-1…1). */
  offsetX?: number;
};

type HScene = {
  setProgress: (value: number) => void;
  setPointer: (x: number, y: number, inside: boolean) => void;
  /** Sends a wave from a point of the canvas: a shove and new colours. */
  pulse: (x: number, y: number) => void;
  setActive: (active: boolean) => void;
  resize: () => void;
  destroy: () => void;
};

/** From best to cheapest; slow devices walk down the list and then stop. */
const LEVELS: (Quality & { ratio: number })[] = [
  { ratio: 1.5, neighbours: 8, hasMirror: true, hasTrail: true },
  { ratio: 1.25, neighbours: 6, hasMirror: true, hasTrail: true },
  { ratio: 1, neighbours: 4, hasMirror: false, hasTrail: false },
  { ratio: 0.75, neighbours: 2, hasMirror: false, hasTrail: false },
];
const SMALL_SCREEN_LEVEL = { ratio: 1.75, neighbours: 4, hasMirror: false, hasTrail: false };
/** Strength of the ring a click draws on the picture. */
const RING = 2.6;

/** Frames later than this are missed ones… unless the screen itself goes at
 *  that pace (30 Hz, or a phone saving battery), where only `SLOW_FRAME` counts. */
const LATE_FRAME = 25;
const SLOW_FRAME = 34;
/** Frames left out after a change, while the page is still busy. */
const WARM_UP = 60;
const WALL = { cluster: -4.2, assemble: -3, drift: -6 };
const SHADOW = { cluster: 1, assemble: 0.6, drift: 0.35 };

const createHScene = async (canvas: HTMLCanvasElement, options: HSceneOptions): Promise<HScene | null> => {
  const { formation, offsetX = 0 } = options;
  const isSmall = window.matchMedia('(max-width: 1023px)').matches;
  const isNarrow = canvas.clientWidth < canvas.clientHeight * 1.3 || canvas.clientWidth < 640;
  const layout = createLayout(formation, isNarrow, offsetX !== 0);
  const { bodies } = layout;
  // The big "H" turns as a whole, so it is drawn from turned copies.
  const isTurning = formation === 'assemble';
  const looks: PieceLook[] = isTurning ? bodies.map((body) => ({ ...body })) : bodies;

  const renderer = await createRenderer(canvas, looks, {
    detail: isSmall || isTurning ? 'light' : 'fine',
    isRich: !isSmall,
    wall: WALL[formation],
    shadow: SHADOW[formation],
  });
  if (!renderer) return null;
  const levels = isSmall ? [SMALL_SCREEN_LEVEL, ...LEVELS.slice(2)] : LEVELS;
  const simulation = createSimulation(formation, layout);
  const wave = createWave(bodies);
  const pointer = createPointer();
  // The camera follows in two steps, so it starts and stops gradually.
  const sway = { x: 0, y: 0, goalX: 0, goalY: 0 };
  const click = { x: 0, y: 0 };

  let level = 0;
  let aspect = 1;
  let progress = 0;
  let eased = 0;
  let time = 0;
  // Without a graphics card every frame is drawn by the processor.
  let isStatic = options.isStatic || renderer.isSoftware;
  let isActive = false;
  let raf = 0;
  let last = 0;
  let isScreenFast = false;
  let lateShare = 0;
  let warmUp = WARM_UP;

  /** Camera distance so the subject also fits portrait screens. */
  const distance = () => {
    const fit = aspect < 1 ? 1 + (1 / aspect - 1) * 0.55 : 1;
    if (formation !== 'cluster') return 10.8 * fit;
    // Tall stages step back, so letters keep a similar size in pixels.
    const tall = Math.max(1, Math.min(1.5, canvas.clientHeight / 520));
    return (10.2 - eased * 1.8) * Math.min(fit, 1.35) * tall;
  };

  const reach = (): Vec3 => {
    const half = viewHalfAt(distance());
    if (formation === 'drift') {
      const open = 0.98 - eased * 0.75;
      return [half * aspect * open, half * open, 3.2];
    }
    const open = 0.92 + eased * 0.4;
    // Shifted scenes keep the side with the copy freer.
    return [half * aspect * (offsetX ? 0.62 : 0.9) * open, half * 0.76 * open, 1.9];
  };

  const turnOf = (): number =>
    isTurning ? (1 - smooth(clamp01(eased * 1.1))) * 1.1 - 0.42 + sway.x * 0.22 : 0;

  const aim = (): Camera =>
    aimCamera(
      distance(),
      [Math.sin(time * 0.12) * 0.35 + sway.x * 0.9, 0.3 + sway.y * 0.5],
      aspect,
      offsetX,
    );

  /** Line of sight through a point of the canvas, in the space of the letters. */
  const sightAt = ({ eye, forward, right, up }: Camera, x: number, y: number, turn: number): Sight => {
    const back: Quat = [0, -Math.sin(turn / 2), 0, Math.cos(turn / 2)];
    const ray = [0, 1, 2].map((k) => forward[k] + right[k] * x + up[k] * y) as Vec3;
    const length = Math.hypot(...ray);
    return { from: rotate(eye, back), to: rotate([ray[0] / length, ray[1] / length, ray[2] / length], back) };
  };

  const worldFor = (camera: Camera, isAlone = false): World => {
    const turn = turnOf();
    const { x, y, speedX, speedY, hold } = pointer.state;
    const half = viewHalfAt(distance());
    const drift = rotate([speedX * half * aspect, speedY * half, 0], [0, -Math.sin(turn / 2), 0, Math.cos(turn / 2)]);
    return {
      time,
      progress: eased,
      lag: progress - eased,
      reach: reach(),
      sight: sightAt(camera, x, y, turn),
      drift,
      hold: isAlone ? 0 : hold,
    };
  };

  const render = (camera: Camera, dt = 0) => {
    if (isTurning) {
      const turn = turnOf();
      const around: Quat = [0, Math.sin(turn / 2), 0, Math.cos(turn / 2)];
      bodies.forEach((body, i) => {
        looks[i].p = rotate(body.p, around);
        looks[i].q = multiply(around, body.q);
        looks[i].glow = body.glow;
      });
    }
    const far = distance();
    const fog: [number, number] = formation === 'cluster' ? [far + 0.5, far + 9] : [far + 1, far + 9.5];
    const { radius, strength } = wave.front();
    const ring = { ...click, radius: radius / (2 * viewHalfAt(far)), strength: strength * RING };
    renderer.render(camera, fog, levels[level], dt ? { dt, pointer: pointer.state, ring } : undefined);
  };

  const frame = (dt: number) => {
    time += dt;
    eased += (progress - eased) * ease(6, dt);
    pointer.update(dt);
    const [leanX, leanY] = pointer.lean();
    const follow = ease(3, dt);
    sway.goalX += (leanX - sway.goalX) * follow;
    sway.goalY += (leanY - sway.goalY) * follow;
    sway.x += (sway.goalX - sway.x) * follow;
    sway.y += (sway.goalY - sway.y) * follow;
    const camera = aim();
    simulation.advance(worldFor(camera), dt);
    wave.update(dt);
    render(camera, dt);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    aspect = width / height;
    const ratio = Math.min(window.devicePixelRatio || 1, levels[level].ratio);
    renderer.resize(Math.round(width * ratio), Math.round(height * ratio));
    if (!isActive) render(aim());
  };

  /** Lets time run without drawing, to reach a settled pose. */
  const settle = (steps: number) => {
    for (let i = 0; i < steps; i++) simulation.advance(worldFor(aim(), true), 1 / 40);
  };

  /** One settled picture, with every letter in and the big "H" already made. */
  const freeze = () => {
    isStatic = true;
    isActive = false;
    if (isTurning) eased = 1;
    progress = eased;
    settle(200);
    render(aim());
  };

  /** Slow devices get a cheaper picture and, if that is not enough, a still
   *  one, instead of a page that scrolls badly. */
  const watchPace = (elapsed: number) => {
    isScreenFast ||= elapsed < LATE_FRAME;
    if (warmUp-- > 0) return;
    const isCheapest = level === levels.length - 1;
    const isLate = elapsed > (isScreenFast && !isCheapest ? LATE_FRAME : SLOW_FRAME);
    lateShare += (Number(isLate) - lateShare) * 0.02;
    if (lateShare < 0.3) return;
    lateShare = 0;
    warmUp = WARM_UP;
    if (isCheapest) freeze();
    else {
      level++;
      resize();
    }
  };

  const loop = (now: number) => {
    if (!isActive) return;
    const elapsed = last ? now - last : 16;
    last = now;
    frame(Math.min(elapsed / 1000, 1 / 24));
    watchPace(elapsed);
    if (isActive) raf = requestAnimationFrame(loop);
  };

  resize(); // first: the layout depends on the canvas proportions
  if (isStatic) freeze();
  else {
    if (isTurning) settle(40);
    render(aim());
  }

  return {
    setProgress: (value) => {
      if (!isStatic) progress = value;
    },
    setPointer: pointer.move,
    pulse: (x, y) => {
      if (!isActive) return;
      click.x = x;
      click.y = y;
      const { from, to } = sightAt(aim(), x, y, turnOf());
      const t = -from[2] / to[2];
      wave.start([from[0] + to[0] * t, from[1] + to[1] * t, 0]);
    },
    setActive: (active) => {
      if (isStatic || active === isActive) return;
      isActive = active;
      last = 0;
      warmUp = WARM_UP;
      cancelAnimationFrame(raf);
      if (active) raf = requestAnimationFrame(loop);
    },
    resize,
    destroy: () => {
      isActive = false;
      cancelAnimationFrame(raf);
      renderer.destroy();
    },
  };
};

export { createHScene };
export type { Formation, HScene, HSceneOptions };

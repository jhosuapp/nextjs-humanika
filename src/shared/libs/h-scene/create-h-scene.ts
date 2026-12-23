import { buildH } from "./geometry";
import { FRAGMENT, VERTEX } from "./shaders";

/**
 * Small dependency-free WebGL2 scene made of glossy "H" solids.
 *  - `cluster`: pieces floating evenly over the whole stage that gently make way
 *    for the pointer; `progress` (scroll) opens them and moves the camera in.
 *  - `assemble`: loose pieces that lock into one big "H" as `progress` goes 0→1.
 * Loaded with a dynamic import by <HumanikaScene>, never in the main bundle.
 */
type Vec3 = [number, number, number];
type Quat = [number, number, number, number];
type Formation = "cluster" | "assemble";
type Tone = "light" | "dark";

type HSceneOptions = {
  formation: Formation;
  /** One static frame, no loop (prefers-reduced-motion). */
  isStatic?: boolean;
  /** Horizontal shift of the subject, in screen halves (-1…1). */
  offsetX?: number;
  /** Tone of the stage behind, so far pieces fade into it. */
  tone?: Tone;
};

type HScene = {
  setProgress: (value: number) => void;
  setPointer: (x: number, y: number, inside: boolean) => void;
  setActive: (active: boolean) => void;
  resize: () => void;
  destroy: () => void;
};

type Piece = {
  p: Vec3;
  v: Vec3;
  home: Vec3;
  slot: Vec3;
  axis: Vec3;
  angle: number;
  spin: number;
  scale: number;
  delay: number;
};

// Brand palette in linear space: rgb + roughness.
const MATERIALS: [number, number, number, number][] = [
  [0.0, 0.44, 0.7, 0.12],
  [0.75, 0.82, 0.92, 0.45],
  [0.006, 0.014, 0.055, 0.06],
  [0.01, 0.82, 0.62, 0.2],
  [0.0, 0.15, 0.62, 0.1],
  [0.75, 0.82, 0.92, 0.25],
];
const FOG: Record<Tone, Vec3> = {
  light: [0.91, 0.935, 0.97],
  dark: [0.078, 0.078, 0.086],
};
const POINTER_RADIUS = 2.9;
const POINTER_FORCE = 25;
const IDLE_SPIN = 0.16;
const MAX_STEP = 1 / 120;
const FOV = 0.62;
const STRIDE = 12;

const random = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

/** Lets the browser breathe between setup steps (keeps long tasks short). */
const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 16));

const compile = async (gl: WebGL2RenderingContext) => {
  const program = gl.createProgram();
  const sources: [number, string][] = [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ];
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);

  // Asking for the link status blocks the main thread until the driver is done,
  // so wait for the background compile first where the browser can report it.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  if (parallel) {
    for (let i = 0; i < 120; i++) {
      if (gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) break;
      await nextTask();
    }
  }
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

/** Grid cells of a pixel "H" (7 × 8), used as targets by `assemble`. */
const letterSlots = (): [number, number, number][] => {
  const slots: [number, number, number][] = [];
  const step = 0.62;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 7; col++) {
      const isStem = col < 2 || col > 4;
      const isBar = row === 3 || row === 4;
      if (isStem || isBar) slots.push([(col - 3) * step, (row - 3.5) * step, 0]);
    }
  }
  return slots;
};

/** Evenly spread spots (best-candidate sampling) in a -1…1 box, so the pieces
 *  cover the stage without clumps or holes. */
const spreadHomes = (count: number, rnd: () => number): Vec3[] => {
  const homes: Vec3[] = [];
  while (homes.length < count) {
    let best: Vec3 = [0, 0, 0];
    let bestGap = -1;
    for (let c = 0; c < 24; c++) {
      const spot: Vec3 = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1];
      const gap = Math.min(
        9,
        ...homes.map((h) =>
          Math.hypot((h[0] - spot[0]) * 2.2, h[1] - spot[1], (h[2] - spot[2]) * 0.5),
        ),
      );
      if (gap > bestGap) {
        bestGap = gap;
        best = spot;
      }
    }
    homes.push(best);
  }
  return homes;
};

const createPieces = (formation: Formation, isNarrow: boolean): Piece[] => {
  const rnd = random(formation === "cluster" ? 77 : 41);
  const slots = formation === "assemble" ? letterSlots() : [];
  const count = formation === "assemble" ? slots.length : isNarrow ? 13 : 22;
  const spots = formation === "cluster" ? spreadHomes(count, rnd) : [];

  return Array.from({ length: count }, (_, i) => {
    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(2 * rnd() - 1);
    const radius = formation === "assemble" ? 3.2 + rnd() * 3.4 : 2 + rnd() * 2.4;
    const home: Vec3 = spots[i] ?? [
      Math.sin(phi) * Math.cos(theta) * radius * 1.7,
      Math.cos(phi) * radius * 0.8,
      Math.sin(phi) * Math.sin(theta) * radius * 0.8,
    ];
    const axis = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
    const len = Math.hypot(axis[0], axis[1], axis[2]) || 1;
    return {
      p: formation === "cluster"
        ? [home[0] * 9, home[1] * 4.5, home[2] * 2 - 7]
        : [home[0] * 2.4, home[1] * 2.4, home[2] - 6],
      v: [0, 0, 0],
      home,
      slot: slots[i] ?? [0, 0, 0],
      axis: [axis[0] / len, axis[1] / len, axis[2] / len],
      angle: rnd() * Math.PI * 2,
      spin: 0.1 + rnd() * 0.25,
      scale: formation === "assemble" ? 0.3 : 0.72 + rnd() * 0.45,
      delay: rnd() * 0.35,
    };
  });
};

const createHScene = async (
  canvas: HTMLCanvasElement,
  options: HSceneOptions,
): Promise<HScene | null> => {
  const { formation, isStatic = false, offsetX = 0, tone = "light" } = options;
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const program = gl && (await compile(gl));
  if (!gl || !program) return null;

  await nextTask();
  const mesh = buildH();
  await nextTask();
  const pieces = createPieces(formation, canvas.clientWidth < canvas.clientHeight * 1.3);
  const data = new Float32Array(pieces.length * STRIDE);
  pieces.forEach((_, i) => data.set(MATERIALS[i % MATERIALS.length], i * STRIDE + 8));

  const vao = gl.createVertexArray();
  const meshBuffer = gl.createBuffer();
  const instanceBuffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, meshBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  [0, 1].forEach((loc) => {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, loc * 12);
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  [2, 3, 4].forEach((loc, i) => {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, STRIDE * 4, i * 16);
    gl.vertexAttribDivisor(loc, 1);
  });

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uProj = uniform("uProj");
  const uCam = uniform("uCam");
  const uFogRange = uniform("uFogRange");
  gl.useProgram(program);
  gl.uniform3fv(uniform("uFog"), FOG[tone]);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  let ratio = 1;
  let aspect = 1;
  let quality = Math.min(window.devicePixelRatio || 1, 1.75);
  let progress = 0;
  let eased = 0;
  let isActive = false;
  let raf = 0;
  let last = 0;
  let time = 0;
  let slowFrames = 0;
  const pointer = { x: 0, y: 0, inside: false, sx: 0, sy: 0, hold: 0, isEntering: true };
  // Camera sway: its own slow follow, in two
  // stages, so it starts gradually when the pointer enters.
  const sway = { x: 0, y: 0, goalX: 0, goalY: 0 };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    aspect = w / h;
    ratio = quality;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (!isActive) draw(0);
  };

  /** Camera distance so the subject also fits portrait screens. */
  const cameraZ = () => {
    const fit = aspect < 1 ? 1 + (1 / aspect - 1) * 0.55 : 1;
    if (formation === "assemble") return 10.8 * fit;
    // Tall stages step back, so pieces keep a similar size in pixels.
    const tall = Math.max(1, Math.min(1.5, canvas.clientHeight / 520));
    return (10.2 - eased * 1.8) * Math.min(fit, 1.35) * tall;
  };

  const simulateCluster = (dt: number) => {
    const viewHalf = Math.tan(FOV / 2) * cameraZ();
    const px = (pointer.sx - offsetX) * viewHalf * aspect;
    const py = pointer.sy * viewHalf;
    const open = 0.94 + eased * 0.4;
    // Shifted scenes keep the side with the copy freer.
    const reach: Vec3 = [
      viewHalf * aspect * (offsetX ? 0.6 : 0.9) * open,
      viewHalf * 0.78 * open,
      2.1,
    ];
    const damping = Math.exp(-2.7 * dt);

    pieces.forEach((a, i) => {
      for (let k = 0; k < 3; k++) {
        const drift = Math.sin(time * 0.38 + i * 1.7 + k * 2.1) * 0.28;
        a.v[k] += (a.home[k] * reach[k] + drift - a.p[k]) * 3 * dt;
      }

      // The pointer opens a soft clearing: the push grows gradually from the
      // edge and fades in and out, so nothing jumps when it enters or leaves.
      const dx = a.p[0] - px;
      const dy = a.p[1] - py;
      const d = Math.hypot(dx, dy) || 1;
      const near = smooth(clamp01(1 - d / POINTER_RADIUS)) * smooth(pointer.hold);
      a.v[0] += (dx / d) * near * POINTER_FORCE * dt;
      a.v[1] += (dy / d) * near * POINTER_FORCE * dt;
      a.v[2] -= near * POINTER_FORCE * 0.3 * dt;

      // Turns a little faster while pushed and eases back to the idle spin.
      a.spin += (IDLE_SPIN + near * 1.5 - a.spin) * (1 - Math.exp(-2.5 * dt));
      a.angle += a.spin * dt;
    });

    // Soft separation, so neighbours never cross each other.
    for (let i = 0; i < pieces.length; i++) {
      for (let j = i + 1; j < pieces.length; j++) {
        const a = pieces[i];
        const b = pieces[j];
        const gap: Vec3 = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]];
        const min = (a.scale + b.scale) * 1.02;
        const d = Math.hypot(...gap) || 1;
        if (d >= min) continue;
        const push = ((min - d) / d) * 9 * dt;
        for (let k = 0; k < 3; k++) {
          a.v[k] -= gap[k] * push;
          b.v[k] += gap[k] * push;
        }
      }
    }

    pieces.forEach((a) => {
      for (let k = 0; k < 3; k++) {
        a.v[k] *= damping;
        a.p[k] += a.v[k] * dt;
      }
    });
  };

  const simulateLetter = (dt: number) => {
    const viewHalf = Math.tan(FOV / 2) * cameraZ();
    const px = pointer.sx * viewHalf * aspect - offsetX * viewHalf * aspect;
    const py = pointer.sy * viewHalf;
    const damping = Math.exp(-5 * dt);

    pieces.forEach((a, i) => {
      a.angle += a.spin * dt;
      const t = smooth(clamp01((eased * 1.35 - a.delay) / 0.95));
      for (let k = 0; k < 3; k++) {
        const drift = Math.sin(time * 0.4 + i * 1.3 + k * 2) * 0.35 * (1 - t);
        const target = a.home[k] * (1 - t) + a.slot[k] * t + drift;
        a.v[k] += (target - a.p[k]) * (6 + t * 26) * dt;
      }
      if (pointer.hold > 0) {
        const dx = a.p[0] - px;
        const dy = a.p[1] - py;
        const d = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, 2.1 - d) * 20 * (1 - eased * 0.4) * smooth(pointer.hold);
        a.v[0] += (dx / d) * force * dt;
        a.v[1] += (dy / d) * force * dt;
        a.spin = Math.min(1.2, a.spin + force * 0.004);
      }
      a.spin += (0.18 - a.spin) * 0.4 * dt;
      for (let k = 0; k < 3; k++) {
        a.v[k] *= damping;
        a.p[k] += a.v[k] * dt;
      }
    });
  };

  const simulate = formation === "cluster" ? simulateCluster : simulateLetter;

  const draw = (dt: number) => {
    const isCluster = formation === "cluster";
    eased += (progress - eased) * (dt ? 1 - Math.exp(-6 * dt) : 1);
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-7 * dt));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-7 * dt));
    // A new entry first lets the previous push fade, then starts from zero at
    // the new spot instead of sweeping across the stage.
    if (pointer.isEntering && pointer.hold < 0.02) {
      pointer.sx = pointer.x;
      pointer.sy = pointer.y;
      pointer.isEntering = false;
    }
    const isHolding = pointer.inside && !pointer.isEntering;
    pointer.hold = clamp01(pointer.hold + (isHolding ? dt / 0.9 : -dt / 0.45));
    const swayEase = 1 - Math.exp(-3 * dt);
    sway.goalX += ((pointer.inside ? pointer.x : 0) - sway.goalX) * swayEase;
    sway.goalY += ((pointer.inside ? pointer.y : 0) - sway.goalY) * swayEase;
    sway.x += (sway.goalX - sway.x) * swayEase;
    sway.y += (sway.goalY - sway.y) * swayEase;
    const steps = Math.ceil(dt / MAX_STEP);
    for (let step = 0; step < steps; step++) simulate(dt / steps);

    // Whole-group turn: follows the pointer and the scroll.
    const turn = isCluster
      ? Math.sin(time * 0.12) * 0.05 + sway.x * 0.05 + eased * 0.2
      : (1 - smooth(clamp01(eased * 1.1))) * 1.1 - 0.42 + sway.x * 0.22;
    const c = Math.cos(turn);
    const s = Math.sin(turn);

    pieces.forEach((a, i) => {
      const settle = isCluster ? 0 : smooth(clamp01((eased * 1.35 - a.delay) / 0.95));
      const half = (a.angle * (1 - settle)) / 2;
      const sh = Math.sin(half);
      const q: Quat = [a.axis[0] * sh, a.axis[1] * sh, a.axis[2] * sh, Math.cos(half)];
      // qTurn * q, with qTurn a rotation around Y.
      const ty = Math.sin(turn / 2);
      const tw = Math.cos(turn / 2);
      const o = i * STRIDE;
      data[o] = a.p[0] * c + a.p[2] * s;
      data[o + 1] = a.p[1];
      data[o + 2] = -a.p[0] * s + a.p[2] * c;
      data[o + 3] = a.scale;
      data[o + 4] = tw * q[0] + ty * q[2];
      data[o + 5] = tw * q[1] + ty * q[3];
      data[o + 6] = tw * q[2] - ty * q[0];
      data[o + 7] = tw * q[3] - ty * q[1];
    });

    const f = 1 / Math.tan(FOV / 2);
    const near = 0.5;
    const far = 60;
    gl.uniformMatrix4fv(uProj, false, [
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      -offsetX, 0, (far + near) / (near - far), -1,
      0, 0, (2 * far * near) / (near - far), 0,
    ]);
    gl.uniform3f(uCam, sway.x * 0.5, sway.y * 0.35 + 0.3, cameraZ());
    // Follows the camera, so pieces keep their colour on every stage size.
    const eye = cameraZ();
    gl.uniform2f(uFogRange, isCluster ? eye : 13, isCluster ? eye + 9 : 24);
    gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.length / 6, pieces.length);
  };

  const loop = (now: number) => {
    if (!isActive) return;
    const elapsed = last ? now - last : 16;
    last = now;
    const dt = Math.min(elapsed / 1000, 1 / 24);
    time += dt;
    draw(dt);

    // Adaptive quality: lower the resolution on slow devices and, if that is
    // not enough, freeze the scene instead of hurting scroll and INP.
    slowFrames = elapsed > 34 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 12) {
      slowFrames = 0;
      if (quality <= 0.75) {
        isActive = false;
        return;
      }
      quality = Math.max(0.75, quality * 0.65);
      resize();
    }
    raf = requestAnimationFrame(loop);
  };

  // The cluster flies in from outside; a static frame needs the settled pose.
  const settle = isStatic ? 260 : formation === "cluster" ? 0 : 40;
  resize(); // first: the layout depends on the canvas proportions
  for (let i = 0; i < settle; i++) simulate(1 / 40);
  draw(0);

  return {
    setProgress: (value) => {
      progress = value;
      if (!isStatic) return;
      // No loop here: jump straight to the assembled pose.
      if (formation === "assemble") {
        eased = value;
        for (let i = 0; i < 150; i++) simulate(1 / 40);
      }
      draw(0);
    },
    setPointer: (x, y, inside) => {
      // On leave it keeps the last spot: the push fades there instead of sliding.
      if (inside) {
        pointer.x = x;
        pointer.y = y;
        if (!pointer.inside) pointer.isEntering = true;
      }
      pointer.inside = inside;
    },
    setActive: (active) => {
      if (isStatic || active === isActive) return;
      isActive = active;
      last = 0;
      cancelAnimationFrame(raf);
      if (active) raf = requestAnimationFrame(loop);
    },
    resize,
    destroy: () => {
      isActive = false;
      cancelAnimationFrame(raf);
      gl.deleteBuffer(meshBuffer);
      gl.deleteBuffer(instanceBuffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      // Browsers keep few WebGL contexts alive: free it as soon as the page goes.
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
};

export { createHScene };
export type { Formation, HScene, HSceneOptions, Tone };

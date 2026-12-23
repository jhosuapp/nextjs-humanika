import { FRAGMENT, VERTEX } from './shaders';

/**
 * Photo with real depth: a small WebGL2 canvas drawn over an <img>. The near
 * figures travel further than the background and whatever is not at the depth
 * under the pointer goes out of focus while it moves.
 * One view is moved from photo to photo: see depth-pool.ts.
 */
type DepthView = {
  /** Box the canvas is in now; `null` when it is free. */
  layer: HTMLElement | null;
  usedAt: number;
  isLost: boolean;
  load: (layer: HTMLElement, photo: HTMLImageElement, depth: HTMLImageElement) => void;
  /** Pointer inside the frame, 0…1 on both axes. */
  move: (x: number, y: number) => void;
  leave: () => void;
  release: () => void;
};

const SHIFT = 0.021;
const ZOOM = 0.035;
const BLUR = 0.011;

const createDepthView = (): DepthView | null => {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const textures = [0, 1].map((unit) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  });
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(uniform('uPhoto'), 0);
  gl.uniform1i(uniform('uDepth'), 1);
  const u = {
    cover: uniform('uCover'),
    shift: uniform('uShift'),
    pointer: uniform('uPointer'),
    zoom: uniform('uZoom'),
    blur: uniform('uBlur'),
    aspect: uniform('uAspect'),
  };

  const target = { x: 0.5, y: 0.5, on: 0 };
  const now = { x: 0.5, y: 0.5, on: 0, blur: 0 };
  let photoAspect = 1;
  let frame = 0;
  let last = 0;

  const draw = () => {
    const ratio = Math.min(window.devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const aspect = width / height;
    gl.uniform2f(u.cover, Math.min(1, aspect / photoAspect), Math.min(1, photoAspect / aspect));
    gl.uniform2f(u.shift, (now.x - 0.5) * 2 * SHIFT, (now.y - 0.5) * 2 * SHIFT);
    gl.uniform2f(u.pointer, now.x, now.y);
    gl.uniform1f(u.zoom, 1 + now.on * ZOOM);
    gl.uniform1f(u.blur, now.blur * BLUR);
    gl.uniform1f(u.aspect, photoAspect);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const tick = (time: number) => {
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    const ease = 1 - Math.exp(-5 * dt);
    const dx = (target.x - now.x) * ease;
    const dy = (target.y - now.y) * ease;
    now.x += dx;
    now.y += dy;
    now.on += (target.on - now.on) * ease;
    // Out of focus while the view travels, sharp again when it settles.
    const travel = dt > 0 ? Math.min(1, (Math.hypot(dx, dy) / dt) * 0.9) : 0;
    now.blur += (travel - now.blur) * (1 - Math.exp((travel > now.blur ? -9 : -3.5) * dt));
    draw();

    const isResting =
      Math.abs(target.x - now.x) + Math.abs(target.y - now.y) + Math.abs(target.on - now.on) < 0.002 &&
      now.blur < 0.01;
    if (!isResting) {
      frame = requestAnimationFrame(tick);
      return;
    }
    frame = 0;
    // Back at rest the photo underneath is the same picture.
    if (!target.on) canvas.style.visibility = 'hidden';
  };

  const wake = () => {
    if (frame) return;
    last = performance.now();
    canvas.style.visibility = 'visible';
    frame = requestAnimationFrame(tick);
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.style.visibility = 'hidden';
  };

  const view: DepthView = {
    layer: null,
    usedAt: 0,
    isLost: false,
    load: (layer, photo, depth) => {
      stop();
      Object.assign(target, { x: 0.5, y: 0.5, on: 0 });
      Object.assign(now, { x: 0.5, y: 0.5, on: 0, blur: 0 });
      [photo, depth].forEach((image, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      });
      photoAspect = photo.naturalWidth / photo.naturalHeight;
      layer.append(canvas);
      view.layer = layer;
      view.usedAt = performance.now();
      draw();
    },
    move: (x, y) => {
      Object.assign(target, { x, y, on: 1 });
      view.usedAt = performance.now();
      wake();
    },
    leave: () => {
      Object.assign(target, { x: 0.5, y: 0.5, on: 0 });
      wake();
    },
    release: () => {
      stop();
      canvas.remove();
      view.layer = null;
    },
  };
  canvas.addEventListener('webglcontextlost', () => {
    view.isLost = true;
    view.release();
  });
  return view;
};

export { createDepthView };
export type { DepthView };

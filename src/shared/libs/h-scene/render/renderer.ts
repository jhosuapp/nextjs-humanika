import type { Detail, LetterName } from '../letters/letterforms';
import { loadLetters } from '../letters/load-letters';
import { VERTEX_SIZE, type PackedMesh } from '../letters/mesh';
import type { Camera } from './camera';
import { STAGE, STAGE_INK } from './finishes';
import { compileProgram, createTarget, nextTask, resolveTarget, type Program } from './gl';
import { createPieceBuffer, type PieceLook } from './piece-buffer';
import { buildRig } from './rig';
import { LETTER_FRAGMENT, LETTER_VERTEX } from './shaders/letter';
import { SCREEN_VERTEX, SHADOW_FRAGMENT, WALL_FRAGMENT } from './shaders/screen';
import { createTrail, type Stir } from './trail';

type RendererOptions = {
  detail: Detail;
  /** Offscreen passes: real frosted glass and the liquid trail. Off on phones. */
  isRich: boolean;
  /** Depth of the wall that receives the shadows, and how dark they are. */
  wall: number;
  shadow: number;
};

type Quality = {
  /** Neighbours that shade each letter. */
  neighbours: number;
  hasMirror: boolean;
  hasTrail: boolean;
};

type LetterMesh = { vao: WebGLVertexArrayObject; buffers: WebGLBuffer[]; count: number };
/** Letters of the same model and kind of finish, drawn in one call. */
type Batch = { letter: LetterName; first: number; count: number; isGlass: boolean };

const SHADOW_TINT = [0.05, 0.16, 0.32];
const SHADOW_STRENGTH = 0.26;
const WALL_SCALE = 8;

/** True when there is no graphics card and the processor does its work. */
const isSoftwareRenderer = (gl: WebGL2RenderingContext) => {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return /swiftshader|llvmpipe|software|basic render/i.test(name);
};

const uploadMesh = (gl: WebGL2RenderingContext, { vertices, indices }: PackedMesh): LetterMesh => {
  const vao = gl.createVertexArray();
  const vertexBuffer = gl.createBuffer();
  const indexBuffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  // Position (3), normal and openness (4), most open direction (3).
  let offset = 0;
  [3, 4, 3].forEach((size, location) => {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, VERTEX_SIZE * 4, offset * 4);
    offset += size;
  });
  gl.bindVertexArray(null);
  return { vao, buffers: [vertexBuffer, indexBuffer], count: indices.length };
};

/** Pieces come sorted by finish and letter, so each run is one draw call. */
const toBatches = (pieces: PieceLook[]): Batch[] => {
  const batches: Batch[] = [];
  pieces.forEach(({ letter, finish }, row) => {
    const isGlass = finish.glass > 0;
    const last = batches[batches.length - 1];
    if (last && last.letter === letter && last.isGlass === isGlass) last.count++;
    else batches.push({ letter, first: row, count: 1, isGlass });
  });
  return batches;
};

const createRenderer = async (canvas: HTMLCanvasElement, pieces: PieceLook[], options: RendererOptions) => {
  const { detail, isRich, wall, shadow } = options;
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: !isRich,
    depth: !isRich,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;
  await nextTask();

  const batches = toBatches(pieces);
  // The letters are modelled while the graphics card gets its programs ready.
  const loading = loadLetters([...new Set(batches.map(({ letter }) => letter))], detail);
  const letterProgram = await compileProgram(gl, LETTER_VERTEX, LETTER_FRAGMENT);
  const wallProgram = await compileProgram(gl, SCREEN_VERTEX, WALL_FRAGMENT);
  const shadowProgram = await compileProgram(gl, SCREEN_VERTEX, SHADOW_FRAGMENT);
  if (!letterProgram || !wallProgram || !shadowProgram) return null;

  const meshes = new Map<LetterName, LetterMesh>();
  (await loading).forEach((mesh, letter) => meshes.set(letter, uploadMesh(gl, mesh)));
  await nextTask();

  const screen = gl.createVertexArray();
  const buffer = createPieceBuffer(gl, pieces.length);
  const shadows = createTarget(gl);
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
  const scene = isRich ? createTarget(gl, { samples, hasDepth: true }) : null;
  const behind = isRich ? createTarget(gl, { hasMips: true }) : null;
  const hasGlass = batches.some(({ isGlass }) => isGlass);

  const rig = buildRig();
  const useStudio = ({ handle, at }: Program) => {
    gl.useProgram(handle);
    gl.uniform1i(at('uPieces'), 0);
    gl.uniform3fv(at('uBoxAt'), rig.at);
    gl.uniform3fv(at('uBoxU'), rig.u);
    gl.uniform3fv(at('uBoxV'), rig.v);
    gl.uniform3fv(at('uBoxLight'), rig.light);
    gl.uniform3f(at('uSky'), 0.8, 0.88, 0.98);
    gl.uniform3f(at('uFloor'), 0.36, 0.43, 0.56);
  };
  [letterProgram, wallProgram].forEach(useStudio);
  gl.useProgram(shadowProgram.handle);
  gl.uniform1i(shadowProgram.at('uImage'), 1);
  gl.uniform4fv(shadowProgram.at('uTint'), [...SHADOW_TINT, SHADOW_STRENGTH * shadow]);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  const bindTexture = (unit: number, texture: WebGLTexture | null) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  };
  const drawScreen = () => {
    gl.bindVertexArray(screen);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const trail = isRich ? await createTrail(gl, drawScreen, STAGE_INK) : null;

  /** Nearest first, so the graphics card skips what ends up hidden. */
  const sortBatches = () => {
    const depthOf = ({ first, count }: Batch) => Math.max(...pieces.slice(first, first + count).map(({ p }) => p[2]));
    batches.sort((a, b) => depthOf(b) - depthOf(a));
  };

  const drawBatches = (isGlass: boolean) => {
    batches.forEach((batch) => {
      const mesh = meshes.get(batch.letter);
      if (!mesh || batch.isGlass !== isGlass) return;
      gl.uniform1i(letterProgram.at('uFirst'), batch.first);
      gl.bindVertexArray(mesh.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0, batch.count);
    });
  };

  const resize = (width: number, height: number) => {
    canvas.width = width;
    canvas.height = height;
    shadows.resize(Math.max(8, Math.round(width / WALL_SCALE)), Math.max(8, Math.round(height / WALL_SCALE)));
    scene?.resize(width, height);
    behind?.resize(width, height);
    trail?.resize(width, height);
  };

  const render = (camera: Camera, fog: [number, number], quality: Quality, stir?: Stir) => {
    const { width, height } = canvas;
    bindTexture(0, null);
    buffer.write(pieces, quality.neighbours);
    bindTexture(0, buffer.texture);
    sortBatches();

    // 1 · Shadows on the wall.
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadows.framebuffer);
    gl.viewport(0, 0, shadows.width, shadows.height);
    gl.useProgram(wallProgram.handle);
    gl.uniform3fv(wallProgram.at('uEye'), camera.eye);
    gl.uniform3fv(wallProgram.at('uForward'), camera.forward);
    gl.uniform3fv(wallProgram.at('uRight'), camera.right);
    gl.uniform3fv(wallProgram.at('uUp'), camera.up);
    gl.uniform1f(wallProgram.at('uWall'), wall);
    gl.uniform1i(wallProgram.at('uCount'), pieces.length);
    drawScreen();

    // 2 · Wall and opaque letters.
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene?.framebuffer ?? null);
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(shadowProgram.handle);
    bindTexture(1, shadows.texture);
    drawScreen();
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(letterProgram.handle);
    gl.uniformMatrix4fv(letterProgram.at('uProjection'), false, camera.matrix);
    gl.uniform3fv(letterProgram.at('uEye'), camera.eye);
    gl.uniform3fv(letterProgram.at('uStage'), STAGE);
    gl.uniform2fv(letterProgram.at('uFog'), fog);
    gl.uniform2f(letterProgram.at('uScreen'), width, height);
    gl.uniform1i(letterProgram.at('uNeighbours'), quality.neighbours);
    gl.uniform1i(letterProgram.at('uHasMirror'), quality.hasMirror ? 1 : 0);
    gl.uniform1i(letterProgram.at('uHasBehind'), 0);
    gl.uniform1i(letterProgram.at('uBehind'), 1);
    drawBatches(false);

    // 3 · Frosted letters, over a blurred copy of what is behind them.
    if (hasGlass) {
      if (scene && behind) {
        resolveTarget(gl, scene, behind);
        bindTexture(1, behind.texture);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.bindFramebuffer(gl.FRAMEBUFFER, scene.framebuffer);
        gl.uniform1i(letterProgram.at('uHasBehind'), 1);
      }
      drawBatches(true);
    }

    // 4 · To the page, through the liquid trail while there is one.
    if (scene && behind && trail && quality.hasTrail && stir && trail.stir(stir)) {
      resolveTarget(gl, scene, behind);
      trail.draw(behind.texture, width, height);
    } else if (scene) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, scene.framebuffer);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    gl.bindVertexArray(null);
  };

  const destroy = () => {
    meshes.forEach(({ vao, buffers }) => {
      gl.deleteVertexArray(vao);
      buffers.forEach((item) => gl.deleteBuffer(item));
    });
    [letterProgram, wallProgram, shadowProgram].forEach(({ handle }) => gl.deleteProgram(handle));
    [shadows, scene, behind, trail].forEach((item) => item?.destroy());
    buffer.destroy();
    gl.deleteVertexArray(screen);
    // Browsers keep few WebGL contexts alive: free it as soon as the page goes.
    if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
  };

  return { render, resize, destroy, isSoftware: isSoftwareRenderer(gl) };
};

type Renderer = NonNullable<Awaited<ReturnType<typeof createRenderer>>>;

export { createRenderer };
export type { Quality, Renderer };

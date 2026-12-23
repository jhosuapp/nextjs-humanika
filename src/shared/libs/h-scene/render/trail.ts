import { clamp, clamp01, smooth, type Vec3 } from '../math';
import { compileProgram, createTarget } from './gl';
import { SCREEN_VERTEX } from './shaders/screen';
import { BEND_FRAGMENT, FLOW_FRAGMENT } from './shaders/trail';

/** What stirs the picture in a frame. Positions go from -1 to 1. */
type Stir = {
  dt: number;
  /** Where the pointer was, where it is, its speed and its strength (0…1). */
  pointer: { fromX: number; fromY: number; x: number; y: number; speedX: number; speedY: number; hold: number };
  /** Wave of a click; radius and strength in screen heights (per second). */
  ring: { x: number; y: number; radius: number; strength: number };
};

const FLOW_HEIGHT = 96;
const TOP_SPEED = 2.4;
/** Below this nobody can see it: the picture goes straight to the page. */
const STILL = 0.02;

/** Liquid trail of the pointer over the finished picture. Null where the
 *  browser cannot draw on half-float textures. */
const createTrail = async (gl: WebGL2RenderingContext, drawScreen: () => void, stage: Vec3) => {
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const flow = await compileProgram(gl, SCREEN_VERTEX, FLOW_FRAGMENT);
  const bend = await compileProgram(gl, SCREEN_VERTEX, BEND_FRAGMENT);
  if (!flow || !bend) return null;

  const fields = [createTarget(gl, { format: gl.RGBA16F }), createTarget(gl, { format: gl.RGBA16F })];
  let aspect = 1;
  let energy = 0;

  const bind = (unit: number, texture: WebGLTexture | null) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  };

  return {
    resize: (width: number, height: number) => {
      aspect = width / height;
      fields.forEach((field) => field.resize(Math.max(8, Math.round(FLOW_HEIGHT * aspect)), FLOW_HEIGHT));
      energy = 0;
    },
    /** Moves the field on; tells whether there is something to see. */
    stir: ({ dt, pointer, ring }: Stir): boolean => {
      const speedX = (pointer.speedX * aspect) / 2;
      const speedY = pointer.speedY / 2;
      const speed = Math.hypot(speedX, speedY);
      const strength = smooth(clamp01((speed - 0.05) / 0.5)) * smooth(pointer.hold);
      const isIdle = energy < STILL;
      energy = Math.max(energy * Math.exp(-dt * 2.8), Math.min(speed, TOP_SPEED) * strength, ring.strength);
      if (energy < STILL) return false;

      const [from, to] = fields;
      gl.disable(gl.DEPTH_TEST);
      if (isIdle) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, from.framebuffer);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.framebuffer);
      gl.viewport(0, 0, to.width, to.height);
      gl.useProgram(flow.handle);
      bind(1, from.texture);
      const slow = speed > TOP_SPEED ? TOP_SPEED / speed : 1;
      const toUv = (value: number) => value * 0.5 + 0.5;
      gl.uniform1i(flow.at('uFlow'), 1);
      gl.uniform4f(flow.at('uStroke'), toUv(pointer.fromX), toUv(pointer.fromY), toUv(pointer.x), toUv(pointer.y));
      gl.uniform3f(flow.at('uSpeed'), speedX * slow, speedY * slow, strength * clamp(dt * 18, 0, 1));
      gl.uniform4f(flow.at('uRing'), toUv(ring.x), toUv(ring.y), ring.radius, ring.strength);
      gl.uniform1f(flow.at('uAspect'), aspect);
      gl.uniform1f(flow.at('uStep'), dt);
      drawScreen();
      fields.reverse();
      return true;
    },
    /** Draws the picture, bent, on the page. */
    draw: (image: WebGLTexture | null, width: number, height: number) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.useProgram(bend.handle);
      bind(1, image);
      bind(2, fields[0].texture);
      gl.uniform1i(bend.at('uImage'), 1);
      gl.uniform1i(bend.at('uFlow'), 2);
      gl.uniform1f(bend.at('uAspect'), aspect);
      gl.uniform3fv(bend.at('uStage'), stage);
      drawScreen();
    },
    destroy: () => {
      [flow, bend].forEach(({ handle }) => gl.deleteProgram(handle));
      fields.forEach((field) => field.destroy());
    },
  };
};

export { createTrail };
export type { Stir };

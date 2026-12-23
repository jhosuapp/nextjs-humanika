import type { Vec3 } from '../math';

const FOV = 0.62;
const NEAR = 0.5;
const FAR = 60;

type Camera = {
  eye: Vec3;
  /** Column-major projection · rotation; the shaders subtract the eye first. */
  matrix: Float32Array;
  /** Ray of the centre of the screen and what a screen half adds to it. */
  forward: Vec3;
  right: Vec3;
  up: Vec3;
};

/** Half of the height the camera sees at the centre of the stage. */
const viewHalfAt = (distance: number) => Math.tan(FOV / 2) * distance;

/** Camera that looks at the centre of the stage from `distance`, moved a little
 *  to the side by the pointer. `shift` slides the picture (lens shift), in
 *  screen halves, without turning the letters. */
const aimCamera = (distance: number, sway: [number, number], aspect: number, shift: number): Camera => {
  const eye: Vec3 = [sway[0], sway[1], distance];
  const length = Math.hypot(...eye);
  const back: Vec3 = [eye[0] / length, eye[1] / length, eye[2] / length];
  const side = Math.hypot(back[2], back[0]);
  const x: Vec3 = [back[2] / side, 0, -back[0] / side];
  const y: Vec3 = [
    back[1] * x[2] - back[2] * x[1],
    back[2] * x[0] - back[0] * x[2],
    back[0] * x[1] - back[1] * x[0],
  ];
  const tall = Math.tan(FOV / 2);
  const wide = tall * aspect;
  const depthScale = (FAR + NEAR) / (NEAR - FAR);
  const depthShift = (2 * FAR * NEAR) / (NEAR - FAR);
  const matrix = new Float32Array(16);
  for (let axis = 0; axis < 3; axis++) {
    matrix[axis * 4] = x[axis] / wide - shift * back[axis];
    matrix[axis * 4 + 1] = y[axis] / tall;
    matrix[axis * 4 + 2] = back[axis] * depthScale;
    matrix[axis * 4 + 3] = -back[axis];
  }
  matrix[14] = depthShift;
  return {
    eye,
    matrix,
    forward: [
      -back[0] - x[0] * wide * shift,
      -back[1] - x[1] * wide * shift,
      -back[2] - x[2] * wide * shift,
    ],
    right: [x[0] * wide, x[1] * wide, x[2] * wide],
    up: [y[0] * tall, y[1] * tall, y[2] * tall],
  };
};

export { aimCamera, FOV, viewHalfAt };
export type { Camera };

import { cross, normalize, type Vec3 } from '../math';

/** Softboxes of the studio: where they hang, half size, light and colour. */
type Softbox = { at: Vec3; width: number; height: number; light: Vec3 };

const SOFTBOXES: Softbox[] = [
  // Key: large and warm, up on the right, in front of the letters.
  { at: [6.5, 10.5, 8], width: 4.6, height: 2.3, light: [10.5, 10.2, 9.6] },
  // Two tall strips: they draw the long highlights along the stems.
  { at: [-11, 2.5, 5], width: 0.8, height: 5.6, light: [8.4, 9.2, 10] },
  { at: [11.5, 1, -2.5], width: 1, height: 5.4, light: [6.2, 6.8, 7.4] },
  // Rim from behind and a small window in front, for the flat faces.
  { at: [-1, 11, -7], width: 7.5, height: 1.3, light: [5.4, 5.8, 6.4] },
  { at: [-4.5, 4.5, 15], width: 2.6, height: 1.7, light: [1.5, 1.7, 1.9] },
];

/** Flat arrays ready to upload: centre, half axes and light of each box. */
const buildRig = () => {
  const at: number[] = [];
  const u: number[] = [];
  const v: number[] = [];
  const light: number[] = [];
  SOFTBOXES.forEach((box) => {
    const back = normalize(box.at);
    const right = normalize(cross([0, 1, 0], back));
    const up = cross(back, right);
    at.push(...box.at);
    u.push(...right.map((c) => c * box.width));
    v.push(...up.map((c) => c * box.height));
    light.push(...box.light);
  });
  return { at, u, v, light };
};

export { buildRig };

import { GLYPHS } from '@/src/shared/libs/h-glyphs';

/** An "H" ready to be drawn over the logo, in the units of its file. */
type Face = { path: string; seat: string };

/**
 * Size, left edge and baseline of each "H" in the wordmark, adjusted by eye so
 * they all weigh the same next to the "u". The order is the order on screen:
 * neighbours should look as different as possible.
 */
const SEATS: [glyph: keyof typeof GLYPHS, size: number, left: number, baseline: number][] = [
  ['logo', 0.03886, 0, 0],
  ['pacifico', 0.0415, -1.98, 38.4],
  ['blackOps', 0.06, -3.22, 38.86],
  ['playfair', 0.0543, -4.79, 38.86],
  ['bagel', 0.0548, 2.87, 39.4],
  ['monoton', 0.0481, -2.88, 38.86],
  ['knewave', 0.0494, 3.66, 37],
  ['rye', 0.0513, -2.56, 38.6],
  ['pixelify', 0.0618, 3.6, 38.86],
  ['lobster', 0.052, 3.71, 38.86],
  ['caprasimo', 0.0552, -4.01, 38.86],
  ['newRocker', 0.0525, 1.17, 38.2],
];

const FACES: Face[] = SEATS.map(([glyph, size, left, baseline]) => ({
  path: GLYPHS[glyph],
  seat: `translate(${left} ${baseline}) scale(${size})`,
}));

export { FACES };
export type { Face };

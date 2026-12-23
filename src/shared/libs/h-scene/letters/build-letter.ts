import { GLYPHS } from '../../h-glyphs';
import { extrude } from './extrude';
import { areaOf, parseGlyph } from './glyph-path';
import type { Detail, LetterName } from './letterforms';
import type { Mesh } from './mesh';
import { buildOutline, type Anchor } from './outline';
import { buildPin } from './pin';

type Volume = {
  half: number;
  bevel: number;
  lift?: number;
  convex?: number;
  concave?: number;
  isSoft?: boolean;
  /** Finer net for the soft letters with thin strokes. */
  net?: number;
};

const QUALITY = {
  fine: { turn: 0.17, gap: 0.3, rings: 5, rows: 3, net: 0.085 },
  light: { turn: 0.34, gap: 0.5, rings: 3, rows: 2, net: 0.115 },
} as const;
/** Sides of the tubes and steps of their rounded ends. */
const PIN_QUALITY = { fine: [40, 4], light: [26, 3] } as const;

const reverse = (anchors: Anchor[]): Anchor[] =>
  anchors.map(({ at, in: before, out: after }) => ({ at, in: after, out: before })).reverse();

const outlineOf = (glyph: keyof typeof GLYPHS, volume: Volume, detail: Detail) => {
  const { turn, gap } = QUALITY[detail];
  const { bevel, convex = bevel, concave = bevel } = volume;
  const contours = parseGlyph(GLYPHS[glyph]).sort((a, b) => Math.abs(areaOf(b)) - Math.abs(areaOf(a)));
  return contours.map((anchors, i) => {
    const isAsNeeded = areaOf(anchors) > 0 === (i === 0);
    return buildOutline(isAsNeeded ? anchors : reverse(anchors), { convex, concave, turn, gap });
  });
};

const solid =
  (glyph: keyof typeof GLYPHS, volume: Volume) =>
  (detail: Detail): Mesh => {
    const { rings, rows, net } = QUALITY[detail];
    const { half, bevel, lift = bevel, isSoft = false, net: fineness = 1 } = volume;
    return extrude(outlineOf(glyph, volume, detail), { half, bevel, lift, isSoft, rings: isSoft ? rings + 2 : rings, rows, net: net * fineness });
  };

const MODELS: Record<LetterName, (detail: Detail) => Mesh> = {
  logo: solid('logo', { half: 0.3, bevel: 0.085, concave: 0.07 }),
  pin: (detail) => {
    const [sides, steps] = PIN_QUALITY[detail];
    return buildPin(sides, steps);
  },
  caprasimo: solid('caprasimo', { half: 0.34, bevel: 0.13, lift: 0.24, concave: 0.1, isSoft: true }),
  pacifico: solid('pacifico', { half: 0.19, bevel: 0.09, lift: 0.18, concave: 0.09, isSoft: true, net: 0.6 }),
  playfair: solid('playfair', { half: 0.21, bevel: 0.032, convex: 0.03, concave: 0.05 }),
  bagel: solid('bagel', { half: 0.34, bevel: 0.155, lift: 0.32, concave: 0.14, isSoft: true }),
  cinzel: solid('cinzel', { half: 0.2, bevel: 0.045, convex: 0.04, concave: 0.05 }),
  shrikhand: solid('shrikhand', { half: 0.29, bevel: 0.1, lift: 0.16, concave: 0.08, isSoft: true }),
  berkshire: solid('berkshire', { half: 0.18, bevel: 0.1, lift: 0.17, concave: 0.05, isSoft: true, net: 0.55 }),
  lobster: solid('lobster', { half: 0.24, bevel: 0.13, lift: 0.22, concave: 0.07, isSoft: true, net: 0.8 }),
  rye: solid('rye', { half: 0.21, bevel: 0.03, convex: 0.02, concave: 0.03 }),
};

/** Models a letter from scratch. Heavy: see `load-letters.ts`. */
const buildLetter = (letter: LetterName, detail: Detail): Mesh => MODELS[letter](detail);

export { buildLetter };

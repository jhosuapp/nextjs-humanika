/** Geometry of the Humanika "H", in the units of the curtain viewBox
 *  (1000 units = the longest side of the screen, origin at its centre). */

/** Resting size of the letter: isotype units → curtain units. */
const REST_SCALE = 2.3;
/** At this scale the crossbar alone covers the screen at any angle. */
const OPEN_SCALE = 190;
const OPEN_ANGLE = -38;

const HALF = { width: 18.85, height: 19.43, stem: 8.7, bar: 3.92 };
const STEM = { width: HALF.stem * REST_SCALE, height: HALF.height * 2 * REST_SCALE };
const BAR = { width: (HALF.width - HALF.stem) * 2 * REST_SCALE, height: HALF.bar * 2 * REST_SCALE };
/** The loading bar is the "H" laid flat: stem + crossbar + stem. */
const FLAT_WIDTH = STEM.height * 2 + BAR.width;

const CURTAIN = "M-2000-2000H2000V2000H-2000Z";

type Point = [number, number];

/** Outline of the letter with every stroke thinned by `inset` on each side. */
const outline = (inset: number): Point[] => {
  const w = HALF.width - inset;
  const h = HALF.height - inset;
  const b = HALF.bar - inset;
  const inner = HALF.width - HALF.stem + inset;
  return [
    [-w, -h], [-inner, -h], [-inner, -b], [inner, -b], [inner, -h], [w, -h],
    [w, h], [inner, h], [inner, b], [-inner, b], [-inner, h], [-w, h],
  ];
};

const toPath = (points: Point[]): string =>
  `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** The letter at `open` 0 (resting) … 1 (bigger than the screen). The scale
 *  grows geometrically, so the zoom feels constant. */
const letterPath = (open: number, { turn = open, inset = 0 } = {}): string => {
  const scale = REST_SCALE * (OPEN_SCALE / REST_SCALE) ** open;
  const angle = ((OPEN_ANGLE * Math.PI) / 180) * turn;
  const cos = Math.cos(angle) * scale;
  const sin = Math.sin(angle) * scale;
  return toPath(outline(inset).map(([x, y]) => [x * cos - y * sin, x * sin + y * cos]));
};

/**
 * Full curtain with the letter cut out of it. With `lag` the cut starts later,
 * from the inside of the strokes, and catches up at the end: stacked layers
 * leave even borders around the page.
 */
const windowPath = (open: number, lag: number): string => {
  if (open < 0) return CURTAIN;
  if (!lag) return `${CURTAIN}${letterPath(open)}`;
  const cut = clamp01((open - lag) / (1 - lag));
  if (cut <= 0) return CURTAIN;
  return `${CURTAIN}${letterPath(open, { inset: HALF.bar * (1 - cut) ** 1.6 })}`;
};

/**
 * The flat bar folding into the "H" at `fold` 0…1. Each stem turns around the
 * end of the crossbar (one up, one down) and slides along it to its place, so
 * the three pieces never come apart. At 1 it matches `letterPath(0)` exactly.
 */
const foldPath = (fold: number): string => {
  const turn = easeInOut(clamp01(fold / 0.78));
  const slide = easeInOut(clamp01((fold - 0.22) / 0.78));
  const angle = (Math.PI / 2) * turn;
  const along: Point = [Math.cos(angle), -Math.sin(angle)];
  const across: Point = [Math.sin(angle), Math.cos(angle)];
  const halfLength = STEM.height / 2;
  const halfWidth = STEM.width / 2;
  const cx = BAR.width / 2 + along[0] * halfLength * (1 - slide) + across[0] * halfWidth * turn;
  const cy = along[1] * halfLength * (1 - slide) + across[1] * halfWidth * turn;

  const stem: Point[] = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Point[]).map(([a, b]) => [
    cx + along[0] * halfLength * a + across[0] * halfWidth * b,
    cy + along[1] * halfLength * a + across[1] * halfWidth * b,
  ]);
  const opposite = stem.map(([x, y]): Point => [-x, -y]);
  const halfBar = (STEM.width + (BAR.height - STEM.width) * turn) / 2;
  const x = BAR.width / 2 + 0.3; // hairline overlap: no seams between pieces
  const bar: Point[] = [[-x, -halfBar], [x, -halfBar], [x, halfBar], [-x, halfBar]];
  return [stem, bar, opposite].map(toPath).join("");
};

/** The loading bar filled up to `fill` 0…1 (from the left). */
const fillPath = (fill: number): string => {
  const left = -FLAT_WIDTH / 2;
  const right = left + FLAT_WIDTH * clamp01(fill);
  const half = STEM.width / 2;
  return toPath([[left, -half], [right, -half], [right, half], [left, half]]);
};

export { clamp01, fillPath, foldPath, letterPath, windowPath };

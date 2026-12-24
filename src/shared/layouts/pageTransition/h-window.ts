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

/** Full curtain with the letter cut out of it: the window to the page. */
const windowPath = (open: number): string => `${CURTAIN}${letterPath(open)}`;

/** How much later than the window its white border opens, and how far it reaches
 *  under the curtain (letter units), so no seam shows between the two. */
const BORDER = { lag: 0.12, overlap: 0.4 } as const;

/**
 * White border of the window. It starts as the whole letter, opens from the
 * inside of the strokes and gets thinner until it leaves with the window.
 */
const borderPath = (open: number): string => {
  const outer = letterPath(open, { inset: -BORDER.overlap });
  const cut = clamp01((open - BORDER.lag) / (1 - BORDER.lag));
  if (!cut) return outer;
  return `${outer}${letterPath(open, { inset: HALF.bar * (1 - cut) ** 1.6 })}`;
};

/** Where the pieces of the flat bar are while it folds into the letter. */
type FoldPose = {
  /** Centre of one stem; the other one mirrors it. */
  x: number;
  y: number;
  /** Turn of both stems, in degrees. */
  angle: number;
  /** Thickness of the crossbar, from the one of the flat bar (1) to its own. */
  thickness: number;
};

/**
 * The flat bar folding into the "H" at `fold` 0…1. Each stem turns around the
 * end of the crossbar (one up, one down) and slides along it to its place, so
 * the three pieces never come apart. At 1 it matches `letterPath(0)` exactly.
 */
const foldPose = (fold: number): FoldPose => {
  const turn = easeInOut(clamp01(fold / 0.78));
  const slide = easeInOut(clamp01((fold - 0.22) / 0.78));
  const angle = (Math.PI / 2) * turn;
  const along = (STEM.height / 2) * (1 - slide);
  const across = (STEM.width / 2) * turn;
  return {
    x: BAR.width / 2 + Math.cos(angle) * along + Math.sin(angle) * across,
    y: -Math.sin(angle) * along + Math.cos(angle) * across,
    angle: (-angle * 180) / Math.PI,
    thickness: 1 + (BAR.height / STEM.width - 1) * turn,
  };
};

export { BAR, FLAT_WIDTH, STEM, borderPath, clamp01, foldPose, letterPath, windowPath };

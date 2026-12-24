import { BAR, FLAT_WIDTH, STEM, foldPose } from '../h-window';
import {
  UNITS,
  leaveProgress,
  simulateIntro,
  simulateWait,
  type IntroFrame,
} from './intro-timeline';

/**
 * The choreography as keyframes of `transform` and `opacity`, one track per part
 * of <Intro>. Browsers play those on their own thread, so the intro stays smooth
 * while React hydrates the page and third-party scripts start.
 */

/** Letter units in one `em` of the mark (see `.mark`). */
const UNITS_PER_EM = 100;

/** Pieces of the mark, in letter units. The stems start lying down. */
type Piece = { width: number; height: number };
const PIECES = {
  flat: { width: FLAT_WIDTH, height: STEM.width },
  stem: { width: STEM.height, height: STEM.width },
  // Hairline overlap with the stems: no seams between them.
  bar: { width: BAR.width + 0.6, height: STEM.width },
} as const satisfies Record<string, Piece>;

/** Numbers in the strip of a figure: 0…9 and 0 again. */
const STRIP = 11;
/** Height of a figure in `em` (see `.counter`). */
const FIGURE_HEIGHT = 0.78;

/** What the light behind the letter turns while the bar fills up and folds.
 *  <CurtainWindow> goes on from there. */
const LIGHT = { fill: 70, fold: 50 } as const;
const LIGHT_AT_REST = LIGHT.fill + LIGHT.fold;
/** The picture of the light is horizontal, the gradient of the curtain is not. */
const LIGHT_TILT = 33.11;

type Track = {
  property: 'transform' | 'opacity';
  values: (frame: IntroFrame) => number[];
  toCss: (values: number[]) => string;
  /** Largest deviation nobody can see, in the units of `values`. */
  tolerance: number;
  /** The frame does not continue the previous one: a cut instead of a move. */
  isCut?: (frame: IntroFrame, previous: IntroFrame) => boolean;
};

type Key = { time: number; values: number[] };

const round = (value: number, decimals = 3): number => Number(value.toFixed(decimals));
const em = (units: number): string => `${round(units / UNITS_PER_EM, 4)}em`;

/** Puts the centre of a piece at a point of the mark. Always with `transform`:
 *  browsers round any other position to whole pixels, and the letter would jump
 *  when <CurtainWindow> takes over. */
const centerAt = (x: number, y: number, { width, height }: Piece): string =>
  `translate(${em(x - width / 2)},${em(y - height / 2)})`;

const isFolding = ({ fold }: IntroFrame): boolean => fold > 0;

/** Shows a part before or after the bar starts folding. */
const shownWhen = (test: (frame: IntroFrame) => boolean): Track => ({
  property: 'opacity',
  values: (frame) => [test(frame) ? 1 : 0],
  toCss: ([opacity]) => `${opacity}`,
  tolerance: 0,
  isCut: (frame, previous) => test(frame) !== test(previous),
});

/** One stem of the letter; `side` -1 is the one opposite. */
const stem = (side: 1 | -1): Track => ({
  property: 'transform',
  values: ({ fold }) => {
    const { x, y, angle } = foldPose(fold);
    return [x * side, y * side, angle];
  },
  toCss: ([x, y, angle]) => `${centerAt(x, y, PIECES.stem)} rotate(${round(angle, 2)}deg)`,
  tolerance: 0.25,
});

const TRACKS: Record<string, Track> = {
  light: {
    property: 'transform',
    values: ({ fill, fold }) => [LIGHT_TILT + fill * LIGHT.fill + fold * LIGHT.fold],
    toCss: ([angle]) => `rotate(${round(angle, 2)}deg)`,
    tolerance: 0.3,
  },
  flat: shownWhen((frame) => !isFolding(frame)),
  fill: {
    property: 'transform',
    values: ({ fill }) => [fill],
    toCss: ([fill]) => `${centerAt(0, 0, PIECES.flat)} scaleX(${round(fill, 4)})`,
    tolerance: 0.002,
  },
  letter: shownWhen(isFolding),
  stem: stem(1),
  opposite: stem(-1),
  bar: {
    property: 'transform',
    values: ({ fold }) => [foldPose(fold).thickness],
    toCss: ([thickness]) => `${centerAt(0, 0, PIECES.bar)} scaleY(${round(thickness, 4)})`,
    tolerance: 0.2 / STEM.width,
  },
  ...Object.fromEntries(
    UNITS.flatMap((unit, order): [string, Track][] => [
      [
        `figure-${unit}`,
        {
          property: 'transform',
          values: ({ figures }) => [(figures[order].from % (STRIP - 1)) + figures[order].progress],
          toCss: ([number]) => `translateY(${round(-number * FIGURE_HEIGHT)}em)`,
          tolerance: 0.05,
          isCut: ({ figures }, previous) => figures[order].from !== previous.figures[order].from,
        },
      ],
      [
        `leave-${unit}`,
        {
          property: 'transform',
          values: ({ fold }) => [leaveProgress(fold, order)],
          toCss: ([progress]) => `translateY(${round(progress * 1.05 * FIGURE_HEIGHT)}em)`,
          tolerance: 0.01,
        },
      ],
    ]),
  ),
};

/** Drops the keys a straight line between their neighbours already draws. */
const thin = (keys: Key[], tolerance: number): Key[] => {
  const first = keys[0];
  const last = keys[keys.length - 1];
  let worst = { index: 0, error: tolerance };
  keys.forEach(({ time, values }, index) => {
    const progress = (time - first.time) / (last.time - first.time || 1);
    const error = Math.max(
      ...values.map((value, axis) =>
        Math.abs(first.values[axis] + (last.values[axis] - first.values[axis]) * progress - value),
      ),
    );
    if (error > worst.error) worst = { index, error };
  });
  if (!worst.index) return keys.length > 1 ? [first, last] : keys;
  return [
    ...thin(keys.slice(0, worst.index + 1), tolerance).slice(0, -1),
    ...thin(keys.slice(worst.index), tolerance),
  ];
};

/** Keys of a track. A cut leaves two at the same time: before and after. */
const toKeys = (frames: IntroFrame[], { values, tolerance, isCut }: Track): Key[] => {
  const moves: Key[][] = [[]];
  frames.forEach((frame, index) => {
    const previous = frames[index - 1];
    if (previous && isCut?.(frame, previous)) {
      moves[moves.length - 1].push({ time: frame.time, values: values(previous) });
      moves.push([]);
    }
    moves[moves.length - 1].push({ time: frame.time, values: values(frame) });
  });
  return moves.flatMap((keys) => thin(keys, tolerance));
};

type IntroScore = {
  /** Seconds. */
  duration: number;
  /** Keyframes of each part, ready for `element.animate()`. */
  keyframes: Record<string, Keyframe[]>;
};

const toScore = (frames: IntroFrame[]): IntroScore => {
  const duration = frames[frames.length - 1].time;
  const keyframes = Object.fromEntries(
    Object.entries(TRACKS).map(([part, track]) => [
      part,
      toKeys(frames, track).map(({ time, values }): Keyframe => ({
        offset: Math.min(1, time / duration),
        [track.property]: track.toCss(values),
      })),
    ]),
  );
  return { duration, keyframes };
};

/** Everything <Intro> does on a page that finishes loading at `loadedAt`. */
const composeIntro = (loadedAt: number): IntroScore => toScore(simulateIntro(loadedAt));

/**
 * The first seconds of any score, as a style sheet for the HTML of the page: it
 * plays from the first paint, before any script arrives. Not for visitors who
 * prefer reduced motion.
 */
const composeWaitStyles = (): string => {
  const { duration, keyframes } = toScore(simulateWait());
  // Parts that do not move yet have nothing to say.
  const moving = Object.entries(keyframes).filter(
    ([, keys]) => new Set(keys.map(({ transform, opacity }) => transform ?? opacity)).size > 1,
  );
  const animations = moving.map(([part, keys]) => {
    const rules = keys.map(({ offset, ...style }, index) => {
      // Twice the same percentage would be one rule: the first goes just before.
      const isCut = keys[index + 1]?.offset === offset;
      const [[property, value]] = Object.entries(style);
      return `${round(Number(offset) * 100 - (isCut ? 0.01 : 0), 2)}%{${property}:${value}}`;
    });
    return `@keyframes intro-${part}{${rules.join('')}}`;
  });
  const parts = moving.map(
    ([part]) => `[data-part=${part}]{animation:intro-${part} ${round(duration)}s linear both}`,
  );
  return `${animations.join('')}@media (prefers-reduced-motion:no-preference){${parts.join('')}}`;
};

export { LIGHT_AT_REST, PIECES, centerAt, composeIntro, composeWaitStyles, em };
export type { Piece };

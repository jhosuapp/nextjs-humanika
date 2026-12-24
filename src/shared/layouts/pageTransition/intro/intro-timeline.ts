import { clamp01 } from '../h-window';

/** Seconds since the first paint. Slower pages open anyway. */
const MAX_WAIT = 3.5;

/** Time between two frames of the simulation. */
const STEP = 1 / 60;

/** Speed of the bar, in bars per second. */
const FILL = {
  loaded: 1.35,
  waiting: 1.4, // times what is left up to `limit`, while the page loads
  limit: 0.94,
  response: 5, // how fast it goes from one speed to the other
} as const;

/** Flat bar → "H", in seconds. */
const FOLD = 0.8;

/** Way out of the counter, in fractions of the fold: it starts, and each figure
 *  follows the one on its left. */
const LEAVE = { from: 0.3, step: 0.09, duration: 0.5 } as const;

/** Hundreds, tens and units. */
const UNITS = [100, 10, 1] as const;
/** Speed of a figure that lands without hurry and of one that runs late, and how
 *  close to the next number it has to be to jump to it. */
const ROLL = {
  onTime: { speed: 8, landed: 0.985 },
  late: { speed: 30, landed: 0.9 },
} as const;

/** `from`: times it has changed. `progress`: way to the next number, 0…1. */
type Figure = { from: number; progress: number };

type IntroFrame = {
  time: number;
  /** Loading bar, 0…1. */
  fill: number;
  /** Flat bar → "H", 0…1. */
  fold: number;
  /** Hundreds, tens and units of the counter. */
  figures: Figure[];
};

/** One frame of a figure on its way to `target`: it hits the next number and
 *  brakes softly, instead of turning all the time like an odometer. */
const rollFigure = (figure: Figure, target: number): Figure => {
  if (figure.from >= target) return figure;
  // It always rolls between neighbours; the numbers it is late for are skipped.
  const isLate = target - figure.from > 1;
  const { speed, landed } = isLate ? ROLL.late : ROLL.onTime;
  const progress = figure.progress + (1 - figure.progress) * (1 - Math.exp(-speed * STEP));
  if (progress < landed) return { ...figure, progress };
  return { from: isLate ? target - 1 : target, progress: 0 };
};

/**
 * The first load, frame by frame, for a page that finishes loading at `loadedAt`
 * (seconds): the bar fills up while the counter runs, and then folds into the
 * "H". Two timelines are identical up to the moment one of them loads, so the
 * page can change from one to another halfway through.
 */
const simulateIntro = (loadedAt: number): IntroFrame[] => {
  const frames: IntroFrame[] = [];
  let figures: Figure[] = UNITS.map(() => ({ from: 0, progress: 0 }));
  let fill = 0;
  let fold = 0;
  let speed = 0;

  for (let time = 0; ; time += STEP) {
    frames.push({ time, fill, fold, figures });
    if (fold >= 1) return frames;

    if (fill < 1) {
      const target =
        time >= loadedAt ? FILL.loaded : Math.max(0, FILL.limit - fill) * FILL.waiting;
      // The speed changes gradually: the bar never stalls or jumps.
      speed += (target - speed) * (1 - Math.exp(-FILL.response * STEP));
      fill = Math.min(1, fill + speed * STEP);
    } else {
      fold = Math.min(1, fold + STEP / FOLD);
    }
    const count = Math.floor(fill * 100 + 1e-6);
    figures = figures.map((figure, index) => rollFigure(figure, Math.floor(count / UNITS[index])));
  }
};

/** The part of it that plays before anybody knows when the page will load. */
const simulateWait = (): IntroFrame[] =>
  simulateIntro(MAX_WAIT).filter(({ time }) => time <= MAX_WAIT);

const easeInOutExpo = (t: number): number => {
  if (t <= 0 || t >= 1) return clamp01(t);
  return t < 0.5 ? 2 ** (20 * t - 10) / 2 : 1 - 2 ** (10 - 20 * t) / 2;
};

/** How far the figure at `order` (from the left) has dropped out of sight, 0…1. */
const leaveProgress = (fold: number, order: number): number =>
  easeInOutExpo(clamp01((fold - LEAVE.from - order * LEAVE.step) / LEAVE.duration));

export { MAX_WAIT, UNITS, leaveProgress, simulateIntro, simulateWait };
export type { IntroFrame };

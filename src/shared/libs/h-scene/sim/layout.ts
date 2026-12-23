import { LETTERS, type LetterName } from '../letters/letterforms';
import { createRandom, fromEuler, lerp, type Vec3 } from '../math';
import { FINISHES, PALETTES, type FinishName } from '../render/finishes';
import { createBody, type Body } from './body';

/** `cluster`: the stage is full of letters. `assemble`: loose letters that lock
 *  into one big "H". `drift`: a few of them floating behind a hero. */
type Formation = 'cluster' | 'assemble' | 'drift';
type Role = [letter: LetterName, finish: FinishName, scale: number];

/** Who plays on the stage, from the most to the least important: small screens
 *  only get the first ones. */
const CAST: Role[] = [
  ['logo', 'gloss', 1.25],
  ['rye', 'lacquer', 1.2],
  ['pacifico', 'chrome', 1.3],
  ['bagel', 'porcelain', 1.15],
  ['playfair', 'frost', 1.3],
  ['lobster', 'lacquer', 1.2],
  ['pin', 'mint', 1.08],
  ['berkshire', 'gloss', 1.25],
  ['shrikhand', 'clay', 0.95],
  ['caprasimo', 'lacquer', 1],
  ['cinzel', 'chameleon', 1.15],
  ['pin', 'porcelain', 0.95],
  ['logo', 'lacquer', 0.95],
  ['bagel', 'matte', 0.92],
  ['rye', 'porcelain', 0.92],
  ['pacifico', 'lacquer', 1.05],
  ['lobster', 'mint', 0.92],
  ['playfair', 'clay', 0.95],
  ['caprasimo', 'chameleon', 0.8],
  ['berkshire', 'lacquer', 0.95],
];

const STAGE_COUNT = { wide: 20, shifted: 14, narrow: 10 };
const DRIFT_COUNT = { wide: 15, shifted: 15, narrow: 9 };

/** Heroes have their copy in the middle: letters behind them stay around it. */
const isOnCopy = ([x, y]: Vec3) => Math.abs(x) < 0.66 && Math.abs(y) < 0.56;

/** Spreads the letters over a -1…1 box: each one takes, among many random
 *  spots, the one with more room around, counting how big everybody is. */
const spreadHomes = (scales: number[], shape: Vec3, isFree: (spot: Vec3) => boolean, random: () => number): Vec3[] => {
  const homes: Vec3[] = [];
  scales.forEach((scale, i) => {
    let best: Vec3 = [0, 0, 0];
    let bestRoom = -Infinity;
    for (let candidate = 0; candidate < 64; candidate++) {
      const spot: Vec3 = [random() * 2 - 1, random() * 2 - 1, random() * 2 - 1];
      if (!isFree(spot)) continue;
      const room = homes.slice(0, i).reduce((least, home, k) => {
        const gap = Math.hypot((home[0] - spot[0]) * shape[0], (home[1] - spot[1]) * shape[1], (home[2] - spot[2]) * shape[2] * 0.6);
        return Math.min(least, gap / (scales[k] + scale));
      }, 9 - Math.hypot(spot[0], spot[1]) * 0.1);
      if (room <= bestRoom) continue;
      bestRoom = room;
      best = spot;
    }
    homes.push(best);
  });
  return homes;
};

/** Cells of a big "H", seven wide and eight tall, two strokes thick. */
const CELL = 0.62;
const letterSlots = (): Vec3[] => {
  const slots: Vec3[] = [];
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 7; column++) {
      const isStem = column < 2 || column > 4;
      const isBar = row === 3 || row === 4;
      if (isStem || isBar) slots.push([(column - 3) * CELL, (row - 3.5) * CELL, 0]);
    }
  }
  return slots;
};

/** Same finish next to same finish reads as a stain, so they are dealt out. */
const TILE_FINISHES: FinishName[] = ['gloss', 'porcelain', 'lacquer', 'mint', 'clay', 'chameleon', 'matte', 'porcelain', 'lacquer'];

const half = (letter: LetterName) =>
  Math.max(...LETTERS[letter].bones.map(([ax, , bx, , radius]) => Math.max(Math.abs(ax), Math.abs(bx)) + radius));

type Layout = {
  bodies: Body[];
  /** Final cell of each letter; only `assemble` has them. */
  slots: Vec3[];
  /** Moment each one leaves for its cell, so they arrive one after another. */
  delays: number[];
  /** Size of each one once in its cell; loose letters are bigger. */
  sizes: number[];
};

const createLayout = (formation: Formation, isNarrow: boolean, isShifted: boolean): Layout => {
  const random = createRandom(formation === 'assemble' ? 41 : 2027);
  /** Never quite frontal, so the volume shows, but always easy to read. */
  const turn = (least: number, most: number) => (random() < 0.5 ? -1 : 1) * lerp(least, most, random());
  const pose = (): Vec3 => [turn(0.08, 0.34), turn(0.2, 0.46), turn(0, 0.4)];
  const tumble = () => fromEuler(random() * 6.3, random() * 6.3, random() * 6.3);
  const slots = formation === 'assemble' ? letterSlots() : [];
  const names = Object.keys(LETTERS) as LetterName[];

  const counts = formation === 'cluster' ? STAGE_COUNT : DRIFT_COUNT;
  const roles: Role[] = slots.length
    ? slots.map((_, i) => {
        const letter = names[(i * 7) % names.length];
        return [letter, TILE_FINISHES[(i * 4) % TILE_FINISHES.length], (CELL * 0.47) / Math.max(1, half(letter))];
      })
    : CAST.slice(0, counts[isNarrow ? 'narrow' : isShifted ? 'shifted' : 'wide']).map(([letter, finish, scale]) => [
        letter,
        finish,
        formation === 'drift' ? scale * 0.52 : scale,
      ]);

  const shape: Vec3 = isNarrow || isShifted ? [1.2, 1, 0.8] : [2.4, 1, 0.8];
  const homes = slots.length
    ? slots.map((): Vec3 => {
        const theta = random() * Math.PI * 2;
        const height = random() * 2 - 1;
        const radius = 3.2 + random() * 3.4;
        const side = Math.sqrt(1 - height * height);
        return [side * Math.cos(theta) * radius * 1.7, height * radius * 0.8, side * Math.sin(theta) * radius * 0.8];
      })
    : spreadHomes(
        roles.map(([, , scale]) => scale),
        shape,
        (spot) => formation !== 'drift' || isNarrow || !isOnCopy(spot),
        random,
      );

  const [palette] = PALETTES;
  const cast = roles.map(([letter, name, scale], i) => {
    const finish = FINISHES[name];
    const home = homes[i];
    return {
      slot: slots[i] ?? ([0, 0, 0] as Vec3),
      delay: random() * 0.35,
      body: createBody({
        letter,
        finish,
        scale,
        seed: random(),
        home,
        rest: pose(),
        // They come flying from outside the frame.
        p: slots.length ? [home[0] * 2.4, home[1] * 2.4, home[2] - 6] : [home[0] * 9, home[1] * 4.5, home[2] * 2 - 7],
        q: tumble(),
        color: [...palette[finish.tone]],
        second: [...palette.second],
      }),
    };
  });
  // Glass is drawn last, and equal letters together, in one call.
  cast.sort(
    (a, b) =>
      a.body.finish.glass - b.body.finish.glass ||
      names.indexOf(a.body.letter) - names.indexOf(b.body.letter),
  );
  return {
    bodies: cast.map(({ body }) => body),
    slots: slots.length ? cast.map(({ slot }) => slot) : [],
    delays: cast.map(({ delay }) => delay),
    sizes: cast.map(({ body }) => body.scale),
  };
};

export { createLayout };
export type { Formation, Layout };

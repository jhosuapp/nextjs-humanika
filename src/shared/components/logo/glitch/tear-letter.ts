import { GLITCH } from '@/src/shared/helpers/motion-variants';

/** Horizontal strip of the letter that has slipped sideways. */
type Strip = { top: number; height: number; face: number; shift: number; echo: number };
type Spark = { x: number; y: number; width: number; height: number; isDeep: boolean };
type Tear = { strips: Strip[]; sparks: Spark[] };

/** From the highest swash to the lowest one, in units of the logo. */
const SPAN = { top: -5, bottom: 49, height: 54 } as const;
const STRIP = { least: 3.2, most: 16 } as const;
/** The picture is cut again every few steps. */
const RECUT = 3;
/** Reach of the tear around its front, as a share of the height. */
const REACH = 0.24;
/** How far strips slip: to the left there is room, to the right is the "u". */
const SLIP = { left: 9, right: 5 } as const;

/** Distance between the colours when the new letter lands. */
const LANDING_ECHO = 2.4;

const round = (value: number) => Math.round(value * 100) / 100;

const cutStrips = (random: () => number) => {
  const cuts: { top: number; height: number }[] = [];
  let top: number = SPAN.top;
  while (top < SPAN.bottom) {
    const height = round(Math.min(STRIP.least + random() ** 2 * (STRIP.most - STRIP.least), SPAN.bottom - top));
    cuts.push({ top, height });
    top = round(top + height);
  }
  return cuts;
};

/**
 * Steps of the change from one typeface to another; `null` is a step with the
 * old letter whole. After a short twitch, a front crosses the letter: behind it
 * is the new typeface, ahead the old one, and in between any other shows up for
 * an instant while the strips slip and the colours come apart. At the end the
 * colours fold back into the new letter.
 */
const tearLetter = (from: number, to: number, faces: number, random: () => number = Math.random): (Tear | null)[] => {
  const slip = (strength: number) => {
    const value = (random() * 2 - 1) * strength;
    return value * (value < 0 ? SLIP.left : SLIP.right);
  };
  const passing = () => {
    const others = Array.from({ length: faces }, (_, face) => face).filter((face) => face !== from && face !== to);
    return others.length ? others[Math.floor(random() * others.length)] : to;
  };
  const side = () => (random() < 0.5 ? -1 : 1);

  const twitch: Tear = {
    strips: cutStrips(random).map((cut) => ({
      ...cut,
      face: from,
      shift: random() < 0.4 ? round(slip(0.45)) : 0,
      echo: round(side() * 1.1),
    })),
    sparks: [],
  };

  const isDownwards = random() > 0.35;
  let cuts = cutStrips(random);
  const tear = Array.from({ length: GLITCH.tear }, (_, step): Tear => {
    if (step && step % RECUT === 0) cuts = cutStrips(random);
    const progress = step / (GLITCH.tear - 1);
    const front = -0.25 + 1.5 * progress;
    const energy = Math.sin(Math.PI * progress) ** 0.8;

    const strips = cuts.map(({ top, height }) => {
      const middle = (top + height / 2 - SPAN.top) / SPAN.height;
      const ahead = front - (isDownwards ? middle : 1 - middle);
      const nearness = Math.exp(-((ahead / REACH) ** 2));
      const face = ahead > 0.16 ? to : ahead < -0.1 ? from : passing();
      const stray = random() < 0.25 * energy ? slip(0.25 * energy) : 0;
      return {
        top,
        height,
        face,
        shift: round(slip(nearness) + stray),
        echo: round(side() * energy * (1.2 + 2.6 * nearness) * (0.6 + 0.4 * random())),
      };
    });

    const sparks = Array.from({ length: Math.round(energy * (1 + 3 * random())) }, (): Spark => ({
      x: round(random() * 34 - 4),
      y: round(SPAN.top + (isDownwards ? front : 1 - front) * SPAN.height + (random() - 0.5) * 16),
      width: round(2 + random() * 8),
      height: round(1.1 + random() * 1.6),
      isDeep: random() < 0.35,
    }));
    return { strips, sparks };
  });

  const landing = Array.from({ length: GLITCH.landing }, (_, step): Tear => ({
    strips: [{ top: SPAN.top, height: SPAN.height, face: to, shift: 0, echo: round(LANDING_ECHO * 0.5 ** step) }],
    sparks: [],
  }));

  return [twitch, ...Array<null>(GLITCH.calm).fill(null), ...tear, ...landing];
};

export { SPAN, tearLetter };
export type { Tear };

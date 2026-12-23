import type { Vec3 } from '../math';

/** Colours of the brand (globals.css), in the linear space light is added in. */
const linear = (hex: string): Vec3 => {
  const channel = (at: number) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return [channel(1), channel(3), channel(5)];
};

/** Role of a colour inside a palette; a click swaps the palette, not the role. */
type Tone = 'main' | 'second' | 'ink' | 'white' | 'mist' | 'silver';

type Finish = {
  tone: Tone;
  rough: number;
  /** Clear varnish on top: this is what mirrors the room. */
  coat: number;
  metal: number;
  /** Frosted glass: lets the letters behind show through. */
  glass: number;
  /** Fine speckle of the material. */
  grain: number;
  /** Chameleon paint: how much it turns into the second colour. */
  shift: number;
};

const PLAIN = { rough: 0.5, coat: 0, metal: 0, glass: 0, grain: 0, shift: 0 };

const FINISHES = {
  lacquer: { ...PLAIN, tone: 'ink', coat: 1 },
  gloss: { ...PLAIN, tone: 'main', coat: 1 },
  chameleon: { ...PLAIN, tone: 'main', coat: 1, shift: 1 },
  mint: { ...PLAIN, tone: 'second', coat: 1 },
  matte: { ...PLAIN, tone: 'main', grain: 0.5 },
  matteSecond: { ...PLAIN, tone: 'second', grain: 0.5 },
  porcelain: { ...PLAIN, tone: 'white', coat: 0.7 },
  clay: { ...PLAIN, tone: 'mist', grain: 0.6 },
  frost: { ...PLAIN, tone: 'main', coat: 0.5, glass: 1, grain: 1 },
  chrome: { ...PLAIN, tone: 'silver', rough: 0.015, metal: 1 },
} satisfies Record<string, Finish>;

type FinishName = keyof typeof FINISHES;
type Palette = Record<Tone, Vec3>;

const NEUTRALS = {
  ink: linear('#020817'),
  white: linear('#f3f7fb'),
  mist: linear('#c3d2e6'),
  silver: linear('#dfe9f3'),
};

/** The three moods of the brand gradient; a click on the stage moves on. */
const PALETTES: Palette[] = [
  { ...NEUTRALS, main: linear('#00a9d8'), second: linear('#17f1d1') },
  { ...NEUTRALS, main: linear('#11e2c0'), second: linear('#0b62ee') },
  { ...NEUTRALS, main: linear('#0b5bea'), second: linear('#00c2ea') },
];

/** Colour of the page behind each stage, so far letters melt into it. */
const STAGE: Vec3 = linear('#e9eef7');
/** The same one as the screen shows it. */
const STAGE_INK: Vec3 = [0xe9 / 255, 0xee / 255, 0xf7 / 255];

export { FINISHES, PALETTES, STAGE, STAGE_INK };
export type { Finish, FinishName, Palette };

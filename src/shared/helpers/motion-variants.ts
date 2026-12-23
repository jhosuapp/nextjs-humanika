const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DURATION = {
  fast: 0.4,
  base: 0.6,
  slow: 0.9,
} as const;

/** Long, soft landing: everything that enters (reference: lusion.co). */
const EASE_ENTER: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * THE scroll language of the site (single source of truth). Three gestures:
 *  - titles: the words swing up from behind a mask (`WORDS`, <RiseTitle>);
 *  - single blocks (texts, buttons, media): rise from below;
 *  - collections (cards, lists): same rise, unfolding in 3D one after another.
 * Page heroes use the same gestures, but on mount (`HERO`). Nothing has an exit
 * of its own: on page changes the whole page leaves with the "H" window.
 */
const REVEAL = {
  y: 56, // px the element rises
  tilt: -22, // deg a card is folded back before it lands (collections only)
  duration: 1.1,
  ease: EASE_ENTER,
  amount: 0.15, // fraction of the element visible before it animates in
  once: true,
  stagger: 0.09, // gap between staggered grid/list children
  step: 0.09, // delay added per element in a header cascade
} as const;

/** Words of a title: they rise skewed inside a mask, as a wave. */
const WORDS = {
  y: '118%',
  skew: 9, // deg
  duration: 1.15,
  stagger: 0.035,
} as const;

/** Page heroes: timed with the "H" window of <PageTransition>. */
const HERO = {
  delay: 0.26, // the first strokes of the page are already visible
  step: 0.06, // gap between blocks, top → bottom
  y: 70,
  duration: 1,
} as const;

/** Lists that arrive as a pile and spread downwards, card by card. */
const DECK = {
  step: 118, // % of its own height each card is tucked up, per place
  shrink: 0.035, // the cards below look further away
  duration: 1.25,
  ease: [0.65, 0, 0.12, 1] as [number, number, number, number],
  delay: 0.18, // the pile is seen before it opens
  stagger: 0.045,
  amount: 0.3,
  layers: 10,
} as const;

/** Content that replaces other content in the same place (tabs): the old text
 *  leaves upwards, the new one follows, and the new picture wipes over the old. */
const SWAP = {
  out: 0.32,
  easeOut: [0.7, 0, 0.84, 0] as [number, number, number, number],
  delay: 0.24, // the new text waits for the old one to clear
  in: 0.95,
  word: 0.028, // gap between words
  step: 0.055, // gap between blocks
  y: 30,
  media: 1.05,
  easeMedia: [0.76, 0, 0.18, 1] as [number, number, number, number],
} as const;

/** The living "H" of the header logo: every few seconds the picture tears and
 *  the letter comes back in another typeface. */
const GLITCH = {
  first: 2.6, // the "H" of the brand stays a little longer
  hold: 1.75, // the rest
  step: 0.05, // the picture jumps from one step to the next, it does not glide
  calm: 3, // steps of quiet between the first twitch and the tear
  tear: 12, // steps of the tear
  landing: 4, // steps the colours take to fold back into the new letter
} as const;

/** Cascade delay (seconds) for the Nth revealed element in a header, 0-based. */
const revealDelay = (index: number): number =>
  Number((index * REVEAL.step).toFixed(2));

export {
  DECK,
  EASE,
  EASE_ENTER,
  DURATION,
  GLITCH,
  HERO,
  REVEAL,
  SWAP,
  WORDS,
  revealDelay,
};

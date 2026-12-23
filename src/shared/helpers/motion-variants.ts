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

/** Cascade delay (seconds) for the Nth revealed element in a header, 0-based. */
const revealDelay = (index: number): number =>
  Number((index * REVEAL.step).toFixed(2));

export {
  EASE,
  EASE_ENTER,
  DURATION,
  HERO,
  REVEAL,
  WORDS,
  revealDelay,
};

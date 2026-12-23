import { motion, useInView, useReducedMotion, type Variants } from 'framer-motion';
import { useRef, type JSX, type ReactNode } from 'react';

import { DECK, DURATION, REVEAL } from '@/src/shared/helpers/motion-variants';

/**
 * Vertical list that arrives as a pile and spreads into place: the first card
 * rises and the others slide out from behind it. <Deck> is the only trigger, so
 * the cards always finish where they belong.
 */
const deckVariants: Variants = {
  piled: { opacity: 0, y: REVEAL.y },
  spread: {
    opacity: 1,
    y: 0,
    transition: {
      duration: REVEAL.duration,
      ease: REVEAL.ease,
      opacity: { duration: DURATION.base },
    },
  },
};

const cardVariants: Variants = {
  piled: (order: number) => ({
    y: `${-order * DECK.step}%`,
    scale: 1 - order * DECK.shrink,
  }),
  spread: (order: number) => ({
    y: '0%',
    scale: 1,
    transition: {
      duration: DECK.duration,
      ease: DECK.ease,
      delay: DECK.delay + order * DECK.stagger,
    },
  }),
};

type DeckProps = { children: ReactNode; className?: string };

const Deck = ({ children, className }: DeckProps): JSX.Element => {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: REVEAL.once, amount: DECK.amount });

  return (
    <motion.ul
      ref={ref}
      className={className}
      variants={deckVariants}
      initial="piled"
      animate={inView ? 'spread' : 'piled'}
    >
      {children}
    </motion.ul>
  );
};

type DeckItemProps = {
  children: ReactNode;
  /** Place in the pile, 0 = the card on top. */
  order: number;
  className?: string;
};

const DeckItem = ({ children, order, className }: DeckItemProps): JSX.Element => {
  const reduce = useReducedMotion();
  return (
    <motion.li
      className={className}
      style={{ zIndex: DECK.layers - order }}
      custom={reduce ? 0 : order}
      variants={cardVariants}
    >
      {children}
    </motion.li>
  );
};

export { Deck, DeckItem };

import { motion, type Variants } from 'framer-motion';
import { Fragment, type JSX, type ReactNode } from 'react';

import { EASE_ENTER, SWAP, WORDS } from '@/src/shared/helpers/motion-variants';
import { splitWords } from '@/src/shared/helpers/split-words';

import rise from './rise-title.module.css';
import styles from './swap.module.css';

/**
 * Pieces of a panel that replaces another one in the same place. They follow
 * the `hidden` / `visible` / `exit` label of the closest motion parent
 * (<MotionTabs>); outside of one they are plain, visible content.
 */
const wordVariants: Variants = {
  hidden: { y: WORDS.y, skewY: WORDS.skew },
  visible: (index: number) => ({
    y: '0%',
    skewY: 0,
    transition: { duration: SWAP.in, ease: EASE_ENTER, delay: SWAP.delay + index * SWAP.word },
  }),
  exit: (index: number) => ({
    y: `-${WORDS.y}`,
    transition: { duration: SWAP.out, ease: SWAP.easeOut, delay: index * 0.01 },
  }),
};

const blockVariants: Variants = {
  hidden: { opacity: 0, y: SWAP.y },
  visible: (order: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: SWAP.in, ease: EASE_ENTER, delay: SWAP.delay + order * SWAP.step },
  }),
  exit: { opacity: 0, y: -SWAP.y / 2, transition: { duration: SWAP.out * 0.8, ease: SWAP.easeOut } },
};

const maskVariants: Variants = {
  hidden: { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
  visible: {
    clipPath: 'inset(0% 0% 0% 0% round 16px)',
    transition: { duration: SWAP.media, ease: SWAP.easeMedia },
  },
};

/** The new picture settles while it opens; the old one drifts up below it. */
const zoomVariants: Variants = {
  hidden: { scale: 1.3, y: '12%' },
  visible: { scale: 1, y: '0%', transition: { duration: SWAP.media * 1.2, ease: SWAP.easeMedia } },
  exit: { scale: 1.08, y: '-10%', transition: { duration: SWAP.media, ease: SWAP.easeMedia } },
};

type SwapTitleProps = { children: string; className?: string };

const SwapTitle = ({ children, className = '' }: SwapTitleProps): JSX.Element => (
  <h3 className={`${rise.title} ${className}`}>
    {splitWords(children).map(({ content, hasSpace }, index) => (
      <Fragment key={index}>
        <span className={rise.mask}>
          <motion.span className={rise.word} custom={index} variants={wordVariants}>
            {content}
          </motion.span>
        </span>
        {hasSpace ? ' ' : null}
      </Fragment>
    ))}
  </h3>
);

type SwapBlockProps = {
  children: ReactNode;
  as?: 'p' | 'li' | 'div';
  /** Place in the cascade. */
  order?: number;
  className?: string;
};

const SwapBlock = ({ children, as = 'div', order = 0, className }: SwapBlockProps): JSX.Element => {
  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag className={className} custom={order} variants={blockVariants}>
      {children}
    </MotionTag>
  );
};

type SwapMediaProps = { children: ReactNode; className?: string };

const SwapMedia = ({ children, className = '' }: SwapMediaProps): JSX.Element => (
  <motion.div className={`${styles.mask} ${className}`} variants={maskVariants}>
    <motion.div className={styles.zoom} variants={zoomVariants}>
      {children}
    </motion.div>
  </motion.div>
);

export { SwapBlock, SwapMedia, SwapTitle };

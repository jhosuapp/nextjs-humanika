import { motion, type Variants } from 'framer-motion';
import { Fragment, type JSX, type ReactNode } from 'react';

import {
  EASE_ENTER,
  HERO,
  REVEAL,
  WORDS,
} from '@/src/shared/helpers/motion-variants';
import { splitWords } from '@/src/shared/helpers/split-words';
import { useLoaderStore } from '@/src/shared/stores/loader.store';

import styles from './rise-title.module.css';

type RiseTitleProps = {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  /** Page heroes: plays on mount at this place of the cascade. */
  heroOrder?: number;
  /** On scroll: seconds to wait before the first word. */
  delay?: number;
};

type Wave = { index: number; delay: number };

const wordVariants: Variants = {
  hidden: { y: WORDS.y, skewY: WORDS.skew },
  visible: ({ index, delay }: Wave) => ({
    y: '0%',
    skewY: 0,
    transition: {
      duration: WORDS.duration,
      ease: EASE_ENTER,
      delay: delay + index * WORDS.stagger,
    },
  }),
  // Heroes: painted from the server, then replayed behind the page curtain.
  rest: { y: '0%', skewY: 0 },
  replay: ({ index, delay }: Wave) => ({
    y: [WORDS.y, '0%'],
    skewY: [WORDS.skew, 0],
    transition: {
      duration: WORDS.duration,
      ease: EASE_ENTER,
      delay: HERO.delay + delay + index * WORDS.stagger,
    },
  }),
};

/**
 * Title whose words swing up from behind a mask, as a wave. The text stays as
 * plain words inside one heading, so search engines and screen readers get it
 * whole.
 */
const RiseTitle = ({
  children,
  as = 'h2',
  className = '',
  heroOrder,
  delay = 0,
}: RiseTitleProps): JSX.Element => {
  const isReady = useLoaderStore((state) => state.isReady);
  const isHero = heroOrder !== undefined;
  const MotionTag = motion[as] as typeof motion.h2;
  const start = isHero ? heroOrder * HERO.step : delay;

  return (
    <MotionTag
      className={`${styles.title} ${className}`}
      {...(isHero
        ? { initial: 'rest', animate: isReady ? 'replay' : 'rest' }
        : {
            initial: 'hidden',
            whileInView: 'visible',
            viewport: { once: REVEAL.once, amount: REVEAL.amount },
          })}
    >
      {splitWords(children).map(({ content, hasSpace }, index) => (
        <Fragment key={index}>
          <span className={styles.mask}>
            <motion.span
              className={styles.word}
              custom={{ index, delay: start }}
              variants={wordVariants}
            >
              {content}
            </motion.span>
          </span>
          {hasSpace ? ' ' : null}
        </Fragment>
      ))}
    </MotionTag>
  );
};

export { RiseTitle };

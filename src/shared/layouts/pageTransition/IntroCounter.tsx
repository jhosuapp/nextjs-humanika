import { motion, useTransform, type MotionValue } from 'framer-motion';
import type { JSX } from 'react';

import { clamp01 } from './h-window';
import styles from './page-transition.module.css';
import type { CurtainValues } from './usePageCurtain';
import { useCounterDigits } from './useCounterDigits';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
/** Way out, in fractions of the fold: it starts, and each figure follows. */
const LEAVE = { from: 0.3, step: 0.09, duration: 0.5 } as const;

const easeInOutExpo = (t: number): number => {
  if (t <= 0 || t >= 1) return clamp01(t);
  return t < 0.5 ? 2 ** (20 * t - 10) / 2 : 1 - 2 ** (10 - 20 * t) / 2;
};

type FigureProps = { order: number; digit: MotionValue<number>; fold: MotionValue<number> };

/** One figure of the counter, inside its own mask. */
const Figure = ({ order, digit, fold }: FigureProps): JSX.Element => {
  const y = useTransform(digit, (value) => `${(-value / DIGITS.length) * 100}%`);
  // The figures drop out of the screen, the first one on the left.
  const leave = useTransform(fold, (value) => {
    const progress = clamp01((value - LEAVE.from - order * LEAVE.step) / LEAVE.duration);
    return `${easeInOutExpo(progress) * 105}%`;
  });

  return (
    <span className={styles.wheel}>
      <motion.span className={styles.leave} style={{ y: leave }}>
        <motion.span className={styles.strip} style={{ y }}>
          {DIGITS.map((value, index) => (
            <span key={index} data-digit={value} />
          ))}
        </motion.span>
      </motion.span>
    </span>
  );
};

/** Loading percentage, 000 → 100 (reference: the preloader of lusion.co). */
const IntroCounter = ({ fill, fold }: Pick<CurtainValues, 'fill' | 'fold'>): JSX.Element => {
  const digits = useCounterDigits(fill);
  return (
    <div className={styles.counter}>
      {digits.map((digit, order) => (
        <Figure key={order} order={order} digit={digit} fold={fold} />
      ))}
    </div>
  );
};

export { IntroCounter };

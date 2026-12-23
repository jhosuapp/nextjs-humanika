import { motion, useTransform, type MotionValue } from 'framer-motion';
import type { JSX } from 'react';

import { clamp01 } from './h-window';
import styles from './page-transition.module.css';
import type { CurtainValues } from './usePageCurtain';

const UNITS = [100, 10, 1] as const;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

type WheelProps = {
  unit: (typeof UNITS)[number];
  count: MotionValue<number>;
  fold: MotionValue<number>;
};

/** Odometer wheel: it only turns while the one on its right goes from 9 to 0. */
const Wheel = ({ unit, count, fold }: WheelProps): JSX.Element => {
  const y = useTransform(count, (value) => {
    const roll = unit === 1 ? value % 1 : clamp01((value % unit) - (unit - 1));
    const digit = (Math.floor(value / unit) % 10) + roll;
    return `${(-digit / DIGITS.length) * 100}%`;
  });
  // The three figures leave upwards, one after another, as the bar folds.
  const wait = (2 - Math.log10(unit)) * 0.12;
  const leave = useTransform(fold, (value) => `${-110 * clamp01((value - wait) / 0.5) ** 2}%`);

  return (
    <span className={styles.wheel}>
      <motion.span className={styles.leave} style={{ y: leave }}>
        <motion.span className={styles.strip} style={{ y }}>
          {DIGITS.map((digit, index) => (
            <span key={index} data-digit={digit} />
          ))}
        </motion.span>
      </motion.span>
    </span>
  );
};

/** Loading percentage, 000 → 100. */
const IntroCounter = ({ fill, fold }: Pick<CurtainValues, 'fill' | 'fold'>): JSX.Element => {
  const count = useTransform(fill, (value) => value * 100);
  return (
    <div className={styles.counter}>
      {UNITS.map((unit) => (
        <Wheel key={unit} unit={unit} count={count} fold={fold} />
      ))}
    </div>
  );
};

export { IntroCounter };

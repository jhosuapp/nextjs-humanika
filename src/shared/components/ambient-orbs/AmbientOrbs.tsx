import { motion, useReducedMotion } from 'framer-motion';
import type { JSX } from 'react';

import { useHasOpened } from '@/src/shared/hooks/useHasOpened';

import styles from './ambient-orbs.module.css';

/** `transform` as a whole (not `x` / `y`): that one moves without the main thread. */
const ORBS = [
  { className: styles.cyan, to: 'translate(24px, -16px)', duration: 14 },
  { className: styles.teal, to: 'translate(-28px, 20px)', duration: 18 },
] as const;

const REST = 'translate(0px, 0px)';

/** Two soft brand lights drifting behind a hero. The parent must be positioned. */
const AmbientOrbs = (): JSX.Element => {
  const reduce = useReducedMotion();
  const hasOpened = useHasOpened();

  return (
    <div className={styles.orbs} aria-hidden="true">
      {ORBS.map(({ className, to, duration }) => (
        <motion.span
          key={to}
          className={`${styles.orb} ${className}`}
          animate={hasOpened && !reduce ? { transform: [REST, to, REST] } : undefined}
          transition={{ duration, ease: 'easeInOut', repeat: Infinity }}
        />
      ))}
    </div>
  );
};

export { AmbientOrbs };

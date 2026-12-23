import type { JSX } from 'react';
import { motion } from 'framer-motion';

import { REVEAL } from '@/src/shared/helpers/motion-variants';
import { useHeroMotion } from '@/src/shared/hooks/useHeroMotion';

import styles from './wrapper-motion.module.css';
import { revealMotion } from '../../motion/reveal.motion';
import { zoomInMotion } from '../../motion/zoomIn.motion';

type WrapperProps = {
  children: React.ReactNode;
  /** On scroll: seconds to wait once it is on screen. */
  delay?: number;
  /** Page heroes: plays on mount at this place of the cascade. */
  heroOrder?: number;
  /** Small accents: "pop" instead of the shared reveal (on scroll only). */
  zoomIn?: boolean;
  className?: string;
  classNameSecondary?: string;
}

/** Shared reveal (`REVEAL`) on scroll, or hero block when it has `heroOrder`. */
const WrapperMotion = ({
  children,
  delay = 0,
  heroOrder,
  zoomIn,
  className = '',
  classNameSecondary = '',
}: WrapperProps): JSX.Element => {
  const hero = useHeroMotion();
  const { animate, ...preset } = zoomIn ? zoomInMotion(delay, 0) : revealMotion(delay);

  return (
    <div className={`${styles.wrapperMotion} ${className}`}>
      <motion.div
        {...(heroOrder === undefined
          ? {
              ...preset,
              whileInView: animate,
              viewport: { once: REVEAL.once, amount: REVEAL.amount },
            }
          : hero(heroOrder))}
        className={classNameSecondary}
      >
        {children}
      </motion.div>
    </div>
  )
}

export { WrapperMotion }

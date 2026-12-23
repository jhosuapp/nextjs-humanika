import { motion, useTransform } from 'framer-motion';
import type { JSX, ReactNode } from 'react';

import { clamp01 } from './h-window';
import styles from './page-transition.module.css';
import type { CurtainValues } from './usePageCurtain';

/** From here down the window is smaller than the screen. */
const VISIBLE_FROM = 0.86;
const DEPTH = { scale: 0.26, turn: 7 } as const;

type PageDepthProps = Pick<CurtainValues, 'open'> & { children: ReactNode };

/**
 * Moves the whole page with the "H" window: it comes closer while the letter
 * opens and is pulled back into it while it closes, as one single gesture.
 */
const PageDepth = ({ open, children }: PageDepthProps): JSX.Element => {
  const transform = useTransform(open, (value) => {
    const away = 1 - clamp01(value / VISIBLE_FROM);
    // "none" at rest: no stacking context is left behind for fixed elements.
    return away ? `scale(${1 - away * DEPTH.scale}) rotate(${away * DEPTH.turn}deg)` : 'none';
  });
  // Around the centre of the screen, wherever the page is scrolled to.
  const transformOrigin = useTransform(open, () =>
    typeof window === 'undefined' ? '50% 50vh' : `50% ${window.scrollY + window.innerHeight / 2}px`,
  );
  return (
    <motion.div className={styles.depth} style={{ transform, transformOrigin }}>
      {children}
    </motion.div>
  );
};

export { PageDepth };

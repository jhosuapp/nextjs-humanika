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
    // Nobody sees it behind the intro, and if the scripts never arrive the page
    // that shows up is a straight one.
    if (value < 0) return 'none';
    const away = 1 - clamp01(value / VISIBLE_FROM);
    // "none" at rest: no stacking context is left behind for fixed elements.
    return away ? `scale(${1 - away * DEPTH.scale}) rotate(${away * DEPTH.turn}deg)` : 'none';
  });
  // Its own layer while it moves: the browser moves the page already painted,
  // instead of painting it again at every size.
  const willChange = useTransform(open, (value) => (value < 1 ? 'transform' : 'auto'));
  // Around the centre of the screen, wherever the page is scrolled to.
  const transformOrigin = useTransform(open, () =>
    typeof window === 'undefined' ? '50% 50vh' : `50% ${window.scrollY + window.innerHeight / 2}px`,
  );
  return (
    <motion.div className={styles.depth} style={{ transform, transformOrigin, willChange }}>
      {children}
    </motion.div>
  );
};

export { PageDepth };

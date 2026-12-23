import { motion, useTransform } from 'framer-motion';
import type { JSX, ReactNode } from 'react';

import { CurtainWindow } from './CurtainWindow';
import { IntroCounter } from './IntroCounter';
import { IntroMark } from './IntroMark';
import { PageDepth } from './PageDepth';
import styles from './page-transition.module.css';
import { usePageCurtain } from './usePageCurtain';

type PageTransitionProps = { children: ReactNode };

/**
 * Page curtain with one idea: the Humanika "H" is a window.
 *  - First load: a bar fills up with the real loading, folds into the "H" and
 *    the letter grows until the page fills the screen.
 *  - Between pages: the page is pulled back into the "H", and the next one
 *    comes out of it.
 * The page is always in the HTML behind the curtain (SEO and LCP).
 */
const PageTransition = ({ children }: PageTransitionProps): JSX.Element => {
  const { values, isIntro, overlayRef } = usePageCurtain();
  const visibility = useTransform([values.open, values.opacity], ([open, opacity]: number[]) =>
    open >= 1 || opacity <= 0 ? 'hidden' : 'visible',
  );

  return (
    <div className={styles.page}>
      <motion.div
        ref={overlayRef}
        className={styles.overlay}
        style={{ opacity: values.opacity, visibility }}
        aria-hidden="true"
      >
        <svg
          className={styles.svg}
          viewBox="-500 -500 1000 1000"
          preserveAspectRatio="xMidYMid slice"
        >
          <CurtainWindow {...values} />
          {isIntro ? <IntroMark {...values} /> : null}
        </svg>
        {isIntro ? <IntroCounter fill={values.fill} fold={values.fold} /> : null}
      </motion.div>

      <PageDepth open={values.open}>{children}</PageDepth>
    </div>
  );
};

export { PageTransition };

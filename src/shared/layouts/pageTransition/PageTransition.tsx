import { motion, useTransform } from 'framer-motion';
import type { JSX, ReactNode } from 'react';

import { CurtainWindow } from './CurtainWindow';
import { Intro } from './intro/Intro';
import { PageDepth } from './PageDepth';
import styles from './page-transition.module.css';
import { usePageCurtain } from './usePageCurtain';

type PageTransitionProps = { children: ReactNode };

/**
 * Page curtain with one idea: the Humanika "H" is a window.
 *  - First load (<Intro>): a bar fills up with the real loading, folds into the
 *    "H" and the letter grows until the page fills the screen.
 *  - Between pages: the page is pulled back into the "H", and the next one
 *    comes out of it.
 * The page is always in the HTML behind the curtain (SEO and LCP).
 */
const PageTransition = ({ children }: PageTransitionProps): JSX.Element => {
  const { values, isIntro, overlayRef, introRef } = usePageCurtain();
  const visibility = useTransform([values.open, values.opacity], ([open, opacity]: number[]) =>
    open >= 1 || opacity <= 0 ? 'hidden' : 'visible',
  );
  const introVisibility = useTransform(values.open, (open) => (open < 0 ? 'inherit' : 'hidden'));

  return (
    <div className={styles.page}>
      <motion.div
        ref={overlayRef}
        className={styles.overlay}
        style={{ opacity: values.opacity, visibility }}
        aria-hidden="true"
      >
        <CurtainWindow open={values.open} echo={values.echo} hasEcho={isIntro} />
        {isIntro ? (
          <motion.div style={{ visibility: introVisibility }}>
            <Intro ref={introRef} />
          </motion.div>
        ) : null}
      </motion.div>

      <PageDepth open={values.open}>{children}</PageDepth>
    </div>
  );
};

export { PageTransition };

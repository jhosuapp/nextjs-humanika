import { useReducedMotion } from 'framer-motion';
import { useEffect, useState, type ComponentType, type JSX } from 'react';

import { whenIdle } from '@/src/shared/helpers/when-idle';
import { useLoaderStore } from '@/src/shared/stores/loader.store';
import { useThemeStore } from '@/src/shared/stores/theme.store';

import { Logo, type LogoProps } from './Logo';

import styles from './glitch-logo.module.css';

/**
 * Logo whose "H" keeps changing typeface. The page ships the plain logo, which
 * is also what stays with reduced motion; once the page is open and the browser
 * is idle, the living letter arrives and takes the place of the drawn one.
 */
const GlitchLogo = (props: LogoProps): JSX.Element => {
  const reduce = useReducedMotion();
  const isPageOpen = useLoaderStore((state) => state.isReady);
  // The letter is fitted to the light version of the file.
  const isLight = useThemeStore((state) => state.theme === 'light');
  const [Letter, setLetter] = useState<ComponentType | null>(null);
  const isAlive = isPageOpen && isLight && !reduce;

  useEffect(() => {
    if (!isAlive) return;
    let isCancelled = false;
    const cancelIdle = whenIdle(async () => {
      const { GlitchLetter } = await import('./glitch/GlitchLetter');
      if (!isCancelled) setLetter(() => GlitchLetter);
    });
    return () => {
      isCancelled = true;
      cancelIdle();
      setLetter(null);
    };
  }, [isAlive]);

  return (
    <span className={styles.root} data-alive={Letter ? true : undefined}>
      <Logo {...props} className={styles.wordmark} />
      {Letter ? <Letter /> : null}
    </span>
  );
};

export { GlitchLogo };

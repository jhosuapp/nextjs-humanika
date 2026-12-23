import { useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef, type JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { HeroItem } from '@/src/shared/components/motion/HeroItem';
import { HumanikaScene } from '@/src/shared/components/stage/HumanikaScene';
import { SplitTitle } from '@/src/shared/components/stage/SplitTitle';
import { StageActions } from '@/src/shared/components/stage/StageActions';

import styles from './about-hero.module.css';

type AboutHeroProps = { t: ITranslations; demoUrl: string; secondaryHref: string };

/** Pinned stage: the scattered pieces lock into the Humanika "H" on scroll. */
const AboutHero = ({ t, demoUrl, secondaryHref }: AboutHeroProps): JSX.Element => {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const assembly = useTransform(scrollYProgress, [0, 0.85], reduce ? [1, 1] : [0.12, 1]);

  return (
    <section ref={ref} className={styles.hero}>
      <div className={styles.pin}>
        <div className={styles.stage}>
          <HumanikaScene
            className={styles.scene}
            formation="assemble"
            progress={assembly}
            offsetX={0.46}
          />
          <div className={styles.copy}>
            <SplitTitle
              className={styles.title}
              text={t('hero.title') as string}
              accent={t('hero.titleAccent') as string}
            />
            <HeroItem as="p" order={2} className={styles.description}>
              {t('hero.description') as string}
            </HeroItem>
            <HeroItem order={3}>
              <StageActions
                t={t}
                namespace="nosotros"
                demoUrl={demoUrl}
                secondaryHref={secondaryHref}
              />
            </HeroItem>
          </div>
        </div>
      </div>
    </section>
  );
};

export { AboutHero };

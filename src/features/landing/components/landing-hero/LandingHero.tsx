import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef, type JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { HeroItem } from '@/src/shared/components/motion/HeroItem';
import { HumanikaBackdrop } from '@/src/shared/components/stage/HumanikaBackdrop';
import { IsoTile } from '@/src/shared/components/stage/IsoTile';
import { SplitTitle } from '@/src/shared/components/stage/SplitTitle';
import { StageActions } from '@/src/shared/components/stage/StageActions';

import styles from './landing-hero.module.css';

type LandingHeroProps = {
  t: ITranslations;
  namespace: string;
  demoUrl: string;
  secondaryHref: string;
  icon: IconDefinition;
};

/** Hero of an audience page: the stack of its door in the home, now large. Its
 *  plates keep lifting while the hero scrolls away. */
const LandingHero = ({ t, namespace, demoUrl, secondaryHref, icon }: LandingHeroProps): JSX.Element => {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const lift = useTransform(scrollYProgress, [0, 0.8], reduce ? [0.7, 0.7] : [0.7, 1.5], { clamp: true });

  return (
    <section ref={ref} className={styles.hero}>
      <HumanikaBackdrop className={styles.pieces} />
      <div className={styles.inner}>
        <div className={styles.copy}>
          <SplitTitle text={t('hero.title') as string} accent={t('hero.titleAccent') as string} />
          <HeroItem as="p" order={2} className={styles.description}>
            {t('hero.description') as string}
          </HeroItem>
          <HeroItem order={3}>
            <StageActions t={t} namespace={namespace} demoUrl={demoUrl} secondaryHref={secondaryHref} />
          </HeroItem>
        </div>
        <HeroItem order={2} className={styles.visual}>
          <IsoTile icon={icon} progress={lift} />
        </HeroItem>
      </div>
    </section>
  );
};

export { LandingHero };

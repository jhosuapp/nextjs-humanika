import { useScroll } from 'framer-motion';
import { useRef, type JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { HeroItem } from '@/src/shared/components/motion/HeroItem';
import { HumanikaScene } from '@/src/shared/components/stage/HumanikaScene';
import { SplitTitle } from '@/src/shared/components/stage/SplitTitle';
import { StageActions } from '@/src/shared/components/stage/StageActions';

import styles from './platform-hero.module.css';

type PlatformHeroProps = {
  t: ITranslations;
  demoUrl: string;
  secondaryHref: string;
  channels: string[];
};

/** One screen: compact copy on top and the interactive 3D stage filling the rest. */
const PlatformHero = ({ t, demoUrl, secondaryHref, channels }: PlatformHeroProps): JSX.Element => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  return (
    <section ref={ref} className={styles.hero}>
      <div className={styles.head}>
        <SplitTitle text={t('hero.title') as string} accentWords={3} />
        <div className={styles.intro}>
          <HeroItem as="p" order={1} className={styles.description}>
            {t('hero.description') as string}
          </HeroItem>
          <HeroItem order={2}>
            <StageActions t={t} namespace="plataforma" demoUrl={demoUrl} secondaryHref={secondaryHref} />
          </HeroItem>
        </div>
      </div>

      <HeroItem order={3} className={styles.stage} aria-hidden="true">
        <HumanikaScene formation="cluster" progress={scrollYProgress} />
      </HeroItem>
      <HeroItem order={5} className={styles.channels} aria-hidden="true">
        {channels.map((channel) => (
          <span key={channel}>{channel}</span>
        ))}
      </HeroItem>
    </section>
  );
};

export { PlatformHero };

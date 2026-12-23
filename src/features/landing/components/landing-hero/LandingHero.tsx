import type { JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRightLong } from '@fortawesome/free-solid-svg-icons';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { Container } from '@/src/features/home/components/container/Container';
import { Button } from '@/src/shared/components/button/Button';
import { CustomLink } from '@/src/shared/components/custom-link/CustomLink';
import { HeroItem } from '@/src/shared/components/motion/HeroItem';
import { RiseTitle } from '@/src/shared/components/motion/RiseTitle';
import { pushDataLayer } from '@/src/shared/helpers/data-layer';

import styles from './landing-hero.module.css';

type LandingHeroProps = {
  t: ITranslations;
  namespace: string;
  demoUrl: string;
  secondaryHref: string;
};

const LandingHero = ({
  t,
  namespace,
  demoUrl,
  secondaryHref,
}: LandingHeroProps): JSX.Element => {
  const reduce = useReducedMotion();

  return (
    <section className={styles.hero}>
      <div className={styles.orbs} aria-hidden="true">
        <motion.span
          className={`${styles.orb} ${styles.orbCyan}`}
          animate={reduce ? undefined : { x: [0, 24, 0], y: [0, -16, 0] }}
          transition={{ duration: 14, ease: 'easeInOut', repeat: Infinity }}
        />
        <motion.span
          className={`${styles.orb} ${styles.orbTeal}`}
          animate={reduce ? undefined : { x: [0, -28, 0], y: [0, 20, 0] }}
          transition={{ duration: 18, ease: 'easeInOut', repeat: Infinity }}
        />
      </div>

      <Container className={styles.container}>
        <div className={styles.content}>
          <HeroItem as="p" className={styles.eyebrow} order={0}>
            <span className="gl-dot" aria-hidden="true" />
            {t('hero.eyebrow') as string}
          </HeroItem>
          <RiseTitle as="h1" className={styles.title} heroOrder={1}>
            {t('hero.title') as string}
          </RiseTitle>
          <HeroItem as="p" className={styles.description} order={2}>
            {t('hero.description') as string}
          </HeroItem>
          <HeroItem className={styles.actions} order={3}>
            <Button
              text={t('hero.primaryCta') as string}
              style="primary"
              type="button"
              iconRight={faWhatsapp}
              redirectTo={demoUrl}
              onClick={() => pushDataLayer({ event: 'demo_request_click', page: namespace })}
            />
            <CustomLink to={secondaryHref} className={styles.secondaryLink}>
              {t('hero.secondaryCta') as string}
              <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
            </CustomLink>
          </HeroItem>
        </div>
      </Container>
    </section>
  );
};

export { LandingHero };

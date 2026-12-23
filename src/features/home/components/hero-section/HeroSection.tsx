import type { JSX } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BotEmbed } from '../bot-embed/BotEmbed';
import { Text } from '@/src/shared/components/text/Text';
import { HumanikaBackdrop } from '@/src/shared/components/stage/HumanikaBackdrop';
import { Container } from '../container/Container';
import { Button } from '@/src/shared/components/button/Button';
import { WrapperMotion } from '@/src/shared/components/wrapper-motion/WrapperMotion';
import { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";

import styles from './hero-section.module.css';
import { WHATSAPP_URL } from '@/src/config/site';
import { pushDataLayer } from '@/src/shared/helpers/data-layer';

type HeroSectionProps = {
  t: ITranslations;
  tbot: ITranslations;
};

const HeroSection = ({ t, tbot }: HeroSectionProps):JSX.Element => {
  const reduce = useReducedMotion();

  return (
    <section className={ styles.heroSection }>
      <div className={styles.heroSection__orbs} aria-hidden="true">
        <motion.span
          className={`${styles.heroSection__orb} ${styles.heroSection__orbCyan}`}
          animate={reduce ? undefined : { x: [0, 24, 0], y: [0, -16, 0] }}
          transition={{ duration: 14, ease: 'easeInOut', repeat: Infinity }}
        />
        <motion.span
          className={`${styles.heroSection__orb} ${styles.heroSection__orbTeal}`}
          animate={reduce ? undefined : { x: [0, -28, 0], y: [0, 20, 0] }}
          transition={{ duration: 18, ease: 'easeInOut', repeat: Infinity }}
        />
      </div>
      <HumanikaBackdrop className={ styles.heroSection__pieces } />
      {/* Copy first, as phones show it: slow ones paint the page while it is
          still arriving, and the frame would jump down when the copy lands. */}
      <Container className={ styles.heroSection__wrapper } padding='md'>
        <article className={ styles.heroSection__content }>
            <Text
              tag='p'
              variant='description_xs'
              className={ styles.heroSection__eyebrow }
              heroOrder={0}
            >
              <span className='gl-dot' aria-hidden='true' />
              {t('hero.eyebrow') as string}
            </Text>
            <Text
              tag='h1'
              variant='title_small'
              color='secondary'
              heroOrder={0}
              weight='semibold'
            >
              {t('hero.titleLead') as string}<strong className='gl-degradete-text font-semibold'>{t('hero.titleAccent') as string}</strong>
              {/* {t('hero.titleLead') as string}<strong className='gl-degradete-text font-semibold'>{t('hero.titleAccent') as string}</strong>{t('hero.titleTrail') as string} */}
            </Text>
            <Text
              tag='p'
              variant='subtitle_small'
              color='muted'
              heroOrder={1}
              weight='medium'
            >
              {t('hero.subtitle') as string}
            </Text>
            <WrapperMotion heroOrder={2}>
              <div className={ styles.heroSection__buttons }>
                <Button
                  text={t('hero.secondaryCta') as string}
                  style="whatsapp"
                  type="button"
                  iconRight={ faWhatsapp }
                  redirectTo={WHATSAPP_URL}
                  onClick={() => pushDataLayer({ event: 'whatsapp_click' })}
                />
              </div>
            </WrapperMotion>
        </article>
        <article className={ styles.heroSection__bot }>
          <WrapperMotion heroOrder={0}>
            <BotEmbed t={tbot} />
          </WrapperMotion>
        </article>
      </Container>
    </section>
  )
}

export { HeroSection }
